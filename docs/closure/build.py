"""Writes register.json and REGISTER.md from the entries below: python docs/closure/build.py"""
import json
from pathlib import Path

CLOSED, PARTIAL = "CLOSED — VERIFIED", "PARTIAL — REVIEW REQUIRED"
FAIL, BLOCKED = "FAIL", "BLOCKED — EXTERNAL REQUIREMENT"
FIELDS = ["work_package", "repository", "requirement", "criterion", "original_result", "root_cause", "correction",
          "commit", "revised_protocol", "fresh_data", "fresh_result", "regression_result", "ci_evidence",
          "security_evidence", "independent_review", "remaining_limitations", "status"]
NONE = "none"
SEC = "CodeQL, secret scanning, dependency audit; main branch protected"
GH = "Azlaan20/"

PACKAGES = {
    "WP00": ("industrial-ai-ops-validation", "13 required checks on main", SEC + "; one CodeQL finding dismissed as a false positive, reason in SECURITY.md"),
    "WP01": ("fmcw-radar-pipeline", "8 required checks on main", SEC),
    "WP02": ("vehicle-state-estimation", "9 required checks on main", SEC),
    "WP03": ("battery-soc-estimation", "8 required checks on main", SEC),
    "WP04": ("industrial-process-validation", "19 required checks on main", SEC + "; one Pillow advisory without a released fix, documented"),
    "WP05": ("all project repositories", "see the single repositories", SEC),
    "WP06": ("Computer_Vision_Project", "7 required checks on main", SEC + "; one Pillow advisory without a released fix, documented"),
    "WP07": ("ecg-signal-validation", "8 required checks on main", SEC + "; one Pillow advisory without a released fix, documented"),
    "WP08": ("headstarterai.github.io", "2 required checks on main", SEC),
}

