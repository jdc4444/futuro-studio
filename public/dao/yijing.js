import {drawCarryEdges} from './counters.js';
import {hexagrams, NATIVE_TRIGRAMS, drawUnifiedHexagram} from './changes.js';
import {hexagramShells} from './spheres.js';

const wings = ['Great Treatise I', 'Great Treatise II', 'Discussion of the trigrams', 'Sequence', 'Miscellaneous hexagrams'];

// Editorial reading aids. Chinese punctuation and all 19,975 source characters are preserved 1-to-1.
const glosses = {
  元亨:'great success',元吉:'great good fortune',吉:'favorable outcome',凶:'adverse outcome',悔亡:'regret passes',无咎:'no blame',無咎:'no blame',吝:'distress',悔:'regret',
  潛龍:'hidden dragon',飛龍:'flying dragon',見龍:'appearing dragon',亢龍:'dragon at its limit',群龍:'many dragons',君子:'the exemplary person',大人:'the great person',
  十朋之龜:'a tortoise worth ten peng',利涉大川:'favorable to cross the great river',利見大人:'favorable to see the great person',利貞:'favorable to persevere',
  勿用:'do not act',有攸往:'have somewhere to go',无攸利:'nothing advantageous',有孚:'there is sincerity',終日:'all day',不利:'unfavorable',
  天:'heaven',地:'earth',田:'field',淵:'depths',龍:'dragon',馬:'horse',霜:'frost',冰:'ice',往:'go',來:'come',進:'advance',退:'withdraw',復:'return',動:'move',靜:'rest',
  陰:'yin',陽:'yang',剛:'firm',柔:'yielding',貞:'constancy',利:'favorable',亨:'success',元:'origin / great',和:'harmony',
  太極:'the Great Ultimate',兩儀:'the two primary forces',四象:'the four images',八卦:'the eight trigrams'
};
const outcomes = new Set(['元吉','吉','凶','悔亡','无咎','無咎','吝','悔']);
const auspicious = new Set(['元亨','元吉','吉','悔亡','无咎','無咎','利貞','和']);
const actions = new Set(['勿用','有攸往','往','來','進','退','復','動','利涉大川','利見大人']);
const terms = Object.keys(glosses).sort((a, b) => b.length - a.length);

// Normalize variant 无妄 <-> 無妄 for quoted hexagram lookup in treatises
const byNormalizedName = new Map();
for (const h of hexagrams) {
  byNormalizedName.set(h.name, h);
  byNormalizedName.set(h.name.replace('无', '無'), h);
}

// Trigram & Daxiang/Shuogua natural symbol -> 3-bit bottom-LSB value (0..7)
const TRIGRAM_CHAR_VAL = {
  坤: 0, 地: 0,
  震: 1, 雷: 1,
  坎: 2, 水: 2, 雲: 2, 雨: 2, 泉: 2,
  兌: 3, 澤: 3,
  艮: 4, 山: 4,
  離: 5, 火: 5, 明: 5, 電: 5,
  巽: 6, 風: 6, 木: 6,
  乾: 7, 天: 7,
};

// Inline line reference detector (matches at start of Line rows AND inside Wenyan / Xici!)
const INLINE_LINE_RE = /^(初[九六]|[九六][二三四五]|上[九六]|用[九六])/u;
const POS_MAP = { 初: 1, 二: 2, 三: 3, 四: 4, 五: 5, 上: 6, 用: 7 };

function parseLineHeaderAt(text, idx) {
  const m = text.slice(idx).match(INLINE_LINE_RE);
  if (!m) return null;
  const tag = m[0];
  const posChar = (tag[0] === '九' || tag[0] === '六') ? tag[1] : tag[0];
  const valChar = (tag[0] === '九' || tag[0] === '六') ? tag[0] : tag[1];
  return {
    line: POS_MAP[posChar] || 0,
    bit: valChar === '九' ? 1 : 0,
    length: tag.length,
  };
}

const $$ = id => document.getElementById(id);

