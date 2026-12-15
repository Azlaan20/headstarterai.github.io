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
    start: '2026-10',
    end: null,
    place: 'Stuttgart, Germany',
    mode: 'Student team',
    kind: 'student-team',
    discipline: ['Simulation', 'Autonomous systems'],
    summary: 'Formula Student team role focused on offline simulation and vehicle modelling.',
    points: [
      'Develop repeatable Python and ROS workflows to compare simulation runs and analyse vehicle signals.',
      'Work with C++ simulation components and document test setups and results so teammates can reproduce and review them.',
    ],
    tools: ['Python', 'ROS 2', 'C++'],
    evidence: [{ label: 'Team-internal work is not published here', note: 'Details of the team’s software stay with the team.' }],
    featured: true,
  },
  {
    id: 'hiwi-stuttgart',
    title: 'Student Assistant (HiWi), Content Creation and Engineering Communication',
    org: 'University of Stuttgart',
    orgShort: 'University of Stuttgart',
    unit: 'Faculty 5, “Moderne E-Technik” outreach project',
    start: '2026-09',
    end: null,
    place: 'Stuttgart, Germany',
    mode: 'Part-time',
    kind: 'other',
    discipline: ['Technical communication'],
    summary: 'Turning electrical engineering topics into short stories for prospective B.Sc. students.',
    points: [
      'Develop scripts, interview questions and short-form video concepts for the faculty’s outreach project.',
      'Coordinate student participation and prepare video and podcast recordings with faculty staff and the production team.',
    ],
    tools: ['Scriptwriting', 'Video production planning'],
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
      'Built an AI-assisted flashcard app that generates study cards from text.',
      'Worked on the chat interface and message flow of a customer-support chatbot prototype.',
      'Used Git and documented local setup and deployment requirements.',
    ],
    tools: ['JavaScript', 'React', 'Next.js', 'Firebase', 'Git'],
  },
  {
    id: 'astar',
    title: 'SIPGA Research Intern',
    org: 'Bioinformatics Institute, A*STAR',
    orgShort: 'A*STAR BII',
    start: '2024-06',
    end: '2024-09',
    place: 'Singapore',
    mode: 'Funded research attachment, on-site',
    kind: 'research',
    discipline: ['Biomedical imaging', 'Research software'],
    summary:
      'Funded research attachment through the Singapore International Pre-Graduate Award (SIPGA), supervised by Dr Bhanu Prakash KN.',
    points: [
      'Supported a cardiac magnetic resonance imaging research project using Python and Linux.',
      'Prepared imaging data, checked processing outputs and documented the workflow for the team.',
      'Worked in Linux and Docker environments.',
    ],
    tools: ['Python', 'Linux', 'Docker'],
    evidence: [
      { label: 'SIPGA award letter and completion letter', note: 'Available on request. Not published because they contain reference numbers and stipend details.' },
      { label: 'NUST Certificate of Merit and High Achiever Medal for SIPGA selection, January 2025' },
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
