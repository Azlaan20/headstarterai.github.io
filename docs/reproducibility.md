# Reproducibility of the three flagship projects

Checked 15 December 2026 from fresh clones of the public repositories, in a clean Linux environment (Python 3.13, NumPy 2.5.5, SciPy 1.18.1, Matplotlib 3.11.2, each in its own virtual environment, installed from `pyproject.toml`).

| Repository | Commit | Tests | `run_experiments` | Wall time | Result |
| --- | --- | --- | --- | --- | --- |
| fmcw-radar-pipeline | ba1c352 | 11 passed | Completed | ≈77 s | `results.json` identical to the committed file |
| vehicle-state-estimation | 2781aa0 | 8 passed | Completed | ≈104 s | Identical except `runtime_us` (wall-clock timing: 258→285, 194→198, 261→271 µs per step), which is expected to vary by machine |
| battery-soc-estimation | ca85d9a | 7 passed | Completed | ≈31 s | `results.json` identical to the committed file |

Regenerated figure PNGs differ byte-wise from the committed ones (different Matplotlib version and font rendering); the numbers behind them are identical. Nothing was committed or pushed to these repositories.

All results are from simulation with fixed random seeds. Every figure quoted on the website was checked against `results.json`; one was wrong and is corrected: the vehicle project's wet-section sideslip error is 1.44° → 0.11°, not 0.08° (0.08° was the dry-section value).

## Limitations stated on the site

- Radar: OS-CFAR is shown with its OSPA error (1.52 m), not only CA-CFAR's better case.
- Vehicle: instantaneous NEES lies inside the 95 % bounds only about 56 % of the time; the time-averaged statistic is the one that passes.
- Battery: on the aged cell the EKF's 3σ bound covers the true SOC only 10 % of the time; the adaptive filter is needed there.

## Real-data validation (not done, blocked)

Public datasets could not be downloaded here because the workspace only reaches package registries. Proposed next steps, in order of value:

1. **Battery SOC**: LG 18650HG2 Li-ion dataset (Kollmeyer et al., McMaster University, Mendeley Data, CC BY 4.0): drive cycles at several temperatures with measured current, voltage and reference SOC. Fit the 2-RC model on one temperature, evaluate EKF and adaptive EKF on held-out cycles, report RMSE and coverage against coulomb counting from the dataset's reference.
2. **Vehicle state**: a public vehicle-dynamics dataset with measured sideslip (for example from a Correvit-equipped test vehicle) to check β estimation; road-friction ground truth is rarely public, so μ would remain simulation-validated.
3. **Radar**: TI mmWave raw ADC captures (published with TI's demos) to run the range-Doppler and CFAR stages on real data; tracking would need a labelled dataset such as RADIal.

Until then, every flagship page and card says "Simulation only".
