// Mathematical acoustics engine for Dao studies.
//
// 1. Pitch canon: Joseph Sauveur's (1701) Paris Academy dyadic standard C4 = 2^8 = 256 Hz
//    (published alongside Leibniz's 1703 binary memoir) paired with the classical Chinese
//    Sanfen sunyi (三分損益, 3:2 trisection) 7-tone Qisheng lattice in Z[1/2, 3]:
//      Gong 1/1, Shang 9/8, Jue 81/64, Bianzhi 729/512, Zhi 3/2, Yu 27/16, Biangong 243/128.
//    Across the 49 active Dayan stalks (49 = 7 octaves * 7 degrees, from C1 = 32 Hz to
//    B7 = 3888 Hz), every string has an exact rational frequency 2^a * 3^b Hz and maps
//    isomorphically to Qwen's exponential RoPE log-wavelengths ln(lambda_k) ~ k.
//
// 2. Spatial operator morph: interpolates continuously from the 4th-order free-free
//    Euler-Bernoulli beam equation (rho*A*u_tt + E*I*u_xxxx = 0, roots cos(bL)cosh(bL) = 1
//    giving inharmonic wooden/yarrow rod modes 1 : 2.7565 : 5.4039 : 8.9330) to the 2nd-order
//    pinned D'Alembert / Fletcher stiff harp string (r_m = m * sqrt(1 + B*m^2)), weighted by
//    Young's (1800) exact Fourier pluck-position spectrum A_m(s0) ~ |sin(m*pi*s0)| / m^2.
//
// 3. Counter sonification: 2-adic valuation v_2(n) (carry ripple depth) and Hamming weight.

const QISHENG = [
  1,          // 宮 Gong     (3^0 / 2^0)
  9 / 8,      // 商 Shang    (3^2 / 2^3)
  81 / 64,    // 角 Jue      (3^4 / 2^6)
  729 / 512,  // 變徵 Bianzhi (3^6 / 2^9)
  3 / 2,      // 徵 Zhi      (3^1 / 2^1)
  27 / 16,    // 羽 Yu       (3^3 / 2^4)
  243 / 128,  // 變宮 Biangong(3^5 / 2^7)
];

const WUSHENG = [1, 9 / 8, 81 / 64, 3 / 2, 27 / 16];

