"""Data of the lab page 'vehicle-replay': held-out drives of two race cars, calculated by vehicle-state-estimation.

python scripts/replay_vehicle.py ../vehicle-state-estimation FERRARI_FOLDER CORVETTE_FOLDER   (with the packages of that project)
Shown: of all full windows of 20 s of a car, the one with the middle and the one with the largest error of the EKF without GNSS.
"""

import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

repo = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(repo / "scripts"))

import numpy as np  # noqa: E402
from run_revs_benchmark import run_outing, score  # noqa: E402

RATE, LENGTH = 100, 2000  # filter steps per second, steps in 20 s
CARS = (("Ferrari 250 LM", "ferrari", 2), ("Corvette, second track", "monterey", 3))


def config(name: str) -> dict:
    conf = json.loads((repo / f"configs/revs_{name}.json").read_text())
    conf["variants"] = {k: conf["variants"][k] for k in ("zero", "ekf", "ekf_gnss")}
    return conf


if __name__ != "__main__":  # a worker process only needs the imports
    CARS = ()
clips, runs = [], {}
if CARS:
    jobs = [(o, Path(sys.argv[i]) / f"{o}.mat", config(n)) for _, n, i in CARS for o in config(n)["splits"]["heldout"]]
    with ProcessPoolExecutor(4) as pool:  # one process per drive
        runs = dict(pool.map(run_outing, jobs))
for car, name, _ in CARS:
    conf = config(name)
    stored = json.loads((repo / f"results/{name}_heldout.json").read_text())["variants"]
    windows, parts = [], {"ekf": [], "ekf_gnss": []}
    for outing in conf["splits"]["heldout"]:
        out = runs[outing]
        for zero, plain, gnss in zip(out["zero"], out["ekf"], out["ekf_gnss"], strict=True):
            parts["ekf"].append(plain)
            parts["ekf_gnss"].append(gnss)
            assert len(zero["beta"]) == len(plain["beta"]) == len(gnss["beta"])
            truth = -zero["beta"]  # "always zero" minus the reference
            for a in range(0, len(truth) - LENGTH + 1, LENGTH):
                s = slice(a, a + LENGTH)
                error = float(np.degrees(np.sqrt(np.mean(plain["beta"][s] ** 2))))
                windows.append((error, truth[s], plain, gnss, s))
    for k, p in parts.items():  # the same as in the published result
        assert abs(score(p)["beta_rmse_deg"] - stored[k]["beta_rmse_deg"]) < 0.002, k
    windows.sort(key=lambda m: m[0])
    for rank, (error, truth, plain, gnss, s) in (("middle", windows[len(windows) // 2]), ("largest error", windows[-1])):
        r = lambda x, d: [round(float(v), d) for v in np.asarray(x)[::RATE // 10]]  # noqa: E731
        deg = np.degrees
        clips.append({
            "name": f"{car}, {rank}", "rmse": round(error, 2),
            "gnss": round(float(np.sqrt(np.mean(deg(gnss["beta"][s]) ** 2))), 2), "zero": round(float(np.sqrt(np.mean(deg(truth) ** 2))), 2),
            "t": r(np.arange(LENGTH) / RATE, 1), "truth": r(deg(truth), 2), "estimate": r(deg(truth + plain["beta"][s]), 2),
            "sd": r(deg(plain["beta_sd"][s]), 2), "simple": r(deg(truth + gnss["beta"][s]), 2), "extra": r(plain["ay"][s], 1),
        })  # fmt: skip
        print(len(windows), clips[-1]["name"], clips[-1]["rmse"], clips[-1]["gnss"], clips[-1]["zero"])
if CARS:
    path = Path(__file__).resolve().parents[1] / "public/data/replay-vehicle.json"
    path.write_text(json.dumps({"clips": clips}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    print(path.stat().st_size)
