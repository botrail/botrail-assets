/** CC0 authored reference model of the ABB Smart Gripper for the IRB 14000 / IRB 14050 "YuMi":
 * the servo module with its pair of getting-started fingers. Published numbers, and dimensions
 * measured off the maker's CAD with a rule; no imported CAD, meshes, drawings, textures or logos. */
import * as THREE from 'three';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {addMesh, namedMaterial, roundedBox, fromMillimeters} from '@botrail/authoring/geometry.mjs';

const deg = Math.PI / 180;

// ---------------------------------------------------------------- published figures
// Product specification 3HAC052982-001, chapter 2 "Grippers" — numbers only. Lengths in mm, in
// the tool flange's frame: the origin on the flange's face, z out along the tool axis, x the
// way the fingers travel.
export const SPEC = Object.freeze({
  travelMm: 50, perFingerMm: 25,           // travel length 0 to 50, at most 25 a finger
  speedMmS: 25, repeatabilityMm: 0.05,     // a finger's maximum speed; position repeatability
  forceN: 20, grippingPointMm: 40,         // maximum gripping force, stated 40 from the finger flange
  massG: 230, bodyG: 215, fingersG: 15,    // the whole gripper; without its fingers; the pair of fingers
  loadG: 270,                              // an arm's 500 g less the gripper
  bodyCogMm: [8.7, 12.3, 49.2],            // without the fingers: centre of gravity ...
  bodyInertia: [0.00017, 0.00020, 0.00008],   // ... and moments of inertia about it (kg m2), along x, y, z
  bodyMm: [83, 69],                        // the body along the fingers' travel, and across it
  fingerFlangeMm: 83.7,                    // tool flange to the face the fingers stand on
  fingerMm: [52.14, 35.38, 21.16],         // getting-started finger: beyond that face, its foot's length, its width
  overallMm: 136,                          // tool flange to the fingertips
  slotMm: 23.4,                            // the opening the fingers travel in, across
  railsMm: 13,                             // the two finger flanges' rows of holes, apart
  portMm: [37.5, 18.5],                    // the round port in each end: from the tool flange, off the middle
});

