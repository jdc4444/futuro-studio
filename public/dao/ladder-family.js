// Interactive originals from the Three Axes, Dual Pyramids and Nested Spheres series.
const groups = {
  'Ladders and returning paths': [
    ['jacobs-stairway-axes', 'Jacob’s Ladder · Stairway and return'],
    ['diotima-invariance-ladder', 'Diotima’s ladder'],
    ['nearest-neighbor-pathseeker', 'The original nearest-neighbor pathseeker'],
    ['ankh-and-carry-loop', 'Ankh and the carry loop'],
    ['coherent-ladders-newton-leibniz', 'The ladders, Leibniz and Newton'],
    ['coherent-all-four', 'The ladders, Leibniz, Newton and Einstein'],
    ['connected-dots-circle', 'Connecting the dots · The returning loop'],
    ['unified-master-framework', 'The nine-part framework'],
  ],
  'Curves and gravity': [
    ['six-eras-of-curve', 'Six eras of the curve'],
    ['simple-delta-sigma-partial', 'From staircase to hill'],
    ['delta-sigma-partial', 'Step, sum and slice'],
    ['sigma-sum-shape', 'The geometry of a sum'],
    ['unified-dome-three-symbols', 'The stepped dome'],
    ['calculus-slider', 'From arithmetic to calculus'],
    ['newton-vs-einstein-gravity', 'Newton and Einstein'],
    ['unified-all-eras-3d', 'Seven eras in one monument'],
    ['unified-all-eras-ziggurat-3d', 'Seven eras with the ziggurat'],
    ['regge-paper-dome', 'Regge’s paper dome'],
  ],
  'Counting and spectral geometry': [
    ['four-dials-machine', 'Four dials'],
    ['five-counting-machines', 'Five counting machines'],
    ['rosary-spectral-carry', 'Rosary and spectral carry'],
    ['what-is-d-chain', 'The chain and the Dirac operator'],
    ['origin-of-spectral-math', 'The origins of spectral geometry'],
    ['connes-five-letters', 'Connes’s five letters'],
    ['tuple-precedents-rosetta', 'Precedents for the four-part framework'],
  ],
};
export const studies = Object.entries(groups).flatMap(([group, entries]) =>
  entries.map(([id, title]) => ({id, title, group, standalone: true}))
);
