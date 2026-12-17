"""Solve one G07 raster per film frame. Keep scratch data separate for each worker."""

import argparse
import base64
import hashlib
import json
import subprocess
import tempfile
from multiprocessing import Pool
from pathlib import Path
import run

BASE = run.OUT / "one-sky"
BASE.mkdir(exist_ok=True)
film = run.PUB / "../drafts/motion/loop-giza-dawn-01-khufu-mp4.mp4"
digest = lambda raw: hashlib.sha256(raw).hexdigest()
circuit = digest((run.deck + run.libs).encode())
key = digest((run.deck + run.libs + Path(run.__file__).read_text()).encode())
moviehash = digest(film.read_bytes())
size = 288 * 224 * 3
total = 360


def frame_data(index):
    with (BASE / "indexed.rgb").open("rb") as f:
        f.seek(size * index)
        data = f.read(size)
        assert len(data) == size
        return data


def verify(record, index, raw):
    assert record["frame"] == index and abs(record["seconds"] - index / 24) < 1e-8
    assert record["width"] == 288 and record["height"] == 224
    assert record["film"] == moviehash and record["steps"] > 400000
    assert base64.b64decode(record["source"], validate=True) == raw
    assert len(base64.b64decode(record["volts"], validate=True)) == size * 2
    assert 100 < record["rail"] < 140 and 18000 < record["hv"] < 30000


def solve(index):
    name = BASE / f"frame-{index:04d}.json"
    raw = frame_data(index)
    if name.is_file():
        prev = json.loads(name.read_text())
        if prev.get("key") == key and prev.get("film") == moviehash:
            verify(prev, index, raw)
            return prev["steps"]
    with tempfile.TemporaryDirectory(dir=BASE) as folder:
        record = run.raster(raw, index / 24, Path(folder))
        record.update(key=key, film=moviehash, frame=index)
        verify(record, index, raw)
        tmp = Path(folder) / name.name
        tmp.write_text(json.dumps(record, separators=(",", ":")))
        tmp.replace(name)
        print("solved", index, record["steps"], flush=True)
        return record["steps"]


def migrate():
    # Reuse a shorter run only after checking deck, movie, frame bytes, hashes
    # and a fresh end-to-end comparison for the first common raster.
    old = run.OUT / "sequence"
    file = old / "sequence-receipt.json"
    if not file.is_file() or not (run.OUT / "frame-receipt.json").is_file():
        return
    receipt = json.loads(file.read_text())
    if (
        receipt["film"] != moviehash
        or json.loads((run.OUT / "frame-receipt.json").read_text())["sha256"] != circuit
    ):
        return
    baseline = BASE / f"frame-{receipt['first']:04d}.json"
    if not baseline.exists():
        return
    test = json.loads(baseline.read_text())
    oldfirst = json.loads((old / baseline.name).read_text())
    if test["key"] != key or any(
        test[x] != oldfirst[x]
        for x in ("source", "steps", "volts", "rail", "hv", "supply")
    ):
        return
    for rec in receipt["runs"]:
        index = rec["frame"]
        out = BASE / f"frame-{index:04d}.json"
        if out.exists():
            continue
        buf = (old / out.name).read_bytes()
        if digest(buf) != rec["sha256"]:
            continue
        data = json.loads(buf)
        verify(data, index, frame_data(index))
        data.update(key=key, prior_hash=rec["sha256"])
        out.write_text(json.dumps(data, separators=(",", ":")))
        print("verified", index, data["steps"], flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--workers", type=int, default=10)
    args = p.parse_args()
    with (BASE / "indexed.rgb.tmp").open("wb") as output:
        subprocess.run(
            [
                "ffmpeg",
                "-loglevel",
                "error",
                "-i",
                str(film),
                "-vf",
                "crop=trunc(ih*4/3/2)*2:ih,scale=288:224:flags=lanczos",
                "-fps_mode",
                "passthrough",
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgb24",
                "-",
            ],
            stdout=output,
            check=True,
        )
    assert (BASE / "indexed.rgb.tmp").stat().st_size == total * size
    (BASE / "indexed.rgb.tmp").replace(BASE / "indexed.rgb")
    # Begin with the previous clip's first frame while the rest of the pool
    # works on the opening. No two tasks write the same sample.
    with Pool(args.workers) as workers:
        common = workers.apply_async(solve, (90,))
        first = [i for i in range(total) if i < 90 or i >= 138]
        pool = workers.map_async(solve, first, chunksize=1)
        common.get()
        migrate()
        pool.get()
        workers.map(solve, range(91, 138), chunksize=1)
    report = {
        "fps": 24,
        "first": 0,
        "frames": total,
        "steps": 0,
        "key": key,
        "film": moviehash,
        "circuit": circuit,
        "runs": [],
    }
    for index in range(total):
        f = BASE / f"frame-{index:04d}.json"
        data = json.loads(f.read_text())
        verify(data, index, frame_data(index))
        assert data["key"] == key
        report["steps"] += data["steps"]
        for k in ("volts", "source", "key", "film"):
            del data[k]
        report["runs"].append(dict(data, sha256=digest(f.read_bytes())))
    (BASE / "sequence-receipt.json").write_text(json.dumps(report, indent=2) + "\n")
    print(total, "rasters verified", report["steps"], "steps", flush=True)
