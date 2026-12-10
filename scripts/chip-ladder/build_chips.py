"""Convert a hardened Tiny Tapeout project (GDS or OASIS) to a compact binary.

One to one: every standard-cell instance keeps its place and orientation,
every cell keeps every drawn box on the process layers, every routed wire and
via keeps its box. Boxes are an exact decomposition of the drawn polygons.
The gate-level netlist shipped beside the layout says which cells share a
wire; instance names in the layout (GDS property 61) join the two.

usage: build_chips.py <key> <layout.gds|oas> <netlist.v> <out dir> <embed.json> <title> <source>
"""
import gzip
import json
import re
import sys
from array import array
from collections import Counter
from pathlib import Path

import klayout.db as db

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sky130  # noqa: E402

key, layout_path, netlist_path, out_dir, embed_path, title, source = sys.argv[1:8]
G = sky130.GRID
INST_NAME_PROP = 61
ROUTE_LAYERS = ['li1', 'mcon', 'met1', 'via', 'met2', 'via2', 'met3', 'via3', 'met4']
MAXLEN = 60000   # grid units; longer wires are cut into consecutive boxes


def q(v):
    assert v % G == 0, v
    return v // G


ly = db.Layout()
ly.read(layout_path)
top = ly.top_cells()[0]
die = top.bbox_per_layer(ly.find_layer(235, 4)) if ly.find_layer(235, 4) is not None else top.bbox()
print(key, top.name, 'die', die.width() / 1000, 'x', die.height() / 1000, 'um')

