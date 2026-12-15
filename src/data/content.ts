// Education, research, credentials, honours, leadership, journey and expertise.
// Sources: LinkedIn (Dec 2026), CV, arXiv, documents in the old portfolio.

export const education = [
  {
    id: 'stuttgart',
    degree: 'M.Sc. Electrical Engineering',
    track: 'Specialisation: Smart Information Processing',
    school: 'University of Stuttgart',
    place: 'Stuttgart, Germany',
    period: 'October 2025 to March 2028 (expected); leave semester in winter 2025/26, studies from April 2026',
    status: 'In progress',
    modules: [
      'Statistical and Adaptive Signal Processing',
      'Information Theory and Coding',
      'Detection and Pattern Recognition (passed)',
      'Communication Networks Architecture and Design (passed)',
      'Industrial Automation Systems (passed)',
    ],
    activities: ['Rennteam Uni Stuttgart, Formula Student Driverless: C++ learning algorithm for vehicle-performance estimation', 'Student assistant (HiWi), Faculty 5 outreach'],
  },
  {
    id: 'nust',
    degree: 'B.E. Electrical Engineering',
    track: '',
    school: 'National University of Sciences and Technology (NUST), College of Electrical and Mechanical Engineering',
    place: 'Rawalpindi / Islamabad, Pakistan',
    period: 'November 2021 to May 2025, degree awarded June 2025',
    status: 'CGPA 3.16 / 4.00',
    modules: [
      'Digital Signal Processing', 'Linear Control Systems', 'Industrial Control Systems', 'Instrumentation and Measurements',
      'Electromagnetic Field Theory', 'Electrical Machines', 'Digital System Design', 'Digital Logic Design',
      'Computer Vision', 'Complex Variables and Transforms',
    ],
    activities: [
      'Final-year project: Low Cost Efficient Holter Monitor (four-person team, supervised by Sobia Hayee)',
      'Class representative for two years',
      'NUSTAG autonomous-vehicle team',
      'Robotics and Automation Club',
      'Certificate of Merit and High Achiever Medal (2025)',
    ],
  },
  {
    id: 'beaconhouse',
    degree: 'Cambridge AS and A Levels',
    track: '',
    school: 'Beaconhouse College, Sargodha',
    place: 'Sargodha, Pakistan',
    period: '2019 to 2021',
    status: 'AS and A2 scholarships (A2: full tuition)',
    modules: [],
    activities: ['EducationUSA Certificate of Recognition (2020)'],
  },
];

export const tests = [
  { name: 'IELTS Academic', result: '8.0 overall (L 9.0, R 8.5, W 7.0, S 7.0)', date: 'December 2024' },
  { name: 'GRE General', result: '315 (Q 162, V 153, AWA 4.5)', date: 'February 2025' },
];

