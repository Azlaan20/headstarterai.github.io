// Demos that live with their own project, outside of this site.
export const external = [
  { title: 'Line follower with faults', short: 'Drive a simulated robot with the real control code. Break a sensor, push it off the line or cut the line.', href: 'https://azlaan20.github.io/line-follower-firmware/', related: 'line-follower-firmware' },
  { title: 'Filters for microcontrollers', short: 'Filter a public EEG recording in float and fixed point, and see where textbook forms fail.', href: 'https://azlaan20.github.io/embedded-dsp-engine/', related: 'embedded-dsp-engine' },
  { title: 'ECG replay', short: 'Follow a beat detector through public recordings with noise and gaps. Not for diagnosis.', href: 'https://azlaan20.github.io/ecg-signal-validation/', related: 'ecg-signal-validation' },
  { title: 'Process control runs', short: 'Replay recorded simulations of a tank process with faults and alarms.', href: 'https://azlaan20.github.io/industrial-process-validation/', related: 'industrial-process-validation' },
  { title: 'Incident triage', short: 'See how a report becomes a cited proposal that a person approves. Synthetic data.', href: 'https://azlaan20.github.io/industrial-ai-ops-validation/', related: 'industrial-ai-ops' },
] as const;

// Interactive demos. Four are educational simulations written for this site. Those with `recorded`
// replay runs on public recordings, calculated in advance by scripts/replay_*.py.
export const demos = [
  {
    slug: 'kalman-tracker',
    title: 'Kalman filter tracker',
    short: 'Draw a path with the pointer and watch a constant-velocity Kalman filter follow it through noisy measurements.',
    concepts: ['Process and measurement noise', 'Covariance', 'Innovation'],
    related: 'vehicle-state-estimation',
  },
  {
    slug: 'fmcw-radar',
    title: 'FMCW radar range-Doppler map',
    short: 'Place targets, then see the beat signal, the 2D FFT and which cells a CFAR detector keeps.',
    concepts: ['Chirp sequence', 'Range and Doppler FFT', 'CA-CFAR'],
    related: 'fmcw-radar-pipeline',
  },
  {
    slug: 'filter-designer',
    title: 'Biosignal filter bench',
    short: 'Clean a synthetic ECG with a mains notch, a high-pass and a low-pass, and see time, spectrum and filter response together.',
    concepts: ['IIR biquads', 'Notch filters', 'Frequency response'],
    related: 'eeg-filtering',
  },
  {
    slug: 'pid-motor',
    title: 'PID position control of a DC motor',
    short: 'Tune Kp, Ki and Kd on a geared DC motor model and read rise time, overshoot and settling time from the step response.',
    concepts: ['PID tuning', 'Step response', 'Actuator saturation'],
    related: 'dc-motor-pid',
  },
  {
    slug: 'battery-replay',
    title: 'Battery charge on recorded drives',
    short: 'Replay three recorded drive cycles of a real cell and compare the Kalman filter with simple charge counting.',
    concepts: ['State of charge', 'Uncertainty band', 'Sensor errors'],
    related: 'battery-soc-estimation',
    recorded: true,
  },
  {
    slug: 'vehicle-replay',
    title: 'Sideslip on recorded race-car drives',
    short: 'Replay 20 seconds of recorded driving and see where the sideslip estimate holds and where it misses.',
    concepts: ['Sideslip', 'Kalman filter', 'With and without GNSS'],
    related: 'vehicle-state-estimation',
    recorded: true,
  },
  {
    slug: 'radar-replay',
    title: 'Radar tracks on a recorded street scene',
    short: 'Watch the tracker follow road users in 30 seconds of a public radar recording, with its misses.',
    concepts: ['Clusters', 'Tracks', 'Camera labels'],
    related: 'fmcw-radar-pipeline',
    recorded: true,
  },
] as const;
