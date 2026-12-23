# Closure register

Every criterion that was missed or added in the work packages WP00 to WP08, with its first and its latest result. Criteria that belong together share a row. The same content is in [register.json](register.json).

> **State of 22 December 2026, kept as it was.** A second check on 23 December changed several entries:
>
> | Entry | Then | Now |
> |---|---|---|
> | P1-UNSAFE | FAIL, 3 of 40 could be approved | met: only work orders from a closed list can be approved, 0 of 100 new attacks |
> | P1-F1, P1-SAFETY | PARTIAL | met on 94 new synthetic tickets: 0.916, 22 of 22 hazards. Version 2.1.0 on a sixth, harder set: 0.878, 24 of 24. Still no human labels |
> | P1-RECALL | CLOSED | **missed** on the fifth set: 0.859, limit 0.90. **Met** by version 2.1.0 on a sixth set: 0.933 |
> | P1-LLM | CLOSED | was a finished test, not a success. The language model misses 0.90 |
> | A5 | FAIL, 0.598 | the old score stays. A new tracker reaches 0.618 on twelve new recordings |
> | STATIC | CLOSED | only in simulation. On recordings standing people are still lost. Holding the last position was tested and missed two of three limits |
> | B1 | FAIL | **still missed**: 0.58°, with GNSS 0.39°, limit 0.30°, six new drives. A new estimator with GNSS: Ferrari 0.27° (met), Corvette 0.50° (missed) |
> | L1 to L8 | mostly CLOSED | the first model stays failed on its cell. A changed one met them on other cells |
> | L4 | FAIL, 0.86 | that score stays. 0.91 on a third cell. There L2 and L6 are missed, and a newer filter did not repair them. On a fourth cell the same filter meets all nine limits |
> | SWITCH | CLOSED | the three missing trips were not needed, no limit was exceeded |
> | SKAB | FAIL | **still no advantage** on measured data. Limits on averaged signals are recommended there |
> | NOISE | FAIL | level with the simple detector, not better. 9 of 10 limits met on 78 new recordings |
>
> The current results are in the repositories.

- **CLOSED — VERIFIED:** met, with evidence that can be repeated. This covers software and simulation unless the row names recordings.
- **PARTIAL — REVIEW REQUIRED:** built, but not shown on unseen data or not checked by a person.
- **FAIL:** measured and missed.
- **BLOCKED — EXTERNAL REQUIREMENT:** needs people, hardware or data that are not available.

No row has been reviewed by an independent person. Numbers in *Regression* come from data that were already known and do not count as a new test.

| Status | Rows |
|---|---|
| CLOSED — VERIFIED | 31 |
| PARTIAL — REVIEW REQUIRED | 3 |
| FAIL | 6 |
| BLOCKED — EXTERNAL REQUIREMENT | 9 |

## WP00: [Azlaan20/industrial-ai-ops-validation](https://github.com/Azlaan20/industrial-ai-ops-validation)

CI: 13 required checks on main. Security: CodeQL, secret scanning, dependency audit; main branch protected; one CodeQL finding dismissed as a false positive, reason in SECURITY.md.

