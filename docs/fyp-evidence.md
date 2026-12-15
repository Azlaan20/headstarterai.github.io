# Final-year project evidence register

Project: **Low Cost Efficient Holter Monitor** (group DE-43 EE), B.E. Electrical Engineering, Department of Electrical Engineering, College of Electrical and Mechanical Engineering, NUST, Rawalpindi, 2025. Team: Azlaan Ranjha, Bilal Younas Chaudhary, Rana Abdullah Azhar, Muhammad Saad Malik. Supervisor: Sobia Hayee.

## Source documents (kept private, not in this repository)

| Document | Pages / slides | Notes |
| --- | --- | --- |
| `FYP_Final_Report.pdf` | 118 pages | Main technical source. Copyright page: text copyright with the student authors; NUST College of E&ME holds IP described in it; copies need written permission. Document metadata names a non-team author. |
| `FYP_Final_Report_with_Plagarism_Report.pdf` | 130 pages | Same report plus a similarity report appendix. Not engineering evidence; not used. |
| `Gold_Medal_Presentation.pptx` | 77 slides | Final defence deck. Slide 1 lists student CMS IDs. Slide 72 shows a hospital ECG printout with a date and ID field. Slide 71 shows readings from commercial devices. Slides 57–61 are component photos of uncertain origin. The file name mentions a gold medal; nothing in the documents confirms an award, so none is claimed. |

All three were read in full: text, figures, tables and slide images. The deck has no speaker notes and no hidden slides.

## Figures prepared for the site (not published)

