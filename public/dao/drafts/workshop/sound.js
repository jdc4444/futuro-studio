// Mathematical acoustics & Do–Re–Mi key baseline engine for Dao studies.
//
// 1. Movable Do–Re–Mi Key & Octave-Carry Fold:
//    Unifies Joseph Sauveur's (1701) Paris Academy dyadic standard C4 = 2^8 = 256 Hz
//    (published alongside Leibniz's 1703 binary I Ching memoir), Guido of Arezzo's
//    hexachord / 7-degree solfège (Do–Re–Mi–Fa–Sol–La–Ti), Indian Sargam (Sa–Re–Ga–Ma–Pa–Dha–Ni),
//    and Chinese Sanfen sunyi / Wuyin-Qisheng (宮商角變徵徵羽變宮).
//    Every frequency decomposes uniquely by octave carry c = floor(log2(f / f_tonic))
//    and folded degree ratio r = (f / f_tonic) / 2^c in [1, 2):
//      f(c, d) = f_tonic * ratio(d) * 2^c.
//    Doubling frequency increments the carry c -> c + 1 while preserving the Do–Re–Mi degree
//    ("one whole turn of the scale counts as one octave carry").
//    Hexagram lines 1..6 map directly to degrees 1..6 (Do, Re, Mi | Fa, Sol, La — placing the
//    classical fifth ruler line 九五 on Degree 5 Sol = 3:2), with 用九/用六 on 7 (Ti = 15:8)
//    resolving to the octave carry 8 = 1' (Do' = 2:1).
//
// 2. Five Primary Physical Acoustic Instruments (+ Yarrow Rod):
//    - harp:  Pinned stiff string (D'Alembert / Fletcher r_m = m*sqrt(1 + B*m^2)) weighted by
//             Young's (1800) exact pluck-position Fourier spectrum |sin(m*pi*s0)| / m^p.
//    - bell:  Marquis Yi of Zeng (433 BCE) 64-bell bianzhong two-tone bronze shell modes
//             (1.0 : 2.0 : 2.40 : 3.0 : 4.22 : 5.40) with metallic strike & long shimmer.
//    - voice: Fant (1960) source-filter vocal tract synthesizer: band-limited Rosenberg glottal
//             harmonics + 5.2 Hz vibrato through 3 parallel vowel formant resonators (F1, F2, F3)
//             tuned to each solfège syllable's vowel (/o/, /e/, /i/, /a/).
//    - clap:  Repp (1987) palm-cavity clustered hand-clap: 4 micro-staggered stochastic bursts
//             shaped by a 1350 Hz Helmholtz palm resonance + crisp highpass snap.
//    - stomp: Coupled sub-bass floor/membrane foot-stomp sweeping down to tonic/4 (64 Hz ground).
//
// 3. Metrical Rhythm & Carry Sonification:
//    Longuet-Higgins & Lee (1984) metrical bar weights equal binary carry depth v_2(n) (Review F8).

export const QISHENG = [
  1,          // 宮 Gong      (3^0 / 2^0)
  9 / 8,      // 商 Shang     (3^2 / 2^3)
  81 / 64,    // 角 Jue       (3^4 / 2^6)
  729 / 512,  // 變徵 Bianzhi  (3^6 / 2^9)
  3 / 2,      // 徵 Zhi       (3^1 / 2^1)
  27 / 16,    // 羽 Yu        (3^3 / 2^4)
  243 / 128,  // 變宮 Biangong (3^5 / 2^7)
];

export const WUSHENG = [1, 9 / 8, 81 / 64, 3 / 2, 27 / 16];

// 5-limit Just Intonation ratios from research/game-rules.md & do_re_mi_octave_fold.html
export const JUST_RATIOS = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8];

