import { clusterFaces } from './cluster-faces.js';

// A language tag chooses a regional Han outline. The text itself stays exact.
export const regions = new Map([
  ['zh-Hans', 'Simplified Chinese'],
  ['zh-Hant', 'Traditional Chinese'],
  ['zh-HK', 'Hong Kong Chinese'],
  ['ja', 'Japanese'],
  ['ko', 'Korean'],
]);

export function mountRegion(select, onChange) {
  for (const [value, name] of regions) select.add(new Option(name, value));
  const requested = new URLSearchParams(location.search).get('lang');
  select.value = regions.has(requested) ? requested : 'zh-Hans';
  select.addEventListener('change', () => onChange(select.value));
  onChange(select.value);
}

export const isEmoji = (value) =>
  typeof value === 'string' && !value.includes('\ufe0e') &&
  (/\p{Emoji_Presentation}/u.test(value) || value.includes('\ufe0f'));

export const codeString = (form) => Array.from(form, char =>
  char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')).join('-');

export function readCode(code) {
  if (!code || !/^[0-9a-f]{1,6}(?:-[0-9a-f]{1,6}){0,31}$/i.test(code)) return null;
  const points = code.split('-').map(hex => parseInt(hex, 16));
  if (points.some(n => n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff))) return null;
  return String.fromCodePoint(...points);
}

export function setInk(node, value) {
  node.classList.toggle('emoji-ink', isEmoji(value));
  const families = clusterFaces.get(value);
  node.style.fontFamily = families ? families.map(name => '"Dao cluster ' + name + '"').join(',') + ',var(--dao-ink)' : '';
}

// Ordinary runs stay together so ligatures and cursive joining work across faces.
export function writeReading(output, forms) {
  const content = forms.join('');
  if (output.textContent === content) return;
  const runs = [];
  let plain = '';
  for (const form of forms) {
    if (isEmoji(form) || clusterFaces.has(form)) {
      if (plain) runs.push(plain);
      plain = '';
      const span = document.createElement('span');
      span.textContent = form;
      setInk(span, form);
      runs.push(span);
    } else plain += form;
  }
  if (plain) runs.push(plain);
  output.replaceChildren(...runs);
}
