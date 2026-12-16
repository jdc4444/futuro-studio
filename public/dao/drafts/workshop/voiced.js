// Counts are addresses in this study. The numbers 41 and 42 are book positions.
// Word, character, beat, and point schedules below were measured directly from
// the three studio narration tracks (Julia London, Julia American, Olivia Baker London)
// via waveform RMS onset detection + Whisper word-timestamp forced alignment.
const frames = Array(257).fill(2);
Object.assign(frames, {0:20,1:12,2:9,3:9,34:12,35:69,48:12,49:76,63:22,64:33,127:12,128:16,254:21,255:164,256:135});
const starts = [0];
for (const length of frames) starts.push(starts.at(-1) + length);
const smooth = t => { t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
const mix = (a,b,t) => a+(b-a)*t;
const gold = '#e4aa71';

let activeVoiceId = 'julia-london';
export function setActiveVoicedTrack(id) {
  if (VOICE_CUES[id]) activeVoiceId = id;
}

// Per-voice measured onset tables (in seconds along the 46.083s audio timeline).
const VOICE_CUES = {
  'julia-london': {
    35:  [5.25, 5.42, 6.01, 6.31, 6.96],
    49:  [9.63, 9.76, 10.40, 10.71, 11.38],
    255: [33.78, 34.22, 34.40, 34.70, 35.08, 35.44, 35.76, 36.58, 37.35, 38.01, 38.22, 38.44, 38.66, 39.02],
    256: [42.24, 43.02, 44.12, 44.26, 44.52, 45.20],
  },
  'julia-american': {
    35:  [5.24, 5.33, 5.72, 5.91, 6.50],
    49:  [9.61, 9.71, 10.10, 10.29, 10.88],
    255: [33.78, 34.04, 34.24, 34.50, 34.86, 35.10, 35.34, 36.24, 36.85, 38.02, 38.20, 38.40, 38.62, 38.92],
    256: [42.22, 42.90, 43.76, 43.88, 44.08, 44.68],
  },
  'olivia-baker-london': {
    35:  [5.25, 5.37, 5.95, 6.23, 6.96],
    49:  [9.63, 9.75, 10.32, 10.61, 11.34],
    255: [33.78, 34.02, 34.22, 34.50, 34.84, 35.16, 35.48, 36.38, 37.05, 38.01, 38.18, 38.38, 38.56, 38.94],
    256: [42.24, 42.88, 44.04, 44.34, 44.52, 45.10],
  },
};

const TORTOISE_TOKENS = [
  { zh: '十', en: 'A' },
  { zh: '朋', en: 'tortoise' },
  { zh: '之', en: 'worth' },
  { zh: '龜', en: 'ten peng.' },
];

const PRAYER_TOKENS = [
  { en: 'Save',       place: 0 },
  { en: 'the',        place: 1 },
  { en: 'members',    place: 2 },
  { en: 'of the',     place: 3 },
  { en: 'Fold',       place: 4 },
  { en: 'from',       place: 5 },
  { en: 'disgrace,',  place: 6 },
  { en: 'Ifa.',       place: 7 },
];

const RESPONSE_TOKENS = [
  { yo: 'À',  en: 'So',  places: [0, 1, 2, 3, 4, 5, 6, 7] },
  { yo: '·',  en: 'may', places: [0, 1, 2, 3, 4, 5, 6, 7] },
  { yo: 'ṣẹ', en: 'it',  places: [0, 1, 2, 3, 4, 5, 6, 7] },
  { yo: '',   en: 'be.', places: [0, 1, 2, 3, 4, 5, 6, 7] },
];

const HARMONY_TOKENS = [
  { zh: '沖', en: 'Through the mingling', places: [0, 1, 2] },
  { zh: '氣', en: 'of breath,',           places: [3, 4, 5] },
  { zh: '以', en: 'they',                 places: [6, 7] },
  { zh: '為', en: 'make',                 places: [0, 1, 2, 3, 4, 5, 6, 7] },
  { zh: '和', en: 'harmony.',             places: [8] },
];

function markLine(tokens, activeIdx, key, sep = '') {
  return tokens
    .map((tok, idx) => {
      const txt = tok[key];
      if (!txt) return '';
      return idx === activeIdx ? '[' + txt + ']' : txt;
    })
    .filter(Boolean)
    .join(sep);
}

export function voicedBeatAt(n, turnPhase, voiceId = activeVoiceId) {
  const cues = VOICE_CUES[voiceId] || VOICE_CUES['julia-london'];
  const sec = (starts[n] + turnPhase * frames[n]) / 24;

  if (n === 35 || n === 49) {
    const t = cues[n];
    const primaryPlace = n === 35 ? 4 : 1; // Line 5 (place 4) of Decrease -> Line 2 (place 1) of Increase
    const stepPlaces = n === 35 ? [0, 1, 4, 5] : [0, 1, 4, 5];
    let idx = -1;
    for (let i = 0; i < 4; i++) if (sec >= t[i]) idx = i;
    const active = idx >= 0 && sec <= t[4] + 0.18;
    const progress = idx >= 0 ? Math.max(0, Math.min(1, (sec - t[idx]) / Math.max(0.06, t[idx + 1] - t[idx]))) : 0;
    return {
      turn: n,
      sec,
      idx,
      active,
      progress,
      primaryPlace,
      places: idx >= 0 ? [primaryPlace, stepPlaces[idx]] : [primaryPlace],
      heading: n === 35 ? '41 · Decrease, line 5 (六五)' : '42 · Increase, line 2 (六二)',
      zhLine: idx >= 0 ? markLine(TORTOISE_TOKENS, idx, 'zh', ' ') : '十 朋 之 龜',
      enLine: idx >= 0 ? markLine(TORTOISE_TOKENS, idx, 'en', ' ') : 'A tortoise worth ten peng.',
    };
  }

  if (n === 255) {
    const t = cues[255];
    // Prayer: t[0]..t[8] (8 tokens), Response: t[9]..t[13] (4 tokens)
    if (sec < t[9] - 0.08) {
      let idx = -1;
      for (let i = 0; i < 8; i++) if (sec >= t[i]) idx = i;
      const active = idx >= 0 && sec <= t[8] + 0.15;
      const progress = idx >= 0 ? Math.max(0, Math.min(1, (sec - t[idx]) / Math.max(0.06, t[idx + 1] - t[idx]))) : 0;
      return {
        turn: 255,
        sec,
        phaseName: 'prayer',
        idx,
        active,
        progress,
        primaryPlace: idx >= 0 ? PRAYER_TOKENS[idx].place : -1,
        places: idx >= 0 ? [PRAYER_TOKENS[idx].place] : [],
        visitedCount: idx + 1,
        heading: 'Èjì Ogbè · prayer' + (idx >= 0 ? ' (mark ' + (idx + 1) + ' of 8)' : ''),
        zhLine: '',
        enLine: idx >= 0 ? markLine(PRAYER_TOKENS, idx, 'en', ' ') : 'Save the members of the Fold from disgrace, Ifa.',
      };
    }
    let idx = 0;
    for (let i = 0; i < 4; i++) if (sec >= t[9 + i]) idx = i;
    const active = sec >= t[9] && sec <= t[13] + 0.25;
    const progress = Math.max(0, Math.min(1, (sec - t[9 + idx]) / Math.max(0.06, t[10 + idx] - t[9 + idx])));
    return {
      turn: 255,
      sec,
      phaseName: 'response',
      idx,
      active,
      progress,
      primaryPlace: 7,
      places: [0, 1, 2, 3, 4, 5, 6, 7],
      visitedCount: 8,
      heading: 'Èjì Ogbè · response',
      zhLine: idx <= 1 ? '[À]ṣẹ' : 'À[ṣẹ]',
      enLine: markLine(RESPONSE_TOKENS, idx, 'en', ' '),
    };
  }

  if (n === 256) {
    const t = cues[256];
    const frame = turnPhase * frames[256];
    if (frame < 38 && sec < t[0] - 0.05) {
      return {
        turn: 256,
        sec,
        coda: false,
        idx: -1,
        active: true,
        progress: frame / 38,
        primaryPlace: 8,
        places: [8],
        heading: '256 · Carry',
        zhLine: '1 0000 0000',
        enLine: 'One whole turn counts as one.',
      };
    }
    let idx = -1;
    for (let i = 0; i < 5; i++) if (sec >= t[i]) idx = i;
    const active = idx >= 0 && sec <= t[5] + 0.25;
    const progress = idx >= 0 ? Math.max(0, Math.min(1, (sec - t[idx]) / Math.max(0.06, t[idx + 1] - t[idx]))) : 0;
    return {
      turn: 256,
      sec,
      coda: true,
      idx,
      active,
      progress,
      primaryPlace: idx >= 0 ? HARMONY_TOKENS[idx].places.at(-1) : 8,
      places: idx >= 0 ? HARMONY_TOKENS[idx].places : [8],
      heading: '42 · qì',
      zhLine: idx >= 0 ? markLine(HARMONY_TOKENS, idx, 'zh', ' ') : '沖 氣 以 為 和',
      enLine: idx >= 0 ? markLine(HARMONY_TOKENS, idx, 'en', ' ') : 'Through the mingling of breath, they make harmony.',
    };
  }

  return null;
}

export function readingCaption(a, showHeading = true) {
  const n = a.turn;
  const beat = voicedBeatAt(n, a.turnPhase);
  const coda = n === 256 && (beat?.coda ?? (a.turnPhase * frames[n] >= 38));
  if (showHeading) a.label([0, .96, 0], coda ? 'Dao De Jing' : n < 64 ? 'Yìjīng' : 'Ifá');
  if (!beat) return;
  const lines = [beat.heading, beat.zhLine, beat.enLine].filter(Boolean);
  a.caption(lines.join('\n'));
}

export const voiced = {
  id: 'ase-qi', title: 'Àṣẹ / Qì · The voiced figure', group: 'Ifá and Yìjīng',
  period: 257, startPaused: true, previewTurn: 0, planar: true, style: '3d',
  source: 'Abosede Emanuel · Odun-Ifa, pp. 326–327',
  sourceUrl: 'https://www.si.edu/object/odun-ifa-ifa-festival-abosede-emanuel%3Asiris_sil_679201',
  details: 'Count from zero through sixty-four and two hundred fifty-six. At counts 35 and 49, Decrease line 5 and Increase line 2 share one four-character tortoise phrase (十朋之龜) across an overturned figure, each syllable lighting its place. At 255, eight full marks form Èjì Ogbè and seal together on Àṣẹ ("So may it be"). At 256, eight empty and one carries: the five characters of 沖氣以為和 step through the cleared places into the ninth place on 和 ("harmony").',
  narration: [
    {id: 'julia-london', label: 'Julia (London)', src: '/dao/audio/ase-qi-julia-london.m4a'},
    {id: 'julia-american', label: 'Julia (American)', src: '/dao/audio/ase-qi-julia-american.m4a'},
    {id: 'olivia-baker-london', label: 'Olivia Baker (London)', src: '/dao/audio/ase-qi-olivia-baker-london.m4a'},
  ],
  turnDuration: n => frames[n] * 1000 / 24,
  secondsAt: (n, phase) => (starts[n] + phase * frames[n]) / 24,
  wordAt: n => n.toString(2).padStart(n < 64 ? 6 : n < 256 ? 8 : 9, '0'),
  draw(a) {
    const n = a.turn, frame = a.turnPhase * frames[n];
    const beat = voicedBeatAt(n, a.turnPhase);
    const layout = n < 64 ? 0 : n === 64 && a.flag('interpolate') ? smooth(frame / 24) : 1;
    for (let i = 0; i < (n < 64 ? 6 : 8); i++) {
      const bit = a.bit(n, i), x = mix(0, i < 4 ? .32 : -.32, layout);
      const y = mix((i - 2.5) * .24, .46 - (i % 4) * .30, layout);
      const at = [x, y, 0], width = .55 * (1 - layout), gap = bit ? 0 : Math.min(width, .09);
      const isPrimary = beat?.primaryPlace === i;
      const isBeatPoint = Boolean(beat?.places?.includes(i));
      const strokeInk = isBeatPoint && a.flag('color') ? gold : null;
      if (width > gap) {
        a.line([x - width, y, 0], [x - gap, y, 0], strokeInk, isPrimary ? 2.8 : 2);
        a.line([x + gap, y, 0], [x + width, y, 0], strokeInk, isPrimary ? 2.8 : 2);
      }
      if (layout) {
        for (const delta of bit ? [0] : [-.058, .058]) {
          const dx = x + layout * delta;
          a.line([dx, y - .085 * layout, 0], [dx, y + .085 * layout, 0], strokeInk, isBeatPoint ? 2.6 : 2);
        }
      }
      a.dot(at, Math.max(2, a.scale * mix(.061, .041, layout)), strokeInk, Boolean(bit));
      if (a.flag('trails') && (isBeatPoint || (n === 35 && i === 4) || (n === 49 && i === 1))) {
        const pulse = beat?.active ? .018 * Math.sin(beat.progress * Math.PI) : 0;
        a.ring(at, (isPrimary ? .106 : .090) + pulse, a.flag('color') ? gold : null, isPrimary ? 2.1 : 1.4);
      }
    }
    if (n === 256) {
      const onHarmony = beat?.places?.includes(8);
      const pulse = onHarmony && beat?.active ? 1 + .16 * Math.sin(beat.progress * Math.PI) : 1;
      a.dot([0, 0, .04], a.scale * .13 * pulse, onHarmony && a.flag('color') ? gold : null, true);
      if (onHarmony && a.flag('trails')) a.ring([0, 0, .04], .18 * pulse, a.flag('color') ? gold : null, 2.2);
    }
    readingCaption(a);
  },
};
