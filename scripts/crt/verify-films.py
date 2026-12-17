"""Check exported chapters, decode every frame and test motion on each screen."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

root = Path(sys.argv[1] if len(sys.argv) > 1 else 'outputs/dao-crt/seven')
checks = root / 'checks'


def inspect(path, frames, chapters, size, watch=False):
    info = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_streams',
        '-show_chapters', '-of', 'json', str(path)
    ]))
    stream, = info['streams']
    assert (stream['width'], stream['height']) == size
    assert stream['avg_frame_rate'] == '24/1'
    assert int(stream['nb_frames']) == frames
    assert abs(float(stream['duration']) - frames / 24) < .002
    bounds = [(round(float(c['start_time']) * 24), round(float(c['end_time']) * 24))
              for c in info['chapters']]
    assert bounds == chapters, (path, bounds, chapters)
    # Measure changes in the picture, excluding the model, time and text.
    filters = 'crop=656:496:1136:248,' if watch else ''
    raw = subprocess.check_output([
        'ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-threads', '4',
        '-i', str(path), '-map', '0:v:0',
        '-vf', filters + 'scale=82:62:flags=area,format=gray',
        '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'
    ])
    stride = 82 * 62
    assert len(raw) == frames * stride
    record = dict(file=str(path.relative_to(root)), frames=frames, size=size,
                  seconds=frames/24, chapters=bounds,
                  sha256=hashlib.sha256(path.read_bytes()).hexdigest())
    if watch:
        changes = [sum(abs(b-a) for a, b in zip(raw[:stride], raw[k:k+stride])) / stride
                   for k in range(0, len(raw), stride)]
        assert max(changes) > 2, (path, max(changes))
        record['max_screen_difference_from_first'] = round(max(changes), 3)
        record['distinct_sample_seconds'] = len(set(
            raw[k:k+stride] for k in range(0, len(raw), stride*24)))
        assert record['distinct_sample_seconds'] >= 13
    print(path.name, frames, len(bounds), record.get('max_screen_difference_from_first', ''))
    return record


films = sorted((root / 'Films').glob('0*.mp4'))
assert len(films) == 7
records = [inspect(p, 360, [], (1920, 1080), True) for p in films]
records.append(inspect(root / 'Dawn-at-Giza-Seven-machines.mp4', 2520,
                       [(i * 360, (i+1) * 360) for i in range(7)], (1920, 1080)))
for name, file, count in [('assembly', 'Seven-machines-Assembly', 14),
                          ('transistor', 'Inside-a-transistor', 2)]:
    data = json.loads((checks / (name + '.json')).read_text())
    assert len(data['chapters']) == count
    records.append(inspect(root / (file + '.mp4'), data['frames'],
                           [(c['start'], c['end']) for c in data['chapters']], (1440, 960)))
(checks / 'verification.json').write_text(json.dumps(records, indent=2) + '\n')
