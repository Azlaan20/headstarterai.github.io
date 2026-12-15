# Simulation methodology and labelling

The website uses four result labels, defined in `src/data/projects.ts` (`ResultKind`) and shown next to every figure:

| Label | Meaning | Example |
| --- | --- | --- |
| Measured | Recorded on physical hardware, with the instrument named | Holter ECG amplitude on an oscilloscope |
| Simulation | Produced by a model in software, with the baseline it is compared against | Radar OSPA error against CA-CFAR |
| Design | A design target or computed value, not a test | Filter cut-off frequencies |
| Reported | Stated in a source document without enough detail to reproduce | Holter display latency below 50 ms |

Project-level validation badges: "Simulation only" (no physical data, the three flagship projects), "Built and measured" (the Holter prototype).

## Flagship projects

All three use synthetic data generated from documented models, with fixed seeds so that results reproduce exactly (`reproducibility.md`):

- **FMCW radar**: synthetic IF signals from point targets with noise; detection by CA-CFAR and OS-CFAR; tracking with a GNN tracker; metric OSPA. No real radar captures.
- **Vehicle state estimation**: a bicycle model with a Pacejka tyre and a friction change between dry and wet sections; EKF/UKF estimators; metrics RMSE and NEES consistency.
- **Battery SOC**: a 2-RC equivalent-circuit model, fresh and aged parameter sets, drive-cycle current profile; EKF and adaptive EKF; metrics RMSE in percentage points and 3σ coverage.

Simulation shows the algorithms behave as intended under the model's assumptions; it does not show performance on real sensors, vehicles or cells. The real-data plan is in `reproducibility.md`.

## Browser lab

The four lab demos run the same kind of models in TypeScript (`src/lib`). They are teaching tools: each shows its equations, uses a visible seed where noise is random, and exports what was plotted as CSV with parameters and units. Unit tests check the numerics (Kalman covariance stays symmetric positive semi-definite, FFT matches a direct DFT, the biquad notch attenuates at its centre frequency, unstable PID gains are detected).
