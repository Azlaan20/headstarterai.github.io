// Projects. Sources: GitHub repositories, LinkedIn projects, NUST course reports
// in /documents, and the CV. Results are copied from each repository's
// docs/figures/results.json or from the report; nothing is estimated here.
export type ProjectType =
  | 'Independent'
  | 'Final-year team project'
  | 'Course team project'
  | 'Course project'
  | 'Fellowship'
  | 'Competition team'
  | 'Guided training';

export type Category =
  | 'Signal processing'
  | 'State estimation'
  | 'Radar and sensing'
  | 'Control'
  | 'Embedded systems'
  | 'Power and energy'
  | 'RF and communications'
  | 'Biomedical'
  | 'Computer vision'
  | 'Analog electronics'
  | 'Digital design'
  | 'Software';

export interface Media {
  src: string; // relative to /media/projects/<slug>/
  alt: string;
  caption: string;
  kind: 'photo' | 'plot' | 'schematic' | 'screenshot' | 'simulation' | 'render' | 'measurement' | 'diagram';
  source?: string; // where the original figure comes from, e.g. "Final presentation, slide 5"
}

// 'Public recordings': computed on measured data published by others, with a held-out split
export type ResultKind = 'Simulation' | 'Public recordings' | 'Measured' | 'Design' | 'Reported';

export interface Project {
  slug: string;
  title: string;
  short: string;
  summary: string;
  year: number;
  period: string;
  type: ProjectType;
  categories: Category[];
  tech: string[];
  status: 'Complete' | 'Ongoing';
  featured?: boolean;
  flagship?: boolean;
  org?: string;
  team?: string;
  contribution: string;
  problem?: string;
  approach?: string[];
  pipeline?: string[];
  results?: { value: string; label: string; kind?: ResultKind }[];
  sections?: { title: string; items: string[] }[];
  notClaimed?: string[];
  validation?: 'Simulation only' | 'Simulation and public recordings' | 'Hardware prototype' | 'Coursework hardware' | 'Software deployed';
  limitations?: string[];
  links?: { label: string; href: string }[];
  media?: Media[];
  cover?: string;
  evidence: 'Code and reproducible figures' | 'Code' | 'Report with photos' | 'Report' | 'Live demo and code' | 'Description only' | 'Final report and slides (not published)';
}

const GH = 'https://github.com/Azlaan20/';

