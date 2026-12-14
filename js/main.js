// Hero trace: two ECG beats that hand over to an FMCW chirp, drawn once on load.
(function () {
  const path = document.getElementById("trace-path");
  if (!path) return;

  const W = 1200, H = 120, mid = 64;
  const gauss = (x, mu, s, a) => a * Math.exp(-((x - mu) ** 2) / (2 * s * s));

  // one PQRST complex on [0, 1]
  const beat = (u) =>
    gauss(u, 0.18, 0.035, 7) -          // P
    gauss(u, 0.36, 0.012, 9) +          // Q
    gauss(u, 0.40, 0.014, 46) -         // R
    gauss(u, 0.44, 0.016, 14) +         // S
    gauss(u, 0.68, 0.06, 12);           // T

  const pts = [];
  const n = 900;
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * W;
    let y;
    if (x < 480) {                      // ECG: two beats
      y = beat((x % 240) / 240);
    } else if (x < 560) {               // handover: decaying baseline
      y = 0;
    } else {                            // linear chirp with a soft envelope
      const t = (x - 560) / (W - 560);
      const env = Math.min(1, t * 6) * Math.min(1, (1 - t) * 10);
      y = 26 * env * Math.sin(2 * Math.PI * (2 * t + 18 * t * t));
    }
    pts.push([x, mid - y]);
  }
  path.setAttribute("d", "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L"));

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !path.getTotalLength) return;
  const len = path.getTotalLength();
  path.style.strokeDasharray = len;
  path.style.strokeDashoffset = len;
  path.getBoundingClientRect();
  path.style.transition = "stroke-dashoffset 2.4s cubic-bezier(.45,.05,.25,1) .3s";
  path.style.strokeDashoffset = "0";
})();

// Contact form via EmailJS (same service and template as before).
(function () {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (!form) return;

  const say = (msg, kind) => {
    status.textContent = msg;
    status.className = "form__status" + (kind ? " is-" + kind : "");
  };

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.checkValidity()) {
      const bad = form.querySelector(":invalid");
      say(bad && bad.type === "email" ? "Enter a valid email address so I can reply." : "Fill in every field before sending.", "error");
      if (bad) bad.focus();
      return;
    }
    if (!window.emailjs) {
      say("The message service didn't load. Reach me on LinkedIn instead.", "error");
      return;
    }
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    button.textContent = "Sending…";
    say("");
    window.emailjs
      .sendForm("service_tihj3zz", "template_4rmi9bn", form, { publicKey: "Hdg6AIaiNqnkBHIW1" })
      .then(function () {
        say("Message sent. You'll get a reply at the address you entered.", "ok");
        form.reset();
      })
      .catch(function () {
        say("The message couldn't be sent. Try again, or message me on LinkedIn.", "error");
      })
      .finally(function () {
        button.disabled = false;
        button.textContent = "Send message";
      });
  });
})();