// Ground-up character-by-character tokenizer:
// Every single Han character is ONE token/beat, while retaining compound glosses,
// inline line references (Wenyan/Xici), quoted《title》tracking, and Xugua's 3 unquoted
// canon-opening root figures (有天地 -> 1 乾, 2 坤; 有男女 / 夫婦之道 -> 31 咸).
function tokenize(text, row) {
  const tokens = [];
  const trackFigures = row.index >= 64;
  const isXugua = row.index === 67;
  let currentFigure = row.index < 64 ? hexagrams[row.index] : null;
  let activeLineRef = row.line || 0;
  let headerUntil = -1;

  // Pre-scan compound gloss spans so each constituent character displays its full phrase gloss
  const compoundAt = new Array(text.length).fill(null);
  for (let i = 0; i < text.length; i++) {
    const hit = terms.find(t => t.length > 1 && text.startsWith(t, i));
    if (hit) {
      for (let k = 0; k < hit.length; k++) {
        if (!compoundAt[i + k]) compoundAt[i + k] = hit;
      }
    }
  }

  for (let i = 0; i < text.length; ) {
    const ch = String.fromCodePoint(text.codePointAt(i));
    if (!/\p{Script=Han}/u.test(ch)) {
      if (tokens.length) tokens.at(-1).tail += ch;
      i += ch.length;
      continue;
    }

    // 1. Check inline line header (e.g. 初九, 六五, 上九, 用九 in Line, Wenyan, or Xici)
    const lh = parseLineHeaderAt(text, i);
    if (lh) {
      activeLineRef = lh.line;
      headerUntil = i + lh.length;
    }
    const head = i < headerUntil;

    // 2. Check explicitly quoted《Hexagram》title in the Ten Wings
    if (trackFigures && i > 0 && text[i - 1] === '《') {
      const closeIdx = text.indexOf('》', i);
      if (closeIdx > i && closeIdx - i <= 3) {
        const quoted = text.slice(i, closeIdx);
        const found = byNormalizedName.get(quoted);
        if (found) currentFigure = found;
      }
    } else if (isXugua && !currentFigure) {
      // Xugua's 3 unquoted canon-opening roots verified in primary text:
      //   Row 0 ("有天地，然後萬物生焉"): 天 -> 1 乾, 地 -> 2 坤
      //   Lower-canon opening ("有男女... 夫婦之道"): 男女/夫婦 -> 31 咸
      if (row.part === 0 && ch === '天') currentFigure = hexagrams[0];
      else if (row.part === 0 && ch === '地') currentFigure = hexagrams[1];
    }
    if (isXugua && (text.startsWith('男女', i) || text.startsWith('夫婦', i))) {
      currentFigure = hexagrams[30]; // 31 咸
    }

    const compound = head ? ch : (compoundAt[i] || (glosses[ch] ? ch : null));
    const clauseBreak = tokens.length === 0 || /[，。；：！？、]/u.test(tokens.at(-1).tail);

    tokens.push({
      word: ch,
      compound,
      tail: '',
      head,
      lineRef: activeLineRef,
      figure: currentFigure,
      trigramVal: Object.hasOwn(TRIGRAM_CHAR_VAL, ch) ? TRIGRAM_CHAR_VAL[ch] : -1,
      clauseBreak,
      charIndex: tokens.length,
    });
    i += ch.length;
  }
  return tokens;
}