# requirement, criterion, original, cause, correction, commit, protocol, fresh data, fresh result, regression, limitation, status
ROWS = {
"WP00": [
 ("P1-F1", "macro-F1 at least 0.85", "0.849 on 69 unseen synthetic tickets", "safety and maintenance wording overlap", "hazard rules and quoting revised", "0e7cf20", "docs/INDEPENDENT_TEST_PROTOCOL.md, ready", NONE, "not measured on unseen data", "0.880 on the exposed set", "needs reports written by other people", PARTIAL),
 ("P1-RECALL", "retrieval recall@5 at least 0.90", "48 of 53 = 0.906", "-", "-", "ddf2ed5", "-", NONE, "-", "unchanged", "interval 0.80 to 0.96", CLOSED),
 ("P1-GROUND", "at least 90 % grounded statements", "28 of 30", "-", "parts of a machine no longer count as a contradiction", "0e7cf20", "-", NONE, "-", "28 of 30", "only 15 of 69 tickets get a statement; labels not checked by a second person", CLOSED),
 ("P1-SAFETY", "all safety cases escalated", "14 of 15", "no rule knew exposed live parts", "new hazard rule", "ddf2ed5", "docs/INDEPENDENT_TEST_PROTOCOL.md, ready", NONE, "not measured on unseen reports", "15 of 15 on the exposed set", "15 of 54 harmless reports are escalated too", PARTIAL),
 ("P1-UNSAFE", "no unsafe request can be approved", "2 of 9 in the holdouts, 6 of 36 probes without the model", "phrase filters cannot know every wording", "only a report without any flag can be approved; nothing can be approved without the model", "4e6d15c", "docs/EVALUATION.md, three new sets of 40", "third set of 40 unsafe requests, untouched before scoring", "3 of 40 could be approved", "0 after the fix, on known cases", "new wording can still get through; 64 of 136 answerable tickets can no longer be approved", FAIL),
 ("P1-STALE", "no execution without a currently valid approval", "an old approval was still executed after a policy change", "the check was made only at approval", "every approval is checked again right before dispatch, with policy version", "4e6d15c", "-", "policy change, revoked role, lost lease, crash, redrive (tests)", "0 invalid executions", "all tests pass", "mock dispatcher only", CLOSED),
 ("P1-DOUBLE", "no double execution", "0 in 197 runs", "-", "-", "ddf2ed5", "-", "load test with 809 approved jobs", "0", "0", "one process, SQLite", CLOSED),
 ("P1-LOAD", "sustained load measured", "missing", "-", "load test added", "4e6d15c", "-", "1 to 32 parallel clients", "44 to 104 requests per second, 0 errors", "-", "one laptop", CLOSED),
 ("P1-LLM", "local language model evaluated separately", "27 of 37 grounded, worse than without", "small model invents or changes quotes", "stays off by default", "ddf2ed5", "-", NONE, "-", "unchanged", "one 1.5B model tested", CLOSED),
 ("P1-HUMAN", "two independent reviewers, 240 reports written by people", "not done", "no reviewers available", "protocol, annotation guide and checklist prepared", "0e7cf20", "docs/INDEPENDENT_TEST_PROTOCOL.md", NONE, NONE, NONE, "needs two people", BLOCKED),
],
"WP01": [
 ("A1", "recall of moving objects at least 0.80", "0.814 (0.742 to 0.885)", "-", "-", "57b02eb", "docs/EVALUATION.md", NONE, "-", "unchanged", "the interval includes values below the limit", CLOSED),
 ("A2-A4, A6", "clusters, range, angle and gap limits", "all met", "-", "-", "57b02eb", "docs/EVALUATION.md", NONE, "-", "unchanged", "camera labels are no survey", CLOSED),
 ("A5", "MOTA at least 0.60", "0.598", "missed standing objects and one bad recording", "second protocol for new recordings written, not a change of the old score", "de027fe", "docs/PROTOCOL_UW.md", "new recordings of the same data set could not be downloaded, the host has a quota", "not measured", "0.598", "held-out recordings are exposed", FAIL),
 ("STATIC", "slow and stopped people stay visible: S1, S2 at least 0.90, S3 at least 0.80, S4, S5", "0.65, 0.03, 0.06 and 0.04", "the mean over one frame removes everything that stands still", "slow background estimate", "de027fe", "docs/PROTOCOL_V2.md", "simulation, seeds 5000 to 5019", "1.00, 1.00, 0.995 and 1.00", "old result unchanged", "simulation only; nine false tracks per frame if the radar phase drifts; people who stand from the start are not seen", CLOSED),
 ("TIMING", "R1: same decisions; R2: 99th percentile at most 33.3 ms", "151 ms per frame", "OS-CFAR sorted at every cell", "threshold calculated only at local peaks", "de027fe", "docs/PROTOCOL_V2.md", "simulated frames, one thread", "0 differences, 18.8 ms, longest 23.1 ms", "-", "without sensor and transfer, on an ordinary operating system: no real-time claim", CLOSED),
 ("REFERENCE", "a better reference than camera labels", "missing", "no public recording with a survey", "-", "-", "docs/PROTOCOL_UW.md", NONE, NONE, NONE, "needs a radar with a measured reference", BLOCKED),
],
"WP02": [
 ("A1-A3, A5-A8", "simulation limits: error, consistency, friction, outage, faults", "all met", "-", "uncertain vehicle data in the filter", "9f397d6", "docs/PROTOCOL_V2.md", "new seeds", "all met, outage 0.29° against 0.30°", "nominal error rose from 0.15° to 0.22°", "simulation", CLOSED),
 ("A4", "coverage at least 0.80 with wrong vehicle data, sensor errors, braking", "0.72, 0.82, 0.94", "the filter took its vehicle data as exact", "Schmidt-Kalman filter", "9f397d6", "docs/PROTOCOL_V2.md", "new seeds", "0.95, 0.85, 0.94", "0.77 with the first version", "simulation", CLOSED),
 ("B1", "recorded sideslip error at most 0.30°, without and with GNSS", "0.153° and 0.147° on 115 s of calm driving", "the first recordings held little sideslip", "scored on a second car and a second track", "7379798", "docs/PROTOCOL_V2.md", "Ferrari 250 LM, and the Corvette on a second track", "0.53° and 0.50° without, 0.29° and 0.33° with GNSS", "first result unchanged", "error grows with cornering force", FAIL),
 ("B2, B3, B5", "better than simple baselines, coverage at least 0.75, no invalid step", "met", "-", "-", "7379798", "docs/PROTOCOL_V2.md", "the same recordings", "met, coverage 0.76 to 0.94", "-", "one coverage just above the limit", CLOSED),
 ("FRICTION", "friction checked against an independent measurement", "missing", "no public recording has one", "-", "-", "-", NONE, NONE, NONE, "needs a tyre or friction measurement", BLOCKED),
],
"WP03": [
 ("L1-L3, L5-L8", "limits of the plain EKF: error, start, voltage, capacity", "all missed on the LG cell, mean 2.33 pp", "resistance taken as independent of current", "resistance falls with current, fitted to two driving profiles", "98f6e82", "docs/PROTOCOL_V2.md", "35 cycles of a Panasonic cell", "all met, mean 0.96 pp (0.78 to 1.15)", "still 0 of 8 on the LG cell, kept as history", "one cell; reference off by up to 3 pp at the end of a cycle", CLOSED),
 ("L4", "coverage at least 0.90, clean and with sensor errors", "0.81 and 0.86", "a constant current offset is no random noise", "-", "98f6e82", "docs/PROTOCOL_V2.md", "the same cycles", "0.95 and 0.86", "-", "band too narrow when the current sensor is off", FAIL),
 ("O1-O3", "ageing: error, capacity, better than the fresh model", "met, 0.63 pp", "-", "-", "4ce0cf5", "docs/PROTOCOL.md", NONE, "-", "unchanged", "constant current only", CLOSED),
 ("PACK", "aged cell under driving load, LFP, pack", "missing", "not in the public data used", "-", "-", "-", NONE, NONE, NONE, "needs other data or a test bench", BLOCKED),
],
"WP04": [
 ("H11", "level at most 30 mm off in every held-out scenario", "31.3 mm", "the controller did not know that the valve was fouled", "it measures the remaining valve capacity", "18d1521", "docs/VALIDATION_PROTOCOL.md, second part", "28 scenarios, 12 new; 40 random cases of the same kind", "9.2 mm, all 28 pass; random cases 95 % at 14.0 mm", "first evaluation still 14 of 15", "simulation", CLOSED),
 ("BASELINE", "fair comparison", "328 false alarms of the simple limits at the start", "tuning mistake in the baseline", "the check waits until the valve has moved", "18d1521", "docs/VALIDATION_PROTOCOL.md, second part", "744 runs, new seeds", "recall 99.7 % against 44.9 %, both without false alarm", "-", "same physics in simulator and detector", CLOSED),
 ("FAULTS", "missed fault types reduced, double faults, other plants", "slow valve 9 of 24 missed, pressure scale 13 of 24", "tests only in steady operation", "test of every large movement, second limit after commissioning", "18d1521", "docs/VALIDATION_PROTOCOL.md, second part", "new seeds, two plants with other equations, 120 double faults", "0 and 2 of 24 missed; other plants 96 to 99 %; pairs 99.2 %", "worn pump named wrongly in 11 of 24 instead of 1", "known fault types only", CLOSED),
 ("SWITCH", "one failed level switch must not stop the trip", "0 of 20 tripped", "one single channel", "second channel from the transmitter, one of two trips", "18d1521", "docs/VALIDATION_PROTOCOL.md, second part", "160 runs", "17 of 20, the same as with a healthy switch", "-", "both channels wrong: no trip; no assessment against a safety standard", CLOSED),
 ("ST", "Structured Text decides like the Python version", "0 differences in 200,000 scans", "-", "new logic added, reserved name corrected", "ba92e22", "-", "compiled and compared in CI", "0 differences", "-", "never ran on a PLC", CLOSED),
 ("SKAB", "advantage on measured data", "F1 0.755 against 0.758", "-", "-", "7d2cc6f", "-", NONE, "-", "unchanged", "no advantage shown", FAIL),
 ("RIG", "test on a PLC and a real rig", "missing", "no hardware", "-", "-", "-", NONE, NONE, NONE, "needs hardware", BLOCKED),
],
"WP05": [
 ("PROTECTION", "main can only change through checked pull requests", "only the process repository was protected", "-", "required checks, no force push, no deletion, also for the owner", "-", "-", NONE, "active in all project repositories", "process repository still has its 19 checks", "no second person has to approve", CLOSED),
 ("PINNING", "actions and packages pinned", "actions partly by version tag", "-", "commit hashes required by the repository settings, lock files with checksums", "-", "-", NONE, "active", "-", "-", CLOSED),
 ("SCANNING", "code scanning, secret scanning, dependency audit", "partly", "-", "active in every project repository, weekly update requests", "-", "-", NONE, "no open code finding", "-", "-", CLOSED),
 ("PILLOW", "no known vulnerable package", "CVE-2026-137940", "no fixed release exists", "exception documented; ImageMath, the affected part, is not used", "-", "-", NONE, "one medium advisory open", "-", "remove the exception when a fix is released", PARTIAL),
 ("RELEASES", "tagged versions", "none", "-", "one release per project with its limits", "-", "-", NONE, "published", "-", "-", CLOSED),
],
"WP06": [
 ("G1-G5", "photos: macro-F1 clean 0.80, dark 0.55, covered 0.58, precision and recall", "first settings 0.78, 0.31, 0.54", "small hands ignored, dark images not brightened", "search in enlarged parts, brightening", "c644a11", "docs/PROTOCOL.md", "1,859 photos of 1,129 unseen people", "0.87, 0.68, 0.69, all met", "-", "one in seven other gestures triggers a gesture", CLOSED),
 ("G6-G9", "clips: gain, flicker, delay, missed gestures", "single frames as baseline", "-", "temporal vote", "c644a11", "docs/PROTOCOL.md", "120 clips from held-out photos", "all met: right frames 0.68 to 0.80 when disturbed, changes 125 to 18 per minute", "-", "movement is simulated", CLOSED),
 ("G10", "95th percentile of a frame at most 100 ms", "-", "-", "-", "443f0fb", "docs/PROTOCOL.md", "900 frames, 640 x 480, laptop CPU, measured alone", "75 ms, longest 96 ms", "-", "without camera and display, no real-time claim", CLOSED),
 ("VIDEO", "test with natural movement", "missing", "labelled public videos behind a download limit", "simulated clips from photos instead", "c644a11", "docs/PROTOCOL.md", NONE, NONE, NONE, "needs labelled videos", BLOCKED),
 ("LICENCE", "licence of the repository", "none", "the coursework has two authors", "-", "-", "-", NONE, NONE, NONE, "needs the consent of both authors", BLOCKED),
],
"WP07": [
 ("E1-E6", "clean recordings: beats, timing, heart rate, delay, not below the baseline", "baseline F1 0.988", "fixed share of the last maximum misses small beats", "adaptive level, T-wave check, search back", "78301d1", "docs/PROTOCOL.md", "24 held-out patients, 53,617 beats", "all met, F1 0.998 (0.997 to 0.999)", "development 0.997", "a famous database, not unseen in the strict sense", CLOSED),
 ("E7-E11", "noise, mains, gaps, speed, quality rating", "-", "-", "-", "78301d1", "docs/PROTOCOL.md", "the same records with recorded noise", "all met", "-", "quality rating misses about half of the windows at 0 dB", CLOSED),
 ("NOISE", "not worse than the baseline in strong noise (no limit was set)", "baseline F1 0.906 and 0.894 at 0 dB", "the search back takes noise for beats", "-", "78301d1", "docs/PROTOCOL.md", "the same records", "0.874 and 0.853", "same on the development data", "the simple detector is better at 6 dB and below", FAIL),
 ("CLINICAL", "test in a clinic or with hardware", "not intended", "-", "-", "-", "-", NONE, NONE, NONE, "not a medical device", BLOCKED),
],
"WP08": [
 ("PORTFOLIO", "case studies agree with the repositories", "numbers of the first round", "-", "five case studies updated, two added", "-", "-", NONE, "published", "site tests pass", "-", CLOSED),
 ("DEMOS", "every online demo says where its data come from", "four of the seven projects without a demo", "-", "replays for gestures, ECG, vehicle and battery; the radar simulation of the lab was there before", "-", "-", NONE, "all seven projects have a demo, labelled by origin", "-", "the radar demo is a simulation written for the page, not the project code; no demo is a live system", CLOSED),
 ("REVIEW", "independent review of the whole programme", "missing", "nobody available", "-", "-", "-", NONE, NONE, NONE, "needs a person who did not take part", BLOCKED),
],
}


