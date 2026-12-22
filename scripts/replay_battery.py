"""Data of the lab page 'battery-replay': held-out drive cycles of the Panasonic cell, calculated by battery-soc-estimation.

python scripts/replay_battery.py ../battery-soc-estimation DATA_FOLDER   (with the packages of that project)
Shown: the cycles with the smallest, the middle and the largest error of the EKF, with added sensor errors and a wrong start.
"""

import json
import sys
from dataclasses import replace
from pathlib import Path

repo, data = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
sys.path.insert(0, str(repo / "scripts"))

import numpy as np  # noqa: E402
import run_lg_benchmark as base  # noqa: E402
import run_panasonic_benchmark as pan  # noqa: E402
from socest import EKF, Tuning, coulomb_counting  # noqa: E402
from socest.lab import SensorFault, run_lab, soc_metrics  # noqa: E402
from socest.thermal import ThermalModel  # noqa: E402

CASE = "sensor_errors_wrong_start"
conf = json.loads((repo / "configs/panasonic_benchmark.json").read_text())
stored = json.loads((repo / "results/panasonic_heldout.json").read_text())
rows = sorted((r for r in stored["cycles"] if r["scenario"] == CASE and r["estimator"] == "ekf"), key=lambda r: r["rmse_pp"])
pan.start(data / pan.ZIP)
clips = []
for rank, row in (("smallest error", rows[0]), ("middle", rows[len(rows) // 2]), ("largest error", rows[-1])):
    t, q = row["temperature"], conf["capacity_ah"][str(row["temperature"])]
    model = ThermalModel.from_dict(stored["model"])
    model = ThermalModel(model.temperatures, [replace(s, capacity_ah=q) for s in model.sets])
    rec = base.archive().load(t, row["cycle"], conf["dt_s"])
    sc, ref = conf["scenarios"][CASE], rec.soc(q)
    seen = SensorFault(**sc.get("fault", {})).apply(rec, seed=1)
    tuning = Tuning(**{**conf["tuning"], **conf["estimators"]["ekf"].get("tuning", {})})
    run = run_lab(EKF(model.at(23.9), sc["start_soc"], rec.dt, tuning, adaptive=False), seen, model)
    count = coulomb_counting(seen.current, rec.dt, sc["start_soc"], q)
    error = soc_metrics(rec.t, run.soc, ref, run.soc_sd, base.SKIP)["rmse_pp"]
    assert abs(error - row["rmse_pp"]) < 0.01, (error, row["rmse_pp"])  # the same as in the published result
    k = np.linspace(0, len(rec.t) - 1, 500).round().astype(int)
    r = lambda x, d: [round(float(v), d) for v in np.asarray(x)[k]]  # noqa: E731
    clips.append({
        "name": f"{row['cycle'].replace('_', ' ')}, {t} °C, {rank}", "rmse": round(row["rmse_pp"], 2),
        "count": round(soc_metrics(rec.t, count, ref, None, base.SKIP)["rmse_pp"], 2),
        "t": r(rec.t / 60, 2), "truth": r(100 * ref, 2), "estimate": r(100 * run.soc, 2),
        "sd": r(100 * run.soc_sd, 2), "simple": r(100 * count, 2), "extra": r(rec.current, 2),
    })  # fmt: skip
    print(clips[-1]["name"], clips[-1]["rmse"], clips[-1]["count"])
out = Path(__file__).resolve().parents[1] / "public/data/replay-battery.json"
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({"clips": clips}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
print(out.stat().st_size)