export function createBook(chapters, seek, pause, sound = null) {
  const sections = [], offsets = [], names = [];
  for (const [index, chapter] of chapters.entries()) {
    offsets.push(sections.length);
    names.push(index < 64 ? (index + 1) + ' · ' + chapter.title + ' · ' + hexagrams[index].gloss : chapter.title + ' · ' + wings[index - 64]);
    for (const [part, row] of chapter.rows.entries()) sections.push({ ...row, index, part });
  }
  const chapterSelect = $$('book-chapter'), passageSelect = $$('book-passage'), text = $$('book-zh');
  const viewBtn = $$('book-view');
  chapterSelect.replaceChildren(...names.map((name, i) => new Option(name, i)));

  let shown = -1, active = -1, changed = false, cachedSection = null, cachedTokens = [];
  // View modes inside the book reader: 'unified' (2D/3D Stella-Cube), 'spheres' (Nested Spheres), 'carry' (Carry Edges)
  let viewMode = 'spheres';

  function syncViewButton() {
    if (!viewBtn) return;
    const labels = { spheres: 'Spheres', unified: 'Cubes & lines', carry: 'Carry edges' };
    viewBtn.textContent = labels[viewMode] || 'Spheres';
    viewBtn.title = 'Switch figure (' + viewBtn.textContent + ')';
  }
  if (viewBtn) {
    viewBtn.onclick = () => {
      const modes = ['spheres', 'unified', 'carry'];
      viewMode = modes[(modes.indexOf(viewMode) + 1) % modes.length];
      syncViewButton();
      const url = new URL(location.href);
      if (viewMode === 'spheres') url.searchParams.delete('view');
      else url.searchParams.set('view', viewMode);
      history.replaceState(null, '', url);
      seek(shown >= 0 ? shown : 0, shown >= 0 ? (Math.max(0, active) + 0.001) / tokens(sections[shown]).length : 0);
    };
  }

  function tokens(row) {
    if (row !== cachedSection) {
      cachedSection = row;
      cachedTokens = tokenize(row.zh, row);
    }
    return cachedTokens;
  }

  function partName(row) {
    if (row.role === 'Line') return 'Line ' + row.line;
    if (row.role === 'Line image') return row.line === 7 ? 'Image · all lines' : 'Image · line ' + row.line;
    if (row.role === 'Wenyan' || row.role === 'Treatise') return row.role + ' · ' + (1 + row.part - chapters[row.index].rows.findIndex(r => r.role === row.role));
    return row.role;
  }

  function address(p) {
    const vParam = p.get('view');
    viewMode = vParam === 'carry' ? 'carry' : vParam === 'unified' ? 'unified' : 'spheres';
    syncViewButton();
    const index = Math.max(0, Math.min(chapters.length - 1, (Number(p.get('hex')) || 1) - 1));
    if (!Number.isInteger(index)) return 0;
    const rows = chapters[index].rows;
    const line = Number(p.get('line'));
    const part = line ? rows.findIndex(r => r.line === line && (r.role === 'Line' || r.role === 'All lines')) : Number(p.get('part') || 1) - 1;
    return offsets[index] + (Number.isInteger(part) && part >= 0 && part < rows.length ? part : 0);
  }

  function setPassage(n) {
    changed = false;
    seek(n, 0);
  }

  chapterSelect.onchange = () => setPassage(offsets[Number(chapterSelect.value)]);
  passageSelect.onchange = () => setPassage(offsets[Number(chapterSelect.value)] + Number(passageSelect.value));
  text.onclick = e => {
    const button = e.target.closest('[data-token]');
    if (button) seek(shown, (Number(button.dataset.token) + 0.001) / tokens(sections[shown]).length);
  };
  $$('book-flip').onclick = () => {
    pause();
    changed = !changed;
    seek(shown, (Math.max(0, active) + 0.001) / tokens(sections[shown]).length);
  };

  function activeLineFor(row, tok) {
    return row.line || tok?.lineRef || 0;
  }

  function maskForLine(line) {
    return line === 7 ? 63 : line >= 1 && line <= 6 ? (1 << (line - 1)) : 0;
  }

  // Exact point-for-point focus mask for the currently active character beat!
  function pointFocusForToken(row, tok, figVal) {
    if (!tok) return row.role === 'Judgment' ? 63 : maskForLine(row.line);
    const line = activeLineFor(row, tok);
    if (line >= 1 && line <= 7) return maskForLine(line);

    // Check if the character names an explicit trigram or Shuogua natural symbol present in this figure
    if (tok.trigramVal >= 0) {
      const loMatch = (figVal & 7) === tok.trigramVal;
      const hiMatch = ((figVal >> 3) & 7) === tok.trigramVal;
      if (loMatch && hiMatch) return 63;
      if (loMatch) return 7;   // Lower 3 points (lines 1-3)
      if (hiMatch) return 56;  // Upper 3 points (lines 4-6)
    }

    // Beat-for-beat point walk across lines 1..6 (bottom-to-top = Do..La) on general whole-figure characters
    const beatLine = (tok.charIndex % 6) + 1;
    return 1 << (beatLine - 1);
  }

  function word(n) {
    const row = sections[n];
    const pieces = tokens(row);
    const tok = n === shown && active >= 0 ? pieces[active] : pieces[0];
    const f = hexagrams[row.index] || tok?.figure || hexagrams[0];
    if (!f) return '';
    const line = activeLineFor(row, tok);
    return ((parseInt(f.word, 2) ^ ((changed && n === shown) ? maskForLine(line) : 0))).toString(2).padStart(6, '0');
  }

  function note(row, token, fig) {
    const { word: ch, compound, head } = token;
    const line = activeLineFor(row, token);
    if (head) {
      if (ch === '九' || ch === '六') return ch === '九' ? '●  Nine (九) marks a full line.' : '○  Six (六) marks an open line.';
      if (ch === '用') return 'Use (用) · all six places addressed together.';
      return 'Place ' + line + ' of six (' + ch + '), counted from below · degree ' + line + '.';
    }
    const key = compound || ch;
    const gloss = glosses[key];
    if (gloss) {
      const prefix = key !== ch ? key + ' · ' : '';
      return prefix + (outcomes.has(key) ? 'Judgment · ' : actions.has(key) ? 'Motion · ' : '') + gloss;
    }
    if (token.trigramVal >= 0) {
      const tri = NATIVE_TRIGRAMS[token.trigramVal];
      return tri.sym + ' ' + tri.zh + ' · ' + tri.en + ' (' + tri.family + ')';
    }
    if (row.index >= 64 && fig) return fig.number + ' · ' + fig.name + ' · ' + fig.gloss;
    if (line === 7) return 'All six places · seventh degree leading to the octave carry';
    if (line >= 1 && line <= 6 && fig) {
      return 'Line ' + line + ' · ' + (fig.word[6 - line] === '1' ? '● full' : '○ open');
    }
    const beatLine = (token.charIndex % 6) + 1;
    return 'Character ' + (token.charIndex + 1) + ' · place ' + beatLine + ' of 6';
  }

  function triggerCharacterSound(row, tok, figVal) {
    if (!sound?.enabled || !tok) return;
    const line = activeLineFor(row, tok);
    const beatLine = line >= 1 && line <= 7 ? line : ((tok.charIndex % 6) + 1);
    const bit = beatLine <= 6 ? ((figVal >> (beatLine - 1)) & 1) : (tok.word === '六' ? 0 : 1);
    const key = tok.compound || tok.word;
    sound.sonifyHexagramBeat({
      line: beatLine,
      bit,
      changing: changed || tok.head,
      carry: line === 7 && tok.word !== '用',
      downbeat: tok.clauseBreak,
      outcome: auspicious.has(key),
    });
  }

  function render(n, phase) {
    const row = sections[n], pieces = tokens(row);
    if (n !== shown) {
      const chapter = chapters[row.index], url = new URL(location.href);
      if (url.searchParams.get('reading') === 'yijing' && address(url.searchParams) !== n) {
        url.searchParams.set('hex', row.index + 1);
        url.searchParams.set('part', row.part + 1);
        url.searchParams.delete('line');
        history.replaceState(null, '', url);
      }
      if (shown < 0 || sections[shown].index !== row.index) {
        chapterSelect.value = String(row.index);
        passageSelect.replaceChildren(...chapter.rows.map((r, i) => new Option(partName({ ...r, index: row.index, part: i }), i)));
      }
      passageSelect.value = String(row.part);
      $$('book-source').href = 'https://ctext.org/book-of-changes/' + chapter.slug + '#n' + row.anchor;
      $$('book-en').textContent = row.en;
      text.replaceChildren(...pieces.map(({ word: ch, tail }, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.token = String(i);
        b.textContent = ch + tail;
        return b;
      }));
      $$('book-prose').scrollTop = 0;
      shown = n;
      active = -1;
      changed = false;
      syncViewButton();
    }

    const idx = Math.min(pieces.length - 1, Math.max(0, Math.floor(phase * pieces.length)));
    const tok = pieces[idx];
    const line = activeLineFor(row, tok);
    $$('book-flip').hidden = !maskForLine(line);

    const w = word(n);
    const figVal = w ? parseInt(w, 2) : 63;
    const baseFig = hexagrams[row.index] || tok?.figure || null;

    if (idx !== active) {
      text.children[active]?.removeAttribute('aria-current');
      const el = text.children[idx];
      el?.setAttribute('aria-current', 'true');
      if (idx > 0 && el && el.offsetTop > text.parentElement.scrollTop + text.parentElement.clientHeight - el.offsetHeight) {
        text.parentElement.scrollTop = el.offsetTop - el.offsetHeight;
      }
      const prevActive = active;
      active = idx;
      const lookupWord = tok.compound || tok.word;
      const lookup = $$('book-lookup');
      lookup.textContent = lookupWord + ' ↗';
      lookup.href = 'https://ctext.org/dictionary.pl?if=en&char=' + encodeURIComponent(lookupWord);
      if (prevActive >= 0) triggerCharacterSound(row, tok, figVal);
    }

    const dest = changed ? hexagrams.find(h => h.word === w) : null;
    $$('book-note').textContent = changed && dest
      ? 'Flipped figure · ' + dest.number + ' ' + dest.name + ' (' + dest.gloss + ')'
      : note(row, tok, baseFig);
    $$('book-flip').textContent = changed ? '↶' : '⇄';
    $$('book-flip').setAttribute('aria-label', changed ? 'Restore figure' : 'Flip ' + (line === 7 ? 'all six lines' : 'line ' + line));
    return w;
  }

  const study = {
    id: 'nested-spheres-carry',
    title: '周易 · Book of Changes',
    period: sections.length,
    previewTurn: 0,
    startPaused: true,
    source: 'Chinese Text Project · The I Ching',
    sourceUrl: 'https://ctext.org/book-of-changes',
    details: 'All sixty-four figures and Ten Wings (19,975 characters) alongside James Legge’s rendering. Each character sounds one beat and lights its place, trigram, or six-line walk across nested spheres, paired cubes, or carry edges—where doubling pitch carries one octave while keeping its degree.',
    // ~285ms per individual Hanzi character beat
    turnDuration: n => Math.max(1800, tokens(sections[n]).length * 285),
    wordAt: word,
    bitsAt: n => Array.from(word(n), Number),
    draw(a) {
      const row = sections[a.turn], bits = word(a.turn);
      if (!bits) return;
      const pieces = tokens(row);
      const idx = Math.min(pieces.length - 1, Math.max(0, Math.floor(a.turnPhase * pieces.length)));
      const tok = pieces[idx];
      const line = activeLineFor(row, tok);
      const lineMask = maskForLine(line);
      const value = parseInt(bits, 2);
      const focus = pointFocusForToken(row, tok, value);

      if (viewMode === 'carry') {
        const from = changed ? (value ^ lineMask) : value;
        drawCarryEdges(a, from, value);
        const fmt = v => v.toString(2).padStart(6, '0').match(/../g).join(' ');
        a.caption(changed ? fmt(from) + ' → ' + fmt(value) : fmt(value) + (lineMask ? ' · ⇄ to flip' : ''));
        return;
      }

      const entering = row.part === 0 && row.index > 0 && row.index < 64 && a.turnPhase < 0.25;
      const delta = entering ? (value ^ parseInt(hexagrams[row.index - 1].word, 2)) : (changed ? lineMask : 0);

      if (viewMode === 'unified') {
        drawUnifiedHexagram(a, {
          bitsValue: value,
          nextBitsValue: value,
          morphU: 0,
          rotateAngle: 0,
          focusMask: focus,
          deltaMask: delta,
          trackedLine: line >= 1 && line <= 6 ? line : 0,
          showLabels: a.orbitPitch < 0.4 && Math.abs(Math.sin(a.orbitYaw)) < 0.35,
        });
        return;
      }

      hexagramShells(a, value, delta, focus);
    },
  };
  return { study, address, render, tokensAt: n => tokens(sections[n]) };
}