// Exact free-free Euler-Bernoulli beam frequency ratios (beta_m / beta_1)^2
// from cos(beta_m * L) * cosh(beta_m * L) = 1:
// beta_1*L = 4.73004074, beta_2*L = 7.85320462, beta_3*L = 10.99560784, beta_4*L = 14.13716549
const BEAM_RATIOS = [1.0, 2.756541, 5.403923, 8.932951];
const HARP_B = 0.00034; // concert gut/nylon string Fletcher inharmonicity coefficient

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
  let enabled = false;
  let activeVoices = 0;
  let lastTriggerMs = 0;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 12;
      comp.ratio.value = 4;
      comp.attack.value = 0.003;
      comp.release.value = 0.18;

      bus = ctx.createGain();
      bus.gain.value = 0.72;
      bus.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx.state === 'running' ? ctx : null;
  }

  // Synthesize an exact modal string / Euler-Bernoulli rod pluck
  function pluckModal({
    freq = 256,
    tensionMix = 1,   // 0 = free-free Euler-Bernoulli yarrow rod, 1 = pinned taut harp string
    pluckPos = 0.28,  // s0 in (0, 1) along stalk/string length (Young-Fourier node law)
    gain = 0.08,
    pan = 0,
    detuneCents = 0,
  }) {
    if (!enabled || activeVoices > 28) return;
    const nowMs = performance.now();
    if (nowMs - lastTriggerMs < 9) return;
    lastTriggerMs = nowMs;

    const ac = ensureContext();
    if (!ac) return;

    const t0 = ac.currentTime;
    const w = Math.max(0, Math.min(1, tensionMix));
    const s0 = Math.max(0.06, Math.min(0.94, pluckPos));

    // Fundamental decay scales inversely with frequency^(0.36) and morphs from 0.22s wood rod to ~2.0s harp
    const baseTau = (0.21 + 1.85 * w) * Math.min(1.65, (128 / Math.max(32, freq)) ** 0.36);

    const voiceGain = ac.createGain();
    voiceGain.gain.setValueAtTime(1.0, t0);

    if (ac.createStereoPanner) {
      const panner = ac.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.92, Math.min(0.92, pan)), t0);
      voiceGain.connect(panner);
      panner.connect(bus);
    } else {
      voiceGain.connect(bus);
    }

    let maxStop = t0 + 0.05;
    let spawned = 0;

    for (let m = 1; m <= 4; m++) {
      const rodRatio = BEAM_RATIOS[m - 1];
      const strRatio = m * Math.sqrt(1 + HARP_B * m * m);
      const ratio = (1 - w) * rodRatio + w * strRatio;
      const fm = freq * ratio;
      if (fm > 15500) break;

      // Young (1800) exact Fourier coefficient for pluck at s0: |sin(m * pi * s0)| / m^p
      const fourierWeight = Math.abs(Math.sin(m * Math.PI * s0)) / (m ** (1.55 + 0.25 * w));
      const amp = gain * fourierWeight;
      if (amp < 0.0012) continue;

      // Visco-thermal & radiation damping increases quadratically with mode number m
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

    if (spawned > 0) {
      activeVoices += spawned;
      setTimeout(() => {
        activeVoices = Math.max(0, activeVoices - spawned);
        voiceGain.disconnect();
      }, Math.ceil((maxStop - t0) * 1000) + 40);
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
      // Membrane integration step V_m in (0, 1): rising dyadic tension harmonic
      const f = 192 * (1 + 0.5 * Math.max(0, Math.min(1, param)));
      pluckModal({ freq: f, tensionMix: 0.35, pluckPos: 0.42, gain: 0.042, pan: -0.15 });
    } else if (kind === 'carry-spike') {
      // Action potential threshold crossed -> clean octave carry (512 Hz) + reset to 0 (128 Hz ground)
      pluckModal({ freq: 512, tensionMix: 0.92, pluckPos: 0.22, gain: 0.095, pan: 0.15 });
      pluckModal({ freq: 128, tensionMix: 0.8, pluckPos: 0.5, gain: 0.055, pan: 0 });
    } else if (kind === 'bisociation') {
      // Two distant clusters collapse into pure 1:2:3 harmonic carry triad (128, 256, 384 Hz)
      pluckModal({ freq: 128, tensionMix: 0.95, pluckPos: 0.35, gain: 0.085, pan: -0.35 });
      pluckModal({ freq: 256, tensionMix: 0.95, pluckPos: 0.28, gain: 0.09, pan: 0 });
      pluckModal({ freq: 384, tensionMix: 0.95, pluckPos: 0.24, gain: 0.075, pan: 0.35 });
    } else if (kind === 'pag-bout') {
      // ~5 Hz PAG expiratory laughter pulse train descending back toward resting zero
      const bout = Math.max(0, Math.min(5, Math.round(param)));
      const ratios = [3 / 2, 81 / 64, 9 / 8, 1, 3 / 4, 1 / 2];
      pluckModal({
        freq: 256 * ratios[bout],
        tensionMix: 0.45,
        pluckPos: 0.38,
        gain: Math.max(0.025, 0.072 * (0.82 ** bout)),
        pan: (bout % 2 ? 1 : -1) * 0.22,
      });
    } else if (kind === 'frisson-shell') {
      // Goosebumps / frisson: sustained multi-octave Sanfen sunyi open-fifth shell (64, 96, 128, 192, 256, 384, 512 Hz)
      const chord = [64, 96, 128, 192, 256, 384, 512];
      chord.forEach((f, idx) => {
        setTimeout(() => {
          pluckModal({
            freq: f,
            tensionMix: 1.0,
            pluckPos: 0.31,
            gain: 0.052,
            pan: ((idx / (chord.length - 1)) * 1.4) - 0.7,
          });
        }, idx * 32);
      });
    }
  }

  // General mathematically rigorous turn sonifier for all Dao counter / lattice / wheel studies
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
      // Origin / zero reset: pure 128 Hz fundamental with centered midpoint pluck (odd harmonics only)
      pluckModal({ freq: 128, tensionMix: 0.85, pluckPos: 0.5, gain: 0.065, pan: 0 });
      return;
    }

    if (carryDepth >= 1) {
      // 2-adic ripple carry of depth v_2(n): strike the newly promoted scale register + octave anchor
      const deg = carryDepth % 5;
      const oct = Math.min(3, Math.floor(carryDepth / 3));
      const carryFreq = 128 * (2 ** oct) * WUSHENG[deg];
      pluckModal({
        freq: carryFreq,
        tensionMix: 0.92,
        pluckPos: Math.max(0.14, 0.44 - carryDepth * 0.05),
        gain: Math.min(0.105, 0.055 + carryDepth * 0.014),
        pan: ((carryDepth % 2 ? 1 : -1) * Math.min(0.65, carryDepth * 0.16)),
      });
      if (carryDepth >= 3) {
        // Shell boundary carry (e.g. 0111 -> 1000 at 8, 64, 256): sub-octave 64 Hz Huangzhong ground
        pluckModal({ freq: 64 * (carryDepth >= 6 ? 1 : 2), tensionMix: 0.98, pluckPos: 0.5, gain: 0.068, pan: 0 });
      }
    } else {
      // Unit step (v_2(n) = 0): gentle Wusheng degree indexed by Hamming weight
      const f = 256 * WUSHENG[ones % 5];
      pluckModal({ freq: f, tensionMix: 0.65, pluckPos: 0.36, gain: 0.036, pan: ((turn % 7) - 3) * 0.12 });
    }
  }

  const api = {
    get enabled() { return enabled; },
    setEnabled(next) {
      enabled = Boolean(next);
      if (enabled) {
        const ac = ensureContext();
        if (ac) {
          // Pure 256 Hz (2^8 Hz Sauveur middle C) + 384 Hz (3:2 Zhi fifth) confirmation harmonic
          pluckModal({ freq: 256, tensionMix: 0.95, pluckPos: 0.33, gain: 0.06, pan: -0.2 });
          setTimeout(() => pluckModal({ freq: 384, tensionMix: 0.95, pluckPos: 0.33, gain: 0.048, pan: 0.2 }), 55);
        }
      } else if (ctx && ctx.state === 'running') {
        ctx.suspend().catch(() => {});
      }
      return enabled;
    },
    unlock() {
      if (enabled) ensureContext();
    },
    pluckModal,
    pluckStalk,
    playNeuralEvent,
    sonifyTurn,
  };

  return api;
}
