// Hero: a live Kalman filter tracking a vehicle on a 3D circuit.
// Amber points are noisy position measurements, the cobalt line is the filter's
// estimate and the translucent shell is its 3-sigma uncertainty.
// Loaded lazily after first paint; the static SVG stays visible if WebGL fails.
import {
  Scene, PerspectiveCamera, WebGLRenderer, BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial,
  Line, LineBasicMaterial, BufferAttribute, Mesh, SphereGeometry, MeshBasicMaterial, Color, Group, Vector3,
} from 'three';
import { track, CVKalman, rng } from '../lib/sim';

const AMBER = new Color('#f0a23b');
const COBALT = new Color('#6d8bff');

export function startHero(root: HTMLElement) {
  const canvas = root.querySelector('canvas') as HTMLCanvasElement;
  const noiseInput = root.querySelector('[data-noise]') as HTMLInputElement | null;
  const noiseOut = root.querySelector('[data-noise-out]') as HTMLElement | null;
  const errMeas = root.querySelector('[data-err-meas]') as HTMLElement | null;
  const errEst = root.querySelector('[data-err-est]') as HTMLElement | null;
  const pauseBtn = root.querySelector('[data-pause]') as HTMLButtonElement | null;
  const kickBtn = root.querySelector('[data-kick]') as HTMLButtonElement | null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return; // fallback SVG remains
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 100);
  const world = new Group();
  scene.add(world);

  // Ground truth track
  const N = 480;
  const truthPts: number[] = [];
  for (let i = 0; i <= N; i++) truthPts.push(...track(i / N));
  const truthGeo = new BufferGeometry();
  truthGeo.setAttribute('position', new Float32BufferAttribute(truthPts, 3));
  world.add(new Line(truthGeo, new LineBasicMaterial({ color: 0xd9dde1, transparent: true, opacity: 0.16 })));

  // Ground reference: a sparse dot lattice reads as a measurement plane
  const lattice: number[] = [];
  for (let x = -9; x <= 9; x += 1) for (let z = -6; z <= 6; z += 1) lattice.push(x, -1.8, z);
  const latGeo = new BufferGeometry();
  latGeo.setAttribute('position', new Float32BufferAttribute(lattice, 3));
  const latMat = new ShaderMaterial({
    transparent: true,
    uniforms: { uPix: { value: renderer.getPixelRatio() } },
    vertexShader: `uniform float uPix; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = 2.2*uPix; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `void main(){ vec2 c = gl_PointCoord-0.5; if(dot(c,c)>0.25) discard; gl_FragColor = vec4(0.58,0.62,0.66,0.42); }`,
  });
  world.add(new Points(latGeo, latMat));

  // Measurements: ring buffer with age-based fade
  const M = 260;
  const mPos = new Float32Array(M * 3).fill(9999);
  const mAge = new Float32Array(M).fill(1);
  const mGeo = new BufferGeometry();
  mGeo.setAttribute('position', new BufferAttribute(mPos, 3));
  mGeo.setAttribute('age', new BufferAttribute(mAge, 1));
  const mMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uColor: { value: AMBER }, uPix: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float age; varying float vA; uniform float uPix;
      void main(){ vA = age; vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = (10.0 - 6.0*age) * uPix * (16.0 / -mv.z); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; varying float vA;
      void main(){ vec2 c = gl_PointCoord-0.5; float d = dot(c,c); if(d>0.25) discard; float a = (1.0-vA)*(1.0 - d*3.2); gl_FragColor = vec4(uColor, a*0.95); }`,
  });
  world.add(new Points(mGeo, mMat));
  let mHead = 0;

  // Estimate trail
  const T = 420;
  const tPos = new Float32Array(T * 3);
  const tGeo = new BufferGeometry();
  tGeo.setAttribute('position', new BufferAttribute(tPos, 3));
  const tCol = new Float32Array(T * 3);
  const BG = new Color('#16191d');
  for (let i = 0; i < T; i++) {
    const c = BG.clone().lerp(COBALT, Math.pow(i / (T - 1), 0.8));
    tCol.set([c.r, c.g, c.b], i * 3);
  }
  tGeo.setAttribute('color', new BufferAttribute(tCol, 3));
  const trail = new Line(tGeo, new LineBasicMaterial({ vertexColors: true }));
  world.add(trail);
  let tCount = 0;

  const head = new Mesh(new SphereGeometry(0.13, 20, 14), new MeshBasicMaterial({ color: COBALT }));
  world.add(head);
  const shell = new Mesh(new SphereGeometry(1, 28, 18), new MeshBasicMaterial({ color: COBALT, transparent: true, opacity: 0.12, depthWrite: false }));
  world.add(shell);
  const shellWire = new Mesh(new SphereGeometry(1, 16, 10), new MeshBasicMaterial({ color: COBALT, wireframe: true, transparent: true, opacity: 0.18 }));
  world.add(shellWire);

  // Simulation state
  const R = rng(7);
  let sigma = noiseInput ? Number(noiseInput.value) : 0.6;
  let kf = new CVKalman(3, 0.15, sigma * sigma, track(0));
  let s = 0;
  const speed = 0.028; // laps per second
  let kick = new Vector3();
  let sumMeas = 0, sumEst = 0, nErr = 0;
  const dtMeas = 0.08;
  let acc = 0;

  function truth(): [number, number, number] {
    const p = track(s);
    return [p[0] + kick.x, p[1] + kick.y, p[2] + kick.z];
  }

  function step(dt: number) {
    s = (s + speed * dt) % 1;
    kick.multiplyScalar(Math.exp(-dt * 1.6));
    acc += dt;
    while (acc >= dtMeas) {
      acc -= dtMeas;
      kf.predict(dtMeas);
      const p = truth();
      const z = [p[0] + sigma * R.normal(), p[1] + sigma * R.normal(), p[2] + sigma * R.normal()];
      kf.update(z);
      mPos.set(z, mHead * 3);
      mAge[mHead] = 0;
      mHead = (mHead + 1) % M;
      const em = Math.hypot(z[0] - p[0], z[1] - p[1], z[2] - p[2]);
      const ee = Math.hypot(kf.pos(0) - p[0], kf.pos(1) - p[1], kf.pos(2) - p[2]);
      sumMeas += em * em; sumEst += ee * ee; nErr++;
      if (nErr > 400) { sumMeas *= 0.5; sumEst *= 0.5; nErr = Math.round(nErr * 0.5); }
      // trail
      if (tCount < T) tCount++;
      tPos.copyWithin(0, 3);
      tPos.set([kf.pos(0), kf.pos(1), kf.pos(2)], (T - 1) * 3);
    }
    for (let i = 0; i < M; i++) mAge[i] = Math.min(1, mAge[i] + dt / 5);
  }

  function sync() {
    (mGeo.attributes.position as BufferAttribute).needsUpdate = true;
    (mGeo.attributes.age as BufferAttribute).needsUpdate = true;
    (tGeo.attributes.position as BufferAttribute).needsUpdate = true;
    tGeo.setDrawRange(T - tCount, tCount);
    head.position.set(kf.pos(0), kf.pos(1), kf.pos(2));
    shell.position.copy(head.position);
    shellWire.position.copy(head.position);
    shell.scale.set(3 * kf.sigma(0), 3 * kf.sigma(1), 3 * kf.sigma(2));
    shellWire.scale.copy(shell.scale);
    if (nErr > 10) {
      if (errMeas) errMeas.textContent = Math.sqrt(sumMeas / nErr).toFixed(2);
      if (errEst) errEst.textContent = Math.sqrt(sumEst / nErr).toFixed(2);
    }
  }

  // Camera: slow drift plus pointer parallax
  let az = 0.5, el = 0.42, tAz = 0.5, tEl = 0.42;
  let wide = true;
  root.addEventListener('pointermove', (e) => {
    const r = root.getBoundingClientRect();
    tAz = 0.5 + ((e.clientX - r.left) / r.width - 0.5) * 0.9;
    tEl = 0.42 - ((e.clientY - r.top) / r.height - 0.5) * 0.35;
  });

  function placeCamera(t: number) {
    az += (tAz - az) * 0.04;
    el += (tEl - el) * 0.04;
    const a = az + (reduced ? 0 : Math.sin(t * 0.05) * 0.25);
    const d = wide ? 17.5 : 19;
    camera.position.set(Math.sin(a) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(a) * Math.cos(el) * d);
    camera.lookAt(0, -0.3, 0);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    wide = w / h > 1.25;
    camera.fov = w / h < 1 ? 50 : 38;
    if (wide) camera.setViewOffset(w, h, -w * 0.13, h * 0.13, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  noiseInput?.addEventListener('input', () => {
    sigma = Number(noiseInput.value);
    kf.r = sigma * sigma;
    if (noiseOut) noiseOut.textContent = sigma.toFixed(2);
    sumMeas = sumEst = 0; nErr = 0;
  });
  kickBtn?.addEventListener('click', () => {
    kick.set((R.uniform() - 0.5) * 5, (R.uniform() - 0.2) * 2.5, (R.uniform() - 0.5) * 5);
    if (paused) { for (let i = 0; i < 20; i++) step(0.05); sync(); render(0); }
  });

  // Warm up so the first frame already shows a converged filter
  for (let i = 0; i < 600; i++) step(1 / 30);
  tCount = Math.min(tCount, 160);
  sync();

  let paused = reduced;
  let visible = true;
  let last = performance.now();
  let raf = 0;
  const t0 = performance.now();

  function render(now: number) {
    placeCamera((now - t0) / 1000);
    renderer.render(scene, camera);
  }

  function loop(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!paused && visible) {
      step(dt);
      sync();
    }
    render(now);
    if (!paused && visible) raf = requestAnimationFrame(loop);
  }
  function kickLoop() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kickLoop(); }, { threshold: 0.02 }).observe(root);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) kickLoop(); });

  function setPaused(p: boolean) {
    paused = p;
    if (pauseBtn) {
      pauseBtn.setAttribute('aria-pressed', String(p));
      pauseBtn.textContent = p ? 'Play' : 'Pause';
    }
    if (!p) kickLoop();
  }
  pauseBtn?.addEventListener('click', () => setPaused(!paused));
  setPaused(paused);
  render(performance.now());
  root.classList.add('webgl-ready');
}
