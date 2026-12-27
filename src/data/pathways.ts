// Recruiter pathways: each focus area lists only projects and roles that
// actually contain evidence for it. Used by the home page and the ?focus=
// filter on /projects/. Do not add a project here unless its case study shows
// the skill.
export interface Pathway {
  slug: string;
  label: string;
  blurb: string;
  projects: string[];
  roles: string[];
}

export const pathways: Pathway[] = [
  {
    slug: 'estimation',
    label: 'Signal processing and state estimation',
    blurb: 'Kalman filters, CFAR, FFT processing and filter design, tested against theory.',
    projects: ['fmcw-radar-pipeline', 'vehicle-state-estimation', 'battery-soc-estimation', 'embedded-dsp-engine', 'holter-monitor', 'eeg-filtering', 'graphic-equalizer'],
    roles: ['rennteam'],
  },
  {
    slug: 'automotive',
    label: 'Automotive sensing',
    blurb: 'Radar processing chain, vehicle dynamics and tyre-friction estimation.',
    projects: ['fmcw-radar-pipeline', 'vehicle-state-estimation'],
    roles: ['rennteam'],
  },
  {
    slug: 'autonomy',
    label: 'Autonomous systems and robotics',
    blurb: 'Formula Student Driverless work, multi-target tracking and a competition robot.',
    projects: ['line-follower-firmware', 'fmcw-radar-pipeline', 'vehicle-state-estimation', 'line-follower', 'pose-estimation'],
    roles: ['rennteam'],
  },
  {
    slug: 'control',
    label: 'Control engineering',
    blurb: 'PID and root-locus design on real motors and converters.',
    projects: ['line-follower-firmware', 'dc-motor-pid', 'buck-converter', 'vehicle-state-estimation', 'line-follower'],
    roles: [],
  },
  {
    slug: 'energy',
    label: 'Battery and energy systems',
    blurb: 'SOC estimation, a battery management prototype and plant-level power systems.',
    projects: ['battery-soc-estimation', 'battery-management-system', 'buck-converter', 'transformer'],
    roles: ['epcl'],
  },
  {
    slug: 'ml',
    label: 'Applied AI and machine learning',
    blurb: 'ECG classification preprint, brain-age research attachment and computer vision.',
    projects: ['pose-estimation', 'holter-monitor'],
    roles: ['astar'],
  },
  {
    slug: 'scientific-software',
    label: 'Scientific Python and C++',
    blurb: 'Tested, reproducible Python packages with CI, and C++ for the race team.',
    projects: ['fmcw-radar-pipeline', 'vehicle-state-estimation', 'battery-soc-estimation', 'embedded-dsp-engine', 'holter-monitor'],
    roles: ['rennteam', 'astar'],
  },
  {
    slug: 'software',
    label: 'Software engineering',
    blurb: 'Web apps with live deployments, a PyQt desktop app and this site.',
    projects: ['pantry-tracker', 'flashcard-saas', 'customer-support-chatbot', 'holter-monitor'],
    roles: ['headstarter'],
  },
  {
    slug: 'embedded',
    label: 'Embedded systems',
    blurb: 'C++ firmware tested on emulated chips, and ESP32, Arduino, PIC18 and FPGA work up to a custom PCB.',
    projects: ['line-follower-firmware', 'embedded-dsp-engine', 'holter-monitor', 'battery-management-system', 'pic18-embedded-system', 'risc-fpga', 'dc-motor-pid', 'line-follower'],
    roles: [],
  },
  {
    slug: 'biomedical',
    label: 'Biomedical engineering and neuroimaging',
    blurb: 'ECG hardware, EEG filtering, an ECG preprint and MRI brain-age research.',
    projects: ['holter-monitor', 'eeg-filtering'],
    roles: ['astar'],
  },
  {
    slug: 'industrial',
    label: 'Industrial automation and power systems',
    blurb: 'Protection and utilities in a petrochemical plant, DCS and PLC exposure.',
    projects: ['transformer', 'buck-converter'],
    roles: ['epcl', 'yokogawa'],
  },
];
