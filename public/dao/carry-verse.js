// Exact 13-character waveform + forced-alignment schedule measured from dao42-opening-zh.wav (5.520s).
// Every spoken character (道·生·一 | 一·生·二 | 二·生·三 | 三·生·萬·物) aligns beat-for-beat with its English
// gloss token and point-for-point with the tetrahedral carry state:
//   role 'subject' (道, 一, 二, 三)  -> gold focus ring on the source corner dot
//   role 'verb'    (生)              -> travelling pulse along the active flip / carry edge(s)
//   role 'object'  (一, 二, 三, 萬, 物) -> counter advances and rings the destination / shared carry vertex
export const CARRY_VERSE_CLAUSES = [
  {
    start: 0.00,
    turn: 1.12,
    end: 1.60,
    from: 0,
    to: 1,
    chars: [
      { zh: '道', tail: '',  en: 'The Dao',       t0: 0.10, t1: 0.27, role: 'subject' },
      { zh: '生', tail: '',  en: 'gives rise to', t0: 0.28, t1: 1.11, role: 'verb' },
      { zh: '一', tail: '。', en: 'one.',          t0: 1.12, t1: 1.60, role: 'object' },
    ],
  },
  {
    start: 1.60,
    turn: 2.70,
    end: 3.50,
    from: 1,
    to: 2,
    chars: [
      { zh: '一', tail: '',  en: 'One',           t0: 1.64, t1: 1.85, role: 'subject' },
      { zh: '生', tail: '',  en: 'gives rise to', t0: 1.86, t1: 2.69, role: 'verb' },
      { zh: '二', tail: '。', en: 'two.',          t0: 2.70, t1: 3.50, role: 'object' },
    ],
  },
  {
    start: 3.50,
    turn: 4.00,
    end: 4.50,
    from: 2,
    to: 3,
    chars: [
      { zh: '二', tail: '',  en: 'Two',           t0: 3.54, t1: 3.77, role: 'subject' },
      { zh: '生', tail: '',  en: 'gives rise to', t0: 3.78, t1: 3.99, role: 'verb' },
      { zh: '三', tail: '。', en: 'three.',        t0: 4.00, t1: 4.50, role: 'object' },
    ],
  },
  {
    start: 4.50,
    turn: 5.00,
    end: 5.52,
    from: 3,
    to: 4,
    chars: [
      { zh: '三', tail: '',  en: 'Three',         t0: 4.54, t1: 4.79, role: 'subject' },
      { zh: '生', tail: '',  en: 'gives rise to', t0: 4.80, t1: 4.99, role: 'verb' },
      { zh: '萬', tail: '',  en: 'all',           t0: 5.00, t1: 5.17, role: 'object', part: 0 },
      { zh: '物', tail: '。', en: 'things.',       t0: 5.18, t1: 5.52, role: 'object', part: 1 },
    ],
  },
];

let liveCarryBeat = null;
export function getCarryBeat() {
  return liveCarryBeat;
}

function beatAtTime(t) {
  let clauseIdx = 0;
  for (let i = 0; i < CARRY_VERSE_CLAUSES.length; i++) {
    if (t >= CARRY_VERSE_CLAUSES[i].start) clauseIdx = i;
  }
  const clause = CARRY_VERSE_CLAUSES[clauseIdx];
  let charIdx = 0;
  for (let j = 0; j < clause.chars.length; j++) {
    if (t >= clause.chars[j].t0) charIdx = j;
  }
  const ch = clause.chars[charIdx];
  const progress = Math.max(0, Math.min(1, (t - ch.t0) / Math.max(0.05, ch.t1 - ch.t0)));
  return {
    active: true,
    time: t,
    clauseIdx,
    charIdx,
    zh: ch.zh,
    en: ch.en,
    role: ch.role,
    part: ch.part ?? 0,
    progress,
    from: clause.from,
    to: clause.to,
  };
}

export function createCarryVerse(section, onFailure) {
  const zh = section.querySelector('[lang]');
  const en = section.querySelector('.verse-en');
  const listen = section.querySelector('button');
  let audio = null, following = false, resumeTurn = null, attempt = 0;
  let renderedClause = -1, renderedChar = -1;

  function position() {
    if (!audio) return 0;
    const t = audio.currentTime;
    let count = 0;
    for (const c of CARRY_VERSE_CLAUSES) if (c.turn <= t) count++;
    return count;
  }

  function renderTokens(clauseIdx, charIdx) {
    const clause = CARRY_VERSE_CLAUSES[clauseIdx];
    if (renderedClause !== clauseIdx) {
      renderedClause = clauseIdx;
      renderedChar = -1;
      zh.replaceChildren(...clause.chars.map((c, idx) => {
        const span = document.createElement('span');
        span.className = 'verse-token';
        span.dataset.idx = String(idx);
        span.textContent = c.zh + c.tail;
        return span;
      }));
      en.replaceChildren(...clause.chars.map((c, idx) => {
        const span = document.createElement('span');
        span.className = 'verse-token';
        span.dataset.idx = String(idx);
        span.textContent = (idx > 0 ? ' ' : '') + c.en;
        return span;
      }));
    }
    if (renderedChar !== charIdx) {
      renderedChar = charIdx;
      for (const container of [zh, en]) {
        for (let idx = 0; idx < container.children.length; idx++) {
          container.children[idx].toggleAttribute('data-current', charIdx >= 0 && idx === charIdx);
        }
      }
    }
  }

  return {
    get following() { return following; },
    get ended() { return audio?.ended; },
    position,
    elapsedSinceTurn() {
      const n = position();
      return 1000 * (audio.currentTime - (n ? CARRY_VERSE_CLAUSES[n - 1].turn : 0));
    },
    start(value) {
      const resume = resumeTurn === value && audio && !audio.ended;
      if (!resume && value >= 4n) return;
      audio ??= new Audio('/dao/audio/dao42-opening-zh.wav');
      if (!resume) audio.currentTime = CARRY_VERSE_CLAUSES[Number(value)].start;
      following = true;
      listen.textContent = 'Hear again in Mandarin';
      const ticket = ++attempt;
      function failed() {
        if (ticket !== attempt) return;
        liveCarryBeat = null;
        onFailure();
        listen.textContent = 'Retry Mandarin';
      }
      audio.onerror = failed;
      audio.play().catch(failed);
    },
    pause() {
      ++attempt;
      if (following && audio) { resumeTurn = BigInt(position()); audio.pause(); }
      following = false;
      liveCarryBeat = null;
    },
    forget() {
      resumeTurn = null;
      liveCarryBeat = null;
    },
    render(visible, value) {
      section.hidden = !visible;
      if (!visible) {
        liveCarryBeat = null;
        return;
      }
      const liveAudio = following || (audio && resumeTurn === value);
      if (liveAudio && audio) {
        const beat = beatAtTime(audio.currentTime);
        liveCarryBeat = following ? beat : null;
        renderTokens(beat.clauseIdx, beat.charIdx);
      } else {
        liveCarryBeat = null;
        const clauseIdx = value === 0n ? 0 : Number((value <= 4n ? value : 4n) - 1n);
        const settledChar = value === 0n ? 0 : CARRY_VERSE_CLAUSES[clauseIdx].chars.length - 1;
        renderTokens(clauseIdx, settledChar);
      }
    },
  };
}