export const research = [
  {
    slug: 'holter-ecg-preprint',
    title: 'Cloud-connected wireless Holter monitor with neural-network ECG analysis for remote health monitoring',
    kind: 'Preprint',
    venue: 'arXiv:2310.13965 [eess.SP]',
    date: 'October 2023',
    authors: 'Azlaan Ranjha, Laiba Jabbar, Osaid Ahmed',
    status: 'Preprint, not peer reviewed',
    href: 'https://arxiv.org/abs/2310.13965',
    summary:
      'Proposes a low-cost, portable wireless Holter monitor: ECG captured through electrodes is sent over Wi-Fi to the cloud and classified by a deep neural network. Oversampling addresses the class imbalance of the training data and the model is fine-tuned for the task.',
    findings: [
      { value: '> 88 %', label: 'classification accuracy reported in the preprint abstract, on a public ECG dataset' },
    ],
    myRole: 'First author of the preprint.',
    limitations: [
      'Evaluated on a public dataset, not on recordings from the prototype hardware.',
      'Not peer reviewed. The code repository is private until a publication decision is made.',
      'Distinct from the 2025 final-year Holter monitor: the classifier was not integrated into that hardware, and its accuracy is not a property of the prototype.',
    ],
    tags: ['Biomedical signal processing', 'Deep learning', 'IoT'],
  },
  {
    slug: 'astar-brain-age-mri',
    title: 'Research attachment: brain-age estimation from MRI',
    kind: 'Research attachment',
    venue: 'Bioinformatics Institute (BII), A*STAR, Singapore',
    date: 'June to September 2024',
    authors: 'Supervisor: Dr Bhanu Prakash KN',
    status: 'Completed, funded by the Singapore International Pre-Graduate Award (SIPGA)',
    href: '',
    summary:
      'A funded research attachment at the Bioinformatics Institute through the Singapore International Pre-Graduate Award. The research estimated brain age from patient brain MRI data, within the institute’s computational neuroimaging and biomedical image-analysis work.',
    findings: [
      { value: 'Brain MRI', label: 'research area: estimating brain age from patient brain MRI scans' },
      { value: 'SIPGA', label: 'competitive A*STAR award for international undergraduate researchers' },
    ],
    myRole: 'Research intern in the supervisor’s group, working in Python on Linux and Docker.',
    limitations: [
      'Patient data, scans, code and results belong to the institute and are not shown here.',
      'Specific methods and figures are left out until they can be confirmed against the attachment report.',
    ],
    tags: ['Computational neuroimaging', 'Medical image analysis', 'Python'],
  },
];

// Course and project reports that are published as PDFs on this site.
export const reports = [
  { title: 'DC motor position control', course: 'Linear Control Systems', date: 'June 2024', file: 'documents/LCS_Project_Report.pdf', project: 'dc-motor-pid' },
  { title: 'Multichannel EEG filtering', course: 'Digital Signal Processing', date: 'June 2024', file: 'documents/DSP_Project_Report.pdf', project: 'eeg-filtering' },
  { title: '2.4 GHz microstrip patch antenna', course: 'Wave Propagation and Antennas', date: 'May 2024', file: 'documents/WP&A Project Report.pdf', project: 'patch-antenna' },
  { title: 'FM transmitter', course: 'Communication Systems', date: 'May 2024', file: 'documents/CS_Project_Report.pdf', project: 'fm-transmitter' },
  { title: 'Five-band graphic equalizer', course: 'Signals and Systems', date: 'February 2024', file: 'documents/S&S_Project_Report.pdf', project: 'graphic-equalizer' },
  { title: 'Battery management system', course: 'Instrumentation and Measurements', date: 'January 2024', file: 'documents/I&M Project Report.pdf', project: 'battery-management-system' },
  { title: 'Discrete audio amplifier', course: 'Electrical Devices and Circuits', date: 'January 2024', file: 'documents/ECD_Project_Report.pdf', project: 'audio-amplifier' },
  { title: 'Tapped single-phase transformer', course: 'Electrical Machines', date: 'January 2024', file: 'documents/EM_Project_Report.pdf', project: 'transformer' },
];

export type Area = 'Machine learning' | 'Embedded and edge' | 'Industrial automation' | 'Software and data' | 'Safety';

