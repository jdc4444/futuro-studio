import { codeString, setInk, mountRegion, readCode } from './type.js';

const $ = id => document.getElementById(id);
const alphabet = [...'∆↻○∑∂⊥'];
const stations = ['ladida.laia', 'turn.cycle', 'way.atom', 'ladida.laia', 'ladida.laia', 'axes.ortho'];
const repos = ['geometry-of-nothing','futuro-studio','alignment-archive-browser'];
const hanNames = {'zh-Hans': 'Noto Sans SC', 'zh-Hant':'Noto Sans TC', 'zh-HK':'Noto Sans HK', ja:'Noto Sans JP', ko:'Noto Sans KR'};
const controlNames = new Map([['\t','Tab'], ['\n','Line feed'], ['\r','Carriage return'], ['\r\n','Carriage return + line feed']]);

function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function mark(el, form) {
  const label = /^[\p{C}\p{Z}]+$/u.test(form);
  el.classList.toggle('code-label', label);
  setInk(el, form);
  el.dir = 'auto';
  if (label) el.textContent = form === ' ' ? 'SP' : 'U+' + codeString(form);
  else el.textContent = /^\p{M}/u.test(form) ? '◌' + form : form;
}

async function start() {
  const response = await fetch('./repertoire.json');
  if (!response.ok) throw new Error('Repertoire unavailable');
  const data = await response.json();
  const { forms, scripts, faces, sources } = data;
  const records = new Map(forms.map(row => [row[0],row]));
  const canonical = new Map();
  for (const [form] of forms) {
    const key = form.normalize('NFC');
    if (!canonical.has(key)) canonical.set(key, []);
    canonical.get(key).push(form);
  }
  const neighbors = ['∆Δ△', '○〇◯O0', '∑Σ', '⊥⟂', 'IⅠl1', '−–-'];
  const names = form => Array.from(form, c => data.points[c.codePointAt(0).toString(16).toUpperCase()]);
  let chosen = readCode(location.hash.slice(1));
  if (!records.has(chosen)) chosen = alphabet[0];
  let matches = forms, page = 0, language;
  const pageSize = 60;

  function detail() {
    const [form, mask, script, face] = records.get(chosen);
    mark($('enlarged'), form);
    $('names').textContent = controlNames.get(form) || names(form).join(' + ').toLowerCase();
    $('codes').textContent = codeString(form).split('-').map(hex => 'U+'+hex).join(' · ');
    const regional = scripts[script] === 'Han' && !data.missingHan[language].includes(form[0]);
    $('family').textContent = regional ? hanNames[language] : faces[face];
    $('writing').textContent = scripts[script];
    $('witness').textContent = sources.filter((_, i) => mask & (1 << i)).map(s => s.name).join(' · ');
    const similar = [...new Set([...canonical.get(form.normalize('NFC')), ...Array.from(neighbors.find(group => [...group].includes(form)) || '')])].filter(g => g !== form && records.has(g));
    $('compare').hidden = !similar.length;
    $('compareForms').replaceChildren(...similar.map(other => {
      const button = element('button', undefined, 'glyph-ink');
      mark(button, other);
      button.title = 'U+' + codeString(other);
      button.setAttribute('aria-label', names(other).join(' + ') + ', U+' + codeString(other));
      button.onclick = () => select(other);
      return button;
    }));
    $('onDie').href = '/dao/glyph-die/?' + new URLSearchParams({glyph:codeString(form),lang:language});
    for (const b of document.querySelectorAll('[data-form]')) b.setAttribute('aria-pressed', b.dataset.form === form);
  }
  function select(form) {
    chosen = form;
    history.replaceState(null, '', '#' + codeString(form));
    detail();
  }
  function formButton(form) {
    const b = element('button'), ink = element('span', undefined, 'glyph-ink');
    b.type = 'button';
    b.dataset.form = form;
    b.setAttribute('aria-pressed', chosen === form);
    b.setAttribute('aria-label', names(form).join(' + ') + ', U+' + codeString(form));
    mark(ink, form);
    b.append(ink);
    b.onclick = () => {
      select(form);
      if (b.closest('#grid') && matchMedia('(max-width:700px)').matches) {
        $('detail').scrollIntoView({block:'nearest'});
      }
    };
    return b;
  }
  for (const [i, form] of alphabet.entries()) {
    const b = formButton(form), legend = element('span', undefined, 'legend');
    legend.append(element('span', String(i)), element('span', stations[i], 'station'));
    b.append(legend);
    $('alphabet').append(b);
  }
  function draw() {
    const batch = matches.slice(page * pageSize, (page + 1) * pageSize);
    $('grid').replaceChildren(...batch.map(([form]) => {
      const b = formButton(form), hex = codeString(form).split('-');
      b.append(element('small', hex[0] + (hex.length > 1 ? ' +' + (hex.length-1) : '')));
      return b;
    }));
    const total = matches.length;
    $('result').textContent = total ? total.toLocaleString() + (total === 1 ? ' form' : ' forms') : 'No matching forms';
    $('prev').disabled = page === 0;
    $('next').disabled = (page+1)*pageSize >= total;
    $('page').textContent = total ? (page + 1) + ' / ' + Math.ceil(total / pageSize) : '';
  }
  function filter() {
    const text = $('query').value;
    const term = text.trim().toUpperCase();
    const byCode = /^(?:U\+|0X)[A-F\d]{1,6}(?:(?:\s*(?:U\+|0X)|[-\s]+)[A-F\d]{1,6})*$/i.test(term);
    const sequence = byCode ? readCode(term.replace(/U\+|0X/g,' ').trim().split(/[-\s]+/).join('-')) : null;
    const source = Number($('source').value), script = $('script').value;
    matches = forms.filter(([form, mask, si, fi]) => {
      if ((source && !(mask & source)) || (script && script !== scripts[si])) return false;
      if (sequence !== null) return form === sequence || (Array.from(sequence).length === 1 && form.includes(sequence));
      if (records.has(text)) return form === text;
      return !term || [...names(form), scripts[si], faces[fi], controlNames.get(form) || ''].join(' ').toUpperCase().includes(term);
    });
    page = 0;
    if (matches.length && !matches.some(row => row[0] === chosen)) select(matches[0][0]);
    draw();
  }
  for (const [i,s] of sources.entries()) {
    $('source').add(new Option(s.name, 1 << i));
    const a = element('a', s.name + ' ' + s.revision.slice(0,7) + ' ↗');
    a.href = 'https://github.com/jdc4444/' + repos[i] + '/tree/' + s.revision;
    if (i) $('revisions').append(' · ');
    $('revisions').append(a);
  }
  for (const script of [...scripts].sort()) $('script').add(new Option(script,script));
  const count = n => n.toLocaleString();
  $('coverage').textContent = count(forms.length) + ' observed forms contain ' + count(Object.keys(data.points).length) +
    ' distinct Unicode code points. ' + sources.map(s => s.name + ' contributed ' + count(s.graphemes) + ' forms in ' + count(s.files) + ' files').join('. ') + '.';
  mountRegion($('hanRegion'), lang => {
    language = lang;
    $('detail').dataset.han = $('grid').dataset.han = lang;
    detail();
  });
  window.addEventListener('hashchange', () => {
    const linked = readCode(location.hash.slice(1));
    if (records.has(linked)) select(linked);
  });
  $('query').oninput = filter;
  $('script').onchange = $('source').onchange = filter;
  $('prev').onclick = () => { page--; draw(); };
  $('next').onclick = () => { page++; draw(); };
  draw();
}

start().catch(() => { $('result').textContent = 'The repertoire could not load. Reload to try again.'; });
