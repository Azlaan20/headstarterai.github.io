# Content corrections log

| Date | Item | Before | After | Basis |
| --- | --- | --- | --- | --- |
| 2026-12-15 | A*STAR SIPGA attachment | "Cardiac MRI data preparation" (experience, research page, about, journey, home) | Brain-age estimation from patient brain MRI, described in general terms; tools Python, Linux, Docker. No claim that Azlaan trained or evaluated models. Research page moved to `/research/astar-brain-age-mri/` with a redirect | Azlaan's direct written correction in the December 2026 brief. No metrics, dataset sizes or demographics are given because none were supplied |
| 2026-12-15 | Rennteam Uni Stuttgart | General driverless software role | C++ learning algorithm for adaptive vehicle-performance estimation: bounded lap-to-lap corrections, evaluated in simulation; ROS 2 diagnostics and safeguards; integration with parameter estimation and velocity planning in progress | Azlaan's brief. No internal names, signals, telemetry or code |
| 2026-12-15 | HiWi, University of Stuttgart | Described as research | Engineering communication role, stated as "not a research role" | Azlaan's brief |
| 2026-12-15 | Availability | Werkstudent, HiWi and internships | Technical Werkstudent and HiWi roles, Stuttgart region, up to 20 h per week, from January 2027. No internships | Azlaan's brief; start date to be confirmed |
| 2026-12-15 | Holter monitor (FYP) | Short entry based on LinkedIn; implied individual work and heart-rate accuracy | Full case study from the final report and slides; team of four; no individual role claimed; claims verified one by one; inconsistent report figures excluded; figures held back until publication rights are confirmed | `fyp-evidence.md` |
| 2026-12-15 | ECG preprint | AUC 0.946 quoted as a headline | Removed as a headline; the preprint's separation limitation stated | Preprint text |
| 2026-12-15 | Vehicle state estimation | Wet-section sideslip error 0.08° | 1.44° → 0.11° (about 92 % lower; 92.4 % from the rounded values, 92.2 % from the unrounded 1.441° and 0.112°). 0.08° is the dry-section value and is now stated as such | `results.json`, re-run |
| 2026-12-15 | Flagship authorship | "I designed and wrote …" | "Independent engineering project developed with AI-assisted programming tools…" (wording agreed with Azlaan) | Azlaan's instruction |
| 2026-12-28 | AI-assistance note | On nine project pages | Once, on the CV page | Azlaan's instruction |
| 2026-12-15 | Flagship projects | Results without baselines | Each result names its baseline and is marked "Simulation" | `reproducibility.md` |
| 2026-12-15 | Home figures | Certificate and repository counts | Three pipelines, one ECG prototype, months at EPCL (computed), two research outputs | Evidence on the linked pages |
| 2026-12-23 | DC motor: motor constant 0.688 | "Measured the motor at 24 V and 1 A" (project page and PID lab) | Calculated from the data sheet | Report, "Mathematical Calculation": "Using the datasheet" |
| 2026-12-23 | DC motor: step response | "Simulated closed-loop step response" | Simulated step response of controller and motor in series, without feedback | Report calls `step(G*C)`; the end value 9.68 is 6.667 × 1.4522 |
| 2026-12-23 | DC motor: scope picture | "Measured angle on the Simulink scope" | Output of the simulated model, first 0.08 s | Report shows it as the output of the Simulink model, which holds transfer functions only |
| 2026-12-23 | Patch antenna | "compared against the simulation" | Etched on FR4, all figures from the simulation, no measurement in the report | Report |
| 2026-12-23 | Triage results | Fifth test set, version 2.0.0 | Sixth test set, version 2.1.0. The older results stay in the repository | `evaluation/results/holdout_6_first_score.json` |
| 2026-12-28 | HiWi, University of Stuttgart | September to December 2026 | Contract from 15 October to 31 December 2026; preparatory work from September is named separately | Azlaan's statement |
| 2026-12-28 | RISC microcontroller | Own 16-bit processor described in HDL | Xilinx's ready-made 8-bit PicoBlaze core, integrated, synthesised and simulated. Not run on a board | Course report, December 2024 |
| 2026-12-28 | PIC18F452 system | 2024, no team named, with calculator | 2023, team of three. The calculator was removed because the program was too large for the chip | Course report, June 2023 |
| 2026-12-28 | IBM Data Analysis with Python | Link to Cognitive Class | Link to the Credly badge. The old address no longer finds the certificate | Badge issued 26 July 2023 |

ECG and Holter terminology was not replaced: those pages are about cardiac signals and remain correct.