These 19 figures were prepared (re-encoded to WebP, metadata stripped; none shows a person, an ID or patient data) but are **not published**. Removing identifiers does not settle copyright: the slides and report are joint work of four students, and the report assigns IP to NUST College of E&ME. They are held privately until Azlaan confirms that the team (and, if needed, the college) agree. The case study uses text, the signal-chain diagram drawn by the site and the verified figures below instead. To publish later: copy the files back to `public/media/projects/holter-monitor/` and restore the `media` list (see Git history of this file's commit).

| Prepared file | Content | Type | Source |
| --- | --- | --- | --- |
| architecture.webp | System block diagram | Schematic | Slide 5 |
| scope-before-offset.webp | Clean PQRST on oscilloscope, before offset stage | Measurement | Slide 68; report fig. 48 |
| python-gui.webp | Desktop application with live ECG | Screenshot | Slide 73; report fig. 31 |
| scope-ina-stage.webp | Output of instrumentation amplifier + 1st-order band-pass | Measurement | Slide 63 |
| scope-after-filters.webp | Output after analog filters (intermediate tuning) | Measurement | Slide 64 |
| scope-battery-relay.webp | Battery-powered front end with relay lead switching | Measurement | Slide 70 |
| breadboard-ina-rld.webp | Discrete INA and right-leg driver | Photo | Slide 41; report fig. 25 |
| breadboard-hpf.webp | Hybrid high-pass filter | Photo | Slide 42; report fig. 22 |
| breadboard-notch.webp | Active Twin-T notch | Photo | Slide 43; report fig. 23 |
| pole-zero-hpf.webp | Pole-zero map of the high-pass design | Simulation | Slide 10 |
| proteus-ecg-generator.webp | Synthetic ECG from Proteus generator | Simulation | Slide 17; report fig. 32 |
| schematic-twin-t.webp | Twin-T notch stages | Schematic | Slide 23 |
| sweep-notch-4th.webp | AC sweep of 4th-order notch | Simulation | Slide 26; report fig. 36 |
| sweep-bandpass.webp | AC sweep of band-pass | Simulation | Slide 29 |
| schematic-offset-limiter.webp | Offset stage and Zener limiter | Schematic | Slide 30; report fig. 38 |
| schematic-power.webp | ±9 V supply from Li-ion packs | Schematic | Slide 34; report fig. 40 |
| pcb-3d-render.webp | PCB 3D render | Design render | Slide 49; report fig. 49 |
| pcb-annotated.webp | PCB with labelled parts | Design render | Slide 55 |
| enclosure-cad.webp | Enclosure CAD model | Design render | Slide 53 |

Figure numbers follow the report's list of figures; the body text numbers some figures one higher (for example fig. 48 in the list is captioned 49 in the body).

## Restricted material, not published

- Both PDFs and the PPTX themselves (joint authorship, NUST IP clause, CMS IDs on slide 1).
- Slide 72 hospital ECG printout (personal medical record with date and ID field).
- Slide 71 commercial-device readings and slides 57–61 component photos (third-party or unknown origin).
- Slide 1 and report pages i–iv (CMS IDs, declaration and signature lines).
- The similarity-check appendix.

## Claim verification register

| Claim | Where | Kind | Decision |
| --- | --- | --- | --- |
| ECG 0.8–3 mV p-p before amplification | Report §4.1.1 | Measured (oscilloscope) | Published |
| Final output ≈1.8 V p-p centred ≈1.1 V | Report §4.1.1 | Measured | Published |
| Input 1–5 mV | Abstract, §3.1.1, §5.2.1 | Design range | Not used (measured figure preferred) |
| Notch depth >60 dB and >100 dB | Report fig. 36 caption | Simulation (Proteus AC sweep) | Published as "> 60 dB, simulation" |
| Notch suppression >40 dB, ~40 dB, >30 dB, 35–45 dB | §4.1.2, §5.1.1, §4.1.1, §3.6.3 | Mixed (MATLAB FFT, digital Q=30 notch, bench) | Not published: four different values, test conditions unclear |
| Powerline 0.03 V → <0.005 V | §4.4.2 | Stated as oscilloscope and FFT | Not published: no setup described |
| HPF cutoff 0.5 Hz / 0.4 Hz / 0.3 Hz | §3.2.2 / table 2 / slide 20 | Design | Published as "below 1 Hz" |
| BPF 0.5–100 Hz / 0.7–100 Hz | §3.2.2 / §4.1.2 | Design | Published as "roughly 0.5 to 100 Hz" |
| Sampling ≈200 Hz / 250 Hz | §3.3.1, §4.3.1 / §4.6.2 | Firmware design | Published as "5 ms loop, roughly 200 samples per second" |
| UART 115 200 baud; Bluetooth "or USB" | §3.3.1 / §3.1.1 | Implementation / proposal | USB serial published; Bluetooth listed as future work (§3.9) |
| R-peak detection and heart rate ±2 BPM | Abstract, §4.3.3 table, §5.1.4 | Claimed | **Excluded**: §3.3.2 and §3.3.3 say R-peak and HR analytics were not fully implemented; §4.5.1 says comparisons were qualitative |
| QRS >99 %, HR error <1 %, "validated by cardiologists" | §3.4.3 | Claimed | **Excluded**: no test described; §4.5.1 says clinical comparison was outside scope |
| Cost USD 45 / USD 50 | Abstract, §5.2.2 / §1.3 | Estimate | **Excluded**: inconsistent |
| Runtime 2.16 h / 57+ h / 60–72 h | Slide 35 / §1.3 / §5.1.4 | Calculation / claims | **Excluded**: inconsistent by a factor of 30 |
| Continuous runs >30 min / >2 h | §3.7.3 / §4.3.3 | Test duration | Published as "over 30 minutes" |
| Display latency <50 ms | §4.3.3, §4.6.1, §4.7 | Reported | Published, labelled "Reported" |
| ML precision 99.8 % | Abstract | Preliminary, dataset not described | **Excluded** |
| Flutter application | §4.3.2 heading, §4.6.2 | Inconsistent naming | Excluded; the built app is PyQt (§3.3.2, slide 73) |
| PCB fabricated | Slides 59, 74; §4.6.1 | Stated | Shown as design only: no photo of an assembled board |
| 3D-printed enclosure (~85 g) | §3.8.3, §5.2.2 | Stated | Shown as CAD design only: no photo |

## Individual contributions that need Azlaan's confirmation

The documents describe team work and do not assign roles. The site therefore says only "Team project" until each item below is confirmed (yes / no / shared, with whom):

1. Analog front end: instrumentation amplifier and right-leg drive design and breadboarding.
2. High-pass, Twin-T notch and band-pass filter design (Proteus and MATLAB) and AC sweeps.
3. Offset and Zener limiter stage; ±9 V battery supply.
4. ESP32 firmware: ADC sampling, averaging, UART streaming, relay control, battery measurement.
5. Python desktop application (PyQt5, PyQtGraph, PySerial): live plot, port handling, statistics, CSV export.
6. Digital filters in the app: 50 Hz notch, Butterworth high- and low-pass, Kalman smoother.
7. PCB layout (the documents name Altium, KiCad and Proteus in different places: which one?).
8. Enclosure CAD.
9. Bench testing and oscilloscope measurements.
10. Report writing (which chapters) and the defence presentation.
11. R-peak detection and heart-rate estimation: LinkedIn says you implemented these; the report says they were not completed. Was any version working, and is there evidence?

## Other open questions

1. Do your teammates (and NUST, if required) agree to the figures being published?
2. Was there an award (the presentation file name says "Gold Medal")? Only an official certificate or announcement would justify mentioning it.
3. Do you want a redacted report published? Needs written permission under its copyright page.