# ---------------------------------------------------------------- cells
cell_ids = {}
cells = []
cell_rects = array('h')
total_cell_boxes = 0
for inst in top.each_inst():
    c = inst.cell
    if c.cell_index() in cell_ids:
        continue
    li81 = ly.find_layer(81, 4)
    outline = c.bbox_per_layer(li81) if li81 is not None and not c.bbox_per_layer(li81).empty() else c.bbox()
    ranges = {}
    n = 0
    for lk, gl, dt, z0, z1, direction in sky130.LAYERS:
        region = sky130.layer_region(ly, c, gl, dt)
        if region.is_empty():
            continue
        boxes = sky130.rects_of(region, direction)
        ranges[lk] = [len(cell_rects) // 4, len(boxes)]
        for x0, y0, x1, y1 in sorted(boxes):
            cell_rects.extend((q(x0), q(y0), q(x1 - x0), q(y1 - y0)))
        n += len(boxes)
    cell_ids[c.cell_index()] = len(cells)
    short = c.name.split('__')[-1]
    # Transistors of this cell, counted where polysilicon crosses diffusion.
    fets = len(sky130.extract(ly, c)['fets'])
    cells.append({'n': short, 'lib': c.name.split('__')[0], 'k': sky130.cell_kind(c.name),
                  'w': q(outline.width()), 'h': q(outline.height()), 'r': ranges, 'boxes': n, 'count': 0, 't': fets})

# ---------------------------------------------------------------- placements
px, py, pc, po = array('i'), array('i'), array('H'), array('B')
names = {}
kinds = Counter()
flat_boxes = transistors = cap_devices = 0
for inst in top.each_inst():
    assert not inst.is_regular_array()
    t = inst.trans
    ci = cell_ids[inst.cell.cell_index()]
    names[inst.property(INST_NAME_PROP).replace('\\', '')] = len(px)   # DEF escapes [ ] with backslashes
    px.append(q(t.disp.x))
    py.append(q(t.disp.y))
    pc.append(ci)
    po.append(t.rot)
    cells[ci]['count'] += 1
    kinds[cells[ci]['k']] += 1
    flat_boxes += cells[ci]['boxes']
    if cells[ci]['k'] == 'fill':
        cap_devices += cells[ci]['t']
    else:
        transistors += cells[ci]['t']
print(' instances', len(px), 'cell types', len(cells), dict(kinds))
print(' transistors in logic cells', transistors, '; poly-over-diffusion devices in fill/decap cells', cap_devices)

# ---------------------------------------------------------------- routing
route = {}
rx, ry, rw, rh = array('i'), array('i'), array('H'), array('H')
route_boxes = 0
for lk, gl, dt, z0, z1, direction in sky130.LAYERS:
    if lk not in ROUTE_LAYERS:
        continue
    li = ly.find_layer(gl, dt)
    if li is None:
        continue
    region = db.Region(top.shapes(li))
    if region.is_empty():
        continue
    boxes = []
    for x0, y0, x1, y1 in sky130.rects_of(region, direction):
        x0, y0, w, h = q(x0), q(y0), q(x1 - x0), q(y1 - y0)
        while w > MAXLEN:
            boxes.append((x0, y0, MAXLEN, h)); x0 += MAXLEN; w -= MAXLEN
        while h > MAXLEN:
            boxes.append((x0, y0, w, MAXLEN)); y0 += MAXLEN; h -= MAXLEN
        boxes.append((x0, y0, w, h))
    boxes.sort(key=lambda b: (b[1], b[0]))
    route[lk] = [len(rx), len(boxes)]
    for b in boxes:
        rx.append(b[0]); ry.append(b[1]); rw.append(b[2]); rh.append(b[3])
    route_boxes += len(boxes)
    print('  route %-5s %8d boxes' % (lk, len(boxes)))

# ---------------------------------------------------------------- nets (which cells share a wire)
text = Path(netlist_path).read_text()
text = re.sub(r'//[^\n]*', '', text)
net_pins = {}
matched = unmatched = 0
for cell, inst, body in re.findall(r'\b(sky130_\w+)\s+(\\\S+|\w+)\s*\((.*?)\)\s*;', text, re.S):
    name = inst.replace('\\', '')
    idx = names.get(name)
    if idx is None:
        unmatched += 1
        continue
    matched += 1
    for pin, net in re.findall(r'\.(\w+)\s*\(\s*(\\\S+(?:\s*\[\d+\])?|[\w\[\]\.\$:]+)?\s*\)', body):
        if not net or pin in ('VPWR', 'VGND', 'VPB', 'VNB'):
            continue
        net_pins.setdefault(net.strip(), []).append((idx, pin))
edges = array('I')
net_count = 0
fanout = Counter()
for net, pins in net_pins.items():
    drivers = [i for i, p in pins if p in sky130.OUTPUT_PINS]
    sinks = [i for i, p in pins if p not in sky130.OUTPUT_PINS]
    if len(drivers) != 1 or not sinks:
        continue
    net_count += 1
    fanout[min(len(sinks), 9)] += 1
    for sidx in sinks:
        edges.extend((drivers[0], sidx))
print(' netlist: %d instances matched by name, %d not in layout; %d nets with one driver, %d cell-to-cell links'
      % (matched, unmatched, net_count, len(edges) // 2))

# ---------------------------------------------------------------- write
out = Path(out_dir)
out.mkdir(parents=True, exist_ok=True)
blob = bytearray()
buffers = {}


def put(name, arr, kind):
    while len(blob) % 4:
        blob.append(0)
    buffers[name] = {'at': len(blob), 'n': len(arr), 't': kind}
    blob.extend(arr.tobytes())


put('cellRects', cell_rects, 'i16')
put('px', px, 'i32'); put('py', py, 'i32'); put('pc', pc, 'u16'); put('po', po, 'u8')
put('rx', rx, 'i32'); put('ry', ry, 'i32'); put('rw', rw, 'u16'); put('rh', rh, 'u16')
put('edges', edges, 'u32')
(out / (key + '.bin.gz')).write_bytes(gzip.compress(bytes(blob), 9, mtime=0))
manifest = {
    'key': key, 'title': title, 'top': top.name, 'source': source, 'u': G,
    'die': [q(die.width()), q(die.height())],
    'layers': [{'key': k, 'gds': [gl, dt], 'z': [z0, z1]} for k, gl, dt, z0, z1, _ in sky130.LAYERS],
    'cells': cells, 'route': route, 'buffers': buffers, 'bytes': len(blob),
    'counts': {'instances': len(px), 'cellTypes': len(cells), 'kinds': dict(kinds),
               'transistors': transistors, 'fillDevices': cap_devices,
               'cellBoxes': flat_boxes, 'routeBoxes': route_boxes, 'boxes': flat_boxes + route_boxes,
               'nets': net_count, 'links': len(edges) // 2,
               'netlistMatched': matched, 'netlistUnmatched': unmatched},
}
(out / (key + '.json')).write_text(json.dumps(manifest, separators=(',', ':')))
print(' boxes: %d in cells + %d routed = %d; bin %d bytes, gz %d bytes'
      % (flat_boxes, route_boxes, flat_boxes + route_boxes, len(blob), (out / (key + '.bin.gz')).stat().st_size))

# ---------------------------------------------------------------- the small piece that rides in the gallery module
# A window around one flip-flop near the middle of the die, extracted to
# transistors like the counter; the places and adding cells of the whole die
# as points; and the cells around the window as outlines.
cx, cy = die.center().x, die.center().y
best = None
for i in range(len(px)):
    c = cells[pc[i]]
    if c['n'] != 'dfxtp_1':
        continue
    d = abs(px[i] * G - cx) + abs(py[i] * G - cy)
    if best is None or d < best[0]:
        best = (d, i)
fi = best[1]
ROW = 2720
row_y = (py[fi] * G) if po[fi] in (0, 6) else (py[fi] * G - ROW)
fx = px[fi] * G if po[fi] in (0, 4) else px[fi] * G - cells[pc[fi]]['w'] * G
win = db.Box(fx - 2760, row_y - ROW, fx + cells[pc[fi]]['w'] * G + 2760, row_y + 2 * ROW)


def footprint(i):
    c = cells[pc[i]]
    w, h = c['w'] * G, c['h'] * G
    x, y = px[i] * G, py[i] * G
    x0 = x if po[i] in (0, 4) else x - w
    y0 = y if po[i] in (0, 6) else y - h
    return db.Box(x0, y0, x0 + w, y0 + h)


inside = []
for i in range(len(px)):
    b = footprint(i)
    if b.left >= win.left - 10 and b.right <= win.right + 10 and b.bottom >= win.bottom - 10 and b.top <= win.top + 10:
        inside.append(i)
# snap the window to whole cells
snap = db.Box()
for i in inside:
    snap += footprint(i)
inv = {v: k for k, v in names.items()}
ex = sky130.extract(ly, top, clip=snap.enlarged(0, 240))
insts = [(inv[i], 'sky130_fd_sc_hd__' + cells[pc[i]]['n'], footprint(i)) for i in inside]
rec = sky130.record(ex, snap.enlarged(0, 240), top.name + ' window', source, insts=insts)
rec['focus'] = inside.index(fi)
hood = db.Box(snap.center().x - 30000, snap.center().y - 20000, snap.center().x + 30000, snap.center().y + 20000)
near = []
for i in range(len(px)):
    b = footprint(i)
    if hood.contains(b.center()):
        near += [q(b.left), q(b.bottom), q(b.width()), q(b.height()), 'fpcwxl'.index({'fill': 'f', 'place': 'p', 'carry': 'c', 'wire': 'w', 'choice': 'x', 'logic': 'l'}[cells[pc[i]]['k']])]
places, carries = [], []
for i in range(len(px)):
    k = cells[pc[i]]['k']
    if k in ('place', 'carry'):
        b = footprint(i)
        (places if k == 'place' else carries).extend((b.center().x // 1000, b.center().y // 1000))
embed = {'key': key, 'record': {
    'title': title, 'top': top.name, 'source': source,
    'die': manifest['die'], 'counts': manifest['counts'],
    'window': rec, 'windowAt': [q(snap.left), q(snap.bottom - 240)],
    'near': near, 'places': places, 'carries': carries,
    'transistorsInWindow': len(ex['fets']),
}}
Path(embed_path).write_text(json.dumps(embed, separators=(',', ':')))
print(' window: %d cells, %d transistors, %d boxes; %d places, %d adding cells on the die'
      % (len(inside), len(ex['fets']), rec['shapes'], len(places) // 2, len(carries) // 2))
