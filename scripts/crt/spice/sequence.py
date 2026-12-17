"""Solve consecutive film samples, each as a complete raster with its own blank pre-roll.
Keep transient files in private per-worker scratch space. The browser needs only RGB and K.
"""

import argparse
import base64
import hashlib
import json
import tempfile
from multiprocessing import Pool
from pathlib import Path
import run

BASE = run.OUT / "sequence"
BASE.mkdir(exist_ok=True)
key = hashlib.sha256(
    (run.deck + run.libs + Path(run.__file__).read_text()).encode()
).hexdigest()
film = run.PUB / "../drafts/motion/loop-giza-dawn-01-khufu-mp4.mp4"
moviehash = hashlib.sha256(film.read_bytes()).hexdigest()


def solve(frame):
    sec = frame / 24
    name = BASE / f"frame-{frame:04d}.json"
    if name.is_file():
        prev = json.loads(name.read_text())
        if prev.get("key") == key and prev.get("film") == moviehash:
            return prev["steps"]
    with tempfile.TemporaryDirectory(dir=BASE) as folder:
        record = run.film_frame(sec, Path(folder))
        record.update(key=key, film=moviehash, frame=frame)
        tmp = Path(folder) / name.name
        tmp.write_text(json.dumps(record, separators=(",", ":")))
        tmp.replace(name)
        print(frame, record["steps"], flush=True)
        return record["steps"]


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--start", type=int, default=90)
    p.add_argument("--count", type=int, default=48)
    p.add_argument("--workers", type=int, default=6)
    args = p.parse_args()
    assert 0 <= args.start < 360 and 0 < args.count <= 360 - args.start
    indices = range(args.start, args.start + args.count)
    with Pool(args.workers) as workers:
        counts = workers.map(solve, indices, chunksize=1)
    report = {
        "fps": 24,
        "first": args.start,
        "frames": len(indices),
        "steps": sum(counts),
        "key": key,
        "film": moviehash,
        "runs": [],
    }
    for index in indices:
        f = BASE / f"frame-{index:04d}.json"
        data = json.loads(f.read_text())
        assert (
            data["frame"] == index
            and len(base64.b64decode(data["volts"])) == 288 * 224 * 6
        )
        assert len(base64.b64decode(data["source"])) == 288 * 224 * 3
        for k in ("volts", "source", "key", "film"):
            del data[k]
        report["runs"].append(
            dict(data, sha256=hashlib.sha256(f.read_bytes()).hexdigest())
        )
    (BASE / "sequence-receipt.json").write_text(json.dumps(report, indent=2) + "\n")
    print(len(counts), "fields solved in", sum(counts), "steps")