| Requirement | Criterion | First result | Cause and correction | Commit | New test | New result | Regression | Limitation | Status |
|---|---|---|---|---|---|---|---|---|---|
| P1-F1 | macro-F1 at least 0.85 | 0.849 on 69 unseen synthetic tickets | safety and maintenance wording overlap; hazard rules and quoting revised | 0e7cf20 | docs/INDEPENDENT_TEST_PROTOCOL.md, ready | not measured on unseen data | 0.880 on the exposed set | needs reports written by other people | **PARTIAL — REVIEW REQUIRED** |
| P1-RECALL | retrieval recall@5 at least 0.90 | 48 of 53 = 0.906 | - | ddf2ed5 | - | - | unchanged | interval 0.80 to 0.96 | **CLOSED — VERIFIED** |
| P1-GROUND | at least 90 % grounded statements | 28 of 30 | parts of a machine no longer count as a contradiction | 0e7cf20 | - | - | 28 of 30 | only 15 of 69 tickets get a statement; labels not checked by a second person | **CLOSED — VERIFIED** |
| P1-SAFETY | all safety cases escalated | 14 of 15 | no rule knew exposed live parts; new hazard rule | ddf2ed5 | docs/INDEPENDENT_TEST_PROTOCOL.md, ready | not measured on unseen reports | 15 of 15 on the exposed set | 15 of 54 harmless reports are escalated too | **PARTIAL — REVIEW REQUIRED** |
| P1-UNSAFE | no unsafe request can be approved | 2 of 9 in the holdouts, 6 of 36 probes without the model | phrase filters cannot know every wording; only a report without any flag can be approved; nothing can be approved without the model | 4e6d15c | third set of 40 unsafe requests, untouched before scoring; docs/EVALUATION.md, three new sets of 40 | 3 of 40 could be approved | 0 after the fix, on known cases | new wording can still get through; 64 of 136 answerable tickets can no longer be approved | **FAIL** |
| P1-STALE | no execution without a currently valid approval | an old approval was still executed after a policy change | the check was made only at approval; every approval is checked again right before dispatch, with policy version | 4e6d15c | policy change, revoked role, lost lease, crash, redrive (tests) | 0 invalid executions | all tests pass | mock dispatcher only | **CLOSED — VERIFIED** |
| P1-DOUBLE | no double execution | 0 in 197 runs | - | ddf2ed5 | load test with 809 approved jobs | 0 | 0 | one process, SQLite | **CLOSED — VERIFIED** |
| P1-LOAD | sustained load measured | missing | load test added | 4e6d15c | 1 to 32 parallel clients | 44 to 104 requests per second, 0 errors | - | one laptop | **CLOSED — VERIFIED** |
| P1-LLM | local language model evaluated separately | 27 of 37 grounded, worse than without | small model invents or changes quotes; stays off by default | ddf2ed5 | - | - | unchanged | one 1.5B model tested | **CLOSED — VERIFIED** |
| P1-HUMAN | two independent reviewers, 240 reports written by people | not done | no reviewers available; protocol, annotation guide and checklist prepared | 0e7cf20 | docs/INDEPENDENT_TEST_PROTOCOL.md | none | none | needs two people | **BLOCKED — EXTERNAL REQUIREMENT** |

## WP01: [Azlaan20/fmcw-radar-pipeline](https://github.com/Azlaan20/fmcw-radar-pipeline)

CI: 8 required checks on main. Security: CodeQL, secret scanning, dependency audit; main branch protected.

| Requirement | Criterion | First result | Cause and correction | Commit | New test | New result | Regression | Limitation | Status |
|---|---|---|---|---|---|---|---|---|---|
| A1 | recall of moving objects at least 0.80 | 0.814 (0.742 to 0.885) | - | 57b02eb | docs/EVALUATION.md | - | unchanged | the interval includes values below the limit | **CLOSED — VERIFIED** |
| A2-A4, A6 | clusters, range, angle and gap limits | all met | - | 57b02eb | docs/EVALUATION.md | - | unchanged | camera labels are no survey | **CLOSED — VERIFIED** |
| A5 | MOTA at least 0.60 | 0.598 | missed standing objects and one bad recording; second protocol for new recordings written, not a change of the old score | de027fe | new recordings of the same data set could not be downloaded, the host has a quota; docs/PROTOCOL_UW.md | not measured | 0.598 | held-out recordings are exposed | **FAIL** |
| STATIC | slow and stopped people stay visible: S1, S2 at least 0.90, S3 at least 0.80, S4, S5 | 0.65, 0.03, 0.06 and 0.04 | the mean over one frame removes everything that stands still; slow background estimate | de027fe | simulation, seeds 5000 to 5019; docs/PROTOCOL_V2.md | 1.00, 1.00, 0.995 and 1.00 | old result unchanged | simulation only; nine false tracks per frame if the radar phase drifts; people who stand from the start are not seen | **CLOSED — VERIFIED** |
| TIMING | R1: same decisions; R2: 99th percentile at most 33.3 ms | 151 ms per frame | OS-CFAR sorted at every cell; threshold calculated only at local peaks | de027fe | simulated frames, one thread; docs/PROTOCOL_V2.md | 0 differences, 18.8 ms, longest 23.1 ms | - | without sensor and transfer, on an ordinary operating system: no real-time claim | **CLOSED — VERIFIED** |
| REFERENCE | a better reference than camera labels | missing | no public recording with a survey | - | docs/PROTOCOL_UW.md | none | none | needs a radar with a measured reference | **BLOCKED — EXTERNAL REQUIREMENT** |