// ---------------------------------------------------------------- measured with a rule
// Read off the maker's CAD and rounded; the surfaces between the figures are this model's own.
//
// The shell, section by section along z: a superellipse |x / a|^n + |y / b|^n = 1 fits each within
// some 0.5 mm (2.5 where the ports stand). [z, a, b toward -y, b toward +y, n toward -y, n toward +y]:
// a barrel that is round on the flange, widest 30 to 36 up, drawn in from 66 on to the nose, and
// squarer toward +y than toward -y.
export const SHELL = Object.freeze([
  [0, 33.2, 33.4, 33.4, 2.1, 2.1], [1.5, 33.4, 33.8, 33.8, 2.2, 2.2], [3, 33.7, 34.4, 34.4, 2.2, 2.2],
  [6, 34.3, 34.4, 34.5, 2.2, 2.2], [9, 35.2, 34.5, 34.5, 2.1, 2.2], [12, 36.3, 34.4, 34.5, 2.0, 2.2],
  [15, 37.8, 34.3, 34.5, 2.0, 2.2], [18, 39.6, 34.3, 34.5, 1.9, 2.2], [21, 40.7, 34.2, 34.4, 1.9, 2.2],
  [24, 41.2, 34.1, 34.3, 1.9, 2.3], [30, 41.5, 34.1, 34.0, 1.9, 2.6], [36, 41.5, 33.4, 33.7, 2.0, 2.8],
  [42, 41.3, 33.0, 33.3, 2.0, 2.9], [48, 40.8, 32.3, 32.9, 2.0, 2.9], [54, 40.2, 31.5, 32.2, 2.0, 2.7],
  [60, 39.4, 30.3, 31.0, 2.0, 2.4], [66, 38.4, 28.7, 29.4, 2.0, 2.4], [72, 37.2, 24.6, 25.6, 2.3, 2.7],
  [78, 35.7, 21.0, 21.9, 2.7, 3.1], [81, 34.7, 19.4, 20.3, 3.0, 3.2], [84, 33.5, 17.9, 18.6, 3.5, 3.5],
  [87, 31.4, 16.6, 17.0, 4.3, 4.0], [90, 26.8, 15.2, 15.4, 4.5, 4.5], [93.1, 15.3, 13.5, 13.5, 4.5, 4.5],
]);
// The nose ends 93.1 from the flange. It is a shell some 2 thick whose edge turns in over the
// fingers' feet: the opening they stand out of is 61.5 long and 23.4 across (published), its
// corners rounded by 8; under the edge the hollow is as wide as the shell leaves. Its floor
// stands 80.7 from the flange — 3 under the face the fingers stand on.
export const SLOT = Object.freeze({half: [30.75, SPEC.slotMm / 2], corner: 8, floor: 80.7, top: 93.1, wall: 2});
// A finger, in its own frame: the origin on the finger flange's face, on its rail's centre line,
// where the two gripping faces meet when the gripper is shut; +x toward the other finger, z out.
// Its foot lies along +x on the flange, its blade stands on the foot's near end, behind x = 0,
// and leans over to the gripper's middle: the rails stand 6.5 either side of it.
export const FINGER = Object.freeze({
  rail: SPEC.railsMm / 2,
  flange: {x: [-2, 24], y: [-4.4, 4.4], z: [-3, 0]},       // the carriage's top, between the slot's floor and the foot
  // The foot's outline on the flange: its near end cut back on the side that passes the opening's corner when the
  // gripper opens. Measured, that end reaches -5.7 and touches the nose at full travel; here it stops 0.8 short.
  foot: {outline: [[-4.9, -0.5], [0.8, -4.85], [24.5, -4.85], [24.5, 4.5], [23.5, 5.5], [-3.9, 5.5], [-4.9, 4.5]], z: [0, 5]},
  screws: {x: [6, 20], y: [-2, 2], radius: 1.9, top: 7},
  // from the foot up into the blade: [z, its back's x, y from, y to] at its foot and at its top; its back
  // narrower than its face by [toward -y, toward +y] — cut back like the foot on the side that passes the hollow's corner
  neck: [[4, -4.9, -4.2, 6.8], [9, -10.4, -4.2, 10.0]], neckInset: [4.2, 0.8],
  // the blade: [z, its back's x, y from, y to] — the gripping face is the plane x = 0
  blade: [[8, -10.4, -3.9, 16.7], [10, -10.9, -3.9, 16.7], [25, -9.8, -1.9, 15.0], [40, -7.8, -0.5, 13.5], [49, -6.2, 0.9, 12.2],
    [SPEC.fingerMm[0], -3.2, 3.2, 9.8]],
  backInset: 3.6,                                           // the blade's back is that much narrower than its face, either side
  steps: [8, 25, 40, 47, SPEC.fingerMm[0]],                // where what collides for the blade steps in
});
// The pad about the port in each end of the shell: a flat whose normal stands 15 deg off the end's own, toward +y,
// through (38.8, 15.6, 38). An oval, 15 up and down: toward -y it runs into the shell some 10 from its middle;
// toward +y, where the shell falls away from it, it stands as a boss — up to 2.5 proud — to 12 from its middle.
// The port's ring lies on it: its middle 37.5 from the tool flange and 18.5 off the middle (published), its radius 6.8.
export const PAD = Object.freeze({centre: [38.8, 15.6, 38], azimuth: 15, across: [10, 12], up: 15, back: 7, ring: [6.3, 7.3]});

// ---------------------------------------------------------------- finishes
const shell = namedMaterial('shell_light_grey', '#dcdcd6', 0.05, 0.5);
const dark = namedMaterial('seam_dark', '#2e3033', 0.1, 0.6);
const metal = namedMaterial('carriage_aluminium', '#b8bcc0', 0.8, 0.35);
const finger = namedMaterial('finger_grey', '#a3a6a8', 0.25, 0.5);
const screw = namedMaterial('screw_black', '#232426', 0.6, 0.4);

