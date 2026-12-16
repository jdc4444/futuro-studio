// Interactive "Big Chart" 5-Axis Constellation Map for futuro.studio/dao.
// Plots every visualization across:
//   1. Big-Count Time-Based Drafts (chronological angular spread + time scrubber + draft lineage spokes)
//   2. Layers of Abstraction (7 concentric rings L0..L6 from seed center to outer canon)
//   3. Dimensions (1D..4D jewel glyph rings)
//   4. Isomorphisms (cross-cluster spectral chords linking figures that share the same proof/structure)
//   5. Big-Chart Clusters (10 radial sectors, with "Site & Process" at the 12 o'clock crown)

import {BIG_CHART_CLUSTERS, LAYERS_LADDER, ISOMORPHISMS} from './taxonomy.js';

const TAU = Math.PI * 2;

export function createBigChart({getStudies, getInfo, getSelected, onSelect, onClose, getLight}) {
  const modal = document.getElementById('big-chart');
  const canvas = document.getElementById('big-chart-canvas');
  const caption = document.getElementById('big-chart-caption');
  const clusterBar = document.getElementById('bc-clusters');
  const layerBar = document.getElementById('bc-layers');
  const dimBar = document.getElementById('bc-dims');
  const isoBar = document.getElementById('bc-isos');
  const beatRange = document.getElementById('bc-beat-range');
  const beatLabel = document.getElementById('bc-beat-label');
  const draftsToggle = document.getElementById('bc-drafts-toggle');
  const closeBtn = document.getElementById('bc-close');

  if (!modal || !canvas) return {open() {}, close() {}, sync() {}, isOpen: () => false};

  const ctx = canvas.getContext('2d');
  let filterCluster = null;
  let filterLayer = null;
  let filterDim = null;
  let filterIso = null;
  let maxBeat = 179;
  let showDrafts = true;
  let hovered = null;
  let nodes = [];
  let builtControls = false;

  function buildControls() {
    if (builtControls) return;
    builtControls = true;

    if (clusterBar) {
      const allBtn = makePill('All clusters', true, () => { filterCluster = null; syncPills(); paint(); });
      allBtn.dataset.cluster = '';
      clusterBar.append(allBtn);
      for (const c of BIG_CHART_CLUSTERS) {
        const b = makePill(c.short, false, () => {
          filterCluster = filterCluster === c.id ? null : c.id;
          syncPills();
          paint();
        });
        b.dataset.cluster = c.id;
        clusterBar.append(b);
      }
    }

    if (layerBar) {
      for (const lv of LAYERS_LADDER) {
        const b = makePill(lv.code, false, () => {
          filterLayer = filterLayer === lv.level ? null : lv.level;
          syncPills();
          paint();
        });
        b.dataset.layer = String(lv.level);
        b.title = lv.label;
        layerBar.append(b);
      }
    }

    if (dimBar) {
      for (const d of [1, 2, 3, 4]) {
        const b = makePill(d + 'D', false, () => {
          filterDim = filterDim === d ? null : d;
          syncPills();
          paint();
        });
        b.dataset.dim = String(d);
        dimBar.append(b);
      }
    }

    if (isoBar) {
      for (const iso of ISOMORPHISMS) {
        const b = makePill(iso.short, false, () => {
          filterIso = filterIso === iso.id ? null : iso.id;
          syncPills();
          paint();
        });
        b.dataset.iso = iso.id;
        b.title = iso.label + ' (' + iso.shapeHash + ')';
        isoBar.append(b);
      }
    }

    if (beatRange) {
      beatRange.oninput = e => {
        maxBeat = Number(e.target.value);
        syncBeatLabel();
        paint();
      };
    }

    if (draftsToggle) {
      draftsToggle.onclick = () => {
        showDrafts = !showDrafts;
        draftsToggle.setAttribute('aria-pressed', String(showDrafts));
        draftsToggle.textContent = showDrafts ? '● Drafts' : '○ Drafts';
        paint();
      };
    }

    if (closeBtn) closeBtn.onclick = () => onClose?.();
  }

  function makePill(text, pressed, onclick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'org-pill';
    b.textContent = text;
    b.setAttribute('aria-pressed', String(pressed));
    b.onclick = onclick;
    return b;
  }

  function syncBeatLabel() {
    if (!beatLabel) return;
    const round = maxBeat <= 64 ? 1 : 2;
    beatLabel.textContent = maxBeat >= 179
      ? 'R0002:B0179 (All)'
      : '≤ R000' + round + ':B' + String(maxBeat).padStart(4, '0');
  }

  function syncPills() {
    if (clusterBar) {
      for (const b of clusterBar.children) {
        const key = b.dataset.cluster;
        b.setAttribute('aria-pressed', String(key ? key === filterCluster : filterCluster === null));
      }
    }
    if (layerBar) {
      for (const b of layerBar.children) {
        b.setAttribute('aria-pressed', String(filterLayer !== null && Number(b.dataset.layer) === filterLayer));
      }
    }
    if (dimBar) {
      for (const b of dimBar.children) {
        b.setAttribute('aria-pressed', String(filterDim !== null && Number(b.dataset.dim) === filterDim));
      }
    }
    if (isoBar) {
      for (const b of isoBar.children) {
        b.setAttribute('aria-pressed', String(filterIso !== null && b.dataset.iso === filterIso));
      }
    }
    syncBeatLabel();
  }

  function layoutNodes(w, h) {
    const studies = getStudies();
    const cx = w * 0.5;
    const cy = h * 0.51;
    const maxR = Math.max(110, Math.min(w * 0.43, h * 0.37));
    const minR = maxR * 0.16;

    // Group studies into the 10 Big-Chart clusters; put "Site & Process" (index 9) at 12 o'clock (-PI/2)!
    const byCluster = new Map(BIG_CHART_CLUSTERS.map(c => [c.id, []]));
    for (const s of studies) {
      const info = getInfo(s);
      if (!showDrafts && info.isDraft) continue;
      byCluster.get(info.clusterId)?.push({study: s, info});
    }

    const out = [];
    const byIdPos = new Map();
    const sectorSpan = TAU / BIG_CHART_CLUSTERS.length;

    BIG_CHART_CLUSTERS.forEach((cluster, idx) => {
      // Shift so Site & Process (index 9) sits right at the 12 o'clock crown (-PI/2)
      const relIdx = (idx + 1) % BIG_CHART_CLUSTERS.length;
      const centerAng = -Math.PI * 0.5 + relIdx * sectorSpan;
      const list = (byCluster.get(cluster.id) || []).sort((a, b) =>
        (a.info.bigBeat - b.info.bigBeat) || (a.info.layer - b.info.layer) || (a.info.seqIndex - b.info.seqIndex)
      );
      const count = Math.max(1, list.length);
      list.forEach((item, k) => {
        const u = count === 1 ? 0.5 : k / (count - 1);
        const ang = centerAng + (u - 0.5) * (sectorSpan * 0.80);
        // Radius determined by Layer L0..L6 + slight golden-ratio sub-offset so dense clusters never stack on one pixel
        const layerFrac = item.info.layer / 6;
        const subJitter = ((k % 5) - 2) * (maxR * 0.016);
        const r = minR + layerFrac * (maxR - minR) + subJitter;
        const x = cx + r * Math.cos(ang);
        const y = cy + r * Math.sin(ang);
        const node = {
          id: item.study.id,
          study: item.study,
          info: item.info,
          cluster,
          x,
          y,
          r,
          ang,
        };
        out.push(node);
        byIdPos.set(node.id, node);
      });
    });

    return {out, byIdPos, cx, cy, minR, maxR, sectorSpan};
  }

  function matchesFilter(info) {
    if (info.bigBeat > maxBeat) return false;
    if (filterCluster && info.clusterId !== filterCluster) return false;
    if (filterLayer !== null && info.layer !== filterLayer) return false;
    if (filterDim !== null && info.dim !== filterDim) return false;
    if (filterIso && info.isoId !== filterIso) return false;
    return true;
  }

  function paint() {
    if (modal.hidden) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = modal.clientWidth || window.innerWidth;
    const h = modal.clientHeight || window.innerHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const light = getLight?.();
    const isLight = light && (light.mode === 'light' || (light.mode === 'dial' && light.value >= 0.5));
    ctx.fillStyle = isLight ? '#f4f5f1' : '#000000';
    ctx.fillRect(0, 0, w, h);

    const inkWeak = isLight ? 'rgba(23,24,22,0.10)' : 'rgba(244,245,241,0.10)';
    const inkMid = isLight ? 'rgba(23,24,22,0.36)' : 'rgba(244,245,241,0.38)';
    const inkStrong = isLight ? '#171816' : '#f4f5f1';

    const layout = layoutNodes(w, h);
    nodes = layout.out;
    const {byIdPos, cx, cy, minR, maxR, sectorSpan} = layout;

    const currentStudy = getSelected?.();
    const focusNode = (hovered && byIdPos.get(hovered.id)) || (currentStudy && byIdPos.get(currentStudy.id)) || nodes[0];

    // 1. Draw 7 Concentric Abstraction Layer Shells (L0..L6) — 0.55px hairlines
    for (let lv = 0; lv <= 6; lv++) {
      const r = minR + (lv / 6) * (maxR - minR);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.strokeStyle = filterLayer === lv ? inkMid : inkWeak;
      ctx.lineWidth = filterLayer === lv ? 0.95 : 0.55;
      ctx.stroke();
    }

    // 2. Draw 10 Radial Cluster Boundaries & Outer Sector Arcs (no canvas text!)
    BIG_CHART_CLUSTERS.forEach((cluster, idx) => {
      const relIdx = (idx + 1) % BIG_CHART_CLUSTERS.length;
      const centerAng = -Math.PI * 0.5 + relIdx * sectorSpan;
      const a0 = centerAng - sectorSpan * 0.45;
      const a1 = centerAng + sectorSpan * 0.45;
      const isCurCluster = focusNode?.info.clusterId === cluster.id || filterCluster === cluster.id;

      // Sector boundary ray
      const bAng = centerAng - sectorSpan * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx + minR * 0.65 * Math.cos(bAng), cy + minR * 0.65 * Math.sin(bAng));
      ctx.lineTo(cx + (maxR + 14) * Math.cos(bAng), cy + (maxR + 14) * Math.sin(bAng));
      ctx.strokeStyle = inkWeak;
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Outer cluster crown arc
      ctx.beginPath();
      ctx.arc(cx, cy, maxR + 12, a0, a1);
      ctx.strokeStyle = cluster.color;
      ctx.globalAlpha = isCurCluster ? 0.92 : 0.32;
      ctx.lineWidth = isCurCluster ? 1.65 : 0.85;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    // 3. Draw Time-Based Draft Lineage Spokes (d00..Face)
    ctx.lineWidth = 0.6;
    for (const nd of nodes) {
      if (!nd.info.draftOf) continue;
      const parent = byIdPos.get(nd.info.draftOf);
      if (!parent) continue;
      const activeLineage = focusNode && (focusNode.id === nd.id || focusNode.id === parent.id || focusNode.info.draftOf === parent.id);
      if (!activeLineage && !matchesFilter(nd.info)) continue;
      ctx.beginPath();
      ctx.moveTo(nd.x, nd.y);
      ctx.lineTo(parent.x, parent.y);
      ctx.strokeStyle = activeLineage ? nd.cluster.color : inkWeak;
      ctx.globalAlpha = activeLineage ? 0.78 : 0.45;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // 4. Draw Cross-Cluster Structural Isomorphism Chords from Focus Visual!
    if (focusNode) {
      const peers = nodes.filter(n =>
        n.id !== focusNode.id &&
        n.info.isoId === focusNode.info.isoId &&
        !n.info.isDraft &&
        matchesFilter(n.info)
      );
      // Connect up to 18 representative cross-cluster isomorphism peers through subtle quadratic curves toward center
      const step = Math.max(1, Math.floor(peers.length / 18));
      for (let i = 0; i < peers.length; i += step) {
        const peer = peers[i];
        const crossCluster = peer.info.clusterId !== focusNode.info.clusterId;
        ctx.beginPath();
        ctx.moveTo(focusNode.x, focusNode.y);
        ctx.quadraticCurveTo(cx, cy, peer.x, peer.y);
        ctx.strokeStyle = crossCluster ? focusNode.cluster.color : inkMid;
        ctx.globalAlpha = crossCluster ? 0.42 : 0.20;
        ctx.lineWidth = crossCluster ? 0.85 : 0.55;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    // 5. Draw Every Visual Node as a Hollow Jewel Ring (sized by Dimension 1D..4D)
    const selectedId = currentStudy?.id;
    for (const nd of nodes) {
      const active = matchesFilter(nd.info);
      const isSel = nd.id === selectedId;
      const isFoc = focusNode && nd.id === focusNode.id;
      const baseR = nd.info.isDraft ? 1.7 : (nd.info.dim >= 4 ? 3.1 : nd.info.dim === 3 ? 2.5 : 2.0);

      ctx.beginPath();
      ctx.arc(nd.x, nd.y, isSel || isFoc ? baseR + 1.4 : baseR, 0, TAU);
      ctx.strokeStyle = (isSel || isFoc) ? inkStrong : nd.cluster.color;
      ctx.globalAlpha = (isSel || isFoc) ? 1 : (active ? 0.80 : 0.12);
      ctx.lineWidth = (isSel || isFoc) ? 1.45 : (nd.info.isDraft ? 0.75 : 1.05);
      ctx.stroke();

      // 4D figures get a delicate inner jewel dot
      if (nd.info.dim >= 4 && active && !nd.info.isDraft) {
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, 0.9, 0, TAU);
        ctx.fillStyle = nd.cluster.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // "YOU ARE HERE" Double Target Reticle around the currently playing /dao visual!
      if (isSel) {
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, 8.2, 0, TAU);
        ctx.strokeStyle = nd.cluster.color;
        ctx.lineWidth = 1.15;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(nd.x, nd.y, 12.0, 0, TAU);
        ctx.strokeStyle = inkMid;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      } else if (isFoc) {
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, 7.0, 0, TAU);
        ctx.strokeStyle = inkMid;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }
    }

    // 6. Central L0 Kernel Pearl
    ctx.beginPath();
    ctx.arc(cx, cy, 3.8, 0, TAU);
    ctx.fillStyle = inkStrong;
    ctx.fill();

    // Update Floating Whisper Readout
    if (caption && focusNode) {
      const fi = focusNode.info;
      const hereTag = focusNode.id === selectedId ? 'YOU ARE HERE · ' : '';
      const draftTag = fi.isDraft ? ' [Working plate]' : '';
      caption.textContent =
        hereTag + '[' + fi.clusterShort + '] ' + focusNode.study.title + draftTag + '\n' +
        fi.bigCount + ' · ' + fi.layerCode + ' (' + fi.layerShort + ') · ' + fi.dimLabel +
        ' · Isomorphism: ' + fi.isoShort + ' (' + fi.shapeHash.slice(0, 8) + ')';
    }
  }

  function nearestNode(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left, y = clientY - rect.top;
    let best = null, bestD = 18;
    for (const nd of nodes) {
      if (!matchesFilter(nd.info)) continue;
      const d = Math.hypot(nd.x - x, nd.y - y);
      if (d < bestD) { bestD = d; best = nd; }
    }
    return best;
  }

  canvas.addEventListener('pointermove', e => {
    const hit = nearestNode(e.clientX, e.clientY);
    if (hit?.id !== hovered?.id) {
      hovered = hit;
      canvas.style.cursor = hit ? 'pointer' : 'default';
      paint();
    }
  });

  canvas.addEventListener('click', e => {
    const hit = nearestNode(e.clientX, e.clientY);
    if (hit) {
      onSelect?.(hit.id);
    }
  });

  window.addEventListener('resize', () => { if (!modal.hidden) paint(); });

  return {
    open(opts = {}) {
      buildControls();
      if (opts.clusterId !== undefined) filterCluster = opts.clusterId;
      if (opts.isoId !== undefined) filterIso = opts.isoId;
      hovered = null;
      modal.hidden = false;
      syncPills();
      paint();
    },
    close() {
      modal.hidden = true;
    },
    sync() {
      if (!modal.hidden) paint();
    },
    isOpen: () => !modal.hidden,
  };
}
