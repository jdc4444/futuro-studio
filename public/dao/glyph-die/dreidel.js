const $ = (id) => document.getElementById(id);
const marks = [
  ['נ', 'Nun', 'Pass. The pot stays as it is.'],
  ['ג', 'Gimel', 'Take the whole pot.'],
  ['ה', 'Hei', 'Take half the pot, rounding up.'],
  ['ש', 'Shin', 'Put one piece into the pot.'],
];

export function mountDreidel() {
  let chosen = null,
    yaw = -23,
    timer,
    moving = false;
  const top = $('top'),
    buttons = [],
    letters = [];
  function part(name, angle) {
    const elem = document.createElement('div');
    elem.className = 'top-part ' + name;
    if (angle !== undefined) elem.style.setProperty('--a', angle + 'deg');
    top.append(elem);
    return elem;
  }
  for (let i = 0; i < 4; i++) {
    const side = part('top-side', i * 90);
    side.lang = 'he';
    letters.push(side);
    part('top-tip', i * 90);
    part('top-stem', i * 90);
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<b lang="he"></b><span></span>';
    $('hebrewFaces').append(b);
    buttons.push(b);
    b.onclick = () => orient(i, false);
  }
  part('top-cap');
  part('stem-end');
  function mark(i) {
    return i === 3 && $('inscription').value === 'pe'
      ? ['פ', 'Pe', marks[3][2]]
      : marks[i];
  }
  function read() {
    buttons.forEach((b, i) => {
      const [letter, name, rule] = mark(i);
      letters[i].textContent = b.firstChild.textContent = letter;
      b.lastChild.replaceChildren(
        document.createTextNode(name),
        document.createElement('small'),
      );
      b.lastChild.lastChild.textContent = rule;
      b.setAttribute('aria-pressed', chosen === i);
    });
    $('spinReadout').textContent = moving
      ? 'Spinning…'
      : chosen === null
        ? 'Four letters · four moves'
        : mark(chosen).join(' · ');
    top.setAttribute(
      'aria-label',
      chosen === null
        ? 'Dreidel with four Hebrew letters'
        : 'Dreidel facing ' + mark(chosen)[1],
    );
  }
  function orient(i, spin) {
    clearTimeout(timer);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 0 : spin ? 1400 : 380;
    const target = -90 * i,
      forward = (((target - yaw) % 360) + 360) % 360;
    yaw += spin ? 1080 + forward : forward > 180 ? forward - 360 : forward;
    moving = spin && duration > 0;
    chosen = moving ? null : i;
    top.style.transition =
      'transform ' + duration + 'ms cubic-bezier(.16,.72,.18,1)';
    top.style.setProperty('--yaw', yaw + 'deg');
    $('spin').disabled = moving;
    read();
    if (moving)
      timer = setTimeout(() => {
        chosen = i;
        moving = false;
        $('spin').disabled = false;
        read();
      }, duration);
  }
  $('spin').onclick = () =>
    orient(crypto.getRandomValues(new Uint8Array(1))[0] % 4, true);
  $('inscription').onchange = read;
  read();
}