const G = () => new THREE.Group();
const V = p => new THREE.Vector3(...p);
const m = v => Number((v / 1000).toFixed(6));

// ---------------------------------------------------------------- the shell's sections
// Between its stations the shell runs smoothly: each of the five figures follows a monotone cubic through the table
// (Fritsch-Carlson slopes), so that it turns nowhere but at a station that is itself a turning point.
const SLOPES = SHELL[0].slice(1).map((_, c) => {
  const z = SHELL.map(row => row[0]), v = SHELL.map(row => row[c + 1]), d = z.slice(1).map((zk, k) => (v[k + 1] - v[k]) / (zk - z[k]));
  return v.map((_, k) => {
    if (k === 0) return d[0];
    if (k === v.length - 1) return d[k - 1];
    if (d[k - 1] * d[k] <= 0) return 0;
    const before = z[k] - z[k - 1], after = z[k + 1] - z[k], w1 = 2 * after + before, w2 = after + 2 * before;
    return (w1 + w2) / (w1 / d[k - 1] + w2 / d[k]);
  });
});
/** The shell's section at height z: [a, b toward -y, b toward +y, n toward -y, n toward +y]. */
export function sectionAt(z) {
  const k = Math.min(SHELL.length - 1, Math.max(1, SHELL.findIndex(row => row[0] >= z))), z0 = SHELL[k - 1][0], h = SHELL[k][0] - z0, t = (z - z0) / h;
  const h00 = (1 + 2 * t) * (1 - t) ** 2, h10 = t * (1 - t) ** 2, h01 = t * t * (3 - 2 * t), h11 = t * t * (t - 1);
  return SLOPES.map((m, c) => h00 * SHELL[k - 1][c + 1] + h10 * h * m[k - 1] + h01 * SHELL[k][c + 1] + h11 * h * m[k]);
}
/** How far from the tool axis the shell's outline stands at height z, toward `angle` from +x. */
export function radiusAt(z, angle) {
  const [a, bm, bp, nm, np] = sectionAt(z), c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle));
  const b = Math.sin(angle) >= 0 ? bp : bm, n = Math.sin(angle) >= 0 ? np : nm;
  return ((c / a) ** n + (s / b) ** n) ** (-1 / n);
}
/** How far from the tool axis the slot's wall stands toward `angle`: a rounded rectangle. */
export function slotAt(angle) {
  const [L, W] = SLOT.half, R = SLOT.corner, c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle));
  if (c > 1e-9 && L * s / c <= W - R) return L / c;
  if (s > 1e-9 && W * c / s <= L - R) return W / s;
  const dot = c * (L - R) + s * (W - R);
  return dot + Math.sqrt(dot * dot - ((L - R) ** 2 + (W - R) ** 2 - R * R));
}
/** The height of the nose's outer surface over the point `r` from the tool axis toward `angle`:
 * where the shell's outline passes through it, the nose's flat top at most, the slot's floor at least. */