export const credentials: { title: string; issuer: string; date: string; area: Area; verify?: string; note?: string }[] = [
  { title: 'OpenCV Bootcamp', issuer: 'OpenCV University', date: '2025-02', area: 'Machine learning', verify: 'https://courses.opencv.org/certificates/646751bb67af4870931dbcc292955e9e' },
  { title: 'Docker: Your First Project', issuer: 'LinkedIn Learning', date: '2024-08', area: 'Software and data', note: 'Certificate available on LinkedIn.' },
  { title: 'Introduction to Embedded Machine Learning', issuer: 'Edge Impulse', date: '2024-07', area: 'Embedded and edge', verify: 'https://www.coursera.org/verify/Q3SZ5D4MR3UJ' },
  { title: 'Microcontroller and Industrial Applications', issuer: 'L&T EduTech', date: '2024-06', area: 'Embedded and edge', verify: 'https://www.coursera.org/verify/PCYRA7P4NHWG' },
  { title: 'The Raspberry Pi Platform and Python Programming', issuer: 'University of California, Irvine', date: '2024-02', area: 'Embedded and edge', verify: 'https://www.coursera.org/verify/VKNCC4ASVYHP' },
  { title: 'PLC, HMI and SCADA: Siemens SIMATIC TIA Portal', issuer: 'Electrical Engineering Solutions International', date: '2023-10', area: 'Industrial automation', note: 'Paper certificate; copy on request.' },
  { title: 'Machine Learning Capstone', issuer: 'IBM', date: '2023-09', area: 'Machine learning', verify: 'https://www.coursera.org/verify/BUYVACZ3YUEJ' },
  { title: 'Introduction to Git and GitHub', issuer: 'Google', date: '2023-09', area: 'Software and data', verify: 'https://www.coursera.org/verify/AG7BYKPJQXHE' },
  { title: 'Machine Learning with Python (with Honors)', issuer: 'IBM', date: '2023-08', area: 'Machine learning', verify: 'https://www.coursera.org/verify/PCXLBA84KK4F' },
  { title: 'Advanced Learning Algorithms', issuer: 'DeepLearning.AI and Stanford', date: '2023-08', area: 'Machine learning', verify: 'https://www.coursera.org/verify/SNRUC9YJX7RS' },
  { title: 'Supervised Machine Learning: Regression and Classification', issuer: 'DeepLearning.AI and Stanford', date: '2023-08', area: 'Machine learning', verify: 'https://www.coursera.org/verify/PFUYTQT7LUGD' },
  { title: 'Arm Cortex-M Processors Overview', issuer: 'Arm', date: '2023-08', area: 'Embedded and edge', verify: 'https://www.coursera.org/verify/LT9VE43D6LH5' },
  { title: 'Building Video AI Applications at the Edge on Jetson Nano', issuer: 'NVIDIA Deep Learning Institute', date: '2023-08', area: 'Embedded and edge', verify: 'https://learn.nvidia.com/certificates?id=ac1c18ad1323410e9d6d0f6a18d09518' },
  { title: 'Getting Started with AI on Jetson Nano', issuer: 'NVIDIA Deep Learning Institute', date: '2023-08', area: 'Embedded and edge', note: 'Listed on LinkedIn.' },
  { title: 'Disaster Risk Monitoring Using Satellite Imagery', issuer: 'NVIDIA Deep Learning Institute', date: '2023-08', area: 'Machine learning', verify: 'https://courses.nvidia.com/certificates/9b758b2b2963418eab9a181e59823f12/' },
  { title: 'PCB Layout (Unit 3)', issuer: 'Altium', date: '2023-08', area: 'Embedded and edge', note: 'Listed on LinkedIn.' },
  { title: 'Machine Learning Onramp', issuer: 'MathWorks', date: '2023-08', area: 'Machine learning', verify: 'https://matlabacademy.mathworks.com/progress/share/certificate.html?id=9aa6fd41-5c16-49ea-aa7f-de397f72822b' },
  { title: 'Deep Learning Onramp', issuer: 'MathWorks', date: '2023-08', area: 'Machine learning', note: 'Listed on LinkedIn.' },
  { title: 'MATLAB Fundamentals', issuer: 'MathWorks', date: '2023-08', area: 'Software and data', note: 'Listed on LinkedIn.' },
  { title: 'Simulink Onramp', issuer: 'MathWorks', date: '2023-08', area: 'Software and data', note: 'Listed on LinkedIn.' },
  { title: 'Object-Oriented Programming Onramp', issuer: 'MathWorks', date: '2023-08', area: 'Software and data', note: 'Listed on LinkedIn.' },
  { title: 'Data Analysis with Python', issuer: 'IBM (Cognitive Class)', date: '2023-07', area: 'Software and data', verify: 'https://courses.cognitiveclass.ai/certificates/a92d60888f85402aa422458ce9e4d4ac' },
  { title: 'Process Safety Management and Permit to Work', issuer: 'Engro Polymer & Chemicals', date: '2025-08', area: 'Safety', note: 'Internal plant training.' },
];