export const DOREMI_DEGREES = [
  { degree: 1, solfege: 'Do',  sargam: 'Sa',  qisheng: '宮',   greek: 'Α', anchor: 'D-/S-',  just: 1,      pyth: 1,         ratioStr: '1:1',  vowel: 'o', formants: [450, 800, 2600] },
  { degree: 2, solfege: 'Re',  sargam: 'Re',  qisheng: '商',   greek: 'Β', anchor: 'R-',     just: 9 / 8,  pyth: 9 / 8,     ratioStr: '9:8',  vowel: 'e', formants: [530, 1840, 2480] },
  { degree: 3, solfege: 'Mi',  sargam: 'Ga',  qisheng: '角',   greek: 'Γ', anchor: 'M-/G-',  just: 5 / 4,  pyth: 81 / 64,   ratioStr: '5:4',  vowel: 'i', formants: [270, 2290, 3010] },
  { degree: 4, solfege: 'Fa',  sargam: 'Ma',  qisheng: '清角', greek: 'Δ', anchor: 'F-/M-',  just: 4 / 3,  pyth: 729 / 512, ratioStr: '4:3',  vowel: 'a', formants: [730, 1090, 2440] },
  { degree: 5, solfege: 'Sol', sargam: 'Pa',  qisheng: '徵',   greek: 'Ε', anchor: 'S-/P-',  just: 3 / 2,  pyth: 3 / 2,     ratioStr: '3:2',  vowel: 'o', formants: [450, 800, 2600] },
  { degree: 6, solfege: 'La',  sargam: 'Dha', qisheng: '羽',   greek: 'Ζ', anchor: 'L-/Dh-', just: 5 / 3,  pyth: 27 / 16,   ratioStr: '5:3',  vowel: 'a', formants: [730, 1090, 2440] },
  { degree: 7, solfege: 'Ti',  sargam: 'Ni',  qisheng: '變宮', greek: 'Η', anchor: 'T-/N-',  just: 15 / 8, pyth: 243 / 128, ratioStr: '15:8', vowel: 'i', formants: [270, 2290, 3010] },
];

export const DOREMI_KEYS = {
  C: { id: 'C', label: 'C · 256 Hz', tonicHz: 256.0,          letters: ['C', 'D', 'E', 'F', 'G', 'A', 'B'] },
  D: { id: 'D', label: 'D · 288 Hz', tonicHz: 288.0,          letters: ['D', 'E', 'F♯', 'G', 'A', 'B', 'C♯'] },
  F: { id: 'F', label: 'F · 341 Hz', tonicHz: 256.0 * 4 / 3,  letters: ['F', 'G', 'A', 'B♭', 'C', 'D', 'E'] },
  G: { id: 'G', label: 'G · 384 Hz', tonicHz: 384.0,          letters: ['G', 'A', 'B', 'C', 'D', 'E', 'F♯'] },
  A: { id: 'A', label: 'A · 432 Hz', tonicHz: 432.0,          letters: ['A', 'B', 'C♯', 'D', 'E', 'F♯', 'G♯'] },
};

export const PRIMARY_INSTRUMENTS = ['harp', 'bell', 'voice', 'clap', 'stomp'];

// Exact free-free Euler-Bernoulli beam frequency ratios (beta_m / beta_1)^2
// from cos(beta_m * L) * cosh(beta_m * L) = 1:
const BEAM_RATIOS = [1.0, 2.756541, 5.403923, 8.932951];
const HARP_B = 0.00034; // concert gut/nylon string Fletcher inharmonicity coefficient

// Almond-section bronze bianzhong chime-bell modal ratios (hum, prime, minor/major-third gu, fifth, upper shell modes)
const BELL_MODES = [
  { ratio: 1.0000, amp: 1.00, decay: 1.00 },
  { ratio: 2.0000, amp: 0.62, decay: 0.72 },
  { ratio: 2.4048, amp: 0.48, decay: 0.56 }, // characteristic two-tone almond bell third
  { ratio: 3.0000, amp: 0.34, decay: 0.42 },
  { ratio: 4.2180, amp: 0.21, decay: 0.26 },
  { ratio: 5.4039, amp: 0.14, decay: 0.17 },
];

export function resolveDoremiNote(degree1Based = 1, octaveCarry = 0, keyId = 'C', tuning = 'just') {
  const key = DOREMI_KEYS[keyId] || DOREMI_KEYS.C;
  const zeroIdx = Math.round(degree1Based) - 1;
  const extraCarry = Math.floor(zeroIdx / 7);
  const idx = ((zeroIdx % 7) + 7) % 7;
  const entry = DOREMI_DEGREES[idx];
  const carry = octaveCarry + extraCarry;
  const ratio = tuning === 'pyth' ? entry.pyth : entry.just;
  const hz = key.tonicHz * ratio * (2 ** carry);
  return {
    ...entry,
    key: key.id,
    letter: key.letters[idx],
    carry,
    ratio,
    hz,
  };
}