function noseHeight(r, angle) {
  if (radiusAt(SLOT.top, angle) >= r) return SLOT.top;
  let lo = SLOT.floor, hi = SLOT.top;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (radiusAt(mid, angle) > r) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
/** The height of the nose's inner surface over that point: the outer one, a wall's thickness in and down. */
const noseUnder = (r, angle) => Math.max(SLOT.floor, noseHeight(r + SLOT.wall, angle) - SLOT.wall);
/** How far out the hollow under the nose's edge reaches on the slot's floor, toward `angle`. */
export const hollowAt = angle => Math.max(slotAt(angle), radiusAt(SLOT.floor + SLOT.wall, angle) - SLOT.wall);
/** Whether a point (mm) stands in the nose's wall: outside the opening, under the outer surface, over the inner one. */
export function inNose(x, y, z) {
  const r = Math.hypot(x, y), angle = Math.atan2(y, x);
  if (z < SLOT.floor || r < slotAt(angle)) return false;
  return z <= noseHeight(r, angle) && z >= noseUnder(r, angle) && r <= radiusAt(SLOT.floor, angle);
}

/** A pad's frame on the end toward `side` (+1: +x, -1: -x): its middle, and unit vectors across it (toward +y), up
 * it and out of it. */
function padFrame(side) {
  const turn = PAD.azimuth * deg, [x, y, z] = PAD.centre;
  return {centre: [side * x, y, z], across: [-side * Math.sin(turn), Math.cos(turn), 0], up: [0, 0, 1], out: [side * Math.cos(turn), Math.sin(turn), 0]};
}
/** The point `u` across and `w` up a pad from its middle, `h` out of its plane (mm). */
function onPad(side, u, w, h = 0) {
  const f = padFrame(side);
  return f.centre.map((c, k) => c + u * f.across[k] + w * f.up[k] + h * f.out[k]);
}
/** How far from the tool axis the pads' planes stand toward `angle` (Infinity where neither faces that way). */
function padsAt(angle) {
  let r = Infinity;
  for (const side of [1, -1]) {
    const f = padFrame(side), facing = f.out[0] * Math.cos(angle) + f.out[1] * Math.sin(angle);
    if (facing > 0.5) r = Math.min(r, (f.out[0] * f.centre[0] + f.out[1] * f.centre[1]) / facing);
  }
  return r;
}
/** The shell as it is drawn: its section, cut flat where a pad's plane passes inside it. */
export const drawnRadiusAt = (z, angle) => Math.min(radiusAt(z, angle), padsAt(angle));

// ---------------------------------------------------------------- solids
/** A solid through `rings` of points [[x, y, z], ...] — as many in each, going counter-clockwise
 * seen from the last ring — closed flat on its first and last ring. With `loop`, each ring is
 * instead a closed outline swept round (ring after ring, the last joined to the first), and the
 * surface breaks at the outline's points listed in `sharp`; elsewhere it is smooth. */
function throughRings(rings, {loop = false, sharp = []} = {}) {
  const n = rings[0].length, positions = [], index = [];
  const quad = (a, b, c, d) => index.push(a, b, c, a, c, d);
  if (loop) {
    // a point where the surface breaks is written twice: the faces before it take the first, those after it the second
    const width = n + sharp.length, after = k => sharp.includes(k) ? n + sharp.indexOf(k) : k;
    for (const ring of rings) positions.push(...ring.flat(), ...sharp.flatMap(k => ring[k]));
    for (let j = 0; j < rings.length; j++) for (let k = 0; k < n; k++) {
      const j1 = (j + 1) % rings.length, k1 = (k + 1) % n;
      quad(j * width + after(k), j * width + k1, j1 * width + k1, j1 * width + after(k));
    }
  } else {
    positions.push(...rings.flat(2));
    for (let s = 0; s + 1 < rings.length; s++) for (let j = 0; j < n; j++) {
      const j1 = (j + 1) % n;
      quad(s * n + j, s * n + j1, (s + 1) * n + j1, (s + 1) * n + j);
    }
    for (const [ring, out] of [[0, false], [rings.length - 1, true]]) {
      // the cap's middle, to the nanometre: a sum that should be nothing comes out as 1e-18 of one sign or the other
      const c = positions.length / 3, middle = rings[ring].reduce((t, p) => t.add(V(p)), new THREE.Vector3()).multiplyScalar(1 / n);
      positions.push(...middle.toArray().map(v => Math.round(v * 1e6) / 1e6 || 0), ...rings[ring].flat());
      for (let j = 0; j < n; j++) { const a = c + 1 + j, b = c + 1 + (j + 1) % n; index.push(...(out ? [c, a, b] : [c, b, a])); }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index); geometry.computeVertexNormals();
  return geometry;
}
/** The convex body about balls of `radius` at `centres` [[x, y, z], ...]: rounded edges and corners. */
function ballHull(centres, radius, crease = 0.5, detail = 1) {
  const ball = new THREE.IcosahedronGeometry(radius, detail).getAttribute('position'), points = [];
  for (const c of centres) for (let i = 0; i < ball.count; i++) points.push(new THREE.Vector3().fromBufferAttribute(ball, i).add(V(c)));
  return toCreasedNormals(new ConvexGeometry(points), crease);
}
/** A finger's part through stations [z, its back's x, y from, y to]: its face the plane x = 0, its back
 * `inset` narrower than its face either side (or [toward -y, toward +y]), everything rounded by `radius`. */
function tongue(stations, inset, radius) {
  const centres = [], r = radius, last = stations.length - 1, [in0, in1] = Array.isArray(inset) ? inset : [inset, inset];
  stations.forEach(([z, back, y0, y1], k) => {
    const h = k === 0 ? z + r : k === last ? z - r : z, b0 = y0 + in0 + r, b1 = y1 - in1 - r, middle = (y0 + y1) / 2;
    centres.push([-r, y0 + r, h], [-r, y1 - r, h], [back + r, Math.min(b0, middle), h], [back + r, Math.max(b1, middle), h]);
  });
  return ballHull(centres, r);
}
function slab(g, name, material, x, y, z, radius = 0.6) {
  const size = [x[1] - x[0], y[1] - y[0], z[1] - z[0]];
  return addMesh(g, name, roundedBox(size, Math.min(radius, Math.min(...size) / 2 - 0.01), 2), material,
    [(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2]);
}
/** A disc of `radius` from a to b (a round cap seen end on). */
function disc(g, name, material, a, b, radius, radial = 40) {
  const axis = V(b).sub(V(a)), length = axis.length();
  const mesh = addMesh(g, name, new THREE.CylinderGeometry(radius, radius, length, radial), material, V(a).add(V(b)).multiplyScalar(0.5).toArray());
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
  return mesh;
}

/** Meshes of one finish stand together, the smallest finish first: the catalog's USD writes
 * each finish of a link as a mesh of its own, with the link's vertices up to the last one
 * that finish uses. */
function ordered(group) {
  const size = new Map(), name = o => o.material.name;
  for (const o of group.children) size.set(name(o), (size.get(name(o)) ?? 0) + o.geometry.getAttribute('position').count);
  group.children.sort((a, b) => size.get(name(a)) - size.get(name(b)) || (name(a) < name(b) ? -1 : name(a) > name(b) ? 1 : 0));
  return group;
}
/** A picture drawn in mm, as a link's visual: metres, in the link's frame. */
function visual(group) { const inner = G(); inner.add(ordered(group)); return fromMillimeters(inner); }

// ---------------------------------------------------------------- the body
const AROUND = 96;
const ring = (z, out = 0) => Array.from({length: AROUND}, (_, j) => {
  const angle = 2 * Math.PI * j / AROUND, r = drawnRadiusAt(z, angle) + out;
  return [r * Math.cos(angle), r * Math.sin(angle), z];
});
function bodyVisual() {
  const g = G();
  // The shell from the tool flange up to the slot's floor, closed flat at both: a ring every 1.5 mm near the flange,
  // where it turns out of the mounting base, and every 2 mm from there on.
  const stations = [0, 1.5, 3, 4.5];
  for (let z = 6; z < SLOT.floor - 1; z += 2) stations.push(z);
  stations.push(SLOT.floor);
  addMesh(g, 'shell', throughRings(stations.map(z => ring(z))), shell);
  // The nose: outside, the shell's own surface up to the flat top; its edge at the opening, with a
  // narrow chamfer; inside, the same surface a wall's thickness in and down, back to the floor.
  const chamfer = 0.8, across = 7, inside = 5;
  const outline = angle => {
    const lip = slotAt(angle), hollow = hollowAt(angle), outer = radiusAt(SLOT.floor, angle), at = (r, z) => [r * Math.cos(angle), r * Math.sin(angle), z];
    const points = [];
    for (let k = 0; k <= inside; k++) { const r = hollow + (lip - hollow) * k / inside; points.push(at(r, noseUnder(r, angle))); }
    points.push(at(lip, noseHeight(lip + chamfer, angle) - chamfer));
    for (let k = 0; k <= across; k++) { const r = lip + chamfer + (outer - lip - chamfer) * k / across; points.push(at(r, k === across ? SLOT.floor : noseHeight(r, angle))); }
    return points;
  };
  // the surface breaks at the floor, under the edge, at the edge's chamfer and where the nose stands on the shell
  addMesh(g, 'nose', throughRings(Array.from({length: AROUND}, (_, j) => outline(2 * Math.PI * j / AROUND)),
    {loop: true, sharp: [0, inside, inside + 1, inside + 2, inside + 2 + across]}), shell);
  // the hollow's floor, dark: what is seen of the mechanism about the carriages
  const floor = z => Array.from({length: AROUND}, (_, j) => { const angle = 2 * Math.PI * j / AROUND, r = hollowAt(angle) - 0.3; return [r * Math.cos(angle), r * Math.sin(angle), z]; });
  addMesh(g, 'slot_floor', throughRings([floor(SLOT.floor), floor(SLOT.floor + 0.3)]), dark);
  // a dark line where the shell leaves the mounting base, and one along each end where its halves meet
  addMesh(g, 'base_seam', throughRings([ring(2.3, 0.12), ring(3.0, 0.12)]), dark);
  for (const side of [1, -1]) {
    const strip = z => { const a = sectionAt(z)[0], w = 0.35; return (side > 0 ? [[a + 0.12, -w], [a + 0.12, w], [a - 0.6, w], [a - 0.6, -w]] : [[-a - 0.12, w], [-a - 0.12, -w], [-a + 0.6, -w], [-a + 0.6, w]]).map(([x, y]) => [x, y, z]); };
    addMesh(g, `shell_seam_${side > 0 ? 'a' : 'b'}`, throughRings(stations.filter(z => z >= 3 && z <= 78).map(strip)), dark);
    // The pad on each end: an oval solid whose face stands 0.05 over the plane (so that it is not the same surface
    // as the shell's flat) — flush where the shell is cut flat, a boss where the shell falls away; the port's dark ring on it.
    const around = 72, [ry, rz] = [SPEC.portMm[1], SPEC.portMm[0]];
    const edge = h => {
      const points = Array.from({length: around}, (_, k) => { const turn = 2 * Math.PI * k / around, c = Math.cos(turn); return onPad(side, PAD.across[c < 0 ? 0 : 1] * c, PAD.up * Math.sin(turn), h); });
      return side > 0 ? points : points.reverse();
    };
    addMesh(g, `pad_${side > 0 ? 'a' : 'b'}`, throughRings([edge(-PAD.back), edge(0.05)]), shell);
    const centre = [(ry - PAD.centre[1]) / Math.cos(PAD.azimuth * deg), rz - PAD.centre[2]], about = 48, [inner, outer] = PAD.ring;
    addMesh(g, `port_ring_${side > 0 ? 'a' : 'b'}`, throughRings(Array.from({length: about}, (_, k) => {
      const turn = side * 2 * Math.PI * k / about, at = (rho, h) => onPad(side, centre[0] + rho * Math.cos(turn), centre[1] + rho * Math.sin(turn), h);
      return [at(inner, -0.5), at(inner, 0.17), at(outer, 0.17), at(outer, -0.5)];
    }), {loop: true, sharp: [0, 1, 2, 3]}), dark);
  }
  return g;
}

// ---------------------------------------------------------------- a finger (its own frame)
const BLADE = tongue(FINGER.blade, FINGER.backInset, 1.0);
const NECK = tongue(FINGER.neck, FINGER.neckInset, 0.8);
const FOOT = (() => {
  const {outline, z} = FINGER.foot, bevel = 0.5, shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, {depth: z[1] - z[0] - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2});
  return geometry.translate(0, 0, z[0] + bevel);
})();
/** The foot's extents along x and y. */
const footSpan = k => [Math.min(...FINGER.foot.outline.map(p => p[k])), Math.max(...FINGER.foot.outline.map(p => p[k]))];
function fingerVisual() {
  const g = G(), F = FINGER;
  slab(g, 'finger_flange', metal, F.flange.x, F.flange.y, F.flange.z, 0.4);
  addMesh(g, 'foot', FOOT, finger);
  addMesh(g, 'neck', NECK, finger);
  addMesh(g, 'blade', BLADE, finger);
  for (const x of F.screws.x) for (const y of F.screws.y) disc(g, `screw_${x}_${y}`, screw, [x, y, F.foot.z[1] - 0.6], [x, y, F.screws.top], F.screws.radius, 16);
  return g;
}

// ---------------------------------------------------------------- collisions (primitives)
/** A box by its extents (mm). */
const cbox = (x, y, z) => ({kind: 'box', size: [m(x[1] - x[0]), m(y[1] - y[0]), m(z[1] - z[0])],
  xyz: [m((x[0] + x[1]) / 2), m((y[0] + y[1]) / 2), m((z[0] + z[1]) / 2)]});
/** A cylinder of `radius` along z from z0 to z1 at (x, y) (mm). */
const ccyl = (x, y, z0, z1, radius) => ({kind: 'cylinder', radius: m(radius), length: m(z1 - z0), xyz: [m(x), m(y), m((z0 + z1) / 2)]});
/** A cylinder of `radius` from a to b (mm), whichever way it lies. */
function ccylBetween(a, b, radius) {
  const axis = V(b).sub(V(a)), length = axis.length();
  const e = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis.normalize())).elements;
  return {kind: 'cylinder', radius: m(radius), length: m(length), xyz: a.map((v, k) => m((v + b[k]) / 2)),
    rpy: [Math.atan2(e[6], e[10]), -Math.asin(e[2]), Math.atan2(e[1], e[0])].map(v => Number(v.toFixed(9)))};   // R = Rz(yaw) Ry(pitch) Rx(roll)
}
/** The sections between two heights, each half on its own: [a, b, n]. */
const halves = (z0, z1) => [z0, z1, ...SHELL.map(s => s[0]).filter(z => z > z0 && z < z1)].map(sectionAt).flatMap(([a, bm, bp, nm, np]) => [[a, bm, nm], [a, bp, np]]);
/** The largest a section's a and b get between two heights. */
const largest = (z0, z1) => { const h = halves(z0, z1); return [Math.max(...h.map(s => s[0])), Math.max(...h.map(s => s[1]))]; };