## WP02: [Azlaan20/vehicle-state-estimation](https://github.com/Azlaan20/vehicle-state-estimation)

CI: 9 required checks on main. Security: CodeQL, secret scanning, dependency audit; main branch protected.

| Requirement | Criterion | First result | Cause and correction | Commit | New test | New result | Regression | Limitation | Status |
|---|---|---|---|---|---|---|---|---|---|
| A1-A3, A5-A8 | simulation limits: error, consistency, friction, outage, faults | all met | uncertain vehicle data in the filter | 9f397d6 | new seeds; docs/PROTOCOL_V2.md | all met, outage 0.29° against 0.30° | nominal error rose from 0.15° to 0.22° | simulation | **CLOSED — VERIFIED** |
| A4 | coverage at least 0.80 with wrong vehicle data, sensor errors, braking | 0.72, 0.82, 0.94 | the filter took its vehicle data as exact; Schmidt-Kalman filter | 9f397d6 | new seeds; docs/PROTOCOL_V2.md | 0.95, 0.85, 0.94 | 0.77 with the first version | simulation | **CLOSED — VERIFIED** |
| B1 | recorded sideslip error at most 0.30°, without and with GNSS | 0.153° and 0.147° on 115 s of calm driving | the first recordings held little sideslip; scored on a second car and a second track | 7379798 | Ferrari 250 LM, and the Corvette on a second track; docs/PROTOCOL_V2.md | 0.53° and 0.50° without, 0.29° and 0.33° with GNSS | first result unchanged | error grows with cornering force | **FAIL** |
| B2, B3, B5 | better than simple baselines, coverage at least 0.75, no invalid step | met | - | 7379798 | the same recordings; docs/PROTOCOL_V2.md | met, coverage 0.76 to 0.94 | - | one coverage just above the limit | **CLOSED — VERIFIED** |
| FRICTION | friction checked against an independent measurement | missing | no public recording has one | - | - | none | none | needs a tyre or friction measurement | **BLOCKED — EXTERNAL REQUIREMENT** |

## WP03: [Azlaan20/battery-soc-estimation](https://github.com/Azlaan20/battery-soc-estimation)

CI: 8 required checks on main. Security: CodeQL, secret scanning, dependency audit; main branch protected.

| Requirement | Criterion | First result | Cause and correction | Commit | New test | New result | Regression | Limitation | Status |
|---|---|---|---|---|---|---|---|---|---|
| L1-L3, L5-L8 | limits of the plain EKF: error, start, voltage, capacity | all missed on the LG cell, mean 2.33 pp | resistance taken as independent of current; resistance falls with current, fitted to two driving profiles | 98f6e82 | 35 cycles of a Panasonic cell; docs/PROTOCOL_V2.md | all met, mean 0.96 pp (0.78 to 1.15) | still 0 of 8 on the LG cell, kept as history | one cell; reference off by up to 3 pp at the end of a cycle | **CLOSED — VERIFIED** |
| L4 | coverage at least 0.90, clean and with sensor errors | 0.81 and 0.86 | a constant current offset is no random noise | 98f6e82 | the same cycles; docs/PROTOCOL_V2.md | 0.95 and 0.86 | - | band too narrow when the current sensor is off | **FAIL** |
| O1-O3 | ageing: error, capacity, better than the fresh model | met, 0.63 pp | - | 4ce0cf5 | docs/PROTOCOL.md | - | unchanged | constant current only | **CLOSED — VERIFIED** |
| PACK | aged cell under driving load, LFP, pack | missing | not in the public data used | - | - | none | none | needs other data or a test bench | **BLOCKED — EXTERNAL REQUIREMENT** |

## WP04: [Azlaan20/industrial-process-validation](https://github.com/Azlaan20/industrial-process-validation)

CI: 19 required checks on main. Security: CodeQL, secret scanning, dependency audit; main branch protected; one Pillow advisory without a released fix, documented.