export function foldFrequencyToDoremi(hz, keyId = 'C', tuning = 'just') {
  const key = DOREMI_KEYS[keyId] || DOREMI_KEYS.C;
  const safeHz = Math.max(16, Number(hz) || key.tonicHz);
  const carry = Math.floor(Math.log2(safeHz / key.tonicHz));
  const folded = (safeHz / key.tonicHz) / (2 ** carry);
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < 7; i++) {
    const r = tuning === 'pyth' ? DOREMI_DEGREES[i].pyth : DOREMI_DEGREES[i].just;
    const cents = Math.abs(1200 * Math.log2(folded / r));
    if (cents < bestDist) {
      bestDist = cents;
      bestIdx = i;
    }
  }
  const entry = DOREMI_DEGREES[bestIdx];
  return {
    ...entry,
    key: key.id,
    letter: key.letters[bestIdx],
    carry,
    foldedRatio: folded,
    centsOffset: Math.round(bestDist * 10) / 10,
    hz: safeHz,
  };
}

export function stalkFrequencyHz(index) {
  if (index <= 0) return 64.0; // 50th Dayan observer stalk / Forepillar = C2 = 2^6 Hz
  const k = Math.max(0, Math.min(48, index - 1));
  const octave = Math.floor(k / 7); // 0..6
  const degree = k % 7;             // 0..6
  return 32.0 * (2 ** octave) * QISHENG[degree];
}

export function trailingZerosBigInt(n) {
  if (n <= 0n) return 0;
  let v = n;
  let r = 0;
  while ((v & 1n) === 0n && r < 16) {
    v >>= 1n;
    r++;
  }
  return r;
}