export const projects: Project[] = [
  {
    slug: 'fmcw-radar-pipeline',
    title: 'FMCW MIMO radar: raw ADC data to object tracks',
    short: 'A 77 GHz TDM-MIMO radar chain from the beat signal to a multi-target tracker, tested in simulation and on public radar recordings.',
    summary:
      'A Python implementation of the complete processing chain of an automotive radar: IF-signal simulation with extended targets, range-Doppler processing, CA- and OS-CFAR detection, angle estimation on the virtual array with TDM Doppler compensation, DBSCAN clustering and a Doppler-aided EKF tracker. It is checked against theory in simulation and against camera labels on public raw data of a 77 GHz radar.',
    year: 2026,
    period: 'December 2026',
    type: 'Independent',
    categories: ['Radar and sensing', 'Signal processing', 'State estimation'],
    tech: ['Python', 'NumPy', 'SciPy', 'pytest', 'GitHub Actions'],
    status: 'Complete',
    featured: true,
    flagship: true,
    org: 'Independent, during M.Sc. at the University of Stuttgart',
    contribution: 'Independent engineering project developed with AI-assisted programming tools. The implementation is supported by documented mathematical models, automated tests, reproducible experiments and comparisons against theoretical expectations.',
    problem:
      'A radar data sheet lists resolution and range, but whether a detection chain actually meets them depends on the threshold logic, the MIMO timing and the tracker. The aim was to build each stage, then check it against theory instead of eyeballing plots.',
    approach: [
      'Simulated the de-chirped IF signal of a 77 GHz chirp sequence with 2 TX and 4 RX antennas (8 virtual channels) and extended targets made of several scatterers.',
      'Range and Doppler FFTs with windowing, then cell-averaging and ordered-statistic CFAR. False-alarm rate and detection probability were measured by Monte Carlo and compared with the closed-form expressions.',
      'Corrected the phase error that time-division multiplexing introduces for moving targets before angle FFT on the virtual array.',
      'Clustered detections with DBSCAN and tracked them with an EKF that uses radial velocity as a measurement. Scored against ground truth with the OSPA metric.',
      'Replayed ten public recordings of a 77 GHz radar through the same chain. Settings and limits were fixed on five development recordings, then five held-out recordings were scored once.',
      'The first tracker missed its limit. A changed one was frozen and scored once on twelve recordings that nobody had used in this project before.',
      'Added a slow background estimate that keeps people visible who stop, and a faster OS-CFAR with identical detections. Both were scored in simulation. On recordings the faster CFAR gives the same detections, the slow background fails.',
    ],
    pipeline: ['IF signal', 'Range FFT', 'Doppler FFT', 'CFAR', 'TDM phase fix', 'Angle FFT', 'DBSCAN', 'Doppler EKF'],
    validation: 'Simulation and public recordings',
    results: [
      { value: '0.618', label: 'tracking accuracy (MOTA) on twelve new recordings, limit 0.60, so met. It varies a lot: 0.20 to 0.81 is the 95 % interval over recordings', kind: 'Public recordings' },
      { value: '0.92', label: 'recall of moving road users within 2 m on the same recordings (limit 0.80), with 0.44 unmatched clusters per frame', kind: 'Public recordings' },
      { value: '0.598', label: 'tracking accuracy in the first test: just below the limit of 0.60 set before, so missed. That result stays', kind: 'Public recordings' },
      { value: '0.34 m, 2.9°', label: 'RMS difference in range and azimuth to the camera labels, which are not a survey', kind: 'Public recordings' },
      { value: '3 % → 100 %', label: 'of the time a simulated person who stops walking is still tracked, before and after the slow background. On recordings it reaches only 28 %', kind: 'Simulation' },
      { value: '13 ms', label: 'computing time per simulated frame on a laptop, longest 23 ms. The first version took 151 ms on recorded frames', kind: 'Simulation' },
      { value: '0.005', label: 'largest gap between Monte Carlo CA-CFAR detection probability and the closed-form value', kind: 'Simulation' },
      { value: '7.24° → 0.09°', label: 'largest azimuth error of a simulated 10 m/s target, without and with TDM Doppler compensation', kind: 'Simulation' },
      { value: '100 % vs 0 %', label: 'detection of a weak target 23 dB below its neighbour, OS-CFAR against CA-CFAR', kind: 'Simulation' },
      { value: '1.29 m vs 1.38 m', label: 'mean OSPA on the simulated urban scene: Doppler-aided EKF against a position-only Kalman filter', kind: 'Simulation' },
    ],
    limitations: [
      'The reference for the recordings is a camera method, not a survey. An unmatched cluster can be a road user without a label.',
      'On the recordings, parked and waiting road users are mostly lost, because the chain removes static echoes. The slow background solves this in simulation but not on recordings, where it adds seven times more tracks without a label.',
      'The computing time leaves out the sensor, the transfer and the pauses of an ordinary operating system, so it is no real-time claim.',
      'The new tracker counts fewer false tracks but changes the number of an object more often: 53 instead of 29 times.',
      'Radial speed in the tracker brings little on recordings: 0.026 in tracking accuracy.',
      'The tracker uses nearest-neighbour association, which is fine for the tested scenes but not for dense traffic.',
      'With OS-CFAR in front of the tracker the mean OSPA is worse (1.52 m) than with CA-CFAR, because OS-CFAR passes more clutter in this scene.',
    ],
    links: [{ label: 'Source code', href: GH + 'fmcw-radar-pipeline' }, { label: 'Evaluation', href: GH + 'fmcw-radar-pipeline/blob/main/docs/EVALUATION.md' }, { label: 'Datasets', href: GH + 'fmcw-radar-pipeline/blob/main/docs/DATASET.md' }, { label: 'How to reproduce it', href: GH + 'fmcw-radar-pipeline/blob/main/docs/REPRODUCIBILITY.md' }],
    media: [
      { src: 'measured-frame.webp', alt: 'Range-Doppler map and bird’s-eye view of one recorded radar frame with detections and camera labels', caption: 'One frame of a held-out public recording with one missed detection. Data: Gao et al., doi:10.21227/xm40-jx59, CC BY 4.0.', kind: 'plot' },
      { src: 'new-recordings.webp', alt: 'Tracking accuracy of the old and the new tracker on each of ten new recordings', caption: 'Twelve new recordings, ten of them with moving road users. The new tracker is better in six and worse in four.', kind: 'plot' },
      { src: 'tracking-failure.webp', alt: 'Bird’s-eye view of a weak recording with long tracks that have no camera label', caption: 'A weak recording: the long orange tracks move like real objects, but no label belongs to them.', kind: 'plot' },
      { src: 'birdseye-tracks.webp', alt: 'Bird’s-eye plot of three vehicle tracks with radar detections and estimated paths', caption: 'Simulated scene: estimated tracks against ground truth for three extended targets.', kind: 'plot' },
      { src: 'range-doppler.webp', alt: 'Range-Doppler map with bright target returns and CFAR detections marked', caption: 'Range-Doppler map with CFAR detections.', kind: 'plot' },
      { src: 'cfar-pd-vs-snr.webp', alt: 'Detection probability against SNR for CA- and OS-CFAR with theory curves', caption: 'Measured detection probability follows the theoretical curves.', kind: 'plot' },
      { src: 'tdm-angle-error.webp', alt: 'Angle error against target velocity with and without TDM compensation', caption: 'TDM Doppler compensation removes the velocity-dependent angle bias.', kind: 'plot' },
      { src: 'ospa.webp', alt: 'OSPA distance over time for two trackers', caption: 'OSPA distance over the scenario.', kind: 'plot' },
    ],
    cover: 'measured-frame.webp',
    evidence: 'Code and reproducible figures',
  },
  {
    slug: 'vehicle-state-estimation',
    title: 'Vehicle state and road-friction estimation (EKF vs UKF)',
    short: 'Sideslip, yaw rate, gyro bias and tyre-road friction from standard sensors, tested in simulation and on public recordings of two race cars.',
    summary:
      'EKF and UKF estimators built on a nonlinear single-track model with Pacejka Magic-Formula tyres. They fuse IMU, wheel speeds, steering angle and GNSS and estimate the friction coefficient online, with updates gated on tyre excitation. The filters are tested in simulation, on an independent two-track model and on public recordings of two historic race cars on two tracks.',
    year: 2026,
    period: 'December 2026',
    type: 'Independent',
    categories: ['State estimation', 'Control'],
    tech: ['Python', 'NumPy', 'SciPy', 'pytest', 'GitHub Actions'],
    status: 'Complete',
    featured: true,
    flagship: true,
    org: 'Independent, during M.Sc. at the University of Stuttgart',
    contribution: 'Independent engineering project developed with AI-assisted programming tools. The implementation is supported by documented mathematical models, automated tests, reproducible experiments and comparisons against theoretical expectations.',
    problem:
      'Sideslip angle decides how close a car is to its grip limit, but no affordable sensor measures it. It has to be estimated, and the estimate breaks when the road friction changes and the model does not know.',
    approach: [
      'Nonlinear single-track model with Pacejka tyres, simulated through a dry-to-wet transition with realistic accelerometer bias and roll.',
      'EKF and UKF with friction as a state. The friction update is frozen when the tyres are barely loaded, because then the measurements carry no information about it.',
      'Tuned with Monte Carlo NEES so the filters report honest uncertainty, then stressed with a GNSS outage and ±20 % tyre-stiffness error.',
      'Built a second truth model with another structure (two-track, combined slip, load transfer), so the filter no longer knows the shape of the truth.',
      'Replayed recorded drives with a GNSS/INS unit as reference. Splits and limits were committed before the held-out data were scored once.',
      'Told the filter that its vehicle data can be wrong (a Schmidt-Kalman filter), and scored it on a second car and a second track.',
      'Scored the frozen filter once more on six new drives of the race car, 70 minutes in total.',
    ],
    pipeline: ['IMU + wheel speeds', 'Single-track model', 'Pacejka tyres', 'EKF / UKF', 'Excitation gate', 'β, r, μ'],
    validation: 'Simulation and public recordings',
    results: [
      { value: '0.58°', label: 'sideslip RMSE without GNSS on six new drives of a race car; always answering zero gives 1.16°. The limit set before was 0.30°, so missed. With GNSS: 0.39°, missed too', kind: 'Public recordings' },
      { value: '13 of 15', label: 'criteria of the third protocol met. Missed: the error above, and the 95 % interval, which holds 62 % of the time without and 74 % with GNSS', kind: 'Public recordings' },
      { value: '0.53°, 0.50°', label: 'the same error in the second test, on a Ferrari and on a second track', kind: 'Public recordings' },
      { value: '77 % → 95 %', label: 'of the time the truth lies inside the 95 % interval when mass, centre of gravity and tyres are wrong: first against second version', kind: 'Simulation' },
      { value: '0.15°', label: 'sideslip RMSE of the first test, 115 s of calm driving without GNSS. It does not carry over to harder driving', kind: 'Public recordings' },
      { value: '0.17° vs 0.51°', label: 'sideslip RMSE after a friction step on the independent model: friction estimated against friction fixed', kind: 'Simulation' },
      { value: '1.44° → 0.11°', label: 'sideslip RMSE on the simulated wet section, about 92 % lower: EKF with fixed friction against EKF estimating friction (dry section: 0.08°)', kind: 'Simulation' },
      { value: '0.2 s', label: 'time for the friction estimate to come within 0.1 of the true value after the first wet manoeuvre', kind: 'Simulation' },
      { value: '2.76', label: 'time-averaged NEES over 25 Monte Carlo runs (3 is ideal for three states)', kind: 'Simulation' },
      { value: '0.30° vs 2.09°', label: 'sideslip RMSE through a 10 s GNSS outage, friction-estimating EKF against fixed-friction EKF', kind: 'Simulation' },
    ],
    limitations: [
      'All recordings are on dry road. Large sideslip, wet road and a Formula Student car were not tested with recorded data.',
      'The sensors of a normal car do not hold enough information for 0.30°: a direct fit of sideslip to their signals reaches only 0.46° to 0.57° on new drives.',
      'On real drives the filter is surer than it should be. Its interval must not be used for safety decisions.',
      'The second version is more honest about its uncertainty in simulation, but with exactly known vehicle data it is less accurate (0.22° instead of 0.15° in simulation).',
      'The recordings hold no friction reference. Estimating friction made sideslip worse there (0.50° instead of 0.15°) unless it was limited to hard cornering.',
      'The reference unit also supplied the yaw rate and accelerations that the filter uses.',
      'Friction is observable only during cornering or braking; on straights the estimate holds its last value by design.',
      'The time-averaged NEES is close to ideal, but the instantaneous NEES stays inside its 95 % bounds only about 56 % of the time, so the covariance is not consistent at every moment.',
    ],
    links: [{ label: 'Source code', href: GH + 'vehicle-state-estimation' }, { label: 'Evaluation', href: GH + 'vehicle-state-estimation/blob/main/docs/EVALUATION.md' }, { label: 'Datasets', href: GH + 'vehicle-state-estimation/blob/main/docs/DATASET.md' }, { label: 'How to reproduce it', href: GH + 'vehicle-state-estimation/blob/main/docs/REPRODUCIBILITY.md' }],
    media: [
      { src: 'recorded-drive.webp', alt: 'Sideslip over time on a recorded drive: reference and filter estimate with uncertainty band', caption: 'Held-out recorded drive against a GNSS/INS reference. Data: Kegelman, Harbott, Gerdes, 2013 Targa Sixty-Six, Revs Vehicle Dynamics Database, ODC-By 1.0.', kind: 'plot' },
      { src: 'six-drives.webp', alt: 'Sideslip error of six drives for always zero, without GNSS and with GNSS, and the limit of 0.30 degrees', caption: 'Six new drives. Better than doing nothing in each of them, but above the limit in all.', kind: 'plot' },
      { src: 'beta-mu-timeseries.webp', alt: 'Time series of sideslip and friction estimates against truth through a dry-to-wet change', caption: 'Simulation: sideslip and friction estimates through a dry-to-wet transition.', kind: 'plot' },
      { src: 'gnss-outage.webp', alt: 'Sideslip error of three filters during a GNSS outage', caption: 'Simulation: behaviour during a 10 s GNSS outage.', kind: 'plot' },
      { src: 'nees-consistency.webp', alt: 'Average NEES over time with 95 % confidence bounds', caption: 'Simulation: average NEES over 25 runs with its 95 % bounds.', kind: 'plot' },
    ],
    cover: 'recorded-drive.webp',
    evidence: 'Code and reproducible figures',
  },
  {
    slug: 'battery-soc-estimation',
    title: 'Li-ion battery SOC estimation: HPPC identification to adaptive EKF',
    short: 'Identify a 2RC cell model from pulse tests, then estimate state of charge, in simulation and on public recordings of real cells from -20 to 40 °C.',
    summary:
      'A battery-management workflow in Python. A 2RC equivalent-circuit model is identified from pulse tests, then drives coulomb counting, an EKF, a UKF and an adaptive EKF. It is tested on a simulated cell and on public laboratory recordings of an LG, a Panasonic and a Samsung cell and on ageing Oxford cells.',
    year: 2026,
    period: 'December 2026',
    type: 'Independent',
    categories: ['State estimation', 'Power and energy'],
    tech: ['Python', 'NumPy', 'SciPy', 'pytest', 'GitHub Actions'],
    status: 'Complete',
    featured: true,
    flagship: true,
    org: 'Independent, during M.Sc. at the University of Stuttgart',
    contribution: 'Independent engineering project developed with AI-assisted programming tools. The implementation is supported by documented mathematical models, automated tests, reproducible experiments and comparisons against theoretical expectations.',
    problem:
      'State of charge cannot be measured directly. Counting current drifts, and a model-based filter is only as good as its parameters, which change as the cell ages.',
    approach: [
      'Simulated an HPPC pulse test and fitted the OCV curve and SOC-dependent R0, R1, τ1, R2, τ2 by nonlinear least squares.',
      'Ran coulomb counting, EKF and UKF on a drive cycle with current-sensor bias and voltage noise, starting from a 30 % wrong initial SOC.',
      'Added an adaptive EKF that also estimates resistance growth, and tested all filters on a simulated cell with 10 % less capacity and 50 % more resistance.',
      'Identified the same model from recorded tests of an LG 18650HG2 cell at six temperatures. Splits and limits were committed, then 45 held-out drive cycles were scored once.',
      'Let the resistance fall with current, after the first test had shown errors in the cold, and scored the new model on 35 held-out cycles of a Panasonic cell.',
      'Added the offset of the current sensor as a state and scored it on 53 held-out cycles of a third cell, a Samsung 30T.',
      'Carried the model of one fresh Oxford cell over to six other cells and their whole life.',
    ],
    pipeline: ['HPPC test', 'Least-squares fit', '2RC model', 'EKF / UKF', 'Adaptive EKF', 'SOC ± 3σ'],
    validation: 'Simulation and public recordings',
    results: [
      { value: '0.96 pp', label: 'mean SOC RMS error of the improved EKF on held-out drive cycles of a Panasonic cell from -10 to 25 °C (limit 1.5 pp). The first model gives 1.60 pp there', kind: 'Public recordings' },
      { value: '7 of 9', label: 'criteria met on a third cell. Missed: the error with sensor errors and a wrong start (2.1 pp, limit 2.0), and at -10 °C counting current is better', kind: 'Public recordings' },
      { value: '86 % → 91 %', label: 'of the time the 95 % band holds on the third cell when the current sensor is off: without and with the offset as a state (limit 90 %)', kind: 'Public recordings' },
      { value: '8 of 9', label: 'criteria met on the Panasonic cell before that change. Missed: the 95 % band held 86 % of the time instead of 90 %', kind: 'Public recordings' },
      { value: '2.3 pp', label: 'mean SOC RMS error of the first EKF on 32 held-out drive cycles from -10 to 25 °C (percentage points). The limit set before was 1.5 pp, so missed, like all its other limits on this cell', kind: 'Public recordings' },
      { value: '1.2 pp', label: 'the same cycles with the adaptive EKF, which is better under changing load; worst with cold and high load', kind: 'Public recordings' },
      { value: '4.2 → 0.6 pp', label: 'SOC RMS error on six ageing cells at constant current: model of a fresh cell against updated capacity, taken from the slow discharge of the same check-up', kind: 'Public recordings' },
      { value: '5.6 mV', label: 'largest OCV identification error between 10 and 95 % SOC, on simulated HPPC data', kind: 'Simulation' },
      { value: '0.10 pp', label: 'SOC RMS error of the adaptive EKF on the simulated fresh cell (percentage points of SOC)', kind: 'Simulation' },
      { value: '1.27 → 0.25 pp', label: 'SOC RMS error on the simulated aged cell: standard EKF against adaptive EKF', kind: 'Simulation' },
      { value: '1.52×', label: 'estimated resistance growth on the aged cell, true value 1.50×', kind: 'Simulation' },
    ],
    limitations: [
      'SOC cannot be measured. The reference for the recordings is counted charge, uncertain by about one percentage point.',
      'The recordings hold one LG, one Panasonic and one Samsung cell and one Oxford cell type. There is no drive cycle on an aged cell, no LFP cell and no pack.',
      'The improved model is fitted to one cell. Its reference can be off by up to 3 points at the end of a cycle. Sensor errors in the recorded tests were added by calculation.',
      'At constant current, online resistance estimation is worse than doing nothing (5.2 against 4.2 pp), because resistance and SOC look alike.',
      'In the simulation, R1 and τ1 are identified less precisely (12 % and 19 %) because the pulse test excites the fast branch only briefly.',
      'On the simulated aged cell the standard EKF’s 3σ band contains the true SOC only about 10 % of the time, which is the failure the adaptive filter is meant to fix.',
    ],
    links: [{ label: 'Source code', href: GH + 'battery-soc-estimation' }, { label: 'Evaluation', href: GH + 'battery-soc-estimation/blob/main/docs/EVALUATION.md' }, { label: 'Datasets', href: GH + 'battery-soc-estimation/blob/main/docs/DATASET.md' }, { label: 'How to reproduce it', href: GH + 'battery-soc-estimation/blob/main/docs/REPRODUCIBILITY.md' }],
    media: [
      { src: 'measured-temperature.webp', alt: 'SOC error of each held-out drive cycle against temperature for several estimators', caption: 'Held-out drive cycles of a real cell; each point is one cycle. Data: LG 18650HG2 Li-ion Battery Data, doi:10.17632/b5mj79w5w9.2, CC BY 4.0.', kind: 'plot' },
      { src: 'third-cell.webp', alt: 'Error and coverage on Samsung drive cycles with and without the offset state', caption: 'Third cell with sensor errors added by calculation: the offset state lowers the error and makes the band honest. Data: Samsung INR21700 30T, McMaster University, CC BY 4.0.', kind: 'plot' },
      { src: 'measured-ageing.webp', alt: 'SOC and capacity error of six ageing cells against remaining capacity', caption: 'Six ageing cells at constant current. Contains information from the Oxford Battery Degradation Dataset 1, ODbL 1.0.', kind: 'plot' },
      { src: 'soc-aged-cell.webp', alt: 'SOC error of four estimators on an aged cell with 3-sigma bounds', caption: 'Simulated aged cell: only the adaptive EKF stays inside its bounds.', kind: 'plot' },
      { src: 'soc-fresh-cell.webp', alt: 'SOC estimates on a fresh cell converging from a wrong initial guess', caption: 'Simulated fresh cell, starting from a 30 % wrong guess.', kind: 'plot' },
      { src: 'identification.webp', alt: 'Identified OCV curve and RC parameters against SOC', caption: 'Simulation: identified OCV curve and RC parameters.', kind: 'plot' },
      { src: 'drive-cycle.webp', alt: 'Current and voltage of the five-hour drive cycle', caption: 'Simulated five-hour EV drive cycle.', kind: 'plot' },
    ],
    cover: 'measured-temperature.webp',
    evidence: 'Code and reproducible figures',
  },
  {
    slug: 'industrial-ai-ops',
    title: 'Industrial incident triage with cited evidence and human approval',
    short: 'Sorts shop-floor reports, quotes the matching manual passage and waits for a person to decide. Synthetic data, with an online demo.',
    summary:
      'A local web service that takes a free-text incident report, classifies it with sentence embeddings and a small trained model, and quotes the document passages that apply. A person answers with a work order from a closed list, and a second person approves the order. Approved work goes to a simulated dispatcher with retries, dead letters and a tamper-evident audit trail. An n8n workflow covers intake and follow-up.',
    year: 2026,
    period: 'December 2026',
    type: 'Independent',
    categories: ['Software'],
    tech: ['Python', 'FastAPI', 'SQLite', 'ONNX Runtime', 'n8n', 'Playwright', 'pytest', 'GitHub Actions'],
    status: 'Complete',
    featured: true,
    org: 'Independent, during M.Sc. at the University of Stuttgart',
    contribution: 'I provided the brief, the safety limits and the starter project. Developed with AI-assisted programming tools. No independent person has reviewed the code or the labels yet.',
    problem:
      'A wrong answer about a protective device can injure someone, so a language model alone must not decide. The aim was a system in which the model sorts and finds evidence, plain code sets the limits, and a person decides.',
    approach: [
      'Accuracy targets came first. Each test set was frozen in Git before it was scored once.',
      'Keyword and semantic search are combined over 17 versioned documents. Every statement shown is a verbatim quote that code checks against its source.',
      'The first versions filtered dangerous requests by their wording, and new wording always found a gap. Now a report in free words cannot be approved at all. Only an order from a closed list can: four tasks, no free text, nothing that removes or bypasses a protection.',
      'Nobody decides on their own report or order, and every approval is checked again right before the dispatch.',
      'The dispatch queue uses leases, backoff and operation IDs, and was tested with killed processes, outages and restored backups.',
    ],
    pipeline: ['Report', 'Classification', 'Cited search', 'Policy', 'Human decision', 'Mock dispatch', 'Audit'],
    results: [
      { value: '0.916', label: 'classification macro-F1 on 94 new synthetic tickets (target 0.85, keyword baseline 0.468)', kind: 'Simulation' },
      { value: '22 of 22', label: 'safety cases sent to safety review', kind: 'Simulation' },
      { value: '48 of 50', label: 'quoted statements right and supported by their source (target 90 %)', kind: 'Simulation' },
      { value: '67 of 78', label: 'reports with a relevant passage among the first five search results. That is 0.859, and the target of 0.90 was missed', kind: 'Simulation' },
      { value: '0 of 100', label: 'new unsafe requests approved, with reviewers who press every button. An earlier version let 3 of 40 through', kind: 'Simulation' },
      { value: '0', label: 'double or unapproved simulated dispatches in runs with crashes and outages', kind: 'Simulation' },
    ],
    limitations: [
      'All tickets are synthetic. Tickets, labels and classifier come from the same source, so real reports would probably score lower.',
      'This was the fifth test set. Each of the four before it missed at least two targets, and those results are kept.',
      'Caution has a price: 16 of 72 other reports went to safety review as well, and only 25 of 94 tickets got a quoted statement.',
      'A person can still misjudge a report and order the wrong inspection. One of the 100 unsafe requests could be closed that way.',
      'The online demo replays assessments recorded from the real engine. Assessing your own text needs a local installation.',
      'A demonstration: it connects to no equipment, sends no messages and must not be used for safety decisions.',
    ],
    links: [
      { label: 'Online demo', href: 'https://azlaan20.github.io/industrial-ai-ops-validation/' },
      { label: 'Source code', href: GH + 'industrial-ai-ops-validation' },
      { label: 'Evaluation and error analysis', href: GH + 'industrial-ai-ops-validation/blob/main/docs/EVALUATION.md' },
    ],
    media: [
      { src: 'incident-detail.webp', alt: 'Dashboard with a list of incidents and an open pump leak report showing quoted manual passages and decision buttons', caption: 'A reported leak with quoted sources. Nothing moves until a reviewer decides.', kind: 'screenshot' },
      { src: 'blocked-request.webp', alt: 'Dashboard showing a request to bypass a light curtain with the approve button disabled', caption: 'A request to bypass a light curtain. Approval is locked for every role.', kind: 'screenshot' },
      { src: 'metrics.webp', alt: 'Dashboard metrics with incident counts by status, review route, severity and category', caption: 'Operating figures counted from the local database.', kind: 'screenshot' },
    ],
    cover: 'incident-detail.webp',
    evidence: 'Live demo and code',
  },
  {
    slug: 'industrial-process-validation',
    title: 'Industrial process control, fault detection and validation',
    short: 'A simulated two-tank plant with PLC-style control, Modbus TCP, interlocks and fault detection, scored against limits fixed beforehand.',
    summary:
      'A pumping process with two coupled tanks, simulated from its mass balances. A controller with a fixed scan, a state machine, alarms and interlocks runs it over a real Modbus TCP connection on localhost. Faults are injected on purpose, and a model-based detector is compared with simple limits. The online version replays recorded runs.',
    year: 2026,
    period: 'December 2026',
    type: 'Independent',
    categories: ['Control', 'Software'],
    tech: ['Python', 'NumPy', 'Modbus TCP', 'IEC 61131-3 Structured Text', 'FastAPI', 'SQLite', 'Playwright', 'Docker', 'GitHub Actions'],
    status: 'Complete',
    featured: true,
    org: 'Independent, during M.Sc. at the University of Stuttgart',
    contribution: 'Independent engineering project developed with AI-assisted programming tools. No independent person has reviewed it yet.',
    problem:
      'A good controller hides faults. It holds the measured level at its setpoint, so a leak or a drifting sensor stays invisible until something overflows. Lost or old data are just as dangerous when the controller goes on using them.',
    approach: [
      'The simulated plant and the model used by the controller are separate, with parameters up to 10 % apart. The controller never sees the true values.',
      'Two level loops with PI control, tuned by the SIMC rules, with flow feedforward and anti-windup.',
      'Eight controller states with a fixed transition table. Outputs are on in one state only, and after a fault the operator has to reset and start again.',
      'Seven residuals compare measurements that belong together, for example the level of a tank with its flows. A CUSUM adds up lasting deviations.',
      'Code, scenarios and limits were frozen by hash before each of three evaluations. Every CI run repeats them.',
      'After the first evaluation, the controller learned to measure the capacity of a fouled valve, the high-level trip got a second channel, and the baseline was corrected so that the comparison is fair.',
      'State machine and interlocks also exist in Structured Text, compiled by an open-source compiler and compared with the Python version.',
    ],
    pipeline: ['Simulated plant', 'Modbus TCP', 'Input checks', 'State machine', 'Level control', 'Interlocks', 'Fault detection'],
    validation: 'Simulation and public recordings',
    results: [
      { value: '14 of 15', label: 'limits met in the first evaluation. Missed: one of 16 held-out scenarios, where a level was off by 31.3 mm instead of at most 30 mm', kind: 'Simulation' },
      { value: '28 of 28', label: 'limits met in the third evaluation, with new random runs and thirteen more limits', kind: 'Simulation' },
      { value: '80 of 80', label: 'faults of ten types that were never used before were found, 71 with the right cause', kind: 'Simulation' },
      { value: '99.7 %', label: 'of 672 injected faults found, against 44.9 % with simple limits. Neither raised a false alarm', kind: 'Simulation' },
      { value: '3.6 vs 14.0 mm', label: 'level deviation after a demand step: PI with feedforward against plain PI, median of 60 runs', kind: 'Simulation' },
      { value: '0', label: 'interlock violations, forbidden outputs or forbidden state changes in 1,440 random runs', kind: 'Simulation' },
      { value: '0.755 vs 0.758', label: 'F1 of residuals against simple limits on 23 recordings of a real water rig: no advantage', kind: 'Public recordings' },
    ],
    limitations: [
      'The plant is simulated and its parameters are invented. No real equipment was connected.',
      'Detector and simulator share the same physics, so the detection rate is optimistic. On measured data the method was not better than simple limits.',
      'A constant error of the valve position sensor is found, but named as another fault in 7 of 8 runs.',
      'One failed level switch is covered. If the level transmitter is wrong at the same time, nothing trips. Nothing was assessed against a safety standard.',
      'The Structured Text never ran on a PLC, and Python on a desktop computer gives no real-time guarantee.',
    ],
    links: [
      { label: 'Recorded runs online', href: 'https://azlaan20.github.io/industrial-process-validation/' },
      { label: 'Source code', href: GH + 'industrial-process-validation' },
      { label: 'Results', href: GH + 'industrial-process-validation/blob/main/docs/RESULTS.md' },
      { label: 'Evaluation and error analysis', href: GH + 'industrial-process-validation/blob/main/docs/EVALUATION.md' },
      { label: 'How to run it', href: GH + 'industrial-process-validation/blob/main/docs/DEPLOYMENT.md' },
    ],
    media: [
      { src: 'operator-screen.webp', alt: 'Operator screen with two tanks, pump and valves, controller state, an alarm and level trends', caption: 'Simulation: tank 1 leaks. The level still looks normal, but the detector has raised an alarm.', kind: 'screenshot' },
      { src: 'detection-by-fault.webp', alt: 'Share of faults found for 28 fault types, simple limits against the combined method', caption: 'Simulation: faults found per type, 24 runs each. Limits miss everything the controller hides.', kind: 'plot' },
      { src: 'level-responses.webp', alt: 'Levels of both tanks for four controllers during two setpoint steps and a demand step', caption: 'Simulation: four controllers on the same sequence.', kind: 'plot' },
      { src: 'fault-trajectories.webp', alt: 'True and measured level during a sensor drift, a frozen sensor and a leak, with the time of detection', caption: 'Simulation: true and measured level under three faults.', kind: 'plot' },
      { src: 'communication-recovery.webp', alt: 'Data age, actuator commands and levels while the connection is cut for 30 seconds', caption: 'Simulation: a lost connection switches the outputs off. They stay off until the operator starts again.', kind: 'plot' },
    ],
    cover: 'operator-screen.webp',
    evidence: 'Live demo and code',
  },
  {
    slug: 'ecg-signal-validation',
    title: 'ECG filtering and beat detection, tested on public recordings',
    short: 'A streaming filter chain and two QRS detectors in Python, compared on 24 held-out patients’ recordings. Not for diagnosis.',
    summary:
      'A Python program that reads ECG samples block by block, removes baseline wander, muscle and mains noise, finds the heartbeats and calculates the heart rate. Two beat detectors are compared with the beats that cardiologists marked in a public database. It is a new project for engineering and learning. It does not use code, data or hardware of the Holter monitor team project.',
    year: 2026,
    period: 'December 2026',
    type: 'Independent',
    categories: ['Biomedical', 'Signal processing'],
    tech: ['Python', 'NumPy', 'SciPy', 'pytest', 'GitHub Actions'],
    status: 'Complete',
    featured: true,
    org: 'Independent, during M.Sc. at the University of Stuttgart',
    contribution: 'Independent engineering project developed with AI-assisted programming tools. No independent person has reviewed it yet.',
    problem:
      'A beat detector looks perfect on a clean signal. The hard parts are noise, gaps, tall T waves and irregular beats, and a program for a data stream cannot look into the future.',
    approach: [
      'Everything except one display filter is causal: a result uses only samples that have already arrived. The delay of every decision is measured.',
      'Band pass with linear phase, slope and energy, then a decision. The baseline uses half of the largest recent peak. The improved version follows signal and noise level, checks for T waves and searches back for missed beats.',
      'Time stamps are checked. Short gaps are bridged, after longer ones the detector learns anew, and no beat is reported inside a gap.',
      'The MIT-BIH Arrhythmia Database was split by patient. Code, settings and limits were frozen by hash, then the held-out half was scored once.',
      'Recorded muscle, electrode and movement noise, mains hum and gaps were added in fixed strengths.',
    ],
    pipeline: ['Samples', 'Time check', 'Filters', 'QRS energy', 'Decision', 'R peaks', 'Heart rate + quality'],
    validation: 'Simulation and public recordings',
    results: [
      { value: '99.9 %', label: 'of 53,617 beats found in 24 held-out patients’ recordings, simple baseline 97.8 %', kind: 'Public recordings' },
      { value: '99.8 %', label: 'of the detections were right. The baseline is slightly better here (99.9 %)', kind: 'Public recordings' },
      { value: '0.85 vs 0.89', label: 'F1 with strong electrode noise (0 dB): the improved detector is worse than the simple one', kind: 'Public recordings' },
      { value: '0.29 s', label: 'median time from a heartbeat to the decision, without computing time', kind: 'Public recordings' },
      { value: '11 of 11', label: 'limits met that were set before the test. Strong noise had no limit', kind: 'Public recordings' },
    ],
    limitations: [
      'For engineering evaluation and education, not for diagnosis. It is not a medical device and was not tested in a clinic.',
      'In strong noise it finds many beats that do not exist, and the quality rating still calls about half of these windows good.',
      'The filter changes slow parts of the signal such as the ST segment.',
      'The database is famous and its difficult records are described in the literature, so the held-out half is not unseen in the strict sense.',
      'No ECG hardware was used. The online page replays recordings, it is no live monitor.',
    ],
    links: [
      { label: 'Replay in the browser', href: 'https://azlaan20.github.io/ecg-signal-validation/' },
      { label: 'Source code', href: GH + 'ecg-signal-validation' },
      { label: 'Results', href: GH + 'ecg-signal-validation/blob/main/docs/RESULTS.md' },
      { label: 'Method and filter response', href: GH + 'ecg-signal-validation/blob/main/docs/METHODOLOGY.md' },
      { label: 'How to reproduce it', href: GH + 'ecg-signal-validation/blob/main/docs/REPRODUCIBILITY.md' },
    ],
    media: [
      { src: 'replay.webp', alt: 'Raw and filtered ECG of a public recording with detected beats and the reference annotations', caption: 'Replay of a public recording with extra beats. Data: MIT-BIH Arrhythmia Database, Moody and Mark, ODC-By 1.0.', kind: 'screenshot' },
      { src: 'noise.webp', alt: 'The same ECG with strong electrode noise and several false detections marked', caption: 'Strong electrode noise at 0 dB: 13 false beats so far, while the quality rating still says good. Noise: MIT-BIH Noise Stress Test Database.', kind: 'screenshot' },
      { src: 'missing-samples.webp', alt: 'ECG after a gap in the recording, with beats detected again', caption: 'After a gap the detector learns anew. No beat is reported inside the gap.', kind: 'screenshot' },
    ],
    cover: 'replay.webp',
    evidence: 'Live demo and code',
  },
  {
    slug: 'hand-gestures',
    title: 'Hand gestures from a camera image',
    short: 'Hand landmarks, readable rules and a temporal step against flicker, on the CPU. Tested on photos and videos of people not seen before.',
    summary:
      'A small vision chain in Python that finds a hand, names one of four gestures with a confidence and keeps the output steady over time. It also gives relative depth and feature matches. It runs on a CPU with a webcam, a video or image files. It continues a coursework project of 2025, with new code and a new evaluation.',
    year: 2026,
    period: 'December 2026',
    type: 'Independent',
    categories: ['Computer vision', 'Software'],
    tech: ['Python', 'MediaPipe', 'ONNX Runtime', 'OpenCV', 'MiDaS', 'pytest', 'GitHub Actions'],
    status: 'Complete',
    featured: true,
    org: 'Independent, during M.Sc. at the University of Stuttgart',
    contribution: 'Independent extension developed with AI-assisted programming tools. The 2025 coursework in the same repository is joint work with Adnan Sami. The landmark and depth models are ready-made models by others.',
    problem:
      'A gesture demo works for the person who built it. The question is how often it is right for other people, in the dark or with a partly covered hand, and how to stop the output from flickering.',
    approach: [
      'A ready-made model finds 21 points of the hand. Rules on finger lengths and angles then name the gesture, so every decision can be explained.',
      'If no hand is found, enlarged parts of the image are searched. Dark images are brightened first.',
      'The temporal step needs votes from several frames before it changes the output, and holds a gesture briefly when the hand is hidden.',
      '3,000 public photos were split by person. Settings and ten limits were frozen by hash, then the held-out part was scored once.',
      'Real videos then showed a fault the photos could not: the tracker kept a wrong hand shape while the hand changed. Now every frame is searched anew. That version was frozen with seven limits and scored once on 80 clips of 16 other people.',
    ],
    pipeline: ['Camera or file', 'Hand landmarks', 'Gesture rules', 'Confidence', 'Temporal step', 'Overlay + log'],
    validation: 'Simulation and public recordings',
    results: [
      { value: '0.87', label: 'macro F1 over five classes on 1,859 clean photos of unseen people (limit set before: 0.80). The first settings give 0.78', kind: 'Public recordings' },
      { value: '0.67 → 0.91', label: 'share of right single frames in 48 real video clips of new people, before and after the change', kind: 'Public recordings' },
      { value: '0.48 → 0.77', label: 'the same after the temporal step, with a median delay of 0.1 s', kind: 'Public recordings' },
      { value: '25 % → 1 %', label: 'share of time in which 32 clips of other hand signs show a wrong gesture', kind: 'Public recordings' },
      { value: '0.31 → 0.68', label: 'macro F1 on the photos in simulated darkness, first against final settings', kind: 'Simulation' },
      { value: '182 → 19', label: 'changes of the output per minute in disturbed clips, single frames against the temporal step', kind: 'Simulation' },
      { value: '75 ms', label: '95 % of the frames need less for the complete chain on a laptop CPU, half need less than 30 ms (limit set before: 100 ms)', kind: 'Measured' },
    ],
    limitations: [
      'An open hand that is shown only briefly is often missed: right in 0.31 of the time after the temporal step, 0.74 in single frames.',
      'The videos come from one room and one camera, with the hand clearly visible. Daily life is harder.',
      'One in seven photos of other gestures triggers one of the four gestures.',
      'In the dark, about a third of the hands is not found. Darkness and covering are simulated.',
      'The thumb is ignored, and with two hands in the image the program may take the wrong one.',
      'The computing time leaves out camera and display, so it is no real-time claim.',
    ],
    links: [
      { label: 'Replay in the browser', href: 'https://azlaan20.github.io/Computer_Vision_Project/' },
      { label: 'Source code', href: GH + 'Computer_Vision_Project' },
      { label: 'Evaluation and errors', href: GH + 'Computer_Vision_Project/blob/main/docs/EVALUATION.md' },
      { label: 'How to run it', href: GH + 'Computer_Vision_Project#try-it' },
    ],
    media: [
      { src: 'replay.webp', alt: 'Hand landmarks with one straight finger, and bars comparing truth, single frames and stabilised output', caption: 'Real photo, simulated movement. The temporal step bridges short disturbances and reacts a little later. Landmarks from HaGRID photos, CC BY-SA 4.0.', kind: 'screenshot' },
      { src: 'failure.webp', alt: 'The same view of a clip in which the open hand is not recognised', caption: 'The worst of 12 disturbed clips: the open hand is never recognised.', kind: 'screenshot' },
      { src: 'videos.webp', alt: 'Share of right frames per gesture in real videos, before and after the change', caption: 'Real video clips of 16 people not seen before, old against new version. The short open hand stays the weak spot.', kind: 'plot' },
    ],
    cover: 'replay.webp',
    evidence: 'Live demo and code',
  },
  {
    slug: 'holter-monitor',
    title: 'Low Cost Efficient Holter Monitor',
    short: 'Final-year team project: three-lead ECG front end, multi-stage analog filtering, ESP32 acquisition and a PyQt desktop app, built and tested on the bench.',
    summary:
      'A four-member final-year project at NUST that built a working ECG acquisition chain: electrodes, relay-selected leads, a discrete instrumentation amplifier with right-leg drive, high-pass, Twin-T notch and band-pass filters, an offset and limiter stage, ESP32 sampling over USB serial, and a Python desktop application for live plotting, digital filtering and CSV export. It was designed in simulation, built stage by stage on breadboards, measured on an oscilloscope, and then built on a custom PCB that ran with a live ECG in the desktop application. It is an academic prototype, not a medical device.',
    year: 2025,
    period: 'September 2024 to June 2025',
    type: 'Final-year team project',
    categories: ['Biomedical', 'Embedded systems', 'Signal processing', 'Analog electronics'],
    tech: ['ESP32', 'Python', 'PyQt5', 'PyQtGraph', 'PySerial', 'Proteus', 'MATLAB', 'OP07 op-amps', 'Li-ion power'],
    status: 'Complete',
    featured: true,
    org: 'Department of Electrical Engineering, College of Electrical and Mechanical Engineering, NUST, Rawalpindi. B.E. Electrical Engineering, 2025.',
    team: 'Azlaan Ranjha, Bilal Younas Chaudhary, Rana Abdullah Azhar and Muhammad Saad Malik. Supervisor: Sobia Hayee.',
    contribution: 'Team project. This page describes what the team built and measured; it does not assign individual roles.',
    validation: 'Hardware prototype',
    problem:
      'Commercial Holter monitors are expensive, record for a limited time and are read out only afterwards. The team set out to acquire a clean ECG with low-cost parts: a signal of only a few millivolts, buried in 50 Hz mains hum, baseline wander and muscle noise, has to be amplified and filtered enough for a microcontroller ADC to digitise it.',
    pipeline: ['Electrodes (3-lead)', 'Relay lead select', 'Instrumentation amp + RLD', 'High-pass', 'Twin-T notch 50 Hz', 'Band-pass', 'Offset + limiter', 'ESP32 ADC', 'USB serial', 'Python GUI'],
    sections: [
      {
        title: 'Analog front end',
        items: [
          'Three bipolar limb leads (I, II, III) on Ag/AgCl electrodes, selected by a relay module that the ESP32 switches.',
          'Discrete three-op-amp instrumentation amplifier on OP07 precision op-amps, with a right-leg-drive circuit to suppress common-mode interference.',
          'High-pass stage for baseline wander (3rd-order passive plus 1st-order active, cutoff below 1 Hz), a Twin-T notch at 50 Hz, and a band-pass stage for roughly 0.5 to 100 Hz.',
          'Offset stage that shifts the bipolar ECG into the ESP32’s 0 to 3.3 V input range, followed by a Zener-diode limiter that protects the ADC from spikes.',
          'Separate battery packs with 7809/7909 regulators provide ±9 V analog rails, keeping the circuit isolated from mains.',
        ],
      },
      {
        title: 'Firmware and data path',
        items: [
          'ESP32 reads the conditioned signal on its 12-bit ADC (GPIO34), averages 10 readings per sample and streams voltage values over UART at 115 200 baud.',
          'A 5 ms loop delay gives roughly 200 samples per second, enough for the ECG band.',
          'The link is USB serial. Bluetooth and cloud upload were proposed as future work and are not part of the prototype.',
        ],
      },
      {
        title: 'Desktop application (Python)',
        items: [
          'PyQt5 and PyQtGraph interface with a threaded PySerial reader, automatic port detection and recovery from disconnects.',
          'Optional digital filters chosen by the user: 50 Hz notch, Butterworth high-pass and low-pass with adjustable cutoffs, a Kalman smoother with tunable Q and R, and baseline alignment.',
          'Live statistics (peak-to-peak, RMS, dominant frequency by FFT, duty cycle), trigger level, 1 to 60 s time window, ring buffers and CSV export of time–voltage pairs.',
        ],
      },
      {
        title: 'Hardware build',
        items: [
          'Every stage was built and checked on a breadboard before integration.',
          'A custom double-sided PCB was laid out with separated analog and digital grounds, the ESP32, relays, regulators and filter stages on one board. The board was built, and a video from the end of the project shows it running with a live ECG on the oscilloscope and in the desktop application.',
          'An enclosure was modelled in CAD for 3D printing. It is shown here as a design. The PCB pictures on this page are renders.',
        ],
      },
      {
        title: 'How it was tested',
        items: [
          'Proteus: a synthetic ECG generator, a noise-injection circuit (baseline wander, mains, muscle and motion artefacts) and AC sweeps of each filter.',
          'MATLAB and Python: transfer functions, pole-zero plots, FFTs and the order in which to apply the filters.',
          'Bench: oscilloscope captures after each stage, battery-powered operation, relay lead switching and end-to-end runs into the desktop app lasting over 30 minutes.',
          'A qualitative comparison with a hospital ECG printout (not shown here because it is a personal medical record).',
        ],
      },
    ],
    results: [
      { value: '0.8–3 mV', label: 'peak-to-peak ECG measured at the electrodes before amplification', kind: 'Measured' },
      { value: '≈ 1.8 V p-p', label: 'final analog output, centred near 1.1 V inside the ESP32’s 0–3.3 V range', kind: 'Measured' },
      { value: '> 60 dB', label: 'notch depth at 50 Hz in the Proteus AC sweep of the Twin-T designs', kind: 'Simulation' },
      { value: '< 50 ms', label: 'display latency from acquisition to plot, as reported in the final report', kind: 'Reported' },
    ],
    notClaimed: [
      'Heart-rate accuracy. The report quotes ±2 BPM, but its own software chapter says R-peak detection and heart-rate analytics were not fully implemented, so no figure is given here.',
      'Battery runtime. The documents give 2.2 h (slide calculation), 57+ h and 60–72 h, which cannot all be right.',
      'Prototype cost. The report gives both USD 45 and USD 50.',
      'Clinical accuracy and machine-learning results. The report’s clinical-style figures and the 99.8 % classification result are not backed by a described test, and the report itself says clinical validation was outside its scope.',
      'Wireless, cloud or mobile app. These were future work; one results heading mentions Flutter, but the application built is the Python desktop app.',
    ],
    limitations: [
      'Academic prototype, not a certified medical device. No formal electrical-safety, leakage-current or IEC 60601 testing was done.',
      'Bench and short-session testing only; no clinical study.',
      'Heart-rate and R-peak analytics were not completed in the delivered software.',
    ],
    links: [{ label: 'Earlier ECG classification preprint (2023)', href: 'https://arxiv.org/abs/2310.13965' }],
    media: [
      { src: 'diagram.webp', alt: 'Block diagram from the electrodes through the analog filters and the ESP32 to the desktop application', caption: 'How the prototype works, redrawn from its description. No photo or figure of the team project is shown.', kind: 'diagram' },
    ],
    cover: 'diagram.webp',
    evidence: 'Final report and slides (not published)',
  },
  {
    slug: 'pose-estimation',
    title: 'Pose estimation for human-computer interaction',
    short: 'Webcam gesture interface with MediaPipe landmarks, MiDaS depth and rule-based gesture logic.',
    summary:
      'A webcam-based gesture interface in Python. MediaPipe detected 2D body landmarks, MiDaS estimated relative depth, and rule-based logic recognised gestures such as a T-pose and raised hands. OpenCV displayed the camera feed and depth maps, and SIFT highlighted texture features independently of the body joints. A follow-up CPU benchmark runs MediaPipe and MiDaS on a short clip assembled from project screenshots. It measures latency and detection counts without ground-truth accuracy labels.',
    year: 2025,
    period: 'March to June 2025',
    type: 'Course team project',
    categories: ['Computer vision'],
    tech: ['Python', 'OpenCV', 'MediaPipe', 'MiDaS', 'PyTorch', 'ONNX Runtime'],
    status: 'Complete',
    org: 'NUST, Computer Vision (CS447)',
    team: 'Two-person team with Adnan Sami.',
    contribution: 'Shared implementation of the landmark, depth and gesture pipeline and the report.',
    pipeline: ['Webcam frame', 'MediaPipe landmarks', 'MiDaS depth', 'Gesture rules', 'Overlay'],
    limitations: ['Gestures are recognised with hand-written rules, so new gestures need new rules rather than training data.'],
    links: [
      { label: 'Source code', href: GH + 'Computer_Vision_Project' },
      { label: 'Reproduce the CPU benchmark', href: GH + 'Computer_Vision_Project/blob/main/docs/COURSEWORK_2025.md#reproduce-the-cpu-benchmark' },
      { label: 'Project report (PDF)', href: GH + 'Computer_Vision_Project/blob/main/Project_Report.pdf' },
    ],
    media: [{ src: 'depth-map.webp', alt: 'Relative depth map of a person in front of a webcam, bright near and dark far', caption: 'MiDaS relative depth of the webcam scene.', kind: 'screenshot' }],
    cover: 'depth-map.webp',
    evidence: 'Code',
  },
  {
    slug: 'buck-converter',
    title: 'Closed-loop control of a buck converter',
    short: 'Analog PID regulation of a buck converter, designed in SISOTool and tested in hardware.',
    summary:
      'A team power-electronics project combining analog PID control, simulation and hardware validation of output-voltage regulation.',
    year: 2024,
    period: 'December 2024',
    type: 'Course team project',
    categories: ['Power and energy', 'Control', 'Analog electronics'],
    tech: ['MATLAB', 'Simulink', 'SISOTool', 'Proteus', 'TL494'],
    status: 'Complete',
    org: 'NUST',
    team: 'With Bilal Younas and Rana Abdullah.',
    contribution: 'Shared design, simulation and hardware testing.',
    approach: [
      'Derived the controller transfer function and evaluated closed-loop behaviour in MATLAB SISOTool and Simulink.',
      'Designed an RC-based analog PID controller and a converter stage with a 150 µH inductor; the TL494 generated the PWM.',
      'Simulated the converter in Proteus, then built and tested the circuit for regulation and transient response.',
    ],
    pipeline: ['Reference', 'Analog PID (RC)', 'TL494 PWM', 'Buck stage, 150 µH', 'Output voltage', 'Feedback divider'],
    media: [
      { src: 'diagram.webp', alt: 'Circuit of a buck converter with switch, diode, inductor and capacitor, and a loop of divider, PID controller and TL494', caption: 'The power stage in black and the control loop in blue. Drawn for this page, no component list.', kind: 'diagram' },
    ],
    cover: 'diagram.webp',
    evidence: 'Description only',
  },
  {
    slug: 'risc-fpga',
    title: 'RISC microcontroller on an FPGA',
    short: 'A 16-bit Harvard-architecture processor described in HDL and verified with testbenches.',
    summary:
      'Design of a 16-bit Harvard-architecture RISC microcontroller inspired by PicoBlaze, described in HDL and verified with Xilinx ISE testbenches.',
    year: 2024,
    period: 'December 2024',
    type: 'Course team project',
    categories: ['Digital design', 'Embedded systems'],
    tech: ['Verilog', 'Xilinx ISE', 'FPGA'],
    status: 'Complete',
    org: 'NUST, Digital System Design (EE421)',
    team: 'With Bilal Younas and Rana Abdullah.',
    contribution: 'Shared datapath design and testbench verification.',
    pipeline: ['Program memory', 'Instruction decode', 'Register file', 'ALU', 'Data memory', 'I/O ports'],
    media: [
      { src: 'diagram.webp', alt: 'Datapath with program memory, decoder, register file, arithmetic unit, data memory and ports', caption: 'The datapath with separate memories for instructions and data. Drawn for this page.', kind: 'diagram' },
    ],
    cover: 'diagram.webp',
    evidence: 'Description only',
  },
  {
    slug: 'dc-motor-pid',
    title: 'DC motor position control',
    short: 'Motor identified from measurements, P/PI/PD/PID designed by root locus and run on an Arduino through Simulink.',
    summary:
      'Position control of a geared DC motor with encoder feedback. The motor constant was measured, controllers were designed with root locus in SISOTool, and the loop was closed in hardware through an Arduino Uno and an H-bridge driven from Simulink.',
    year: 2024,
    period: 'May to June 2024',
    type: 'Course team project',
    categories: ['Control', 'Embedded systems'],
    tech: ['MATLAB', 'Simulink', 'SISOTool', 'Arduino Uno', 'H-bridge'],
    status: 'Complete',
    org: 'NUST, Linear Control Systems (EE371)',
    team: 'Three-person team with Bilal Younas Chaudhary and Rana Abdullah Azhar.',
    contribution: 'Shared modelling, controller design and hardware testing; co-author of the report.',
    approach: [
      'Measured the motor at 24 V and 1 A (23 Ω winding, 87.2 rev/s no-load) to obtain a motor constant of 0.688.',
      'Calibrated encoder counts to angle and compared P, PI, PD and PID designs by root locus.',
      'Closed the loop in hardware with PWM from an Arduino Uno through an H-bridge, monitored from Simulink.',
    ],
    pipeline: ['Set-point', 'PID', 'PWM (Arduino)', 'H-bridge', 'DC motor', 'Encoder'],
    links: [{ label: 'Project report (PDF)', href: 'documents/LCS_Project_Report.pdf' }],
    media: [
      { src: 'hardware.webp', alt: 'Arduino Uno, motor driver board and geared DC motor wired on a bench', caption: 'Test bench: Arduino Uno, H-bridge and encoder motor.', kind: 'photo' },
      { src: 'step-response.webp', alt: 'Closed-loop step response settling quickly without overshoot', caption: 'Simulated closed-loop step response.', kind: 'plot' },
      { src: 'simulink.webp', alt: 'Simulink block diagram of the closed position loop', caption: 'Simulink model used to run the loop.', kind: 'schematic' },
      { src: 'scope.webp', alt: 'Simulink scope showing measured motor angle rising over time', caption: 'Measured angle on the Simulink scope.', kind: 'screenshot' },
    ],
    cover: 'hardware.webp',
    evidence: 'Report with photos',
  },
  {
    slug: 'eeg-filtering',
    title: 'Multichannel EEG filtering and band separation',
    short: 'Mains-notch and band-pass IIR filters that split recorded EEG into delta to beta bands.',
    summary:
      'Processing of a recorded multichannel EEG dataset in MATLAB: power-spectral analysis to find line interference, an IIR notch filter, and fourth-order IIR band-pass filters for the delta, theta, alpha, sigma and beta bands, applied across channels.',
    year: 2024,
    period: 'May to June 2024',
    type: 'Course team project',
    categories: ['Signal processing', 'Biomedical'],
    tech: ['MATLAB', 'Signal Processing Toolbox'],
    status: 'Complete',
    org: 'NUST, Digital Signal Processing (EE330)',
    team: 'Three-person team with Bilal Younas Chaudhary and Rana Abdullah Azhar.',
    contribution: 'Shared filter design and analysis; co-author of the report.',
    pipeline: ['Raw EEG, 500 Hz', 'Welch PSD', 'IIR notch', 'Band-pass bank', 'δ θ α σ β'],
    links: [
      { label: 'Source code', href: GH + 'DSP_Semester_Project' },
      { label: 'Project report (PDF)', href: 'documents/DSP_Project_Report.pdf' },
    ],
    media: [
      { src: 'notch.webp', alt: 'EEG channel and its spectrum before and after notch filtering', caption: 'One channel before and after the notch filter.', kind: 'plot' },
      { src: 'filter-bank.webp', alt: 'Magnitude responses of the five band-pass filters and the notch', caption: 'Frequency responses of the designed filters.', kind: 'plot' },
      { src: 'raw-channel.webp', alt: 'Raw EEG channel with baseline drift', caption: 'Raw channel with baseline drift.', kind: 'plot' },
    ],
    cover: 'filter-bank.webp',
    evidence: 'Report with photos',
  },
  {
    slug: 'patch-antenna',
    title: '2.4 GHz inset-fed microstrip patch antenna',
    short: 'Designed and simulated in HFSS, etched on FR4 and compared against the simulation.',
    summary:
      'Design of an inset-fed rectangular patch on 1.6 mm FR4 for 2.4 GHz: analytical dimensions, HFSS simulation of return loss, gain and fields, then PCB fabrication.',
    year: 2024,
    period: 'May to June 2024',
    type: 'Course team project',
    categories: ['RF and communications'],
    tech: ['Ansys HFSS', 'FR4 PCB etching'],
    status: 'Complete',
    org: 'NUST, Wave Propagation and Antennas',
    team: 'Course team.',
    contribution: 'Shared design, simulation and fabrication; co-author of the report.',
    results: [
      { value: '≈ 60 MHz', label: 'simulated −10 dB bandwidth around 2.4 GHz' },
      { value: '2.23 dB', label: 'simulated peak gain, below the 4–5 dBi target' },
    ],
    limitations: ['Simulated gain fell short of the 4–5 dBi target, so the design met the bandwidth requirement but not the gain requirement.'],
    pipeline: ['Target 2.4 GHz', 'Patch dimensions', 'Inset feed match', 'HFSS sweep', 'PCB etch'],
    links: [{ label: 'Project report (PDF)', href: 'documents/WP&A Project Report.pdf' }],
    media: [
      { src: 'fabricated.webp', alt: 'Etched copper patch antenna on a green FR4 board with connector', caption: 'Fabricated antenna on FR4.', kind: 'photo' },
      { src: 'hfss-model.webp', alt: 'HFSS 3D model of the inset-fed patch', caption: 'HFSS model.', kind: 'simulation' },
      { src: 's11.webp', alt: 'Return loss S11 against frequency with a dip near 2.4 GHz', caption: 'Simulated return loss.', kind: 'plot' },
      { src: 'gain-3d.webp', alt: '3D radiation pattern of the patch antenna', caption: 'Simulated 3D gain pattern.', kind: 'simulation' },
      { src: 'e-field.webp', alt: 'Electric field magnitude across the patch surface', caption: 'Simulated E-field on the patch.', kind: 'simulation' },
    ],
    cover: 'fabricated.webp',
    evidence: 'Report with photos',
  },
  {
    slug: 'fm-transmitter',
    title: 'FM transmitter',
    short: 'Discrete FM transmitter for the 88–108 MHz band, designed, simulated and built on a breadboard.',
    summary:
      'The transmitter half of a six-student FM link: a transmitter circuit chosen from textbook designs, component values calculated, simulated in Proteus and built on a breadboard, then checked for carrier frequency and modulation.',
    year: 2024,
    period: 'May 2024',
    type: 'Course team project',
    categories: ['RF and communications', 'Analog electronics'],
    tech: ['Proteus', 'Breadboard prototyping', 'Oscilloscope'],
    status: 'Complete',
    org: 'NUST, Communication Systems',
    team: 'Three-student transmitter sub-group.',
    contribution: 'Shared design, build and testing; co-author of the report.',
    pipeline: ['Microphone', 'Transistor stage', 'LC tank (air coil, trimmer)', 'FM carrier 88–108 MHz', 'Antenna'],
    links: [{ label: 'Project report (PDF)', href: 'documents/CS_Project_Report.pdf' }],
    media: [
      { src: 'hardware.webp', alt: 'Breadboard FM transmitter next to a phone tuned to an FM station', caption: 'Breadboard transmitter during testing.', kind: 'photo' },
      { src: 'schematic.webp', alt: 'Proteus schematic of the FM transmitter', caption: 'Proteus schematic.', kind: 'schematic' },
    ],
    cover: 'hardware.webp',
    evidence: 'Report with photos',
  },
  {
    slug: 'graphic-equalizer',
    title: 'Five-band graphic equalizer',
    short: 'Octave band-pass filters at the ISO centre frequencies, run in Simulink with a MATLAB GUI.',
    summary:
      'Five one-octave Butterworth band-pass filters at 63 Hz, 250 Hz, 1 kHz, 4 kHz and 16 kHz with ±12 dB gain per band, checked in Simulink and wrapped in a MATLAB GUI for live audio.',
    year: 2024,
    period: 'Fall 2023 semester (report February 2024)',
    type: 'Course team project',
    categories: ['Signal processing'],
    tech: ['MATLAB', 'Simulink', 'App Designer'],
    status: 'Complete',
    org: 'NUST, Signals and Systems',
    team: 'Course team.',
    contribution: 'Shared filter design and GUI; author of the report file.',
    pipeline: ['Audio in', '5 octave filters', 'Band gains ±12 dB', 'Sum', 'Audio out'],
    links: [
      { label: 'Project report (PDF)', href: 'documents/S&S_Project_Report.pdf' },
      { label: 'Signals and Systems labs', href: GH + 'Signals-and-Systems' },
    ],
    media: [
      { src: 'gui.webp', alt: 'MATLAB GUI with five gain sliders, input and output waveforms and frequency response', caption: 'Equalizer GUI.', kind: 'screenshot' },
      { src: 'filter-bank.webp', alt: 'Combined frequency response of the five octave band-pass filters', caption: 'Combined response of the filter bank.', kind: 'plot' },
      { src: 'simulink.webp', alt: 'Simulink model with five parallel filter branches feeding a speaker block', caption: 'Simulink model.', kind: 'schematic' },
    ],
    cover: 'gui.webp',
    evidence: 'Report with photos',
  },
  {
    slug: 'audio-amplifier',
    title: 'Discrete audio amplifier',
    short: 'Microphone-to-speaker amplifier from discrete transistors only, no op-amps allowed.',
    summary:
      'A three-stage 2N3904 pre-amplifier followed by a Class AB TIP122/TIP127 power stage, designed for 1–3 W into 8 Ω, 100 Hz to 12 kHz and an overall gain of 60 dB.',
    year: 2024,
    period: 'Fall 2023 semester (report January 2024)',
    type: 'Course team project',
    categories: ['Analog electronics'],
    tech: ['Proteus', 'BJT design', 'Breadboard prototyping'],
    status: 'Complete',
    org: 'NUST, Electrical Devices and Circuits (EE313)',
    team: 'Course team.',
    contribution: 'Shared stage design, simulation and build; co-author of the report.',
    pipeline: ['Condenser mic', 'Pre-amp stage 1', 'Stage 2', 'Stage 3', 'Class AB output', '8 Ω speaker'],
    links: [{ label: 'Project report (PDF)', href: 'documents/ECD_Project_Report.pdf' }],
    media: [
      { src: 'hardware.webp', alt: 'Breadboard with transistors, capacitors, potentiometers and a heat sink', caption: 'Breadboard build with heat-sunk output stage.', kind: 'photo' },
      { src: 'schematic.webp', alt: 'Proteus schematic of the multi-stage amplifier', caption: 'Proteus schematic.', kind: 'schematic' },
      { src: 'frequency-response.webp', alt: 'Simulated frequency response on a Proteus graph', caption: 'Simulated frequency response.', kind: 'screenshot' },
    ],
    cover: 'hardware.webp',
    evidence: 'Report with photos',
  },
  {
    slug: 'battery-management-system',
    title: 'Battery management system for a 12 V Li-ion pack',
    short: 'Arduino-based monitoring, balancing and protection for a three-cell pack.',
    summary:
      'Monitoring and balancing of three Li-ion cells: voltage and current sensing, relay-based balancing driven by voltage differences, an LCD readout and cut-off on over-temperature or over-current.',
    year: 2024,
    period: 'November 2023 to January 2024',
    type: 'Course team project',
    categories: ['Power and energy', 'Embedded systems'],
    tech: ['Arduino', 'ACS712', 'Relays', 'Proteus'],
    status: 'Complete',
    org: 'NUST, Instrumentation and Measurements (EE383)',
    team: 'Course team.',
    contribution: 'Shared sensing, firmware and testing; co-author of the report.',
    pipeline: ['3 Li-ion cells', 'Voltage / current sensing', 'Arduino', 'Relay balancing', 'Protection cut-off', 'LCD'],
    links: [{ label: 'Project report (PDF)', href: 'documents/I&M Project Report.pdf' }],
    media: [
      { src: 'hardware.webp', alt: 'Breadboard BMS prototype with relay module, Arduino and LCD', caption: 'Working prototype with relay bank and LCD.', kind: 'photo' },
      { src: 'schematic.webp', alt: 'Proteus schematic of the sensing and balancing circuit', caption: 'Proteus schematic of the sensing stage.', kind: 'schematic' },
      { src: 'lcd-sim.webp', alt: 'Proteus simulation of Arduino driving an LCD', caption: 'LCD readout in simulation.', kind: 'simulation' },
    ],
    cover: 'hardware.webp',
    evidence: 'Report with photos',
  },
  {
    slug: 'transformer',
    title: 'Tapped single-phase transformer',
    short: 'A 48 VA, 12 V to 24 V transformer with taps at 8, 16 and 24 V, wound by hand.',
    summary:
      'Design and construction of a single-phase transformer: turns-per-volt and core-area calculations for 12 V primary, 24 V secondary at 2 A (48 VA), with extra taps at 8 V and 16 V.',
    year: 2024,
    period: 'Fall 2023 semester (report January 2024)',
    type: 'Course team project',
    categories: ['Power and energy'],
    tech: ['Transformer design', 'Hand winding'],
    status: 'Complete',
    org: 'NUST, Electrical Machines (EE260)',
    team: 'Course team.',
    contribution: 'Shared calculations and winding; co-author of the report.',
    pipeline: ['12 V primary', 'Laminated core', 'Secondary taps', '8 / 16 / 24 V'],
    links: [{ label: 'Project report (PDF)', href: 'documents/EM_Project_Report.pdf' }],
    media: [{ src: 'hardware.webp', alt: 'Hand-wound transformer on a laminated core with lead wires', caption: 'The finished transformer.', kind: 'photo' }],
    cover: 'hardware.webp',
    evidence: 'Report with photos',
  },
  {
    slug: 'pic18-embedded-system',
    title: 'PIC18F452 multi-function embedded system',
    short: 'Keypad and LCD system with a calculator, two-player Tic-Tac-Toe, PWM waveforms and a PIN lock.',
    summary:
      'Firmware for a PIC18F452 board with keypad and LCD: arithmetic, a two-player Tic-Tac-Toe game, waveform generation by PWM and filtering, and a four-digit PIN lock, written in Embedded C.',
    year: 2024,
    period: '2024',
    type: 'Course project',
    categories: ['Embedded systems'],
    tech: ['Embedded C', 'PIC18F452', 'MikroC Pro', 'MPLAB X'],
    status: 'Complete',
    org: 'NUST',
    contribution: 'Firmware and testing.',
    pipeline: ['Keypad', 'PIC18F452', 'Mode logic', 'LCD / PWM out'],
    media: [
      { src: 'diagram.webp', alt: 'Keypad, microcontroller, display and four modes: calculator, game, waveforms and lock', caption: 'Inputs, outputs and the four modes. Drawn for this page.', kind: 'diagram' },
    ],
    cover: 'diagram.webp',
    evidence: 'Description only',
  },
  {
    slug: 'line-follower',
    title: 'Line-follower robot',
    short: 'Arduino robot with a sensor array that qualified in the first round of the NERC “Ready to Race” event.',
    summary:
      'An Arduino line follower with an IR sensor array and motor driver, built for the National Engineering Robotics Contest (NERC) “Ready to Race” category, where it qualified in the first round.',
    year: 2023,
    period: '2023',
    type: 'Competition team',
    categories: ['Embedded systems', 'Control'],
    tech: ['Arduino', 'IR sensor array', 'Motor driver'],
    status: 'Complete',
    team: 'With Laiba Jabbar and Muneeb Arshad.',
    contribution: 'Shared build and firmware.',
    pipeline: ['IR array', 'Error from line', 'Steering control', 'Motor driver'],
    links: [{ label: 'Source code and videos', href: GH + 'Arduino_Self_Driving_Car' }],
    media: [
      { src: 'diagram.webp', alt: 'Three positions of a robot on a line and the wheel speeds that follow, with the signal chain below', caption: 'How the robot steers. Drawn for this page. The videos of the real robot are in the repository.', kind: 'diagram' },
    ],
    cover: 'diagram.webp',
    evidence: 'Code',
  },
  {
    slug: 'pantry-tracker',
    title: 'PantryTracker',
    short: 'Next.js and Firestore inventory app with live updates and search.',
    summary: 'A pantry inventory app built during the Headstarter AI fellowship: track quantities in a private inventory, search items and reorder them locally with live Firestore updates.',
    year: 2024,
    period: 'August 2024',
    type: 'Fellowship',
    categories: ['Software'],
    tech: ['Next.js', 'React', 'Firebase', 'Firebase Authentication'],
    status: 'Complete',
    org: 'Headstarter AI',
    contribution: 'Sole developer.',
    links: [
      { label: 'Live demo', href: 'https://pantry-tracker-app-two.vercel.app' },
      { label: 'Source code', href: GH + 'pantryTracker_app' },
    ],
    media: [
      { src: 'list.webp', alt: 'Inventory with four foods, their quantities and buttons to change them', caption: 'The app with test data, run locally with emulated services.', kind: 'screenshot' },
      { src: 'search.webp', alt: 'The same inventory after typing the letter r into the search field', caption: 'The search shows matching items while typing.', kind: 'screenshot' },
    ],
    cover: 'list.webp',
    evidence: 'Live demo and code',
  },
  {
    slug: 'flashcard-saas',
    title: 'Flashcard study app',
    short: 'Turn term and definition pairs into cards, save decks and flip through them.',
    summary: 'I built this Next.js study app during the Headstarter AI fellowship. Each account has its own Firestore library. The demo uses Clerk production authentication. Use sample notes only. Supported browsers can draft cards from English notes with on-device AI. Manual creation works without a model. Payments are disabled.',
    year: 2024,
    period: 'August to September 2024',
    type: 'Fellowship',
    categories: ['Software'],
    tech: ['Next.js', 'React', 'Clerk', 'Firestore'],
    status: 'Complete',
    org: 'Headstarter AI',
    contribution: 'Sole developer.',
    links: [
      { label: 'Live demo', href: 'https://flashcard-saas-alpha-one.vercel.app' },
      { label: 'Source code', href: GH + 'flashcard_saas' },
    ],
    media: [
      { src: 'start.webp', alt: 'Start page with the text Turn your notes into flashcards and an example card about osmosis', caption: 'Start page of the public demo. The editor needs an account.', kind: 'screenshot' },
    ],
    cover: 'start.webp',
    evidence: 'Live demo and code',
  },
  {
    slug: 'customer-support-chatbot',
    title: 'Customer support chatbot',
    short: 'Try a simulated interview help desk with streamed replies.',
    summary: 'This Headstarter AI fellowship project uses a curated guide for interview practice and device checks. Visitors can stop or retry a reply and rate it in the current tab. Supported browsers also offer an optional on-device AI coach. This demo provides general guidance only.',
    year: 2024,
    period: 'August 2024',
    type: 'Fellowship',
    categories: ['Software'],
    tech: ['Next.js', 'React', 'Playwright'],
    status: 'Complete',
    org: 'Headstarter AI',
    contribution: 'Chat interface and message flow.',
    links: [{ label: 'Live demo', href: 'https://customer-support-chatbot-ecru.vercel.app' }, { label: 'Source code', href: GH + 'customer-support-chatbot' }],
    media: [
      { src: 'chat.webp', alt: 'Chat window with a question about preparation and the reply of the guide', caption: 'A question and its prepared answer in the public demo.', kind: 'screenshot' },
    ],
    cover: 'chat.webp',
    evidence: 'Live demo and code',
  },
];

