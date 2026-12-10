"""SKY130 layer table and transistor-level extraction, on top of klayout.db.

Everything here reads drawn layout and nothing else. A transistor is found
where polysilicon crosses diffusion; a net is whatever the drawn shapes join.
No netlist from the kit or from a flow is consulted, so the result can be
checked against those netlists afterwards.
"""
import klayout.db as db

GRID = 5  # nm. SKY130's manufacturing grid; every coordinate is a multiple.

# key, GDS layer, datatype, bottom (nm), top (nm), decomposition direction.
# Heights of conductors and cuts are the table in mbalestrini/GDS2glTF
# (gds2gltf.py at 43b444e, opened December 10, 2026). The well and the implants
# have no height there; they are given slabs of our own so they can be drawn.
LAYERS = [
    ('nwell', 64, 20, -500, -125, 'h'),
    ('diff', 65, 20, -120, 0, 'h'),
    ('tap', 65, 44, -120, 0, 'h'),
    ('psdm', 94, 20, 0, 5, 'h'),
    ('nsdm', 93, 44, 0, 5, 'h'),
    ('poly', 66, 20, 0, 180, 'v'),
    ('licon', 66, 44, 0, 936, 'h'),
    ('li1', 67, 20, 936, 1136, 'v'),
    ('mcon', 67, 44, 1011, 1376, 'h'),
    ('met1', 68, 20, 1376, 1736, 'h'),
    ('via', 68, 44, 1736, 2000, 'h'),
    ('met2', 69, 20, 2000, 2360, 'v'),
    ('via2', 69, 44, 2360, 2786, 'h'),
    ('met3', 70, 20, 2786, 3631, 'h'),
    ('via3', 70, 44, 3631, 4021, 'h'),
    ('met4', 71, 20, 4021, 4866, 'v'),
]
LAYER_KEYS = [l[0] for l in LAYERS]
# Label layers: text placed on a conductor names the net under it.
LABELS = {'li1': (67, 5), 'met1': (68, 5), 'met2': (69, 5), 'met3': (70, 5), 'met4': (71, 5)}
STACK = ['li1', 'mcon', 'met1', 'via', 'met2', 'via2', 'met3', 'via3', 'met4']

OUTPUT_PINS = {'X', 'Y', 'Q', 'Q_N', 'SUM', 'COUT', 'HI', 'LO', 'GCLK', 'Z'}


def cell_kind(name):
    """Coarse family of a standard cell, from its name in the kit."""
    n = name.split('__')[-1]
    base = n.rsplit('_', 1)[0]
    if base.startswith(('fill', 'tap', 'decap', 'diode')):
        return 'fill'
    if base.startswith(('df', 'dl', 'sdf', 'sdl', 'edf', 'sedf')) and not base.startswith('dly'):
        return 'place'  # a flip-flop or latch: one bit that is kept
    if base.startswith(('ha', 'fa', 'maj', 'xor', 'xnor')):
        return 'carry'  # the adding cells: flip (xor) and carry (and / majority)
    if base.startswith(('buf', 'clkbuf', 'inv', 'clkinv', 'dly', 'clkdly', 'bufinv', 'lpflow', 'conb', 'einv', 'ebuf')):
        return 'wire'   # repeats or inverts one signal
    if base.startswith('mux'):
        return 'choice'
    return 'logic'


def rects_of(region, direction='h'):
    """Decompose a merged Manhattan region into boxes. Exact: same covered set."""
    mode = db.Polygon.TD_htrapezoids if direction == 'h' else db.Polygon.TD_vtrapezoids
    out = []
    for poly in region.merged().each():
        if poly.is_box():
            b = poly.bbox()
            out.append((b.left, b.bottom, b.right, b.top))
            continue
        for trap in poly.decompose_trapezoids(mode):
            b = trap.bbox()
            if not trap.is_box():
                raise ValueError('non-Manhattan shape in a Manhattan process layer')
            out.append((b.left, b.bottom, b.right, b.top))
    return out


def layer_region(layout, cell, gds_layer, datatype, clip=None):
    li = layout.find_layer(gds_layer, datatype)
    if li is None:
        return db.Region()
    it = cell.begin_shapes_rec(li) if clip is None else cell.begin_shapes_rec_touching(li, clip)
    region = db.Region(it)
    if clip is not None:
        region &= db.Region(clip)
    return region


