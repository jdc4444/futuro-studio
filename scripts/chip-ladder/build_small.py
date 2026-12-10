"""Build the small rungs: single cells and the counter, as one JS data module.

Every rectangle in the output is a drawn shape from GDS (decomposed into
boxes), tagged with the net it belongs to; every transistor is a place where
polysilicon crosses diffusion. See sky130.py.

usage: build_small.py <cells dir> <counter.gds> <place_route.json> <out.js> [<crop.json> ...]
"""
import json
import sys
from pathlib import Path

import klayout.db as db

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sky130  # noqa: E402

cells_dir, counter_gds, pr_json, out_js = sys.argv[1:5]
crop_files = sys.argv[5:]
G = sky130.GRID
PREFIX = 'sky130_fd_sc_hd__'
CELLS = ['inv_1', 'nand2_1', 'xor2_1', 'ha_1', 'maj3_1', 'fa_1', 'dfxtp_1', 'dfrtp_1']
INST_NAME_PROP = 61


def q(v):
    assert v % G == 0, 'off the 5 nm grid: %r' % v
    return v // G


def record(ex, box, name, source, insts=(), ports=()):
    """ex: sky130.extract result. box: db.Box boundary. insts: (name, cell, db.Box)."""
    ox, oy = box.left, box.bottom
    n = ex['nnets']
    names = [''] * n
    roles = [''] * n
    conn = [[] for _ in range(n)]     # (inst index, pin) per net
    inst_boxes = [b for _, _, b in insts]

    def inst_at(x, y):
        for k, b in enumerate(inst_boxes):
            if b.left <= x <= b.right and b.bottom <= y <= b.top:
                return k
        return -1

    port_names = set(ports)
    for text, layer, x, y, net in ex['labels']:
        k = inst_at(x, y) if insts else -1
        if text in port_names and (k < 0 or not insts):
            names[net] = text
            continue
        if not insts:
            names[net] = text
            continue
        if k < 0:
            if text in ('VPWR', 'VGND'):
                names[net] = text
            continue
        if text in ('VPWR', 'VGND', 'VPB', 'VNB'):
            if not names[net]:
                names[net] = text
            continue
        if (k, text) not in conn[net]:
            conn[net].append((k, text))
    for net in range(n):
        if names[net] or not conn[net]:
            continue
        drivers = [(k, p) for k, p in conn[net] if p in sky130.OUTPUT_PINS]
        k, p = (drivers or conn[net])[0]
        names[net] = '%s.%s' % (insts[k][0], p)
    # a net with no name is internal to one cell: name it by where it sits
    counters = {}
    centre = {}
    for key, rects in ex['rects'].items():
        for x0, y0, x1, y1, net in rects:
            if net >= 0 and net not in centre:
                centre[net] = ((x0 + x1) // 2, (y0 + y1) // 2)
    for net in range(n):
        if names[net]:
            continue
        k = inst_at(*centre.get(net, (ox, oy))) if insts else -1
        owner = insts[k][0] if k >= 0 else ''
        counters[owner] = counters.get(owner, 0) + 1
        names[net] = (owner + '.' if owner else '') + 'n%d' % counters[owner]
    for net in range(n):
        nm = names[net]
        pin = nm.split('.')[-1]
        if nm == 'VPWR':
            roles[net] = 'v'
        elif nm == 'VGND':
            roles[net] = 'g'
        elif pin in ('clk', 'CLK'):
            roles[net] = 'k'
        elif pin in ('rst_n', 'RESET_B'):
            roles[net] = 'r'
        elif pin in ('COUT', 'carry', 'one') or (insts and pin == 'CIN'):
            roles[net] = 'c'
        elif pin == 'SUM':
            roles[net] = 'f'
        elif pin == 'Q' or nm.startswith('q['):
            roles[net] = 'q'
        elif pin in sky130.OUTPUT_PINS:
            roles[net] = 'o'
        elif '.n' in nm or (not insts and nm.startswith('n') and nm[1:].isdigit()):
            roles[net] = 'i'
        else:
            roles[net] = 'x'
    layers = {}
    count = 0
    for key in sky130.LAYER_KEYS:
        flat = []
        for x0, y0, x1, y1, net in sorted(ex['rects'][key]):
            flat += [q(x0 - ox), q(y0 - oy), q(x1 - x0), q(y1 - y0), net]
            count += 1
        if flat:
            layers[key] = flat
    fets = []
    for f in ex['fets']:
        x0, y0, x1, y1 = f['box']
        fets += [1 if f['t'] == 'p' else 0, f['g'], f['s'], f['d'], q(x0 - ox), q(y0 - oy), q(x1 - x0), q(y1 - y0)]
    rec = {
        'name': name, 'source': source, 'u': G,
        'box': [q(box.width()), q(box.height())],
        'nets': names, 'roles': ''.join(r or 'x' for r in roles),
        'fets': fets, 'L': layers, 'shapes': count,
    }
    if insts:
        rec['insts'] = [[nm, cell.replace(PREFIX, ''), q(b.left - ox), q(b.bottom - oy), q(b.width()), q(b.height())]
                        for nm, cell, b in insts]
        rec['conn'] = [[net, k, pin] for net in range(n) for k, pin in conn[net]]
    return rec


def cell_boundary(ly, cell):
    li = ly.find_layer(81, 4)      # areaid.standardc: the cell's own outline
    if li is not None and not cell.bbox_per_layer(li).empty():
        return cell.bbox_per_layer(li)
    li = ly.find_layer(235, 4)     # prBoundary
    if li is not None and not cell.bbox_per_layer(li).empty():
        return cell.bbox_per_layer(li)
    return cell.bbox()


out = {'cells': {}, 'layers': [{'key': k, 'gds': [gl, dt], 'z': [z0, z1]} for k, gl, dt, z0, z1, _ in sky130.LAYERS]}
for c in CELLS:
    ly = db.Layout()
    path = '%s/%s%s.gds' % (cells_dir, PREFIX, c)
    ly.read(path)
    top = ly.top_cells()[0]
    ex = sky130.extract(ly, top)
    rec = record(ex, cell_boundary(ly, top), PREFIX + c,
                 'google/skywater-pdk-libs-sky130_fd_sc_hd cells/%s/%s%s.gds' % (c.rsplit('_', 1)[0], PREFIX, c),
                 ports=[t for t, *_ in ex['labels']])
    out['cells'][c] = rec
    print('%-10s %3d transistors %3d nets %4d boxes' % (c, len(ex['fets']), ex['nnets'], rec['shapes']))

# the counter
ly = db.Layout()
ly.read(counter_gds)
top = ly.cell('dao_counter4')
pr = json.loads(Path(pr_json).read_text())
insts = []
for inst in top.each_inst():
    insts.append((inst.property(INST_NAME_PROP), inst.cell.name,
                  inst.cell.bbox_per_layer(ly.find_layer(81, 4)).transformed(inst.trans)))
order = {i['name']: k for k, i in enumerate(pr['instances'])}
insts.sort(key=lambda t: order[t[0]])
ex = sky130.extract(ly, top)
rec = record(ex, db.Box(*pr['boundary_nm']), 'dao_counter4', pr['how'], insts=insts, ports=list(pr['ports']))
rec['ports'] = {name: rec['nets'].index(name) for name in pr['ports']}
rec['routing'] = pr['nets']
rec['checks'] = pr['rule_checks_violations']
assert len(ex['fets']) == pr['transistors_expected'], (len(ex['fets']), pr['transistors_expected'])
out['counter'] = rec
print('%-10s %3d transistors %3d nets %4d boxes' % ('counter', len(ex['fets']), ex['nnets'], rec['shapes']))

for path in crop_files:
    crop = json.loads(Path(path).read_text())
    out[crop['key']] = crop['record']

Path(out_js).write_text(
    '// Generated by scripts/chip-ladder/build_small.py. Do not edit.\n'
    '// Real SKY130 layout, as boxes tagged with nets; see docs/dao-chip-ladder.md.\n'
    '// Cell layout (c) The SkyWater PDK Authors, Apache-2.0; see public/dao/chip-ladder/NOTICE.\n'
    'export const DATA = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print('wrote', out_js, Path(out_js).stat().st_size, 'bytes')
