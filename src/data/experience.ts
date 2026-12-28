// Professional experience, newest first. Source: LinkedIn experience section
// (read December 2026) and the CV. "kind" separates the type of evidence so that
// pages can label it honestly.
export type Kind = 'research' | 'industry' | 'student-team' | 'software' | 'training' | 'other';

export interface Role {
  id: string;
  title: string;
  org: string;
  orgShort: string;
  unit?: string;
  start: string; // YYYY-MM
  end: string | null; // null = current
  place: string;
  mode: string;
  kind: Kind;
  discipline: string[];
  summary: string;
  points: string[];
  tools: string[];
  evidence?: { label: string; href?: string; note?: string }[];
  featured?: boolean;
}

export const roles: Role[] = [
  {
    id: 'rennteam',
    title: 'Autonomous Systems Student Team Member',
    org: 'Rennteam Uni Stuttgart e.V.',
    orgShort: 'Rennteam Stuttgart',
    unit: 'Formula Student Driverless',
    start: '2026-10',
    end: null,
    place: 'Stuttgart, Germany',
    mode: 'Student team',
    kind: 'student-team',
    discipline: ['Autonomous systems', 'State estimation', 'C++'],
    summary:
      'Developing a C++ learning algorithm that estimates how much acceleration, braking and cornering capability the driverless car can actually use, and adapts that estimate with bounded corrections from lap to lap.',
    points: [
      'Implementing the learning algorithm in C++: it compares observed vehicle-state measurements with the planned capability, section by section of the track, and learns bounded corrections over successive laps.',
      'Evaluating it in simulation, including which measurements are valid to learn from and how uncertain they are.',
      'Building ROS 2 diagnostics and safeguards that suspend learning when computing resources run short and recover automatically.',
      'In progress: integration with the team’s parameter estimation and with GGV-based velocity planning, plus documentation and repeatable tests.',
    ],
    tools: ['C++', 'ROS 2', 'Python', 'Simulation'],
    evidence: [
      { label: 'Status', note: 'Work in progress, evaluated in simulation only. Not yet validated on the car or on track. Team code and data stay internal.' },
    ],
    featured: true,
  },
  {
    id: 'hiwi-stuttgart',
    title: 'Student Assistant (HiWi), Content Creation and Engineering Communication',
    org: 'University of Stuttgart',
    orgShort: 'University of Stuttgart',
    unit: 'Faculty 5, “Moderne E-Technik” outreach project',
    start: '2026-10',
    end: '2026-12',
    place: 'Stuttgart, Germany',
    mode: 'Part-time',
    kind: 'other',
    discipline: ['Technical communication'],
    summary: 'Engineering communication, not a research role: turning electrical engineering topics into short stories for prospective B.Sc. students.',
    points: [
      'Fixed-term contract from 15 October to 31 December 2026; preparatory work from September 2026.',
      'Write scripts, interview questions and short-form video concepts for the faculty’s outreach project.',
      'Coordinate student participation and prepare video and podcast recordings with faculty staff and the production team.',
    ],
    tools: ['Scriptwriting', 'Interviews', 'Video and podcast preparation'],
  },
  {
    id: 'filder',
    title: 'Warehouse Worker (Klett assignment)',
    org: 'Filder-Personal GmbH',
    orgShort: 'Filder-Personal',
    start: '2026-06',
    end: '2026-07',
    place: 'Korb, Germany',
    mode: 'Temporary, full-time',
    kind: 'other',
    discipline: [],
    summary: 'Temporary full-time assignment at Klett’s book warehouse in Korb.',
    points: ['Stacked and palletised books during warehouse shifts.'],
    tools: [],
  },
  {
    id: 'epcl',
    title: 'Graduate Engineering Trainee',
    org: 'Engro Polymer & Chemicals Ltd',
    orgShort: 'Engro Polymer & Chemicals',
    start: '2025-07',
    end: '2026-02',
    place: 'Karachi, Pakistan',
    mode: 'Full-time, on-site',
    kind: 'industry',
    discipline: ['Power systems', 'Protection', 'Industrial automation'],
    summary: 'Electrical utilities and protection engineering in a continuous-process petrochemical plant.',
    points: [
      'Interpreted single-line diagrams and worked with engineers on generation, distribution, motor drives and protection relays.',
      'Prepared and tracked Management of Change cases and followed up on the control-room HVAC project.',
      'Built Power BI progress reports.',
      'Tracked commissioning actions for the effluent treatment plant and helped prepare handover documentation.',
    ],
    tools: ['Single-line diagrams', 'Protection relays', 'ABB 800xA (exposure)', 'Power BI'],
    evidence: [{ label: 'EPCL Spot Award, January 2026', note: 'For ETP commissioning and operational-readiness support.' }],
    featured: true,
  },
  {
    id: 'headstarter',
    title: 'Software Engineering Fellow',
    org: 'Headstarter AI',
    orgShort: 'Headstarter AI',
    start: '2024-07',
    end: '2024-09',
    place: 'Remote (New York, US)',
    mode: 'Fellowship',
    kind: 'software',
    discipline: ['Web software'],
    summary: 'Project-based software engineering fellowship.',
    points: [
      'Built PantryTracker, a Next.js and Firebase app for managing inventory.',
      'Built a flashcard app with account-specific Firestore libraries and keyboard controls for reviewing cards.',
      'Worked on the chat interface and message flow of a customer-support chatbot prototype.',
      'Used Git and documented local setup and deployment requirements.',
    ],
    tools: ['JavaScript', 'React', 'Next.js', 'Firebase', 'Git'],
  },
  {
    id: 'astar',
    title: 'SIPGA Research Intern, MRI-based brain-age estimation',
    org: 'Bioinformatics Institute (BII), A*STAR',
    orgShort: 'A*STAR BII',
    start: '2024-06',
    end: '2024-09',
    place: 'Singapore',
    mode: 'Funded research attachment, on-site',
    kind: 'research',
    discipline: ['Computational neuroimaging', 'Biomedical image analysis'],
    summary:
      'Funded research attachment through the Singapore International Pre-Graduate Award (SIPGA), supervised by Dr Bhanu Prakash KN. The research estimated brain age from patient brain MRI data.',
    points: [
      'Worked on brain-age estimation from patient brain MRI, as part of the institute’s computational neuroimaging and biomedical image-analysis work.',
      'Used Python in Linux and Docker environments.',
    ],
    tools: ['Python', 'Linux', 'Docker'],
    evidence: [
      { label: 'SIPGA award letter and completion letter', note: 'Available on request. Not published because they contain reference numbers and stipend details.' },
      { label: 'NUST Certificate of Merit and High Achiever Medal for SIPGA selection, January 2025' },
      { label: 'Confidentiality', note: 'No patient data, scans, code or unpublished results are shown.' },
    ],
    featured: true,
  },
  {
    id: 'codeclause',
    title: 'Artificial Intelligence Intern',
    org: 'CodeClause',
    orgShort: 'CodeClause',
    start: '2023-09',
    end: '2023-10',
    place: 'Remote',
    mode: 'Project-based internship',
    kind: 'training',
    discipline: ['Machine learning'],
    summary: 'Project-based AI internship with guided exercises.',
    points: ['Image-classification and spam-detection exercises, including mask detection, using Python, TensorFlow and OpenCV.'],
    tools: ['Python', 'TensorFlow', 'OpenCV'],
  },
  {
    id: 'codsoft',
    title: 'Artificial Intelligence Intern and Machine Learning Intern',
    org: 'CodSoft',
    orgShort: 'CodSoft',
    start: '2023-08',
    end: '2023-09',
    place: 'Remote',
    mode: 'Two project-based internships',
    kind: 'training',
    discipline: ['Machine learning'],
    summary: 'Two parallel project-based internships built on supplied datasets.',
    points: [
      'AI track: a rule-based chatbot, a movie recommendation exercise and a face-detection project.',
      'ML track: movie-genre and SMS-spam classification, customer churn and credit-card fraud prediction.',
    ],
    tools: ['Python', 'scikit-learn', 'TensorFlow', 'OpenCV'],
  },
  {
    id: 'yokogawa',
    title: 'Engineering Intern',
    org: 'Yokogawa',
    orgShort: 'Yokogawa Oman',
    start: '2023-07',
    end: '2023-09',
    place: 'Muscat, Oman',
    mode: 'Internship, hybrid',
    kind: 'industry',
    discipline: ['Industrial automation'],
    summary: 'Industrial automation internship at Yokogawa Oman.',
    points: [
      'Assignments covered distributed control systems (DCS), PLCs and SCADA.',
      'Studied how signals travel from field instruments through controllers to operator displays.',
    ],
    tools: ['DCS', 'PLC', 'SCADA'],
    featured: true,
  },
  {
    id: 'quantium',
    title: 'Data Analytics Virtual Experience Program',
    org: 'Quantium',
    orgShort: 'Quantium',
    start: '2023-07',
    end: '2023-08',
    place: 'Remote',
    mode: 'Virtual programme',
    kind: 'training',
    discipline: ['Data analysis'],
    summary: 'Simulated business analytics tasks.',
    points: ['Cleaned and explored structured datasets in Python and Jupyter, and summarised customer-behaviour patterns with visualisations.'],
    tools: ['Python', 'Jupyter', 'pandas'],
  },
];

export const kindLabel: Record<Kind, string> = {
  research: 'Research',
  industry: 'Industry',
  'student-team': 'Student team',
  software: 'Software',
  training: 'Training programme',
  other: 'Other work',
};