// What collides for the body, slab by slab along z: a box between two cylinders — as wide as the
// section, and as long; 2 mm longer where the section is squarer than an ellipse (an exponent over
// 2.5), so that its shoulders stay inside. The slabs are thinner where the nose draws in.
export const BODY_SLABS = Object.freeze([[0, 6], [6, 15], [15, 24], [24, 48], [48, 60], [60, 66], [66, 71], [71, 76],
  [76, 80], [80, 84], [84, 87.5], [87.5, 90.5], [90.5, SLOT.top]]);
function bodyCollisions() {
  const shapes = [];
  // a pad stands proud of the slabs below, on the shell's shoulder: a cylinder about it, along its plane's normal
  for (const side of [1, -1]) shapes.push(ccylBetween(onPad(side, 0, 0, -PAD.back), onPad(side, 0, 0, 0.3), Math.max(...PAD.across, PAD.up) + 0.3));
  for (const [z0, z1] of BODY_SLABS) {
    const [a, b] = largest(z0, z1), pad = 0.5, squarer = Math.max(...halves(z0, z1).map(h => h[2])) > 2.5 ? 2 : 0, straight = a - b + squarer;
    if (straight < 1) shapes.push(ccyl(0, 0, z0, z1, Math.max(a, b) + pad));
    else shapes.push(cbox([-straight, straight], [-b - pad, b + pad], [z0, z1]), ccyl(straight, 0, z0, z1, b + pad), ccyl(-straight, 0, z0, z1, b + pad));
  }
  return shapes;
}
// What collides for a finger stops FACE short of its gripping face: shut, the two fingers' faces touch, and what
// collides for them stands 0.2 mm apart — a pair that touched would be reported as meeting.
const FACE = -0.1;
function fingerCollisions() {
  const F = FINGER, blade = F.blade, [[n0, back0, y0, y1], [n1, back1, , y2]] = F.neck, clear = F.screws.top + 0.2;
  const shapes = [cbox(footSpan(0), footSpan(1), [F.flange.z[0], F.foot.z[1]])];
  // the screws' heads, a pair at each end of the foot
  for (const x of F.screws.x) shapes.push(cbox([x - F.screws.radius, x + F.screws.radius], [F.screws.y[0] - F.screws.radius, F.screws.y[1] + F.screws.radius], [F.foot.z[1], F.screws.top]));
  // The neck leans over the other finger's foot (the same part turned half round, its rail 13 away), whose screws stand
  // to 7: up to just over them it is taken no wider than what keeps it 0.1 short of that foot; from there up as wide as
  // it is under the blade.
  const beside = 2 * F.rail - footSpan(1)[1] - 0.1, at = z => back0 + (back1 - back0) * (z - n0) / (n1 - n0);
  shapes.push(cbox([at(clear), FACE], [y0, Math.min(y1 + 0.6, beside)], [n0, clear]), cbox([back1, FACE], [y0, y2], [clear, blade[0][0]]));
  // then the blade in steps, two boxes each: its front half as wide as its face, its back half as wide as it is half way back
  const bladeAt = z => { const k = Math.max(1, blade.findIndex(row => row[0] >= z)), [z0, ...p0] = blade[k - 1], [z1, ...p1] = blade[k]; return p0.map((v, i) => v + (p1[i] - v) * (z - z0) / (z1 - z0)); };
  for (let k = 0; k + 1 < F.steps.length; k++) {
    const [back, b0, b1] = bladeAt(F.steps[k]), z = [F.steps[k], F.steps[k + 1]];
    shapes.push(cbox([back / 2, FACE], [b0, b1], z), cbox([back, back / 2], [b0 + F.backInset / 2, b1 - F.backInset / 2], z));
  }
  return shapes;
}