export const honours = [
  { title: 'EPCL Spot Award', org: 'Engro Polymer & Chemicals', date: 'January 2026', detail: 'For support of effluent treatment plant commissioning and operational readiness.' },
  { title: 'Certificate of Merit and High Achiever Medal', org: 'NUST', date: 'January 2025', detail: 'For selection to the A*STAR SIPGA research award.' },
  { title: 'Singapore International Pre-Graduate Award (SIPGA)', org: 'A*STAR', date: 'February 2024', detail: 'Funded research attachment at the Bioinformatics Institute, Singapore.' },
  { title: 'NERC “Ready to Race” first-round qualification', org: 'National Engineering Robotics Contest', date: '2023', detail: 'Line-follower robot built with two teammates.' },
  { title: 'EducationUSA Certificate of Recognition', org: 'EducationUSA', date: 'November 2020', detail: 'Recognition from the US Department of State advising network.' },
  { title: 'A2 Scholarship Award', org: 'Beaconhouse College, Sargodha', date: 'September 2020', detail: 'Full tuition for the A-level year.' },
  { title: 'AS Scholarship Award', org: 'Beaconhouse College, Sargodha', date: 'September 2019', detail: 'Merit scholarship for the AS year.' },
];

export const leadership = [
  { role: 'Autonomous Systems Team Member', org: 'Rennteam Uni Stuttgart e.V.', period: 'October 2026 to present', detail: 'Formula Student Driverless; developing a C++ learning algorithm for adaptive vehicle-performance estimation.', type: 'Student team' },
  { role: 'Class Representative', org: 'NUST College of Electrical and Mechanical Engineering', period: 'Two years', detail: 'Elected link between a class and the department.', type: 'Elected role' },
  { role: 'Autonomous Vehicle Team Member', org: 'NUSTAG', period: 'November 2022 to June 2025', detail: 'Electric-vehicle and self-driving concepts with LiDAR, ROS and CARLA, and embedded work.', type: 'Student team' },
  { role: 'Team Associate (AI, biomedical and competition teams)', org: 'Robotics and Automation Club, CEME', period: 'From September 2023', detail: 'Member of three of the club’s project teams.', type: 'Student team' },
  { role: 'Assistant Director, Registrations', org: 'NUST EME Olympiad', period: 'November 2022 to May 2023', detail: 'Led participant registration for the college olympiad.', type: 'Organising' },
  { role: 'Registrations Team', org: 'National Engineering Robotics Contest (NERC)', period: 'May to July 2023', detail: 'Handled team registration for a national robotics contest.', type: 'Organising' },
  { role: 'Operations Team Member', org: 'Humanity Alliance Organisation, Islamabad', period: 'May 2023 to June 2025', detail: 'Volunteer in the Islamabad operations team.', type: 'Volunteering' },
  { role: 'Volunteer, radiology and ultrasound', org: 'Pakistan Red Crescent, Sargodha', period: 'July to August 2021', detail: '75 hours supporting the radiology and ultrasound department.', type: 'Volunteering' },
  { role: 'Volunteer', org: 'SOS Children’s Villages Pakistan', period: 'July 2019; April to May 2020', detail: 'Volunteer.', type: 'Volunteering' },
  { role: 'Content and engineering communication', org: 'University of Stuttgart, Faculty 5', period: 'September 2026 to present', detail: 'Writing and planning outreach videos and podcasts for prospective students.', type: 'Communication' },
];

