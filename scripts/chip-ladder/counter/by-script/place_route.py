"""Place and wire dao_counter4 from real SKY130 cells, by script.

This is NOT the LibreLane/OpenROAD flow. It was written first, before that
flow could be run here, and is kept as a second, independent wiring of the
same netlist (the gallery shows the flow's layout, counter/librelane/). It is
a small placer and a maze router of our own:

  placement  four standard-cell rows, one place of the counter per row,
             rows alternately flipped so they share power rails, as real
             rows do: [tap][dfrtp_1][ha_1][tap]
  routing    Lee/Dijkstra maze router on the kit's own routing tracks,
             met1 horizontal (pitch 0.34 um), met2 vertical (pitch 0.46 um),
             pins reached through mcon on the cells' li1 pin shapes
  power      the cells' met1 rails, joined by one met2 strap each side

The cells are instances of the kit's GDS, untouched. The netlist is read from
dao_counter4.v. A handful of width/spacing/enclosure rules are checked at the
end; that is not a sign-off DRC.

usage: place_route.py <dir with sky130_fd_sc_hd__*.gds> <dao_counter4.v> <out.gds> <out.json>
"""
import heapq
import json
import re
import sys
from pathlib import Path

import klayout.db as db

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))
import sky130  # noqa: E402

cells_dir, verilog, out_gds, out_json = sys.argv[1:5]

ROW_H, SITE = 2720, 460
TX0, PX = 230, 460     # met2 / li1 vertical tracks
TY0, PY = 170, 340     # met1 horizontal tracks
M1, M2 = 0, 1
W = 70                 # half wire width (0.14 um wires)
PAD1 = (160, 130)      # met1 landing pad half-size (x, y): encloses mcon and via
PAD2 = (130, 160)      # met2 landing pad half-size
MCON, VIA = 85, 75     # half-size of the contact cuts
SPACE = 140            # met1 / met2 spacing
PREFIX = 'sky130_fd_sc_hd__'

# ---------------------------------------------------------------- netlist
src = Path(verilog).read_text()
src = re.sub(r'//.*', '', src)
ports = re.findall(r'(input|output)\s+wire\s*(\[\d+:\d+\])?\s*(\w+)', src)
insts = []
for cell, name, body in re.findall(PREFIX + r'(\w+)\s+(\w+)\s*\((.*?)\);', src, re.S):
    pins = dict(re.findall(r'\.(\w+)\(\s*([\w\[\]]+)\s*\)', body))
    insts.append((name, cell, pins))
port_nets = []
for direction, rng, name in ports:
    if rng:
        hi, lo = map(int, rng[1:-1].split(':'))
        port_nets += [(direction, '%s[%d]' % (name, k)) for k in range(lo, hi + 1)]
    else:
        port_nets.append((direction, name))

# ---------------------------------------------------------------- library
lib = db.Layout()
lib.dbu = 0.001
cellinfo = {}


def load(cell):
    if cell in cellinfo:
        return cellinfo[cell]
    ly = db.Layout()
    ly.read('%s/%s%s.gds' % (cells_dir, PREFIX, cell))
    top = ly.top_cells()[0]
    ex = sky130.extract(ly, top)
    pin_net = {}
    for text, layer, x, y, net in ex['labels']:
        pin_net[text] = net
    li = {}
    m1 = {}
    for x0, y0, x1, y1, net in ex['rects']['li1']:
        li.setdefault(net, db.Region()).insert(db.Box(x0, y0, x1, y1))
    for x0, y0, x1, y1, net in ex['rects']['met1']:
        m1.setdefault(net, db.Region()).insert(db.Box(x0, y0, x1, y1))
    size = top.bbox_per_layer(ly.find_layer(81, 4)) if ly.find_layer(81, 4) is not None else top.bbox()
    target = lib.create_cell(PREFIX + cell)
    target.copy_tree(top)
    info = {'cell': target, 'w': size.width(), 'pin_net': pin_net, 'li': li, 'm1': m1,
            'fets': len(ex['fets'])}
    cellinfo[cell] = info
    return info


