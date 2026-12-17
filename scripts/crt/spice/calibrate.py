"""Characterize the running receiver with gray stairs independent of the films."""

import base64
import hashlib
import json
import tempfile
from pathlib import Path
import numpy as np
import run

# 32 plateaux per line. Repeat all 256 levels 28 times, rotating the
# starting position between passes to decorrelate video and flyback ripple.
steps = np.empty((224, 32), dtype=np.uint8)
for y in range(224):
    offset = (y // 8) * 11
    steps[y] = np.roll(np.arange(32) * 8 + y % 8, offset)
    if (y // 8) % 2:
        steps[y] = steps[y, ::-1]
wave = np.repeat(np.repeat(steps, 9, axis=1)[:, :, None], 3, axis=2)
out = run.OUT
with tempfile.TemporaryDirectory(dir=out) as work:
    result = run.raster(wave.tobytes(), 0, Path(work))
k = np.frombuffer(base64.b64decode(result["volts"]), "<u2").reshape(224, 32, 9, 3)
# Drop the first five pixels after a transition. Fit only the DC operating
# point for each level. Keep a separate estimate of the residual spread.
valid = np.median(k[:, :, 5:, :], axis=2)
plateaux = np.stack([valid[steps == i] for i in range(256)])
nominal = np.median(plateaux, axis=1)
scatter = np.median(np.abs(plateaux - nominal[:, None, :]), axis=1)
assert np.all(np.isfinite(nominal)) and np.all(nominal[0] - nominal[-1] > 7000)
# A shared neutral curve preserves balance at zero input. Isotonic pooling
# suppresses small wiggles where the cathode is already at cutoff.
codes = np.mean(nominal, axis=1)
blocks = []
for level in codes:
    blocks.append([level, 1])
    while len(blocks) > 1 and blocks[-1][0] > blocks[-2][0]:
        (b, m), (a, n) = blocks.pop(), blocks.pop()
        blocks.append([(b * m + a * n) / (m + n), m + n])
curve = [round(a) for a, count in blocks for _ in range(count)]
assert len(curve) == 256 and np.max(np.diff(curve)) <= 0
run.publish("graySweep", curve)
summary = dict(
    steps=result["steps"],
    repeats=28,
    black=curve[0] / 100,
    white=curve[-1] / 100,
    medianAbsoluteDeviationV=float(np.median(scatter)) / 100,
    input_sha256=hashlib.sha256(wave.tobytes()).hexdigest(),
    circuit_sha256=hashlib.sha256((run.deck + run.libs).encode()).hexdigest(),
)
(out / "calibration-receipt.json").write_text(json.dumps(summary, indent=2) + "\n")
print(summary)
