// 01-track.js — one job: the circuit itself. A closed Catmull-Rom loop
// through switchback control points, sampled into a dense centreline with
// cumulative distance, curvature and a nearest-sample lookup used by the
// physics, the AI and the minimap.

export const TRACK_HALF_WIDTH = 95;
export const TRACK_LENGTH_HINT = 6200;

// Control points of the Sa Pa terrace loop, clockwise, world 2800 x 1900.
// The top edge wiggles into S-bends; the bottom edge is the fast straight.
const CONTROL_POINTS = [
  [520, 1380], [1080, 1560], [1680, 1400], [2280, 1520],
  [2560, 1160], [2340, 820], [2520, 460], [2080, 280],
  [1580, 430], [1180, 250], [700, 360], [380, 620],
  [560, 960], [320, 1240],
];

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

/** Build the sampled centreline: points, headings, distances, curvature. */
export function createTerraceTrack(samplesPerSegment = 48) {
  const pts = CONTROL_POINTS;
  const n = pts.length;
  const raw = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    for (let k = 0; k < samplesPerSegment; k++) {
      raw.push(catmullRom(p0, p1, p2, p3, k / samplesPerSegment));
    }
  }
  // Cumulative distance + heading + curvature per sample.
  const count = raw.length;
  const dist = new Float64Array(count + 1);
  for (let i = 1; i <= count; i++) {
    const a = raw[i - 1];
    const b = raw[i % count];
    dist[i] = dist[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  const totalLength = dist[count];
  const heading = new Float64Array(count);
  const curve = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    const a = raw[(i - 1 + count) % count];
    const b = raw[(i + 1) % count];
    heading[i] = Math.atan2(b[1] - a[1], b[0] - a[0]);
    let dh = heading[(i + 1) % count] - heading[(i - 1 + count) % count];
    while (dh > Math.PI) dh -= 2 * Math.PI;
    while (dh < -Math.PI) dh += 2 * Math.PI;
    const seg = (dist[Math.min(i + 1, count)] - dist[Math.max(i - 1, 0)]) || 1;
    curve[i] = dh / seg;
  }
  return {
    points: raw,
    count,
    totalLength,
    dist,
    heading,
    curve,
    halfWidth: TRACK_HALF_WIDTH,
    startPoint: raw[0],
    startHeading: heading[0],
  };
}

/** Wrap a distance into [0, totalLength). */
export function wrapTrackDistance(track, s) {
  let v = s % track.totalLength;
  if (v < 0) v += track.totalLength;
  return v;
}

/** Point + heading + curvature at distance s along the centreline. */
export function sampleCentreline(track, s) {
  const wrapped = wrapTrackDistance(track, s);
  // Binary search over cumulative distance.
  let lo = 0;
  let hi = track.count;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (track.dist[mid + 1] < wrapped) lo = mid + 1;
    else hi = mid;
  }
  const i = Math.min(lo, track.count - 1);
  const span = track.dist[i + 1] - track.dist[i] || 1;
  const t = (wrapped - track.dist[i]) / span;
  const a = track.points[i];
  const b = track.points[(i + 1) % track.count];
  return {
    x: a[0] + (b[0] - a[0]) * t,
    y: a[1] + (b[1] - a[1]) * t,
    heading: track.heading[i],
    curve: track.curve[i],
    index: i,
  };
}

/**
 * Nearest centreline sample to (x, y), searching a window around a hint
 * index so the loopy track never snaps to the wrong branch. Returns
 * { s, lateral, index } where lateral is signed distance off the centreline.
 */
export function nearestCentreline(track, x, y, hintIndex = 0, window = 40) {
  let best = -1;
  let bestD2 = Infinity;
  const count = track.count;
  for (let k = -window; k <= window; k++) {
    const i = (((hintIndex + k) % count) + count) % count;
    const p = track.points[i];
    const dx = p[0] - x;
    const dy = p[1] - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestD2) {
      bestD2 = d2;
      best = i;
    }
  }
  const p = track.points[best];
  const h = track.heading[best];
  // Signed lateral offset: positive = left of travel direction.
  const lateral = -(x - p[0]) * Math.sin(h) + (y - p[1]) * Math.cos(h);
  return { s: track.dist[best], lateral, index: best, distance: Math.sqrt(bestD2) };
}

/** Sharpest curvature ahead of distance s, over the next `ahead` px. */
export function curvatureAhead(track, s, ahead = 180) {
  let worst = 0;
  const steps = 6;
  for (let k = 1; k <= steps; k++) {
    const c = Math.abs(sampleCentreline(track, s + (ahead * k) / steps).curve);
    if (c > worst) worst = c;
  }
  return worst;
}