# ---------------------------------------------------------------- placement
by_name = {name: (cell, pins) for name, cell, pins in insts}
rows = []
for k in range(4):
    rows.append([('tap_l%d' % k, 'tapvpwrvgnd_1'), ('place%d_ff' % k, 'dfrtp_1'),
                 ('place%d_ha' % k, 'ha_1'), ('tap_r%d' % k, 'tapvpwrvgnd_1')])
placed = []   # name, cell, trans, x, y(bottom of row), w
for r, row in enumerate(rows):
    x = 0
    for name, cell in row:
        info = load(cell)
        if r % 2 == 0:
            t = db.Trans(db.Trans.R0, x, r * ROW_H)
        else:
            t = db.Trans(db.Trans.M0, x, (r + 1) * ROW_H)   # flipped about the x axis
        placed.append((name, cell, t, x, r * ROW_H, info['w']))
        x += info['w']
    row_w = x
NCOL = row_w // SITE
I0, I1 = -3, NCOL + 3
J0, J1 = -3, 4 * 8 + 2

top = lib.create_cell('dao_counter4')
INST_NAME_PROP = 61   # the property number the open flow uses for instance names
for name, cell, t, *_ in placed:
    inst = top.insert(db.CellInstArray(cellinfo[cell]['cell'].cell_index(), t))
    inst.set_property(INST_NAME_PROP, name)


def gx(i):
    return TX0 + PX * i


def gy(j):
    return TY0 + PY * j


# pin regions in top coordinates, and met1 that is already there
pin_li = {}       # net name -> Region of li1 belonging to that net's pins
pin_m1 = {}       # net name -> Region of met1 already belonging to it
foreign_m1 = db.Region()   # all cell met1 (rails and internal straps)
rails = db.Region()
for name, cell, t, x, y, w in placed:
    info = cellinfo[cell]
    pins = by_name.get(name, (None, {}))[1]
    for pin, net in pins.items():
        cn = info['pin_net'][pin]
        pin_li.setdefault(net, db.Region()).insert(info['li'][cn].transformed(t))
        if cn in info['m1']:
            pin_m1.setdefault(net, db.Region()).insert(info['m1'][cn].transformed(t))
    for cn, reg in info['m1'].items():
        foreign_m1.insert(reg.transformed(t))
for net in pin_m1:
    pin_m1[net].merge()
foreign_m1.merge()


def box(x, y, half):
    return db.Box(x - half[0], y - half[1], x + half[0], y + half[1])


def clear_of(region, b, grow):
    return (db.Region(b.enlarged(grow, grow)) & region).is_empty()


# ---------------------------------------------------------------- power straps
left_x, right_x = gx(-2), gx(NCOL + 1)
STRAP = 300
gnd_rails = [r * ROW_H for r in (0, 2, 4)]
pwr_rails = [r * ROW_H for r in (1, 3)]
power_shapes = {'met1': [], 'via': [], 'met2': []}
for ys, sx, x_from, x_to in ((gnd_rails, left_x, left_x - STRAP, 0), (pwr_rails, right_x, row_w, right_x + STRAP)):
    for y in ys:
        power_shapes['met1'].append(db.Box(x_from, y - 240, x_to, y + 240))
        for dx in (-160, 160):
            power_shapes['via'].append(db.Box(sx + dx - VIA, y - VIA, sx + dx + VIA, y + VIA))
    power_shapes['met2'].append(db.Box(sx - STRAP, min(ys) - 240, sx + STRAP, max(ys) + 240))
strap_cols = {-3, -2, -1, NCOL, NCOL + 1, NCOL + 2}
power_m1 = db.Region()
for b in power_shapes['met1']:
    power_m1.insert(b)

# ---------------------------------------------------------------- routing grid
owner = {}        # (layer, i, j) -> net
pads1 = {}        # (i, j) -> net having a met1 pad there