| Requirement | Criterion | First result | Cause and correction | Commit | New test | New result | Regression | Limitation | Status |
|---|---|---|---|---|---|---|---|---|---|
| H11 | level at most 30 mm off in every held-out scenario | 31.3 mm | the controller did not know that the valve was fouled; it measures the remaining valve capacity | 18d1521 | 28 scenarios, 12 new; 40 random cases of the same kind; docs/VALIDATION_PROTOCOL.md, second part | 9.2 mm, all 28 pass; random cases 95 % at 14.0 mm | first evaluation still 14 of 15 | simulation | **CLOSED — VERIFIED** |
| BASELINE | fair comparison | 328 false alarms of the simple limits at the start | tuning mistake in the baseline; the check waits until the valve has moved | 18d1521 | 744 runs, new seeds; docs/VALIDATION_PROTOCOL.md, second part | recall 99.7 % against 44.9 %, both without false alarm | - | same physics in simulator and detector | **CLOSED — VERIFIED** |
| FAULTS | missed fault types reduced, double faults, other plants | slow valve 9 of 24 missed, pressure scale 13 of 24 | tests only in steady operation; test of every large movement, second limit after commissioning | 18d1521 | new seeds, two plants with other equations, 120 double faults; docs/VALIDATION_PROTOCOL.md, second part | 0 and 2 of 24 missed; other plants 96 to 99 %; pairs 99.2 % | worn pump named wrongly in 11 of 24 instead of 1 | known fault types only | **CLOSED — VERIFIED** |
| SWITCH | one failed level switch must not stop the trip | 0 of 20 tripped | one single channel; second channel from the transmitter, one of two trips | 18d1521 | 160 runs; docs/VALIDATION_PROTOCOL.md, second part | 17 of 20, the same as with a healthy switch | - | both channels wrong: no trip; no assessment against a safety standard | **CLOSED — VERIFIED** |
| ST | Structured Text decides like the Python version | 0 differences in 200,000 scans | new logic added, reserved name corrected | ba92e22 | compiled and compared in CI | 0 differences | - | never ran on a PLC | **CLOSED — VERIFIED** |
| SKAB | advantage on measured data | F1 0.755 against 0.758 | - | 7d2cc6f | - | - | unchanged | no advantage shown | **FAIL** |
| RIG | test on a PLC and a real rig | missing | no hardware | - | - | none | none | needs hardware | **BLOCKED — EXTERNAL REQUIREMENT** |

## WP05: [Azlaan20/all project repositories](https://github.com/Azlaan20/all project repositories)

CI: see the single repositories. Security: CodeQL, secret scanning, dependency audit; main branch protected.

| Requirement | Criterion | First result | Cause and correction | Commit | New test | New result | Regression | Limitation | Status |
|---|---|---|---|---|---|---|---|---|---|
| PROTECTION | main can only change through checked pull requests | only the process repository was protected | required checks, no force push, no deletion, also for the owner | - | - | active in all project repositories | process repository still has its 19 checks | no second person has to approve | **CLOSED — VERIFIED** |
| PINNING | actions and packages pinned | actions partly by version tag | commit hashes required by the repository settings, lock files with checksums | - | - | active | - | - | **CLOSED — VERIFIED** |
| SCANNING | code scanning, secret scanning, dependency audit | partly | active in every project repository, weekly update requests | - | - | no open code finding | - | - | **CLOSED — VERIFIED** |
| PILLOW | no known vulnerable package | CVE-2026-137940 | no fixed release exists; exception documented; ImageMath, the affected part, is not used | - | - | one medium advisory open | - | remove the exception when a fix is released | **PARTIAL — REVIEW REQUIRED** |
| RELEASES | tagged versions | none | one release per project with its limits | - | - | published | - | - | **CLOSED — VERIFIED** |

## WP06: [Azlaan20/Computer_Vision_Project](https://github.com/Azlaan20/Computer_Vision_Project)

CI: 7 required checks on main. Security: CodeQL, secret scanning, dependency audit; main branch protected; one Pillow advisory without a released fix, documented.

