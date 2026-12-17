// Invoked in the same browser and encoder as the receiver assemblies.
export async function transistorFilm(p, write) {
  await p.evaluate(async () => {
    const { cathodes } = await import('./reference.js');
    await document.fonts.load('550 32px Raleway');
    const cv = document.getElementById('stage'),
      g = document.createElement('canvas').getContext('2d', { alpha: false });
    g.canvas.width = 1440;
    g.canvas.height = 960;
    const bg = g.createRadialGradient(432, 406, 70, 599, 510, 926);
    bg.addColorStop(0, '#303536');
    bg.addColorStop(1, '#101212');
    const dim = '#b6bbb8',
      ink = '#f2f0ea',
      gold = '#e5bf88';
    const word = (t, x, y, size, color = ink, side = 'left') => {
      g.font = '550 ' + size + 'px Raleway';
      g.fillStyle = color;
      g.textAlign = side;
      g.fillText(t, x, y);
    };
    const line = (x, y, x2, y2, c = '#ffffff29') => {
      g.strokeStyle = c;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x2, y2);
      g.stroke();
    };
    const ease = (u) =>
      0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
    study.select(5, 'Inside');
    study.resize(792, 748);
    await study.render(0);
    const rows = study.selection.rows;
    if (rows.length !== 21) throw Error('Review the NPN assembly sequence');
    const names = [
      'Leads and die attach',
      'Silicon junctions',
      'Contacts and bonds',
      'Encapsulation',
    ];
    const ranges = [0, 7, 14, 19, 21];
    const captions = [
      'The emitter lead will carry the sum of the base and collector currents.',
      'The center lead connects to the back of the die through a conducting paddle.',
      'The base terminal controls injection across the emitter–base junction.',
      'A widened end on the emitter lead receives a bond wire.',
      'The second pad brings the base connection out of the package.',
      'The copper paddle carries collector current and conducts heat away.',
      'The die is soldered to the paddle through its back contact.',
      'Heavily doped silicon provides a low-resistance path to the collector contact.',
      'A more lightly doped layer supports voltage across the collector junction.',
      'Electrons injected into this thin p-type region can reach the collector.',
      'The first emitter finger forms a junction with the base.',
      'Parallel fingers spread injection across the die.',
      'The spaces between fingers leave room for base contacts.',
      'The four emitter regions will share one metal connection.',
      'An insulating film leaves windows where metal must touch the silicon.',
      'A metal comb connects all four emitter fingers to the emitter pad.',
      'The second comb contacts the base between the emitter fingers.',
      'A fine wire connects the emitter comb to the external lead.',
      'A second wire connects the base comb to its lead.',
      'The protective film leaves both bond sites exposed.',
      'The package is cut open here so the die and both wires stay visible.',
    ];
    window.junctionFrame = async (i) => {
      const live = i >= 504,
        t = (i - 504) / 24,
        j = Math.min(20, Math.floor(i / 24)),
        pos = i / 24;
      const s = study.state;
      g.fillStyle = bg;
      g.fillRect(0, 0, 1440, 960);
      word('Inside a transistor', 47, 61, 36);
      word(
        'Electrohome G07     /     Red amplifier     /     X102',
        1392,
        58,
        22,
        dim,
        'right',
      );
      line(47, 88, 1393, 88);
      line(47, 832, 1393, 832);
      line(47, 832, 47 + (1346 * (i + 1)) / 864, 832, gold);
      if (!live) {
        const phase = ranges.findIndex((x) => x > j) - 1;
        const detail = ease((pos - 5.5) / 2) * (1 - ease((pos - 18) / 2.5));
        s.part = j + ease(((i % 24) + 1) / 11);
        s.yaw = 0.43 + 0.36 * Math.sin(pos * 0.31);
        s.pitch = 0.26 - 0.17 * detail;
        s.factor = 0.97 - detail * 0.49;
        s.panY = 0.156 * detail;
        s.panX = -0.083 * detail * Math.sin(s.yaw);
        study.frame(0, 0);
        g.drawImage(cv, 28, 82);
        word(names[phase], 855, 217, 30, gold);
        for (let a = ranges[phase]; a < ranges[phase + 1]; a++) {
          const y = 297 + 58 * (a - ranges[phase]);
          word(
            String(a + 1).padStart(2, '0'),
            855,
            y,
            20,
            a === j ? gold : dim,
          );
          word(
            rows[a].name,
            916,
            y,
            24,
            a === j ? ink : a < j ? dim : '#838a86',
          );
          if (a === j) line(852, y + 15, 1370, y + 15, gold);
        }
        word(
          'Representative vertical NPN   ·   enlarged layers',
          852,
          762,
          20,
          dim,
        );
        word('Assembly      /      ' + (j + 1) + ' of 21', 47, 881, 25, gold);
        word(captions[j], 47, 923, 24);
      } else {
        const x = Math.floor(((i - 504) * 288) / 360),
          y = 112;
        const scan = (Math.floor(t * 60) * 264 + y + (x + 0.5) / 384) / 16000;
        study.show('Picture');
        await study.render(t, scan);
        g.drawImage(cv, 857, 114, 513, 485);
        study.show('Inside');
        s.spread = ease(t / 2.8) * (1 - ease((t - 3.5) / 2.8));
        s.yaw = 0.44 + 0.33 * Math.sin(t * 0.47);
        s.pitch = 0.22;
        const close = ease((t - 6) / 3) * (1 - ease((t - 12) / 3));
        s.factor = 0.99 - 0.48 * close;
        s.panY = 0.141 * close;
        s.panX = -0.081 * close * Math.sin(s.yaw);
        if (!study.frame(t, scan)) throw Error('Missing transistor input');
        const d = s.probe;
        if (
          !d ||
          s.line !== y ||
          (Math.abs(cathodes[3 * (y * 288 + x)] * 0.01 - d.rk) > 0.011 &&
            !d.limited)
        )
          throw Error('Probe offset at ' + i);
        g.drawImage(cv, 28, 82);
        word(
          'One sky     /     Red cathode     /     Row 113',
          858,
          145,
          22,
          gold,
        );
        const X = 859,
          W = 507;
        line(X, 602, X + W, 602);
        line(X, 692, X + W, 692);
        g.strokeStyle = '#e89077';
        g.lineWidth = 2;
        g.beginPath();
        const wave = (a) =>
          690 - (cathodes[3 * (y * 288 + a)] * 0.01 - 90) * 0.91;
        for (let a = 0; a < 288; a++) g.lineTo(X + (a * W) / 287, wave(a));
        g.stroke();
        const k = X + (x * W) / 287;
        line(k, 590, k, 701, ink);
        g.fillStyle = ink;
        g.beginPath();
        g.arc(k, wave(x), 4, 0, Math.PI * 2);
        g.fill();
        word(
          (cathodes[3 * (y * 288 + x)] * 0.01).toFixed(2) + ' V',
          X,
          739,
          24,
          ink,
        );
        word('Column ' + (x + 1) + ' / 288', 1366, 739, 22, dim, 'right');
        word('Base   ' + (d.ib * 1e6).toFixed(1) + ' µA', X, 785, 22, gold);
        word(
          'Collector   ' + (d.ic * 1000).toFixed(2) + ' mA',
          1366,
          785,
          22,
          gold,
          'right',
        );
        word(
          'Dawn at Giza     /     ' + (i - 503) + ' of 360',
          47,
          881,
          25,
          gold,
        );
        word(
          'The probe crosses one row in 15 seconds. Currents are DC estimates from recorded cathode voltages.',
          47,
          923,
          22,
        );
      }
      return g.canvas.toDataURL('image/jpeg', 0.95).split(',')[1];
    };
  });
  for (let i = 0; i < 864; i++) {
    const frame = Buffer.from(
      await p.evaluate((i) => junctionFrame(i), i),
      'base64',
    );
    await write(frame, i);
  }
  return [
    { name: 'Fitting the 21 parts', start: 0, end: 504 },
    { name: 'X102 and Dawn at Giza', start: 504, end: 864 },
  ];
}