// ---------------------------------------------------------------- the model
export function definition() {
  const F = FINGER, I = SPEC.bodyInertia, links = [], joints = [];
  links.push({name: 'mount', visual: visual(bodyVisual()), collisions: bodyCollisions(),
    inertial: {xyz: SPEC.bodyCogMm.map(m), rpy: [0, 0, 0], mass: SPEC.bodyG / 1000, inertia: {ixx: I[0], ixy: 0, ixz: 0, iyy: I[1], iyz: 0, izz: I[2]}}});
  // The left finger closes from -x, the right one from +x: the same part, turned half round.
  for (const [side, y, yaw] of [['left', -F.rail, 0], ['right', F.rail, Math.PI]]) {
    links.push({name: `${side}_finger`, visual: visual(fingerVisual()), collisions: fingerCollisions()});
    joints.push({name: side === 'left' ? 'finger_joint' : 'finger_mirror_joint', type: 'prismatic', parent: 'mount', child: `${side}_finger`,
      xyz: [0, m(y), m(SPEC.fingerFlangeMm)], rpy: [0, 0, yaw], axis: [-1, 0, 0],
      limit: {lower: 0, upper: m(SPEC.perFingerMm), velocity: m(SPEC.speedMmS), effort: SPEC.forceN},
      ...(side === 'right' ? {mimic: {joint: 'finger_joint', multiplier: 1, offset: 0}} : {})});
    // the face a finger is screwed onto, and where the getting-started finger grips: the published gripping point
    links.push({name: `${side}_finger_flange`}, {name: `${side}_contact`});
    joints.push({name: `${side}_finger_flange_joint`, type: 'fixed', parent: `${side}_finger`, child: `${side}_finger_flange`, xyz: [0, 0, 0], rpy: [0, 0, 0]},
      {name: `${side}_contact_joint`, type: 'fixed', parent: `${side}_finger`, child: `${side}_contact`, xyz: [0, m(F.rail), m(SPEC.grippingPointMm)], rpy: [0, 0, 0]});
  }
  links.push({name: 'tcp'});
  joints.push({name: 'tcp_joint', type: 'fixed', parent: 'mount', child: 'tcp', xyz: [0, 0, m(SPEC.fingerFlangeMm + SPEC.grippingPointMm)], rpy: [0, 0, 0]});
  return {name: 'abb_smart_gripper_servo_reference', links, joints};
}