// Places on the journey map. Coordinates are city centres, not addresses.
export const places = [
  { id: 'sargodha', name: 'Sargodha', country: 'Pakistan', lon: 72.67, lat: 32.08 },
  { id: 'islamabad', name: 'Islamabad / Rawalpindi', country: 'Pakistan', lon: 73.05, lat: 33.6 },
  { id: 'muscat', name: 'Muscat', country: 'Oman', lon: 58.41, lat: 23.59 },
  { id: 'singapore', name: 'Singapore', country: 'Singapore', lon: 103.82, lat: 1.35 },
  { id: 'karachi', name: 'Karachi', country: 'Pakistan', lon: 67.0, lat: 24.86 },
  { id: 'stuttgart', name: 'Stuttgart', country: 'Germany', lon: 9.18, lat: 48.78 },
];

export const journey = [
  { date: '2019', place: 'sargodha', title: 'AS and A Levels, Beaconhouse College', text: 'Merit scholarships for both years; first volunteering with SOS Children’s Villages and the Red Crescent.', kind: 'Education' },
  { date: 'Nov 2021', place: 'islamabad', title: 'Starts electrical engineering at NUST', text: 'Four years of coursework projects across circuits, machines, control, DSP, RF and embedded systems.', kind: 'Education' },
  { date: 'Jul 2023', place: 'muscat', title: 'Engineering intern, Yokogawa Oman', text: 'First industrial exposure: DCS, PLCs and SCADA, from field instrument to operator display.', kind: 'Industry' },
  { date: 'Oct 2023', place: 'islamabad', title: 'First arXiv preprint', text: 'Neural-network ECG classification for a wireless Holter monitor, the seed of the final-year project.', kind: 'Research' },
  { date: 'Jun 2024', place: 'singapore', title: 'A*STAR research attachment', text: 'SIPGA-funded attachment at the Bioinformatics Institute on brain-age estimation from MRI.', kind: 'Research' },
  { date: 'Jul 2024', place: 'islamabad', title: 'Headstarter AI fellowship', text: 'Remote software fellowship: inventory, flashcard and support-chat web apps.', kind: 'Software' },
  { date: 'Jun 2025', place: 'islamabad', title: 'B.E. Electrical Engineering', text: 'Final-year team project completed: a low-cost Holter monitor built and measured on the bench. Degree awarded in June.', kind: 'Education' },
  { date: 'Jul 2025', place: 'karachi', title: 'Graduate engineering trainee, Engro Polymer & Chemicals', text: 'Electrical utilities and protection in a continuous-process plant; Spot Award for ETP commissioning support.', kind: 'Industry' },
  { date: 'Apr 2026', place: 'stuttgart', title: 'M.Sc. at the University of Stuttgart', text: 'Smart Information Processing: adaptive signal processing, detection, coding and networks.', kind: 'Education' },
  { date: 'Oct 2026', place: 'stuttgart', title: 'Rennteam Stuttgart and three estimation projects', text: 'Joins the Formula Student autonomous team; publishes radar, vehicle-state and battery estimation projects.', kind: 'Engineering' },
];