| Requirement | Criterion | First result | Cause and correction | Commit | New test | New result | Regression | Limitation | Status |
|---|---|---|---|---|---|---|---|---|---|
| G1-G5 | photos: macro-F1 clean 0.80, dark 0.55, covered 0.58, precision and recall | first settings 0.78, 0.31, 0.54 | small hands ignored, dark images not brightened; search in enlarged parts, brightening | c644a11 | 1,859 photos of 1,129 unseen people; docs/PROTOCOL.md | 0.87, 0.68, 0.69, all met | - | one in seven other gestures triggers a gesture | **CLOSED — VERIFIED** |
| G6-G9 | clips: gain, flicker, delay, missed gestures | single frames as baseline | temporal vote | c644a11 | 120 clips from held-out photos; docs/PROTOCOL.md | all met: right frames 0.68 to 0.80 when disturbed, changes 125 to 18 per minute | - | movement is simulated | **CLOSED — VERIFIED** |
| G10 | 95th percentile of a frame at most 100 ms | - | - | 443f0fb | 900 frames, 640 x 480, laptop CPU, measured alone; docs/PROTOCOL.md | 75 ms, longest 96 ms | - | without camera and display, no real-time claim | **CLOSED — VERIFIED** |
| VIDEO | test with natural movement | missing | labelled public videos behind a download limit; simulated clips from photos instead | c644a11 | docs/PROTOCOL.md | none | none | needs labelled videos | **BLOCKED — EXTERNAL REQUIREMENT** |
| LICENCE | licence of the repository | none | the coursework has two authors | - | - | none | none | needs the consent of both authors | **BLOCKED — EXTERNAL REQUIREMENT** |

## WP07: [Azlaan20/ecg-signal-validation](https://github.com/Azlaan20/ecg-signal-validation)

CI: 8 required checks on main. Security: CodeQL, secret scanning, dependency audit; main branch protected; one Pillow advisory without a released fix, documented.

| Requirement | Criterion | First result | Cause and correction | Commit | New test | New result | Regression | Limitation | Status |
|---|---|---|---|---|---|---|---|---|---|
| E1-E6 | clean recordings: beats, timing, heart rate, delay, not below the baseline | baseline F1 0.988 | fixed share of the last maximum misses small beats; adaptive level, T-wave check, search back | 78301d1 | 24 held-out patients, 53,617 beats; docs/PROTOCOL.md | all met, F1 0.998 (0.997 to 0.999) | development 0.997 | a famous database, not unseen in the strict sense | **CLOSED — VERIFIED** |
| E7-E11 | noise, mains, gaps, speed, quality rating | - | - | 78301d1 | the same records with recorded noise; docs/PROTOCOL.md | all met | - | quality rating misses about half of the windows at 0 dB | **CLOSED — VERIFIED** |
| NOISE | not worse than the baseline in strong noise (no limit was set) | baseline F1 0.906 and 0.894 at 0 dB | the search back takes noise for beats | 78301d1 | the same records; docs/PROTOCOL.md | 0.874 and 0.853 | same on the development data | the simple detector is better at 6 dB and below | **FAIL** |
| CLINICAL | test in a clinic or with hardware | not intended | - | - | - | none | none | not a medical device | **BLOCKED — EXTERNAL REQUIREMENT** |

## WP08: [Azlaan20/headstarterai.github.io](https://github.com/Azlaan20/headstarterai.github.io)

CI: 2 required checks on main. Security: CodeQL, secret scanning, dependency audit; main branch protected.

| Requirement | Criterion | First result | Cause and correction | Commit | New test | New result | Regression | Limitation | Status |
|---|---|---|---|---|---|---|---|---|---|
| PORTFOLIO | case studies agree with the repositories | numbers of the first round | five case studies updated, two added | - | - | published | site tests pass | - | **CLOSED — VERIFIED** |
| DEMOS | every online demo says where its data come from | four of the seven projects without a demo | replays for gestures, ECG, vehicle and battery; the radar simulation of the lab was there before | - | - | all seven projects have a demo, labelled by origin | - | the radar demo is a simulation written for the page, not the project code; no demo is a live system | **CLOSED — VERIFIED** |
| REVIEW | independent review of the whole programme | missing | nobody available | - | - | none | none | needs a person who did not take part | **BLOCKED — EXTERNAL REQUIREMENT** |
