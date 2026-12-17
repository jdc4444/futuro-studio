import {atlas} from './atlas-data.js';
import {coastlines} from './atlas-coastlines.js';

const number = new Intl.NumberFormat('en');
const format = value => number.format(value);
const radians = Math.PI / 180;
const gray = alpha => `rgba(127,127,127,${alpha})`;
const age = value => `${format(value / 1000)} ka BP`;
const range = ({bound, older_bp, younger_bp}) => bound === 'minimum'
  ? `≥${age(younger_bp)}` : `${format(younger_bp / 1000)}–${age(older_bp)}`;

function surface(longitude, latitude) {
  const lon = longitude * radians, lat = latitude * radians;
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

const coast = coastlines.map(path => path.map(([lon, lat]) => surface(lon, lat)));
const grid = [];
for (let latitude = -75; latitude <= 75; latitude += 15) {
  const step = 4 / Math.cos(latitude * radians);
  for (let longitude = -180; longitude < 180; longitude += step) grid.push(surface(longitude, latitude));
}
for (let longitude = -180; longitude < 180; longitude += 30) {
  for (let latitude = -86; latitude < 90; latitude += 4) grid.push(surface(longitude, latitude));
}
const maxCell = Math.max(1, ...atlas.site_coverage.cells.map(([, , count]) => count));
const sites = atlas.site_coverage.cells.map(([lon, lat, count]) => ({
  point: surface(lon, lat), strength: Math.log1p(count) / Math.log1p(maxCell),
}));

function clippedSegment(a, b, da, db) {
  if (da >= 0 && db >= 0) return [a, b];
  if (da < 0 && db < 0) return null;
  const t = da / (da - db);
  const horizon = a.map((value, i) => value + t * (b[i] - value));
  return da < 0 ? [horizon, b] : [a, horizon];
}

function drawGlobe(api) {
  const {orbitYaw: yaw, orbitPitch: pitch} = api;
  const eye = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
  const depth = point => point[0] * eye[0] + point[1] * eye[1] + point[2] * eye[2];
  api.ring([0, 0, 0], 1, gray(.42), .85);
  for (const point of grid) {
    const front = depth(point);
    api.point(point, front >= 0 ? .75 : .55, gray(front >= 0 ? .26 : .09));
  }
  for (const path of coast) {
    let prior = path[0], priorDepth = depth(prior);
    for (const point of path.slice(1)) {
      const visible = depth(point);
      const segment = clippedSegment(prior, point, priorDepth, visible);
      if (segment) api.line(...segment, gray(.52), .75);
      prior = point;
      priorDepth = visible;
    }
  }
  const highlight = api.turn === 2 ? 1 : .72;
  for (const {point, strength} of sites) {
    const front = depth(point) >= 0;
    if (!front && !api.flag('trails')) continue;
    api.point(point, (front ? 1.05 : .65) + (front ? 2.5 : 1) * strength,
      gray((front ? .25 + .7 * strength : .08 + .19 * strength) * highlight));
  }
}

const typeNames = {observation:'Observation', composite:'Composite', expert_coding:'Expert coding', model:'Model'};
const totals = new Map(Object.keys(typeNames).map(kind => [kind, 0]));
for (const layer of atlas.demography) totals.set(layer.evidence_kind, totals.get(layer.evidence_kind) + layer.rows);

const revisions = atlas.founding_sites.find(site => site.revisions.length > 1).revisions;
const scenes = [
  {
    title: 'Founding sites',
    facts: atlas.founding_sites.map(site => ({label: site.name, value: range(site)})),
    note: 'The globe shows catalog coverage. Founding-site coordinates are unavailable in this export.',
  },
  {
    title: 'Revisions',
    facts: revisions.map(revision => ({label: revision.status, value: range(revision)})),
    note: 'White Sands chronology. Earlier estimates remain alongside the current one.',
  },
  {
    title: 'Map coverage',
    facts: [{label: 'Located sites', value: format(atlas.site_coverage.located_sites)},
      {label: 'Without coordinates', value: format(atlas.site_coverage.unlocated_sites)}],
    note: `Drag to orbit. Bright marks show ${atlas.site_coverage.cell_degrees}° cells. Larger marks contain more sites.`,
  },
  {
    title: 'Demography',
    facts: [...totals].map(([kind, rows]) => ({label: typeNames[kind], value: format(rows)})),
    note: 'Record counts by evidence type.',
  },
  {
    title: 'Calibration',
    facts: [
      {label: 'Calibrated', value: format(atlas.calibration.calibrated)},
      {label: 'Uncalibrated', value: format(atlas.calibration.not_calibrated)},
      {label: 'Already calibrated by source', value: format(atlas.calibration.skipped_calibrated_by_source)},
    ],
    note: 'The export retains calibrated ranges and links to their source records.',
  },
  {
    title: 'Pass and confirm',
    facts: [
      ['Map', atlas.verification.map_checked],
      ['Source checks', atlas.verification.source_checks_passed],
      ['OxCal', atlas.verification.calibration_crosscheck_passed],
      ['Research', atlas.verification.research_passed],
      ['Coverage', atlas.verification.coverage_complete],
    ].map(([label, passed]) => ({label, value: passed ? 'Passed' : 'Open', passed})),
    note: atlas.verification.status,
  },
];

export const studies = [{
  id: 'human-population-atlas',
  title: 'Human Population Atlas',
  source: `Human Population Atlas · export ${atlas.version}`,
  sourceUrl: 'https://github.com/jdc4444/human-population-atlas',
  details: 'A globe of atlas site coverage. The handoff follows the founding chronologies, revisions, population records, calibration and verification.',
  previewTurn: 2, day: 9, period: scenes.length, startPaused: true, stageScale: 1.26, orbitSpeed: .00016,
  bitsAt: turn => scenes.map((_, index) => index === turn),
  atlasScenes: scenes,
  atlasEvidence: atlas,
  basemap: {label:'Coastline · Natural Earth',url:'https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-coastline/'},
  draw: drawGlobe,
}];