export function createDaoSound() {
  let ctx = null;
  let bus = null;
  let noiseBuf = null;
  let enabled = false;
  let keyId = 'C';
  let tuning = 'just'; // 'just' (5-limit Do-Re-Mi baseline) or 'pyth' (3-limit Sanfen sunyi)
  let activeVoices = 0;
  let lastTriggerMs = 0;

  try {
    const savedKey = globalThis.localStorage?.getItem('dao-doremi-key');
    if (savedKey && DOREMI_KEYS[savedKey]) keyId = savedKey;
  } catch {}

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 12;
      comp.ratio = 4;
      if (comp.ratio && typeof comp.ratio === 'object') comp.ratio.value = 4;
      comp.attack.value = 0.003;
      comp.release.value = 0.18;

      bus = ctx.createGain();
      bus.gain.value = 0.74;
      bus.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx.state === 'running' ? ctx : null;
  }

  function ensureNoiseBuffer(ac) {
    if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
    const len = Math.floor(ac.sampleRate * 0.35);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    // Deterministic LCG + light pink filtering so hand-claps and floor transients have natural warmth
    let seed = 0x9E3779B9;
    let prev = 0;
    for (let i = 0; i < len; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const white = (seed / 2147483648) - 1;
      prev = 0.52 * prev + 0.48 * white;
      data[i] = prev;
    }
    noiseBuf = buf;
    return buf;
  }

  function connectPanned(ac, node, pan = 0) {
    if (ac.createStereoPanner) {
      const panner = ac.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.92, Math.min(0.92, pan)), ac.currentTime);
      node.connect(panner);
      panner.connect(bus);
      return panner;
    }
    node.connect(bus);
    return node;
  }

  function trackVoices(count, durationSec, cleanupNode) {
    if (count <= 0) return;
    activeVoices += count;
    setTimeout(() => {
      activeVoices = Math.max(0, activeVoices - count);
      try { cleanupNode?.disconnect(); } catch {}
    }, Math.ceil(durationSec * 1000) + 50);
  }

  // -------------------------------------------------------------------------
  // 1. HARP (+ Euler-Bernoulli Yarrow Rod morph when tensionMix < 1)
  // -------------------------------------------------------------------------
  function pluckModal({
    freq = 256,
    tensionMix = 1,   // 0 = free-free Euler-Bernoulli yarrow rod, 1 = pinned taut harp string
    pluckPos = 0.28,  // s0 in (0, 1) along stalk/string length (Young-Fourier node law)
    gain = 0.08,
    pan = 0,
    detuneCents = 0,
  }) {
    if (!enabled || activeVoices > 34) return;
    const nowMs = performance.now();
    if (nowMs - lastTriggerMs < 7) return;
    lastTriggerMs = nowMs;

    const ac = ensureContext();
    if (!ac) return;

    const t0 = ac.currentTime;
    const w = Math.max(0, Math.min(1, tensionMix));
    const s0 = Math.max(0.06, Math.min(0.94, pluckPos));
    const baseTau = (0.21 + 1.85 * w) * Math.min(1.65, (128 / Math.max(32, freq)) ** 0.36);

    const voiceGain = ac.createGain();
    voiceGain.gain.setValueAtTime(1.0, t0);
    const outNode = connectPanned(ac, voiceGain, pan);

    let maxStop = t0 + 0.05;
    let spawned = 0;

    for (let m = 1; m <= 4; m++) {
      const rodRatio = BEAM_RATIOS[m - 1];
      const strRatio = m * Math.sqrt(1 + HARP_B * m * m);
      const ratio = (1 - w) * rodRatio + w * strRatio;
      const fm = freq * ratio;
      if (fm > 15500) break;

      const fourierWeight = Math.abs(Math.sin(m * Math.PI * s0)) / (m ** (1.55 + 0.25 * w));
      const amp = gain * fourierWeight;
      if (amp < 0.0012) continue;

      const tauM = Math.max(0.035, baseTau / (1 + (0.65 - 0.35 * w) * (m - 1) * (m - 1)));
      const stopAt = t0 + tauM * 4.2;
      if (stopAt > maxStop) maxStop = stopAt;

      const osc = ac.createOscillator();
      const env = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fm, t0);
      if (detuneCents) osc.detune.setValueAtTime(detuneCents, t0);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(amp, t0 + 0.0035);
      env.gain.exponentialRampToValueAtTime(0.0001, stopAt - 0.005);

      osc.connect(env);
      env.connect(voiceGain);
      osc.start(t0);
      osc.stop(stopAt);
      spawned++;
    }

    trackVoices(spawned, maxStop - t0, outNode);
  }

  function playHarp({ degree = 1, octave = 0, freq = null, pluckPos = 0.29, velocity = 0.75, pan = 0 } = {}) {
    const note = freq ? foldFrequencyToDoremi(freq, keyId, tuning) : resolveDoremiNote(degree, octave, keyId, tuning);
    pluckModal({
      freq: freq || note.hz,
      tensionMix: 1.0,
      pluckPos,
      gain: Math.min(0.125, 0.034 + velocity * 0.072),
      pan,
    });
    return note;
  }

  // -------------------------------------------------------------------------
  // 2. BELL (Bronze Bianzhong two-tone elliptical chime bell)
  // -------------------------------------------------------------------------
  function playBell({ degree = 1, octave = 0, freq = null, velocity = 0.78, pan = 0, decay = 2.35 } = {}) {
    if (!enabled || activeVoices > 34) return null;
    const ac = ensureContext();
    if (!ac) return null;

    const note = freq ? foldFrequencyToDoremi(freq, keyId, tuning) : resolveDoremiNote(degree, octave, keyId, tuning);
    const f0 = Math.max(48, Math.min(3200, freq || note.hz));
    const t0 = ac.currentTime;
    const baseGain = Math.min(0.115, 0.026 + velocity * 0.068);

    const bellBus = ac.createGain();
    bellBus.gain.setValueAtTime(1.0, t0);
    const outNode = connectPanned(ac, bellBus, pan);

    let maxStop = t0 + 0.1;
    let spawned = 0;

    for (let i = 0; i < BELL_MODES.length; i++) {
      const mode = BELL_MODES[i];
      const fm = f0 * mode.ratio;
      if (fm > 14800) break;
      const amp = baseGain * mode.amp;
      if (amp < 0.001) continue;

      const tau = Math.max(0.08, decay * mode.decay * Math.min(1.4, (256 / f0) ** 0.25));
      const stopAt = t0 + tau;
      if (stopAt > maxStop) maxStop = stopAt;

      const osc = ac.createOscillator();
      const env = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fm, t0);
      // Subtle acoustic beat on the almond-bell third mode (sui vs gu vibration)
      if (i === 2) osc.detune.setValueAtTime(4.5, t0);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(amp, t0 + 0.0022);
      env.gain.exponentialRampToValueAtTime(0.0001, stopAt - 0.004);

      osc.connect(env);
      env.connect(bellBus);
      osc.start(t0);
      osc.stop(stopAt);
      spawned++;
    }

    trackVoices(spawned, maxStop - t0, outNode);
    return note;
  }

  // -------------------------------------------------------------------------
  // 3. VOICE (Fant source-filter solfège vocal-tract formant choir)
  // -------------------------------------------------------------------------
  function playVoice({ degree = 1, octave = 0, freq = null, duration = 0.58, velocity = 0.72, pan = 0 } = {}) {
    if (!enabled || activeVoices > 32) return null;
    const ac = ensureContext();
    if (!ac) return null;

    const note = freq ? foldFrequencyToDoremi(freq, keyId, tuning) : resolveDoremiNote(degree, octave, keyId, tuning);
    const f0 = Math.max(64, Math.min(1046, freq || note.hz));
    const t0 = ac.currentTime;
    const dur = Math.max(0.18, Math.min(2.6, duration));
    const stopAt = t0 + dur + 0.14;

    // Glottal source: sawtooth + sub-fundamental sine with gentle 5.2 Hz physiological vibrato
    const glottal = ac.createOscillator();
    glottal.type = 'sawtooth';
    glottal.frequency.setValueAtTime(f0, t0);

    const sub = ac.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(f0, t0);

    const vib = ac.createOscillator();
    const vibGain = ac.createGain();
    vib.type = 'sine';
    vib.frequency.setValueAtTime(5.2, t0);
    vibGain.gain.setValueAtTime(0.0, t0);
    vibGain.gain.linearRampToValueAtTime(f0 * 0.0045, t0 + Math.min(0.18, dur * 0.45));
    vib.connect(vibGain);
    vibGain.connect(glottal.frequency);
    vibGain.connect(sub.frequency);

    // Glottal spectral tilt (-12 dB/oct above 1.4 kHz)
    const tilt = ac.createBiquadFilter();
    tilt.type = 'lowpass';
    tilt.frequency.setValueAtTime(2900, t0);
    tilt.Q.setValueAtTime(0.7, t0);
    glottal.connect(tilt);

    const mixBus = ac.createGain();
    const amp = Math.min(0.095, 0.022 + velocity * 0.052);
    mixBus.gain.setValueAtTime(0.0001, t0);
    mixBus.gain.linearRampToValueAtTime(amp, t0 + Math.min(0.065, dur * 0.28));
    mixBus.gain.setValueAtTime(amp * 0.88, t0 + dur * 0.72);
    mixBus.gain.exponentialRampToValueAtTime(0.0001, stopAt - 0.005);

    const subGain = ac.createGain();
    subGain.gain.setValueAtTime(0.36, t0);
    sub.connect(subGain);
    subGain.connect(mixBus);

    // Three parallel vowel formant resonators (F1, F2, F3) tuned to the degree's solfège syllable!
    const [f1, f2, f3] = note.formants || [500, 1200, 2500];
    const formantSpecs = [
      { f: f1, q: 5.5, g: 1.00 },
      { f: f2, q: 7.5, g: 0.62 },
      { f: f3, q: 9.0, g: 0.28 },
    ];
    for (const sp of formantSpecs) {
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(sp.f, t0);
      bp.Q.setValueAtTime(sp.q, t0);
      const fg = ac.createGain();
      fg.gain.setValueAtTime(sp.g, t0);
      tilt.connect(bp);
      bp.connect(fg);
      fg.connect(mixBus);
    }

    const outNode = connectPanned(ac, mixBus, pan);
    glottal.start(t0);
    sub.start(t0);
    vib.start(t0);
    glottal.stop(stopAt);
    sub.stop(stopAt);
    vib.stop(stopAt);

    trackVoices(3, stopAt - t0, outNode);
    return note;
  }

  // -------------------------------------------------------------------------
  // 4. CLAP (Repp 1987 micro-staggered palm-cavity hand-clap)
  // -------------------------------------------------------------------------
  function playClap({ velocity = 0.76, pan = 0, tightness = 1.0 } = {}) {
    if (!enabled || activeVoices > 34) return;
    const ac = ensureContext();
    if (!ac) return;

    const buf = ensureNoiseBuffer(ac);
    const t0 = ac.currentTime;
    const clapBus = ac.createGain();
    clapBus.gain.setValueAtTime(1.0, t0);

    // Cupped/flat palm Helmholtz resonance around 1.25–1.55 kHz + crisp air snap
    const cavity = ac.createBiquadFilter();
    cavity.type = 'bandpass';
    cavity.frequency.setValueAtTime(1320 * Math.max(0.75, Math.min(1.35, tightness)), t0);
    cavity.Q.setValueAtTime(2.3, t0);

    const hp = ac.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(420, t0);

    cavity.connect(hp);
    hp.connect(clapBus);
    const outNode = connectPanned(ac, clapBus, pan);

    const offsets = [0.0, 0.0085, 0.0175, 0.027];
    const baseAmp = Math.min(0.24, 0.055 + velocity * 0.14);
    let maxStop = t0 + 0.12;

    offsets.forEach((off, idx) => {
      const src = ac.createBufferSource();
      src.buffer = buf;
      const env = ac.createGain();
      const st = t0 + off;
      const tail = idx === offsets.length - 1 ? 0.095 : 0.018;
      const peak = baseAmp * (idx === offsets.length - 1 ? 0.92 : (1 - idx * 0.14));
      env.gain.setValueAtTime(0.0001, st);
      env.gain.linearRampToValueAtTime(peak, st + 0.0014);
      env.gain.exponentialRampToValueAtTime(0.0001, st + tail);
      src.connect(env);
      env.connect(cavity);
      src.start(st, idx * 0.032, tail + 0.01);
      if (st + tail > maxStop) maxStop = st + tail;
    });

    trackVoices(2, maxStop - t0, outNode);
  }

  // -------------------------------------------------------------------------
  // 5. STOMP (Sub-bass floorboard & membrane foot-stomp grounded at tonic / 4)
  // -------------------------------------------------------------------------
  function playStomp({ velocity = 0.82, pan = 0, pitchHz = null } = {}) {
    if (!enabled || activeVoices > 34) return;
    const ac = ensureContext();
    if (!ac) return;

    const key = DOREMI_KEYS[keyId] || DOREMI_KEYS.C;
    const groundHz = Math.max(36, Math.min(110, pitchHz || (key.tonicHz / 4))); // 64 Hz in C=256!
    const t0 = ac.currentTime;
    const stopAt = t0 + 0.27;

    const stompBus = ac.createGain();
    stompBus.gain.setValueAtTime(1.0, t0);
    const outNode = connectPanned(ac, stompBus, pan);

    // Sub-bass resonant drum/floor mode sweeping rapidly down to tonic/4
    const osc = ac.createOscillator();
    const oscEnv = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(groundHz * 2.35, t0);
    osc.frequency.exponentialRampToValueAtTime(groundHz, t0 + 0.036);
    osc.frequency.exponentialRampToValueAtTime(groundHz * 0.84, stopAt - 0.01);

    const amp = Math.min(0.28, 0.08 + velocity * 0.16);
    oscEnv.gain.setValueAtTime(0.0001, t0);
    oscEnv.gain.linearRampToValueAtTime(amp, t0 + 0.003);
    oscEnv.gain.exponentialRampToValueAtTime(0.0001, stopAt - 0.005);
    osc.connect(oscEnv);
    oscEnv.connect(stompBus);
    osc.start(t0);
    osc.stop(stopAt);

    // Low-passed wooden floorboard heel impact transient
    const buf = ensureNoiseBuffer(ac);
    const thud = ac.createBufferSource();
    thud.buffer = buf;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(210, t0);
    lp.Q.setValueAtTime(1.4, t0);
    const thudEnv = ac.createGain();
    thudEnv.gain.setValueAtTime(0.0001, t0);
    thudEnv.gain.linearRampToValueAtTime(amp * 0.65, t0 + 0.002);
    thudEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.055);
    thud.connect(lp);
    lp.connect(thudEnv);
    thudEnv.connect(stompBus);
    thud.start(t0, 0, 0.065);

    trackVoices(2, stopAt - t0, outNode);
  }

  function playInstrument(instrument, opts = {}) {
    switch (instrument) {
      case 'harp':  return playHarp(opts);
      case 'bell':  return playBell(opts);
      case 'voice': return playVoice(opts);
      case 'clap':  return playClap(opts);
      case 'stomp': return playStomp(opts);
      default:      return playHarp(opts);
    }
  }

  // Sonify a Dayǎn stalk / RoPE harp string by index (0 = 64 Hz Forepillar, 1..49 = 7x7 Sanfen sunyi harp)
  function pluckStalk(index, { tensionMix = 1, pluckPos = 0.27, velocity = 0.75, pan = null, fault = false } = {}) {
    const freq = stalkFrequencyHz(index);
    const defaultPan = index <= 0 ? -0.72 : ((index - 1) / 48) * 1.44 - 0.72;
    pluckModal({
      freq,
      tensionMix: fault ? tensionMix * 0.25 : tensionMix,
      pluckPos: fault ? 0.14 : pluckPos,
      gain: Math.min(0.13, 0.032 + velocity * 0.075),
      pan: pan ?? defaultPan,
      detuneCents: fault ? -22 : 0,
    });
  }

  // Sonify neural spike / bisociation compression cliff / PAG 5 Hz laugh bouts / frisson shell expansion
  function playNeuralEvent(kind, param = 0) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;

    if (kind === 'subthreshold') {
      const f = 192 * (1 + 0.5 * Math.max(0, Math.min(1, param)));
      pluckModal({ freq: f, tensionMix: 0.35, pluckPos: 0.42, gain: 0.042, pan: -0.15 });
    } else if (kind === 'carry-spike') {
      playBell({ degree: 1, octave: 1, velocity: 0.85, pan: 0.15, decay: 1.6 });
      playStomp({ velocity: 0.65, pan: 0 });
    } else if (kind === 'bisociation') {
      playHarp({ degree: 1, octave: -1, velocity: 0.8, pan: -0.35 });
      playHarp({ degree: 1, octave: 0, velocity: 0.85, pan: 0 });
      playBell({ degree: 5, octave: 0, velocity: 0.75, pan: 0.35, decay: 1.9 });
    } else if (kind === 'pag-bout') {
      const bout = Math.max(0, Math.min(5, Math.round(param)));
      const degs = [5, 3, 2, 1, 5, 1];
      const octs = [0, 0, 0, 0, -1, -1];
      playVoice({
        degree: degs[bout],
        octave: octs[bout],
        duration: 0.19,
        velocity: Math.max(0.28, 0.78 * (0.84 ** bout)),
        pan: (bout % 2 ? 1 : -1) * 0.22,
      });
    } else if (kind === 'frisson-shell') {
      const notes = [
        [1, -2], [5, -2], [1, -1], [5, -1], [1, 0], [3, 0], [5, 0], [1, 1],
      ];
      notes.forEach(([deg, oct], idx) => {
        setTimeout(() => {
          playHarp({
            degree: deg,
            octave: oct,
            pluckPos: 0.31,
            velocity: 0.68,
            pan: ((idx / (notes.length - 1)) * 1.4) - 0.7,
          });
          if (idx === notes.length - 1) playVoice({ degree: 1, octave: 0, duration: 0.9, velocity: 0.55 });
        }, idx * 32);
      });
    }
  }

  // Dedicated I Ching line, hexagram & character-beat sonifier through the Do–Re–Mi key:
  //   Lines 1..6 -> Degrees 1..6 (Do, Re, Mi | Fa, Sol, La; Line 5 sovereign = Sol 3:2!)
  //   Line 7 (用九/用六) -> Degree 7 (Ti 15:8)
  //   Whole figure / Carry -> Degree 8 = 1' (Do' 2:1 octave carry)
  function sonifyHexagramBeat({
    line = 1,       // 1..6 (bottom..top), 7 (all lines 用九/用六), or 0 (whole figure Judgment)
    bit = 1,        // 1 = solid ● (九 yang), 0 = broken ○ (六 yin)
    changing = false,
    carry = false,
    downbeat = false,
    outcome = false,
  } = {}) {
    if (!enabled) return;
    const deg = line >= 1 && line <= 7 ? line : 1;
    const oct = line === 0 ? 0 : (line <= 3 ? -1 : 0);
    const pan = line >= 1 && line <= 6 ? ((line - 3.5) / 3.5) * 0.52 : 0;

    if (downbeat || carry) {
      playStomp({ velocity: carry ? 0.85 : 0.62, pan: 0 });
    }
    if (carry) {
      playBell({ degree: 1, octave: 1, velocity: 0.82, pan: 0, decay: 2.4 });
      playVoice({ degree: 1, octave: 0, duration: 0.65, velocity: 0.58, pan: 0 });
      return;
    }
    if (bit === 1) {
      playHarp({ degree: deg, octave: oct, pluckPos: line === 5 ? 0.24 : 0.30, velocity: changing ? 0.88 : 0.70, pan });
      if (changing || outcome || line === 5 || line === 0) {
        playBell({ degree: deg, octave: oct + 1, velocity: changing ? 0.72 : 0.48, pan, decay: 1.7 });
      }
      if (line === 7) {
        playVoice({ degree: 7, octave: 0, duration: 0.52, velocity: 0.62, pan: 0 });
      }
    } else {
      // Broken yin line: midpoint odd-harmonic harp + crisp hand-clap marking the open central gap
      playHarp({ degree: deg, octave: oct, pluckPos: 0.5, velocity: changing ? 0.72 : 0.48, pan });
      playClap({ velocity: changing ? 0.74 : 0.44, pan, tightness: 1.05 });
    }
  }

  // General mathematically rigorous Do–Re–Mi turn sonifier for all Dao counter / lattice / wheel studies
  function sonifyTurn(study, turn, clockValue, word = '') {
    if (!enabled || !study) return;
    if (study.onSoundTurn) {
      study.onSoundTurn(turn, clockValue, api);
      return;
    }
    const carryDepth = trailingZerosBigInt(clockValue);
    let ones = 0;
    for (let i = 0; i < word.length; i++) if (word[i] === '1') ones++;

    if (clockValue === 0n) {
      // Origin / zero reset: grounded stomp + Do bell + gentle Do vocal breath
      playStomp({ velocity: 0.76, pan: 0 });
      playBell({ degree: 1, octave: -1, velocity: 0.68, pan: 0, decay: 2.2 });
      playVoice({ degree: 1, octave: -1, duration: 0.55, velocity: 0.46, pan: 0 });
      return;
    }

    if (carryDepth >= 3) {
      // Shell / cube boundary carry (8, 16, 32, 64, 256 -> F8 strong downbeat):
      // Stomp ground + Bianzhong bell on octave carry + Solfege choir bloom
      const oct = Math.min(2, Math.floor((carryDepth - 3) / 3));
      playStomp({ velocity: 0.88, pan: 0 });
      playBell({ degree: 1, octave: oct, velocity: 0.84, pan: 0, decay: 2.5 });
      playVoice({ degree: carryDepth >= 6 ? 1 : 5, octave: oct, duration: 0.62, velocity: 0.56, pan: 0 });
    } else if (carryDepth === 2) {
      // Half-bar / 4-count carry (v_2(n) = 2): Stomp + Dominant Sol (3:2) harp
      playStomp({ velocity: 0.64, pan: -0.1 });
      playHarp({ degree: 5, octave: 0, pluckPos: 0.27, velocity: 0.76, pan: 0.18 });
    } else if (carryDepth === 1) {
      // Two-tick pair return (v_2(n) = 1): Hand-clap + Mi / Re harp
      const deg = (ones % 2 === 0) ? 3 : 2;
      playClap({ velocity: 0.58, pan: -0.18 });
      playHarp({ degree: deg, octave: 0, pluckPos: 0.33, velocity: 0.64, pan: 0.18 });
    } else {
      // Odd unit tick (v_2(n) = 0): Do–Re–Mi degree indexed by Hamming weight (1..7 -> Do..Ti)
      const deg = ((Math.max(1, ones) - 1) % 7) + 1;
      const pan = ((turn % 7) - 3) * 0.12;
      playHarp({ degree: deg, octave: 0, pluckPos: 0.36, velocity: 0.52, pan });
    }
  }

  const api = {
    get enabled() { return enabled; },
    get key() { return keyId; },
    get keyInfo() { return DOREMI_KEYS[keyId] || DOREMI_KEYS.C; },
    get tuning() { return tuning; },
    setKey(nextKey) {
      if (!DOREMI_KEYS[nextKey]) return keyId;
      keyId = nextKey;
      try { globalThis.localStorage?.setItem('dao-doremi-key', keyId); } catch {}
      if (enabled) {
        playHarp({ degree: 1, octave: 0, velocity: 0.72, pan: -0.2 });
        setTimeout(() => playBell({ degree: 5, octave: 0, velocity: 0.62, pan: 0.2, decay: 1.5 }), 65);
      }
      return keyId;
    },
    setTuning(nextTuning) {
      if (nextTuning === 'just' || nextTuning === 'pyth') tuning = nextTuning;
      return tuning;
    },
    setEnabled(next) {
      enabled = Boolean(next);
      if (enabled) {
        const ac = ensureContext();
        if (ac) {
          // Do (1:1) harp + Sol (3:2) bell confirmation in active Movable-Do key
          playHarp({ degree: 1, octave: 0, velocity: 0.72, pan: -0.22 });
          setTimeout(() => playBell({ degree: 5, octave: 0, velocity: 0.58, pan: 0.22, decay: 1.6 }), 60);
        }
      } else if (ctx && ctx.state === 'running') {
        ctx.suspend().catch(() => {});
      }
      return enabled;
    },
    unlock() {
      if (enabled) ensureContext();
    },
    resolveNote: (deg, oct = 0) => resolveDoremiNote(deg, oct, keyId, tuning),
    foldFrequency: hz => foldFrequencyToDoremi(hz, keyId, tuning),
    pluckModal,
    pluckStalk,
    playHarp,
    playBell,
    playVoice,
    playClap,
    playStomp,
    playInstrument,
    playNeuralEvent,
    sonifyHexagramBeat,
    sonifyTurn,
  };

  return api;
}