def extract(layout, cell, clip=None):
    """Transistors and nets of one cell (or of a window of it), from geometry.

    Returns dict(rects={layer: [(x0,y0,x1,y1,net)]}, nets=[...], fets=[...],
    labels=[(text, layer, x, y, net)]). Coordinates are nm.
    """
    flat = db.Layout()
    flat.dbu = layout.dbu
    top = flat.create_cell('X')
    src = {}
    for key, gl, dt, *_ in LAYERS:
        src[key] = layer_region(layout, cell, gl, dt, clip)
        top.shapes(flat.layer(gl, dt)).insert(src[key])
    l2n = db.LayoutToNetlist(db.RecursiveShapeIterator(flat, top, []))
    L = {key: l2n.make_layer(flat.layer(gl, dt), key) for key, gl, dt, *_ in LAYERS}

    # A transistor is polysilicon over diffusion. In the n-well it is a PMOS.
    pact = L['diff'] & L['nwell']
    nact = L['diff'] - L['nwell']
    pgate = pact & L['poly']
    ngate = nact & L['poly']
    psd = pact - pgate
    nsd = nact - ngate
    ptap = L['tap'] - L['nwell']   # substrate tie, to ground
    ntap = L['tap'] & L['nwell']   # well tie, to supply
    for name, reg in (('psd', psd), ('nsd', nsd), ('pgate', pgate), ('ngate', ngate), ('ptap', ptap), ('ntap', ntap)):
        l2n.register(reg, name)

    l2n.extract_devices(db.DeviceExtractorMOS3Transistor('PMOS'), {'SD': psd, 'G': pgate, 'P': L['poly']})
    l2n.extract_devices(db.DeviceExtractorMOS3Transistor('NMOS'), {'SD': nsd, 'G': ngate, 'P': L['poly']})

    for reg in (psd, nsd, ptap, ntap, L['poly'], L['licon']):
        l2n.connect(reg)
    for reg in (psd, nsd, ptap, ntap, L['poly']):
        l2n.connect(reg, L['licon'])
    l2n.connect(L['licon'], L['li1'])
    for a, b in zip(STACK, STACK[1:]):
        l2n.connect(L[a])
        l2n.connect(L[a], L[b])
    l2n.connect(L['met4'])
    l2n.extract_netlist()

    circuit = l2n.netlist().circuit_by_name('X')
    nets = list(circuit.each_net())
    index = {net.cluster_id: i for i, net in enumerate(nets)}

    drawn = {'diff': [psd, nsd, pgate, ngate], 'tap': [ptap, ntap]}
    rects = {key: [] for key in LAYER_KEYS}
    for i, net in enumerate(nets):
        for key, _, _, _, _, direction in LAYERS:
            if key in ('nwell', 'psdm', 'nsdm'):
                continue
            regions = drawn.get(key, [L[key]])
            for reg in regions:
                if reg in (pgate, ngate):
                    continue
                shapes = l2n.shapes_of_net(net, reg, True)
                for r in rects_of(shapes, direction):
                    rects[key].append(r + (i,))
    for key in ('nwell', 'psdm', 'nsdm'):
        direction = 'h'
        for r in rects_of(src[key], direction):
            rects[key].append(r + (-1,))

    fets = []
    # Gate rectangles straight from the drawn overlap, matched to devices by position.
    gate_boxes = {}
    for kind in ('PMOS', 'NMOS'):
        reg = (src['diff'] & src['nwell'] & src['poly']) if kind == 'PMOS' else ((src['diff'] - src['nwell']) & src['poly'])
        gate_boxes[kind] = [p.bbox() for p in reg.merged().each()]
    for dev in circuit.each_device():
        kind = dev.device_class().name
        pos = dev.trans.disp
        px, py = round(pos.x / layout.dbu), round(pos.y / layout.dbu)
        box = None
        for b in gate_boxes[kind]:
            if b.left <= px <= b.right and b.bottom <= py <= b.top:
                box = b
                break
        if box is None:
            raise ValueError('transistor without a gate rectangle at %s' % pos)
        term = lambda name: index[dev.net_for_terminal(dev.device_class().terminal_id(name)).cluster_id]
        fets.append({'t': 'p' if kind == 'PMOS' else 'n', 'g': term('G'), 's': term('S'), 'd': term('D'),
                     'box': (box.left, box.bottom, box.right, box.top),
                     'w': round(dev.parameter('W') * 1000), 'l': round(dev.parameter('L') * 1000)})
        # The channel: diffusion under the gate. Its "net" is the gate's net,
        # because the gate decides whether it conducts.
        rects['diff'].append((box.left, box.bottom, box.right, box.top, -2 - (len(fets) - 1)))

    labels = []
    for key, (gl, dt) in LABELS.items():
        li = layout.find_layer(gl, dt)
        if li is None:
            continue
        it = cell.begin_shapes_rec(li) if clip is None else cell.begin_shapes_rec_touching(li, clip)
        while not it.at_end():
            shape = it.shape()
            if shape.is_text():
                t = shape.text.transformed(it.trans())
                x, y = t.x, t.y
                if clip is None or clip.contains(db.Point(x, y)):
                    net = l2n.probe_net(L[key], db.Point(x, y))
                    if net is not None:
                        labels.append((t.string, key, x, y, index[net.cluster_id]))
            it.next()
    return {'rects': rects, 'nnets': len(nets), 'fets': fets, 'labels': labels}


PREFIX = 'sky130_fd_sc_hd__'


def q(v):
    assert v % GRID == 0, 'off the 5 nm grid: %r' % v
    return v // GRID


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
        if text in port_names:          # a top-level pin names its net, wherever it lies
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
        drivers = [(k, p) for k, p in conn[net] if p in OUTPUT_PINS]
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
        elif pin in OUTPUT_PINS:
            roles[net] = 'o'
        elif '.n' in nm or (not insts and nm.startswith('n') and nm[1:].isdigit()):
            roles[net] = 'i'
        else:
            roles[net] = 'x'
    layers = {}
    count = 0
    for key in LAYER_KEYS:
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
        'name': name, 'source': source, 'u': GRID,
        'box': [q(box.width()), q(box.height())],
        'nets': names, 'roles': ''.join(r or 'x' for r in roles),
        'fets': fets, 'L': layers, 'shapes': count,
    }
    if insts:
        rec['insts'] = [[nm, cell.replace(PREFIX, ''), q(b.left - ox), q(b.bottom - oy), q(b.width()), q(b.height())]
                        for nm, cell, b in insts]
        rec['conn'] = [[net, k, pin] for net in range(n) for k, pin in conn[net]]
    return rec