// Expertise, grouped by area. Each claim points to where it was used.
export const expertise = [
  {
    area: 'Signal processing and detection',
    level: 'Demonstrated in independent projects and coursework',
    skills: ['FFT-based spectral analysis', 'FIR and IIR filter design', 'CFAR detection', 'Range-Doppler processing', 'Adaptive and statistical signal processing (M.Sc.)'],
    evidence: [
      { label: 'FMCW radar pipeline', href: 'projects/fmcw-radar-pipeline/' },
      { label: 'EEG filtering', href: 'projects/eeg-filtering/' },
      { label: 'Graphic equalizer', href: 'projects/graphic-equalizer/' },
    ],
  },
  {
    area: 'State estimation and sensor fusion',
    level: 'Demonstrated in independent projects',
    skills: ['Kalman, extended and unscented Kalman filters', 'Filter consistency testing (NEES)', 'Multi-target tracking and OSPA', 'Parameter identification'],
    evidence: [
      { label: 'Vehicle state estimation', href: 'projects/vehicle-state-estimation/' },
      { label: 'Battery SOC estimation', href: 'projects/battery-soc-estimation/' },
      { label: 'Radar tracker', href: 'projects/fmcw-radar-pipeline/' },
    ],
  },
  {
    area: 'Control systems',
    level: 'Coursework with hardware',
    skills: ['Root locus and PID design', 'SISOTool and Simulink', 'Analog compensators', 'Vehicle dynamics models'],
    evidence: [
      { label: 'DC motor position control', href: 'projects/dc-motor-pid/' },
      { label: 'Buck converter', href: 'projects/buck-converter/' },
    ],
  },
  {
    area: 'Embedded systems and electronics',
    level: 'Coursework, team prototypes and a competition robot',
    skills: ['ESP32, Arduino, PIC18', 'Embedded C', 'Biopotential front ends: instrumentation amplifier, right-leg drive, Twin-T notch', 'BJT amplifiers', 'Proteus simulation, breadboard prototyping and PCB layout', 'HDL and FPGA basics'],
    evidence: [
      { label: 'Holter monitor', href: 'projects/holter-monitor/' },
      { label: 'Battery management system', href: 'projects/battery-management-system/' },
      { label: 'Audio amplifier', href: 'projects/audio-amplifier/' },
    ],
  },
  {
    area: 'Power systems and industrial automation',
    level: 'Industrial experience and training',
    skills: ['Single-line diagrams and protection relays', 'Management of Change', 'DCS, PLC and SCADA concepts', 'Siemens TIA Portal (training)', 'Transformer design'],
    evidence: [
      { label: 'Engro Polymer & Chemicals', href: 'experience/#epcl' },
      { label: 'Yokogawa Oman', href: 'experience/#yokogawa' },
      { label: 'Transformer', href: 'projects/transformer/' },
    ],
  },
  {
    area: 'RF and communications',
    level: 'Coursework with fabrication',
    skills: ['Microstrip antenna design', 'Ansys HFSS', 'FM modulation circuits', 'Information theory and coding (M.Sc.)'],
    evidence: [
      { label: 'Patch antenna', href: 'projects/patch-antenna/' },
      { label: 'FM transmitter', href: 'projects/fm-transmitter/' },
    ],
  },
  {
    area: 'Software and tooling',
    level: 'Used daily',
    skills: ['Python (NumPy, SciPy, pandas, pytest)', 'C++ and ROS 2 (learning algorithm and diagnostics for Rennteam, in progress)', 'MATLAB and Simulink', 'Git and GitHub Actions', 'Linux and Docker', 'PyQt desktop apps', 'JavaScript, React and Next.js'],
    evidence: [
      { label: 'GitHub', href: 'github/' },
      { label: 'Rennteam role', href: 'experience/#rennteam' },
      { label: 'Holter desktop app', href: 'projects/holter-monitor/' },
      { label: 'Fellowship apps', href: 'projects/pantry-tracker/' },
    ],
  },
  {
    area: 'Machine learning, vision and neuroimaging',
    level: 'Preprint, research attachment, coursework and guided training',
    skills: ['Neural-network ECG classification (2023 preprint)', 'Research context: brain-age estimation from MRI (A*STAR attachment)', 'scikit-learn and TensorFlow', 'OpenCV, MediaPipe, MiDaS', 'Edge AI on Jetson Nano (courses)'],
    evidence: [
      { label: 'ECG preprint', href: 'research/holter-ecg-preprint/' },
      { label: 'A*STAR brain-age research', href: 'research/astar-brain-age-mri/' },
      { label: 'Pose estimation', href: 'projects/pose-estimation/' },
    ],
  },
];
