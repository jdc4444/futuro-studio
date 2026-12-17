"""Pack verified voltage samples for on-demand lossless browser playback."""

import base64
import gzip
import hashlib
import json
import struct
from pathlib import Path
import numpy as np

root = Path(__file__).resolve().parents[3]
folder = root / "outputs/dao-crt/spice/sequence"
report = json.loads((folder / "sequence-receipt.json").read_text())
assert report["frames"] == 48 and report["first"] == 90
block = bytearray(b"G07A")
block.extend(struct.pack("<I", report["frames"]))
prev = [np.zeros(288 * 224 * 3, dtype=d) for d in ("u1", "<u2")]
for row in report["runs"]:
    data = (folder / f"frame-{row['frame']:04d}.json").read_bytes()
    assert hashlib.sha256(data).hexdigest() == row["sha256"]
    frame = json.loads(data)
    block.extend(
        struct.pack(
            "<Idddd",
            frame["steps"],
            frame["seconds"],
            frame["rail"],
            frame["hv"],
            frame["supply"],
        )
    )
    for j, key in enumerate(("source", "volts")):
        arr = np.frombuffer(base64.b64decode(frame[key]), dtype=prev[j].dtype)
        block.extend((arr - prev[j]).tobytes())
        prev[j] = arr
out = root / "public/dao/crt/media/one-sky.g07"
out.write_bytes(gzip.compress(bytes(block), compresslevel=6, mtime=0))
assert gzip.decompress(out.read_bytes()) == block
print(out, out.stat().st_size, "bytes")
