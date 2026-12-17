"""Perturb the same transistor deck to verify actual coupling under faults."""

import json
import tempfile
from pathlib import Path

import numpy as np
import run


# Start from the same warm conditions. The drive and blanking clocks remain
# present during faults so the result must come from the analog circuit.
def test(source):
    with tempfile.TemporaryDirectory(dir=run.OUT) as work:
        folder = Path(work)
        (folder / "devices.lib").write_text(run.libs)
        data = run.solve(
            source.replace("tran 200n 18m", "tran 200n 2m"), "chassis", folder
        )
        t = data["time"]
        samples = np.linspace(0.0015, 0.002, 2049)

        def signal(key):
            return np.interp(samples, t, data[key])

        return dict(
            peakHotV=float(signal("v(hot)").max()),
            filamentRmsV=float(np.sqrt(np.mean(signal("v(filament)") ** 2))),
            saddlePeakA=float(np.abs(signal("i(lhtop)")).max()),
            redSwingV=float(np.ptp(signal("v(kr)"))),
            greenSwingV=float(np.ptp(signal("v(kg)"))),
        )


normal = test(run.deck)
inhibit = test(
    run.deck.replace("Rrun lv stop 47k", "Rrun lv stop 47k\nVfault stop 0 0")
)
red_open = test(run.deck.replace("Vred ir 0 pulse(0 4", "Vred ir 0 pulse(0 0"))
results = dict(normal=normal, runPinGrounded=inhibit, redInputGrounded=red_open)
print(json.dumps(results, indent=2))
assert inhibit["peakHotV"] < normal["peakHotV"] * 0.5
assert inhibit["filamentRmsV"] < normal["filamentRmsV"] * 0.5
assert red_open["redSwingV"] < normal["redSwingV"] * 0.2
assert red_open["greenSwingV"] > normal["greenSwingV"] * 0.8
(run.OUT / "fault-receipt.json").write_text(json.dumps(results, indent=2) + "\n")
