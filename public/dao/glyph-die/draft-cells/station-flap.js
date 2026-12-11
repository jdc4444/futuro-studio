// Two fixed half-cards and two moving leaves meet at a common horizontal axle.
const invisible = new Map([
  [' ', '␣'],
  ['\t', '⇥'],
  ['\n', '↵'],
  ['\r', '␍'],
  ['\r\n', '↵'],
  ['\u00a0', '⍽'],
]);
export function inscription(value) {
  if (value == null) return '·';
  return (
    invisible.get(value) ??
    (/^[\p{C}\p{Z}]+$/u.test(value)
      ? 'U+' + value.codePointAt(0).toString(16).toUpperCase()
      : value)
  );
}
export function makeFlap() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'station-flap';
  const parts = ['upper', 'lower', 'outgoing', 'incoming'].map((part) => {
    const half = document.createElement('span'),
      ink = document.createElement('span');
    half.className = 'leaf ' + part;
    half.setAttribute('aria-hidden', 'true');
    half.append(ink);
    button.append(half);
    return ink;
  });
  let previous, settle;
  return {
    button,
    set(value) {
      const next = inscription(value);
      button.classList.toggle('empty', value == null);
      if (next === previous) return;
      const motion =
        previous !== undefined &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        button.getClientRects().length > 0;
      clearTimeout(settle);
      parts[0].textContent = parts[3].textContent = next;
      parts[1].textContent = motion ? previous : next;
      if (motion)
        settle = setTimeout(() => {
          parts[1].textContent = next;
        }, 330);
      parts[2].textContent = previous ?? next;
      if (motion) {
        for (const i of [2, 3]) {
          const leaf = parts[i].parentNode;
          leaf.getAnimations().forEach((animation) => animation.cancel());
          const leaving = i === 2;
          leaf.animate(
            [
              {
                transform: leaving ? 'rotateX(0deg)' : 'rotateX(90deg)',
                visibility: 'visible',
              },
              {
                transform: leaving ? 'rotateX(-90deg)' : 'rotateX(0deg)',
                visibility: 'visible',
              },
            ],
            {
              duration: 165,
              delay: leaving ? 0 : 165,
              easing: leaving ? 'ease-in' : 'ease-out',
            },
          );
        }
      }
      previous = next;
    },
  };
}