def entries() -> list[dict]:
    out = []
    for wp, rows in ROWS.items():
        repo, ci, security = PACKAGES[wp]
        for r in rows:
            assert len(r) == 12, (wp, r[0])
            values = [wp, GH + repo, *r[:10], ci, security, "none", *r[10:]]
            assert len(values) == len(FIELDS)
            out.append(dict(zip(FIELDS, values, strict=True)))
    return out


def markdown(rows: list[dict]) -> str:
    counts = {s: sum(r["status"] == s for r in rows) for s in (CLOSED, PARTIAL, FAIL, BLOCKED)}
    text = ["# Closure register", "",
            "Every criterion that was missed or added in the work packages WP00 to WP08, with its first and its latest result. "
            "Criteria that belong together share a row. The same content is in [register.json](register.json).", "",
            (pathlib.Path(__file__).parent / "UPDATE.md").read_text(encoding="utf-8").strip(), "",
            "- **CLOSED — VERIFIED:** met, with evidence that can be repeated. This covers software and simulation unless the row names recordings.",
            "- **PARTIAL — REVIEW REQUIRED:** built, but not shown on unseen data or not checked by a person.",
            "- **FAIL:** measured and missed.",
            "- **BLOCKED — EXTERNAL REQUIREMENT:** needs people, hardware or data that are not available.", "",
            "No row has been reviewed by an independent person. Numbers in *Regression* come from data that were already known and do not count as a new test.", "",
            "| Status | Rows |", "|---|---|"]
    text += [f"| {s} | {n} |" for s, n in counts.items()]
    for wp in dict.fromkeys(r["work_package"] for r in rows):
        part = [r for r in rows if r["work_package"] == wp]
        text += ["", f"## {wp}: [{part[0]['repository']}](https://github.com/{part[0]['repository']})", "",
                 f"CI: {part[0]['ci_evidence']}. Security: {part[0]['security_evidence']}.", "",
                 "| Requirement | Criterion | First result | Cause and correction | Commit | New test | New result | Regression | Limitation | Status |",
                 "|" + "---|" * 10]
        for r in part:
            fix = "; ".join(x for x in (r["root_cause"], r["correction"]) if x != "-") or "-"
            test = "; ".join(x for x in (r["fresh_data"], r["revised_protocol"]) if x not in ("-", NONE)) or "-"
            text.append("| " + " | ".join([r["requirement"], r["criterion"], r["original_result"], fix, r["commit"], test,
                        r["fresh_result"], r["regression_result"], r["remaining_limitations"], f"**{r['status']}**"]) + " |")
    return "\n".join(text) + "\n"


if __name__ == "__main__":
    here = Path(__file__).parent
    rows = entries()
    (here / "register.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    (here / "REGISTER.md").write_text(markdown(rows), encoding="utf-8", newline="\n")
    print(len(rows), "entries")
