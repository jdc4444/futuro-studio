import {atlas} from './atlas-data.js';

const number = new Intl.NumberFormat('en');
const ink = 'rgba(127,127,127,.9)';
const guide = 'rgba(127,127,127,.32)';
const bright = 'rgba(127,127,127,1)';
const types = ['observation', 'composite', 'expert_coding', 'model'];
const typeLabels = ['Observation', 'Composite', 'Expert coding', 'Model'];
const worldX = bp => 1.1 - 2.2 * Math.log1p(Math.max(0, bp) / 1000) / Math.log1p(400);
const f = n => number.format(n);
const age = bp => `${f(bp / 1000)} ka BP`;

function timeAxis(api, y) {
  api.line([-1.12, y, 0], [1.12, y, 0], guide);
  for (const tick of [350000, 100000, 30000, 10000, 0]) {
    const x = worldX(tick);
    api.line([x, y - .026, 0], [x, y + .026, 0], guide);
    api.label([x, y - .12, 0], tick ? `${tick / 1000} ka` : '0 BP');
  }
}

function timeBound(api, {older_bp, younger_bp, bound}, y, active = true) {
  const color = active ? bright : guide;
  const left = older_bp == null ? -1.12 : worldX(older_bp);
  const right = worldX(younger_bp);
  api.line([left, y, 0], [right, y, 0], color, active ? 1.7 : .9);
  api.dot([right, y, 0], active ? 4 : 3, color, active);
  if (bound === 'minimum') {
    api.line([left, y, 0], [left + .09, y + .045, 0], color);
    api.line([left, y, 0], [left + .09, y - .045, 0], color);
  } else api.dot([left, y, 0], active ? 4 : 3, color, active);
}

function founding(api) {
  timeAxis(api, -.56);
  atlas.founding_sites.forEach((site, i) => {
    const y = .5 - i * .34;
    timeBound(api, site, y);
    const bounds = site.bound === 'minimum' ? `≥${age(site.younger_bp)}`
      : `${f(site.younger_bp / 1000)}–${age(site.older_bp)}`;
    api.label([0, y + .11, 0], `${site.name} · ${bounds}`);
  });
}

function revisions(api) {
  timeAxis(api, -.56);
  const site = atlas.founding_sites.find(item => item.bound === 'interval' && item.revisions.length > 1);
  site.revisions.forEach((revision, i) => {
    const y = .5 - i * .34;
    timeBound(api, revision, y, revision.status === 'current');
    api.label([0, y + .11, 0], `${revision.status} · ${age(revision.younger_bp)}–${age(revision.older_bp)}`);
  });
}

function coverage(api) {
  const {cells} = atlas.site_coverage;
  const max = Math.max(...cells.map(([, , rows]) => rows));
  const point = (lon, lat) => [lon * 1.13 / 180, lat * .57 / 90, 0];
  for(let lat = -60; lat <= 60; lat += 30) api.line(point(-180, lat), point(180, lat), guide, .6);
  for(let lon = -180; lon <= 180; lon += 60) api.line(point(lon, -90), point(lon, 90), guide, .6);
  for(const [lon, lat, rows] of cells){
    const ratio = Math.log1p(rows) / Math.log1p(max);
    api.dot(point(lon, lat), 1.4 + 4 * ratio, ink, true);
  }
}

function demography(api) {
  const totals = types.map(type => atlas.demography.filter(row => row.evidence_kind === type)
    .reduce((total, row) => total + row.rows, 0));
  const max = Math.max(...totals);
  totals.forEach((value, i) => {
    const y = .52 - i * .34;
    const end = -1.07 + 2.14 * Math.log1p(value) / Math.log1p(max);
    api.line([-1.07, y, 0], [1.07, y, 0], guide);
    api.line([-1.07, y, 0], [end, y, 0], ink, 1.7);
    api.dot([end, y, 0], 4, bright, i !== 3);
    api.label([0, y + .115, 0], `${typeLabels[i]} · ${f(value)}`);
  });
}

function calibration(api) {
  const rows = [
    ['Calibrated', atlas.calibration.calibrated, true],
    ['Uncalibrated', atlas.calibration.not_calibrated, false],
    ['Already calibrated by source', atlas.calibration.skipped_calibrated_by_source, false],
  ];
  const total = rows.reduce((n, row) => n + row[1], 0);
  rows.forEach(([label, value, filled], i) => {
    const y = .5 - i * .38, end = -1.07 + 2.14 * Math.log1p(value) / Math.log1p(total);
    api.line([-1.07, y, 0], [1.07, y, 0], guide);
    api.line([-1.07, y, 0], [end, y, 0], ink, 1.7);
    api.dot([end, y, 0], 4, bright, filled);
    api.label([0, y + .12, 0], `${label} · ${f(value)}`);
  });
}

function verification(api) {
  const gates = [atlas.verification.map_checked, atlas.verification.source_checks_passed,
    atlas.verification.calibration_crosscheck_passed, atlas.verification.research_passed,
    atlas.verification.coverage_complete];
  for (let i = 0; i < gates.length; i++) {
    const x = -.91 + i * .455;
    if (i) api.line([x - .455, .15, 0], [x, .15, 0], guide);
    api.dot([x, .15, 0], 5, bright, gates[i]);
    api.label([x, -.02, 0], ['Map', 'Source checks', 'OxCal', 'Research', 'Coverage'][i]);
  }
}

const scenarios = [
  {title: 'Founding sites', paint: founding, note: 'Intervals have two ends. An arrow marks a minimum age with an open older bound.'},
  {title: 'Revisions', paint: revisions, note: 'White Sands keeps earlier estimates visible alongside its current chronology.'},
  {title: 'Map coverage', paint: coverage, note: `${f(atlas.site_coverage.located_sites)} located sites in 10° cells. ${f(atlas.site_coverage.unlocated_sites)} sites have no coordinates. Dot size shows the count on a log scale.`},
  {title: 'Demography', paint: demography, note: `${f(atlas.demography.reduce((n, layer) => n + layer.rows, 0))} source records. Length shows record counts on a log scale.`},
  {title: 'Calibration', paint: calibration, note: 'Outcome counts on a log scale. Calibrated measurements retain their ranges and source links in the export.'},
  {title: 'Pass and confirm', paint: verification, note: atlas.verification.status},
];

export const studies = [{
  id: 'human-population-atlas',
  title: 'Human Population Atlas',
  source: `Human Population Atlas · export ${atlas.version}`,
  sourceUrl: 'https://github.com/jdc4444/human-population-atlas',
  details: 'The atlas translated into the Dao renderer. Bounds, revisions, evidence kinds and review status come from a single versioned export.',
  framing: 'Orthographic view with a logarithmic time axis.',
  previewTurn: 0, day: 9, period: scenarios.length, startPaused: true, planar: true, stageScale: 1.24,
  bitsAt: turn => scenarios.map((_, index) => index === turn),
  atlasScenes: scenarios.map(({title, note}) => ({title, note})),
  atlasVersion: atlas.version,
  atlasEvidence: atlas,
  draw(api) { scenarios[api.turn].paint(api); },
}];