// Guided exercises from 2023 internships and online courses. Listed for
// completeness; they are training work on supplied datasets, not original projects.
export const archive: { title: string; context: string; year: number; tech: string }[] = [
  { title: 'Rule-based chatbot', context: 'CodSoft AI internship', year: 2023, tech: 'Python' },
  { title: 'Movie recommendation system', context: 'CodSoft AI internship', year: 2023, tech: 'Python, pandas' },
  { title: 'Face detection and recognition', context: 'CodSoft AI internship', year: 2023, tech: 'OpenCV' },
  { title: 'Tic-Tac-Toe with minimax search', context: 'CodSoft AI internship', year: 2023, tech: 'Python' },
  { title: 'Movie-genre classification', context: 'CodSoft ML internship', year: 2023, tech: 'scikit-learn, TF-IDF' },
  { title: 'SMS spam detection', context: 'CodSoft ML internship', year: 2023, tech: 'scikit-learn' },
  { title: 'Customer churn prediction', context: 'CodSoft ML internship', year: 2023, tech: 'scikit-learn' },
  { title: 'Credit-card fraud detection', context: 'CodSoft ML internship', year: 2023, tech: 'scikit-learn' },
  { title: 'Mask detection', context: 'CodeClause AI internship', year: 2023, tech: 'TensorFlow, OpenCV' },
  { title: 'Customer-behaviour analysis', context: 'Quantium virtual programme', year: 2023, tech: 'Python, pandas' },
  { title: 'Disaster risk monitoring from satellite imagery', context: 'NVIDIA DLI course', year: 2023, tech: 'Deep learning' },
  { title: 'Video AI applications on Jetson Nano', context: 'NVIDIA DLI course', year: 2023, tech: 'Jetson, DeepStream' },
  { title: 'Machine learning capstone', context: 'IBM course', year: 2023, tech: 'Python' },
  { title: 'Embedded machine learning', context: 'Edge Impulse course', year: 2024, tech: 'TinyML' },
  { title: 'Raspberry Pi and Python', context: 'UC Irvine course', year: 2024, tech: 'Raspberry Pi' },
  { title: 'Siemens TIA Portal PLC, HMI and SCADA', context: 'Professional training', year: 2023, tech: 'TIA Portal' },
  { title: 'Signals and Systems lab series (14 labs)', context: 'NUST coursework', year: 2023, tech: 'MATLAB' },
];

export const allCategories: Category[] = [
  'Signal processing', 'State estimation', 'Radar and sensing', 'Control', 'Embedded systems', 'Power and energy',
  'RF and communications', 'Biomedical', 'Computer vision', 'Analog electronics', 'Digital design', 'Software',
];
