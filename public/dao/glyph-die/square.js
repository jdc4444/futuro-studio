import { setInk, writeReading } from '/dao/glyphs/type.js';
import { plane, recover, side } from './wordcel.js';

const faces = [
  'rotateY(0deg)',
  'rotateY(90deg)',
  'rotateX(90deg)',
  'rotateX(-90deg)',
  'rotateY(-90deg)',
  'rotateY(180deg)',
];
const camera = [
  [0, 0],
  [0, -90],
  [-90, 0],
  [90, 0],
  [0, 90],
  [0, 180],
];
const $ = (id) => document.getElementById(id);
const invisible = new Map([
  [' ', 'SP'],
  ['\t', 'TAB'],
  ['\n', 'LF'],
  ['\r', 'CR'],
  ['\r\n', 'CRLF'],
  ['\u00a0', 'NBSP'],
]);
const display = (value) =>
  value === null
    ? ''
    : (invisible.get(value) ??
      (/^[\p{C}\p{Z}]+$/u.test(value)
        ? Array.from(
            value,
            (ch) => 'U+' + ch.codePointAt(0).toString(16).toUpperCase(),
          ).join(' ')
        : value));
const dimension = (value) => (/^[1-9]\d*$/.test(value) ? BigInt(value) : null);

export function mountSquare() {
  let size = 0,
    at = () => null,
    page = 0,
    picked = 0,
    extraTurn = 0;
  let flipX = false,
    flipY = false;
  const grid = $('wordGrid');
  grid.className = 'word-dice';
  const cells = [];
  for (let i = 0; i < side * side; i++) {
    const b = document.createElement('button');
    b.className = 'word-cell';
    b.type = 'button';
    const cube = document.createElement('span');
    cube.className = 'mini';
    cube.setAttribute('aria-hidden', 'true');
    for (const transform of faces) {
      const face = document.createElement('span');
      face.className = 'mini-face';
      face.style.setProperty('--face', transform);
      cube.append(face);
    }
    b.append(cube);
    grid.append(b);
    cells.push(b);
    b.addEventListener('click', () => {
      picked = i;
      extraTurn = 0;
      render();
    });
  }
  function render() {
    if ($('squareViewer').hidden) return;
    const rank = dimension($('rank').value);
    const single = rank === 1n;
    $('downLabel').hidden = single;
    $('sliceLabel').hidden = !(rank > 2n);
    $('flipY').disabled =
      $('transpose').disabled =
      $('readAxis').disabled =
        single;
    if (single) $('readAxis').value = 'row';
    const across = dimension($('axisX').value),
      down = single ? null : dimension($('axisY').value);
    const error = !rank
      ? 'Enter a positive whole dimension.'
      : !across ||
          across > rank ||
          (!single && (!down || down > rank || down === across))
        ? 'Choose distinct axis numbers within the dimension.'
        : '';
    $('axisError').textContent = error;
    grid.hidden = Boolean(error);
    $('turnCell').disabled = Boolean(error);
    if (error) {
      $('cellReadout').textContent = '';
      $('lensText').textContent = '';
      $('lensVerdict').textContent = '';
      return;
    }
    const pages = Math.max(1, Math.ceil(size / 25));
    page = Math.min(pages - 1, Math.max(0, page));
    const letters = Array.from(
      { length: Math.min(25, size - 25 * page) },
      (_, i) => at(25 * page + i),
    );
    const slice = rank > 2n ? Number($('slice').value) : 0;
    const rows = plane(letters, { across, down, flipX, flipY, slice });
    const dice = rows.flat();
    picked = Math.min(picked, dice.length - 1);
    $('figureNote').textContent =
      rank + 'D · ' + (single ? '5 dice' : '5 × 5 dice');
    $('squarePage').value = page + 1;
    $('squarePage').max = pages;
    $('squarePage').disabled = pages === 1;
    $('squareTotal').textContent = '/ ' + pages.toLocaleString();
    $('squarePrev').disabled = page === 0;
    $('squareNext').disabled = page + 1 === pages;
    $('flipX').textContent = flipX ? 'Across ←' : 'Across →';
    $('flipX').setAttribute('aria-pressed', flipX);
    $('flipY').textContent = flipY ? 'Down ↑' : 'Down ↓';
    $('flipY').setAttribute('aria-pressed', flipY);
    cells.forEach((button, i) => {
      button.hidden = i >= dice.length;
      if (button.hidden) return;
      const die = dice[i],
        face = (die.face + (picked === i ? extraTurn : 0)) % 6;
      const ink = [...die.faces, 'Σ' + die.phase];
      const [rx, ry] = camera[face];
      const cube = button.firstChild;
      cube.style.setProperty('--rx', rx + 'deg');
      cube.style.setProperty('--ry', ry + 'deg');
      for (const [k, surface] of Array.from(cube.children).entries()) {
        const value = ink[k],
          text = display(value);
        surface.textContent = text;
        setInk(surface, value);
        surface.classList.toggle('control', value !== null && text !== value);
        surface.classList.toggle('blank', value === null);
      }
      button.setAttribute('aria-pressed', picked === i);
      const coords =
        'x' +
        across +
        '=' +
        die.x +
        (down === null ? '' : ', x' + down + '=' + die.y);
      const reading =
        face === 5
          ? 'address Σ' + die.phase
          : 'face ' + (face + 1) + ' · ' + (display(ink[face]) || 'unused');
      button.setAttribute('aria-label', coords + ', ' + reading);
      if (i === picked) $('cellReadout').textContent = coords + ' · ' + reading;
    });
    const row = Math.floor(picked / side),
      col = picked % side;
    const line =
      $('readAxis').value === 'column' ? rows.map((r) => r[col]) : rows[row];
    const decoded = recover(line);
    writeReading($('lensText'), decoded);
    const matches =
      letters.length === decoded.length &&
      letters.every((glyph, i) => glyph === decoded[i]);
    $('lensVerdict').textContent = matches
      ? '5 dice · ' +
        decoded.length +
        ' / ' +
        letters.length +
        ' positions recovered'
      : 'Lens mismatch';
  }
  $('turnCell').onclick = () => {
    extraTurn = (extraTurn + 1) % 6;
    render();
  };
  $('flipX').onclick = () => {
    flipX = !flipX;
    render();
  };
  $('flipY').onclick = () => {
    flipY = !flipY;
    render();
  };
  $('transpose').onclick = () => {
    const x = $('axisX'),
      y = $('axisY');
    [x.value, y.value] = [y.value, x.value];
    [flipX, flipY] = [flipY, flipX];
    extraTurn = 0;
    render();
  };
  for (const id of ['rank', 'axisX', 'axisY', 'slice', 'readAxis'])
    $(id).oninput = () => {
      if (id === 'rank') {
        const n = dimension($('rank').value);
        if (
          n &&
          (!dimension($('axisX').value) || dimension($('axisX').value) > n)
        )
          $('axisX').value = '1';
        if (
          n > 1n &&
          (!dimension($('axisY').value) ||
            dimension($('axisY').value) > n ||
            $('axisY').value === $('axisX').value)
        )
          $('axisY').value = $('axisX').value === '1' ? '2' : '1';
      }
      extraTurn = 0;
      render();
    };
  $('squarePrev').onclick = () => {
    page--;
    render();
  };
  $('squareNext').onclick = () => {
    page++;
    render();
  };
  $('squarePage').onchange = (e) => {
    page = Math.floor(Number(e.target.value) || 1) - 1;
    render();
  };
  return {
    show: render,
    setSource(length, getter) {
      size = length;
      at = getter;
      page = 0;
      extraTurn = 0;
      render();
    },
  };
}