def m1_free(net, i, j):
    """May `net` run a met1 wire through grid point (i, j)?"""
    o = owner.get((M1, i, j))
    if o is not None and o != net:
        return False
    wire = box(gx(i), gy(j), (PX // 2 + W, W))
    other = foreign_m1 - pin_m1.get(net, db.Region())
    return clear_of(other, wire, SPACE - 1) and clear_of(power_m1, wire, SPACE - 1)


def m1_pad_ok(net, i, j):
    for dj in (-1, 1):
        if (i, j + dj) in pads1:
            return False   # two landing pads on neighbouring tracks would sit 0.08 um apart
    pad = box(gx(i), gy(j), PAD1)
    other = foreign_m1 - pin_m1.get(net, db.Region())
    return clear_of(other, pad, SPACE - 1) and clear_of(power_m1, pad, SPACE - 1)


def m2_free(net, i, j):
    if i in strap_cols:
        return False
    for dj in (-1, 0, 1):   # another net one step along the track would end too close
        o = owner.get((M2, i, j + dj))
        if o is not None and o != net:
            return False
    return True


free_cache = {}


def allowed(net, node):
    key = (net, node)
    if key not in free_cache:
        layer, i, j = node
        if not (I0 <= i <= I1 and J0 <= j <= J1):
            free_cache[key] = False
        else:
            free_cache[key] = m1_free(net, i, j) if layer == M1 else m2_free(net, i, j)
    return free_cache[key]


def access_points(net):
    """Grid points where an mcon lands wholly on this net's li1, or which
    already sit on met1 the net owns inside a cell."""
    pts = []
    region = pin_li.get(net)
    own_m1 = pin_m1.get(net, db.Region())
    groups = []
    for name, cell, t, x, y, w in placed:
        pins = by_name.get(name, (None, {}))[1]
        for pin, n in pins.items():
            if n != net:
                continue
            info = cellinfo[cell]
            li = info['li'][info['pin_net'][pin]].transformed(t)
            m1 = info['m1'].get(info['pin_net'][pin], db.Region()).transformed(t)
            found = []
            bb = li.bbox() + m1.bbox()
            for i in range((bb.left - TX0) // PX, (bb.right - TX0) // PX + 2):
                for j in range((bb.bottom - TY0) // PY, (bb.top - TY0) // PY + 2):
                    px, py = gx(i), gy(j)
                    on_m1 = (db.Region(box(px, py, (VIA, W))) - m1).is_empty()
                    on_li = (db.Region(box(px, py, (MCON, MCON))) - li).is_empty()
                    if on_m1:
                        found.append((i, j, 'm1'))
                    elif on_li and m1_pad_ok(net, i, j) and m1_free(net, i, j):
                        found.append((i, j, 'mcon'))
            if not found:
                raise SystemExit('no access point for %s.%s' % (name, pin))
            groups.append((name + '.' + pin, found))
    return groups


def route(net, sources, targets):
    """Cheapest path from any source node to any target node."""
    dist = {s: 0 for s in sources}
    prev = {}
    heap = [(0, s) for s in sources]
    heapq.heapify(heap)
    targets = set(targets)
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist.get(node, 1e18):
            continue
        if node in targets:
            path = [node]
            while node in prev:
                node = prev[node]
                path.append(node)
            return path[::-1]
        layer, i, j = node
        steps = []
        if layer == M1:
            steps += [((M1, i - 1, j), PX), ((M1, i + 1, j), PX)]
            if m1_pad_ok(net, i, j):
                steps.append(((M2, i, j), 900))
        else:
            steps += [((M2, i, j - 1), PY), ((M2, i, j + 1), PY)]
            steps.append(((M1, i, j), 900))
        for nxt, cost in steps:
            if nxt[0] == M1 and layer == M2 and not m1_pad_ok(net, nxt[1], nxt[2]):
                continue
            if not allowed(net, nxt):
                continue
            nd = d + cost
            if nd < dist.get(nxt, 1e18):
                dist[nxt] = nd
                prev[nxt] = node
                heapq.heappush(heap, (nd, nxt))
    return None


# ports: where each top-level signal enters or leaves
nets = {}
for name, cell, pins in insts:
    for pin, net in pins.items():
        nets.setdefault(net, []).append((name, pin))
port_node = {}
for direction, net in port_nets:
    if net == 'clk':
        port_node[net] = (M2, 1, J0)
    elif net == 'rst_n':
        port_node[net] = (M2, 13, J0)
    elif net == 'one':
        port_node[net] = (M2, 25, J0)
    elif net == 'carry':
        port_node[net] = (M2, 27, J1)
    else:
        k = int(net[2:-1])
        port_node[net] = (M1, I1, k * 8 + (3 if k % 2 == 0 else 4))

order = sorted(nets, key=lambda n: (n in ('clk', 'rst_n'), len(nets[n])))
routed = {}
vias = {}
mcons = {}
log = []
for net in order:
    groups = access_points(net)
    tree = set()
    used_mcon = []
    pending = [g for g in groups]
    port = port_node.get(net)
    todo = []
    if port is not None:
        todo.append(('port', [port]))
    for label, found in pending:
        todo.append((label, [(M1, i, j) for i, j, kind in found]))
        for i, j, kind in found:
            if kind == 'mcon':
                used_mcon.append((label, i, j))
    # start from the first terminal, then join each next terminal to the tree
    first_label, first_nodes = todo[0]
    tree_nodes = set()
    segs = []
    chosen = {}
    start = first_nodes
    for label, nodes in todo[1:]:
        srcs = list(tree_nodes) if tree_nodes else [n for n in start if allowed(net, n)]
        path = route(net, srcs, [n for n in nodes if allowed(net, n)])
        if path is None:
            raise SystemExit('could not route %s to %s' % (net, label))
        if not tree_nodes:
            chosen[first_label] = path[0]
        chosen[label] = path[-1]
        tree_nodes.update(path)
        segs.append(path)
        for node in path:
            owner[node] = net
        free_cache.clear()
    net_vias = set()
    for path in segs:
        for a, b in zip(path, path[1:]):
            if a[0] != b[0]:
                net_vias.add((a[1], a[2]))
    net_mcons = set()
    for label, node in chosen.items():
        if label == 'port':
            continue
        found = dict(((i, j), kind) for i, j, kind in dict(groups)[label])
        if found[(node[1], node[2])] == 'mcon':
            net_mcons.add((node[1], node[2]))
    for p in net_vias | net_mcons:
        pads1[p] = net
    free_cache.clear()
    routed[net] = segs
    vias[net] = net_vias
    mcons[net] = net_mcons
    length = sum(abs(gx(a[1]) - gx(b[1])) + abs(gy(a[2]) - gy(b[2])) for path in segs for a, b in zip(path, path[1:]))
    log.append({'net': net, 'pins': ['%s.%s' % p for p in nets[net]], 'port': port is not None,
                'length_nm': length, 'vias': len(net_vias), 'mcons': len(net_mcons)})

# ---------------------------------------------------------------- shapes
L = {k: lib.layer(gl, dt) for k, gl, dt, *_ in sky130.LAYERS}
LBL = {k: lib.layer(*v) for k, v in sky130.LABELS.items()}
PIN = {'met1': lib.layer(68, 16), 'met2': lib.layer(69, 16)}
out = {'met1': db.Region(), 'met2': db.Region(), 'mcon': db.Region(), 'via': db.Region()}
for net, segs in routed.items():
    mine = {'met1': db.Region(), 'met2': db.Region()}
    for path in segs:
        for a, b in zip(path, path[1:]):
            if a[0] == b[0] == M1:
                xa, xb = sorted((gx(a[1]), gx(b[1])))
                mine['met1'].insert(db.Box(xa - W, gy(a[2]) - W, xb + W, gy(a[2]) + W))
            elif a[0] == b[0] == M2:
                ya, yb = sorted((gy(a[2]), gy(b[2])))
                mine['met2'].insert(db.Box(gx(a[1]) - W, ya - W, gx(a[1]) + W, yb + W))
    for i, j in vias[net]:
        out['via'].insert(box(gx(i), gy(j), (VIA, VIA)))
        mine['met1'].insert(box(gx(i), gy(j), PAD1))
        mine['met2'].insert(box(gx(i), gy(j), PAD2))
    for i, j in mcons[net]:
        out['mcon'].insert(box(gx(i), gy(j), (MCON, MCON)))
        mine['met1'].insert(box(gx(i), gy(j), PAD1))
    port = port_node.get(net)
    if port is not None:
        layer, i, j = port
        key = 'met1' if layer == M1 else 'met2'
        pad = box(gx(i), gy(j), PAD1 if layer == M1 else PAD2)
        mine[key].insert(pad)
        top.shapes(PIN[key]).insert(pad)
        top.shapes(LBL[key]).insert(db.Text(net, db.Trans(gx(i), gy(j))))
    for key in mine:
        # Two landing pads of one net on neighbouring tracks leave a notch
        # narrower than the spacing rule; fill it (same net, so nothing is joined
        # that was not already joined).
        out[key].insert(mine[key].merged().sized(SPACE // 2).sized(-(SPACE // 2)))
for key in ('met1', 'via', 'met2'):
    for b in power_shapes[key]:
        out[key].insert(b)
top.shapes(LBL['met2']).insert(db.Text('VGND', db.Trans(left_x, ROW_H * 2)))
top.shapes(LBL['met2']).insert(db.Text('VPWR', db.Trans(right_x, ROW_H * 2)))
for key, region in out.items():
    top.shapes(L[key]).insert(region.merged())
boundary = db.Box(left_x - STRAP - 160, gy(J0) - 300, right_x + STRAP + 160 + PX, gy(J1) + 300)
top.shapes(lib.layer(235, 4)).insert(boundary)

# ---------------------------------------------------------------- rule checks
all_m1 = db.Region(top.begin_shapes_rec(L['met1'])).merged()
all_m2 = db.Region(top.begin_shapes_rec(L['met2'])).merged()
all_mcon = db.Region(top.begin_shapes_rec(L['mcon']))
all_via = db.Region(top.begin_shapes_rec(L['via']))
all_li = db.Region(top.begin_shapes_rec(L['li1'])).merged()
checks = {
    'met1 spacing >= 0.14': all_m1.space_check(SPACE).count(),
    'met1 width >= 0.14': all_m1.width_check(140).count(),
    'met1 area >= 0.083': sum(1 for p in all_m1.each() if p.area() < 83000),
    'met2 spacing >= 0.14': all_m2.space_check(SPACE).count(),
    'met2 width >= 0.14': all_m2.width_check(140).count(),
    'met2 area >= 0.0676': sum(1 for p in all_m2.each() if p.area() < 67600),
    'mcon inside li1': (out['mcon'] - all_li).count(),
    'mcon enclosed by met1 >= 0.03': (out['mcon'].sized(30) - all_m1).count(),
    'mcon spacing >= 0.19': all_mcon.space_check(190).count(),
    'via enclosed by met1 >= 0.055': (all_via.sized(55) - all_m1).count(),
    'via enclosed by met2 >= 0.055': (all_via.sized(55) - all_m2).count(),
    'via spacing >= 0.17': all_via.space_check(170).count(),
}

lib.write(out_gds)
report = {
    'design': 'dao_counter4',
    'how': 'placed and wired by scripts/chip-ladder/counter/by-script/place_route.py (own placer and maze router; not the LibreLane flow)',
    'rows': [[n for n, c in row] for row in rows],
    'instances': [{'name': n, 'cell': PREFIX + c, 'x_nm': x, 'row': y // ROW_H, 'flipped': (y // ROW_H) % 2 == 1}
                  for n, c, t, x, y, w in placed],
    'transistors_expected': sum(cellinfo[c]['fets'] for n, c, *_ in placed),
    'nets': log,
    'ports': {net: {'layer': 'met1' if node[0] == M1 else 'met2', 'x_nm': gx(node[1]), 'y_nm': gy(node[2])}
              for net, node in port_node.items()},
    'boundary_nm': [boundary.left, boundary.bottom, boundary.right, boundary.top],
    'rule_checks_violations': checks,
}
Path(out_json).write_text(json.dumps(report, indent=1))
print('placed', len(placed), 'cells; routed', len(routed), 'nets;',
      'wire', sum(n['length_nm'] for n in log) / 1000, 'um; vias', sum(n['vias'] for n in log))
print('rule checks (violations):', checks)
for name, reg in (('met1', all_m1), ('met2', all_m2)):
    for ep in list(reg.space_check(SPACE).each())[:6]:
        print(' ', name, 'spacing', ep.bbox())
