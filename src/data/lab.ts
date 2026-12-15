// Interactive demos. Each is an educational simulation written for this site;
// none of them replays measured data.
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
] as const;
