/** CC0 authored shells for the ABB IRB 14000-0.5/0.5 "YuMi" dual-arm robot (no grippers).
 * Published numbers, an open paper's kinematic parameters and dimensions measured off the
 * maker's CAD with a rule; no imported CAD, meshes, drawings, textures or logos. */
import * as THREE from 'three';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {addMesh, namedMaterial, roundedBox, fromMillimeters} from '@botrail/authoring/geometry.mjs';

const deg = Math.PI / 180;

// ---------------------------------------------------------------- published figures
// Datasheet 9AKK106354A3254 "IRB 14000 YuMi": 14 axes, 500 g and 559 mm per arm, 38 kg,
// base 399 x 496 mm, toes 399 x 134 mm, pose repeatability 0.02 mm, max TCP velocity
// 1.5 m/s, and per axis — in the maker's order, the seventh between the second and the
// third — the working range (deg) and the maximum speed (deg/s). The height over the
// mounting plane, 571 mm, is the figure on the product specification's dimension drawing.
export const SPEC = Object.freeze({
  payloadKg: 0.5, reachMm: 559, massKg: 38, baseMm: [399, 496], toesMm: [399, 134], heightMm: 571,
});
export const AXES = Object.freeze([
  {axis: 1, lower: -168.5, upper: 168.5, speed: 180},
  {axis: 2, lower: -143.5, upper: 43.5, speed: 180},
  {axis: 7, lower: -168.5, upper: 168.5, speed: 180},
  {axis: 3, lower: -123.5, upper: 80, speed: 180},
  {axis: 4, lower: -290, upper: 290, speed: 400},
  {axis: 5, lower: -88, upper: 138, speed: 400},
  {axis: 6, lower: -229, upper: 229, speed: 400},
]);

// ---------------------------------------------------------------- kinematics (mm)
// One arm, twice. In the arm's own frame at the zero pose every link frame is parallel to
// it; the link origins and joint axes are those of Elias & Wen, "Redundancy Parameterization
// of the ABB YuMi Robot Arm" (arXiv:2505.23111, eq. 4 — the single-arm IRB 14050 carries the
// same arm): axes z, y, z, y, x, y, x and offsets -30x, +30x, 40.5x + 251.5z, 40.5z, 265x,
// 36x to the flange, the wrist's bend (the maker's axis 5) 27 off the line of its axes 4 and
// 6. Measured off the maker's CAD the same lines stand within 0.2 mm, the wrist's bend 27
// *under* that line (the paper prints +27; its own zero-pose tool position, (341.5, 0, 598)
// on the IRB 14050, needs -27), and the shoulder 100 mm up the first axis (306 on the
// IRB 14050's foot).
export const CHAIN = Object.freeze([
  {link: 1, axis: 'z', origin: [0, 0, 0]},
  {link: 2, axis: 'y', origin: [-30, 0, 100]},
  {link: 3, axis: 'z', origin: [0, 0, 100]},
  {link: 4, axis: 'y', origin: [40.5, 0, 351.5]},
  {link: 5, axis: 'x', origin: [40.5, 0, 392]},
  {link: 6, axis: 'y', origin: [305.5, 0, 365]},
  {link: 7, axis: 'x', origin: [305.5, 0, 392]},
]);
export const FLANGE = Object.freeze([341.5, 0, 392]);   // tool0: 36 beyond the last origin, +Z along the arm's x
// Where an arm stands on the body, in the maker's base frame (x forward, y left, z up, its
// origin 100 above the mounting plane). The first axis passes through `through` (left arm;
// the right one mirrored in y) — measured, 0.03 mm off the figures every public description
// of the robot carries — leaning 60 deg forward of the vertical and 20 deg outward (measured
// to seven digits: cos20 sin60, sin20, cos20 cos60), the arm rolled 41.23 deg about it
// (measured). Frame = Ry(60) Rx(-/+20) Rz(-/+41.23), left / right.
export const MOUNT = Object.freeze({through: [53.55, 72.5, 414.92], lean: 60, splay: 20, roll: 41.23, baseHeight: 100});

// ---------------------------------------------------------------- measured with a rule
// Radii and extents read off the maker's CAD (cylinders about the joint axes, the links'
// extents and sections in the arm frame) and rounded; the shapes between them are this
// model's own.
export const SIZE = Object.freeze({
  socket: 66, collar: 61, shoulder: 47.5, elbow: 47.5, elbowWaist: 36.4, wrist: 35, ear: 35, flange: 31.5,
  // a hinge's drum along the arm's y: where it ends either way, the plane where its two halves meet,
  // and how each half is drawn in to its end — [how far out that begins, its radius at the end]
  shoulderSpan: [-78, 78], shoulderSplit: 8, shoulderTaper: [60, 39.5],
  elbowSpan: [-78, 79], elbowSplit: 8, elbowWaistFrom: -12, elbowTaper: [50, 29],
  // the wrist: toward +y the plane where the side plate stands and its ear, drawn in from there to its
  // end; toward -y the drum as far as wristCapFrom, then a cone — its radius by y — to the end
  wristSpan: [-69.5, 69], wristSplit: 32.5, earTaper: [32.5, 25], wristCapFrom: -40,
  wristCone: [[-36, 38.5], [-42, 34.5], [-48, 30], [-54, 25.5], [-60, 22], [-66, 19], [-69.5, 17.5]],
  // along the first axis: where the socket ends, and the collar's radius by height up to its waist
  socketEnd: -10, collarTop: 42, collarRadii: [[-10, 61], [1, 61], [10, 59.5], [20, 54], [30, 48.5], [38, 45.5]],
  // the two sleeves of each roll joint, along its axis: where each runs and its radius [[t, r], ...] along it
  // (the real sleeves are a little wider across the arm than along it: these are the means)
  upper: {span: [165, 271], radii: [[0, 38.5], [0.14, 40.5], [0.33, 44], [0.52, 49], [0.71, 53.5], [0.85, 53.5], [1, 48.5]]},
  upperTop: {span: [271, 300], radii: [[0, 47.5], [1, 47.5]]},
  forearm: {span: [104, 202], radii: [[0, 38], [0.2, 38], [0.47, 42], [0.72, 45.5], [0.88, 46], [1, 43.5]]},
  forearmTip: {span: [202, 228], radii: [[0, 41.5], [1, 41.5]]},
  // where the wrist's housing ends and the tool flange's disc begins
  flangeStart: 333,
});
// The body in the base frame: the published 399 x 496 x 571 with the origin placed as measured
// (360.7 behind, 134.9 ahead, 100 below, 470.85 above), and what a rule reads off the maker's
// CAD between those: where the block, the column, the chest and the two rails begin and end.
export const BODY = Object.freeze({
  rear: -360.7, front: 134.9, half: 199.5, bottom: -100, top: 470.85,
  block: {front: 0, rear: -355},
  column: {x: [-355, -127], half: 110, top: 300},
  // The chest over the column, from the body's rear to its nose 73 ahead between the sockets. Read
  // off section by section along x. Behind the sockets a section is a superellipse about the height
  // `mid` where it is widest (half-width w): |y / w|^n + |dz / b|^n = 1, b up to the top hi with
  // n = nt, down to the underside lo with n = nb (over the column the underside is inside it: lo and
  // nb only shape the corner above it). Between the sockets the chest stays behind the planes of
  // their rims — a ridge, then the nose: rounded rectangles, corners rt above and rb below (58 and
  // 47 where not said).
  chest: {round: [58, 47], sections: [
    {x: -360.7, w: 100, mid: 356, lo: 290, hi: 409, nt: 3.2, nb: 8}, {x: -357, w: 105.5, mid: 356, lo: 290, hi: 416.5, nt: 3.2, nb: 8},
    {x: -350, w: 109.5, mid: 357, lo: 290, hi: 428, nt: 3.4, nb: 8}, {x: -340, w: 115.5, mid: 360, lo: 290, hi: 440, nt: 3.4, nb: 8},
    {x: -325, w: 122.5, mid: 361, lo: 290, hi: 452.5, nt: 3.4, nb: 8}, {x: -310, w: 122.5, mid: 362, lo: 290, hi: 460.5, nt: 3.4, nb: 8},
    {x: -280, w: 123, mid: 365, lo: 290, hi: 466.5, nt: 3.4, nb: 8}, {x: -240, w: 123.5, mid: 370, lo: 290, hi: 467.5, nt: 3.4, nb: 5},
    {x: -200, w: 124, mid: 373, lo: 258, hi: 468.5, nt: 3.3, nb: 2.4}, {x: -160, w: 124.5, mid: 377, lo: 256, hi: 468.5, nt: 3.2, nb: 2.2},
    {x: -127, w: 124.5, mid: 380, lo: 284, hi: 469, nt: 3.2, nb: 2.4}, {x: -100, w: 125, mid: 383, lo: 298.5, hi: 469, nt: 3.1, nb: 3},
    {x: -76, w: 125, mid: 384, lo: 304, hi: 469.5, nt: 3.1, nb: 3.1}, {x: -40, w: 125.5, mid: 387, lo: 308, hi: 470.85, nt: 3.1, nb: 3},
    {x: -20, w: 126, mid: 390, lo: 310.5, hi: 470.85, nt: 3.1, nb: 2.9},
    {x: 0, w: 122, lo: 314, hi: 468, rt: 60, rb: 75}, {x: 20, w: 106, lo: 316, hi: 455, rt: 70}, {x: 40, w: 70, lo: 322, hi: 442, rt: 60},
    {x: 55, w: 50, lo: 328, hi: 426, rt: 50}, {x: 66, w: 34, lo: 337, hi: 410, rt: 34}, {x: 73, w: 20, lo: 352, hi: 396, rt: 20}],
    // What collides for it, drawn about the picture. Boxes [x0, x1, half-width, z0, z1]: its core
    // between the rounded corners, its sides over the column (stepped in to the column below and to
    // the rear) and ahead of it, the stepped front. Cylinders [from, to, radius] (the left one,
    // mirrored for the right) along its rounded corners: under its front, rising with the
    // underside, and along its top. Across the rounded rear of its top one more cylinder, and a ball
    // about each rear top corner.
    boxes: [[-296, -127, 60, 300, 470.85], [-127, -105, 60, 284, 470.85], [-105, -60, 60, 298, 470.85], [-60, 0, 60, 305, 470.85],
      [-360.7, -345, 113, 290, 405], [-345, -240, 124, 290, 405], [-240, -127, 125, 338, 405], [-240, -127, 118.5, 316, 338],
      [-240, -127, 111, 300, 316], [-127, -60, 125.5, 352, 405], [-60, 0, 126.5, 366, 405],
      [0, 20, 122.5, 350, 400], [0, 20, 108, 333, 350], [0, 20, 86, 314, 333], [20, 45, 84, 317, 388],
      // between the sockets: behind the planes of their rims, like the picture
      [0, 20, 50, 400, 462], [20, 32, 44, 388, 449], [32, 45, 30, 388, 437], [45, 60, 40, 326, 403], [45, 56, 12, 403, 424],
      [60, 73, 22, 338, 394]],
    edges: [[[-130, 60, 351.4], [2, 60, 379], 66], [[-294.7, 60, 405], [4, 60, 405], 65]],
    crown: [[-294.7, -60, 399], [-294.7, 60, 399], 66], corner: [[-294.7, 60, 399], 66]},
  // The two rails either side of the column, running out ahead of the block as the toes (the
  // published 134 mm): corners of the left one in plan [x, y, top], its top falling to the front
  // and to the outside; and the ramp between the rails ahead of the column, as [x, z].
  rail: {under: -4, corners: [[-340, 97, 107], [-120, 97, 81], [110, 97, 42], [134.9, 97, 37], [129, 176, 27], [107, 185, 29],
    [-120, 193, 69], [-303, 199.5, 91]],
    // what collides for a rail: boxes [x0, x1, y0, y1, top] stepped down with it
    boxes: [[-340, -200, 97, 199.5, 107], [-200, -60, 97, 197, 91], [-60, 40, 97, 192, 71], [40, 134.9, 97, 187, 54]]},
  deck: {half: 99, ramp: [[-127, 100], [-100, 80], [-60, 59], [-20, 41], [-1, 31]], boxes: [[-127, -95, 100], [-95, -55, 78], [-55, 0, 57]]},
  // louvres in the block's sides, in rows
  louvre: {x: [-280, -70], rows: [[-70, -63], [-55, -48], [-40, -33]], y: 182.2},
});

const shell = namedMaterial('shell_light_grey', '#dcdcd6', 0.05, 0.5);
const pad = namedMaterial('padding_graphite', '#54575b', 0.0, 0.85);
const cap = namedMaterial('joint_cap_dark', '#2e3033', 0.1, 0.6);
const metal = namedMaterial('flange_aluminium', '#b8bcc0', 0.8, 0.35);
const vent = namedMaterial('vent_dark', '#3b3d40', 0.1, 0.8);

const G = () => new THREE.Group();
const V = p => new THREE.Vector3(...p);
const UNIT = {x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1]};

// ---------------------------------------------------------------- solids of revolution
/** A solid of revolution about the line p0 -> p1 from a profile [[h, r], ...]: h along the
 * line from p0, r the radius there, h rising so that the faces look outward. */
function revolve(g, name, material, p0, p1, profile, radial = 44) {
  const direction = V(p1).sub(V(p0)).normalize();
  const points = profile.map(([h, r]) => new THREE.Vector2(Math.max(r, 0), h));
  const mesh = addMesh(g, name, new THREE.LatheGeometry(points, radial), material, [...p0]);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
  return mesh;
}
const arc = (n, f) => Array.from({length: n + 1}, (_, k) => f(k * Math.PI / 2 / n));
/** A drum of `radius` from p0 to p1, its rims rounded by `fillet` — one figure, or [at p0, at p1]:
 * a hinge's half is flat where it meets the other and domed on the outside. */
function drum(g, name, material, p0, p1, radius, fillet = 6, radial = 44) {
  const length = V(p1).distanceTo(V(p0));
  const [f0, f1] = (Array.isArray(fillet) ? fillet : [fillet, fillet]).map(f => Math.max(0.3, Math.min(f, radius - 0.5, length / 2 - 0.01)));
  const steps = f => Math.max(3, Math.min(8, Math.round(f / 2.5)));
  const profile = [[0, 0],
    ...arc(steps(f0), a => [f0 - f0 * Math.cos(a), radius - f0 + f0 * Math.sin(a)]),
    ...arc(steps(f1), a => [length - f1 + f1 * Math.sin(a), radius - f1 + f1 * Math.cos(a)]),
    [length, 0]];
  return revolve(g, name, material, p0, p1, profile, radial);
}
/** A sleeve from p0 to p1 whose radius runs through `radii` [[t, r], ...] (t from 0 to 1 along
 * it), its two rims rounded by `fillet` — one figure, or [at p0, at p1]. */
function barrel(g, name, material, p0, p1, radii, fillet = 8, radial = 44) {
  const length = V(p1).distanceTo(V(p0)), r0 = radii[0][1], r1 = radii.at(-1)[1];
  const [f0, f1] = (Array.isArray(fillet) ? fillet : [fillet, fillet]).map(f => Math.max(0.3, Math.min(f, length / 3)));
  const profile = [[0, 0],
    ...arc(4, a => [f0 - f0 * Math.cos(a), r0 - f0 + f0 * Math.sin(a)]),
    ...radii.slice(1, -1).map(([t, r]) => [t * length, r]),
    ...arc(4, a => [length - f1 + f1 * Math.sin(a), r1 - f1 + f1 * Math.cos(a)]),
    [length, 0]];
  return revolve(g, name, material, p0, p1, profile, radial);
}
// ---------------------------------------------------------------- prisms and lofts
/** A polygon [[u, v], ...] extruded by `depth`, its edges softened by `bevel`. `place` maps
 * the polygon's (u, v, w) onto the model's axes: 'yzx' draws it in y-z and runs it along x. */
function prism(g, name, material, polygon, w0, w1, place, bevel = 3) {
  const shape = new THREE.Shape(polygon.map(([u, v]) => new THREE.Vector2(u, v)));
  const depth = Math.abs(w1 - w0) - 2 * bevel;
  const geometry = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: bevel > 0, bevelThickness: bevel,
    bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 8});
  geometry.translate(0, 0, Math.min(w0, w1) + bevel);
  const m = place === 'yzx' ? [0, 0, 1, 1, 0, 0, 0, 1, 0] : [1, 0, 0, 0, 0, -1, 0, 1, 0];   // 'xzy': w runs along -y
  geometry.applyMatrix4(new THREE.Matrix4().set(m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, 0, 0, 0, 1));
  return addMesh(g, name, geometry, material);
}
/** A shell lofted along +x through sections across y-z, each between heights lo and hi and `w`
 * either side of y = `at` (0 where not said) — or [w toward -y, w toward +y]. A section that gives
 * `mid` is a superellipse about that height: |dy / w|^n + |dz / b|^n = 1, with b = hi - mid and
 * n = nt above it, b = mid - lo and n = nb below. One that does not is a rounded rectangle, its
 * corners rt above and rb below (rTop and rBot where it does not say). Both ends are closed flat. */
function loftGeometry(sections, rTop = 0, rBot = 0, k = 8) {
  const centres = [], rings = sections.map(({x, w, lo, hi, at = 0, mid, nt = 2, nb = 2, rt: top = rTop, rb: bottom = rBot}) => {
    const [wn, wp] = (Array.isArray(w) ? w : [w, w]).map(v => Math.max(v, 1)), ring = [];
    for (const [sy, sz, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) {
      const half = sy > 0 ? wp : wn;
      for (let i = 0; i <= k; i++) {
        if (mid !== undefined) {   // between the quarter's ends, so that neighbouring quarters share no point
          const a = (a0 + 90 * (i + 0.5) / (k + 1)) * deg, e = 2 / (sz > 0 ? nt : nb), c = Math.cos(a), t = Math.sin(a);
          ring.push([x, at + half * Math.sign(c) * Math.abs(c) ** e, mid + (sz > 0 ? hi - mid : mid - lo) * Math.sign(t) * Math.abs(t) ** e]);
        } else {
          const r = Math.min(sz > 0 ? top : bottom, half, (hi - lo) / 2), a = (a0 + 90 * i / k) * deg;
          ring.push([x, at + sy * (half - r) + r * Math.cos(a), (sz > 0 ? hi - r : lo + r) + r * Math.sin(a)]);
        }
      }
    }
    centres.push([x, at + (wp - wn) / 2, mid ?? (lo + hi) / 2]);
    return ring;
  });
  const m = rings[0].length, positions = rings.flat(2), index = [];
  for (let s = 0; s + 1 < rings.length; s++) for (let j = 0; j < m; j++) {
    const a = s * m + j, b = s * m + (j + 1) % m;
    index.push(a, b, a + m, b, b + m, a + m);
  }
  for (const [n, out] of [[0, false], [rings.length - 1, true]]) {
    const c = positions.length / 3;
    positions.push(...centres[n], ...rings[n].flat());
    for (let j = 0; j < m; j++) { const a = c + 1 + j, b = c + 1 + (j + 1) % m; index.push(...(out ? [c, a, b] : [c, b, a])); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index); geometry.computeVertexNormals();
  return geometry;
}
function slab(g, name, material, x, y, z, radius = 2) {
  const size = [x[1] - x[0], y[1] - y[0], z[1] - z[0]];
  return addMesh(g, name, roundedBox(size, Math.min(radius, Math.min(...size) / 2 - 0.01), 2), material,
    [(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2]);
}

/** The convex body through `corners` [[x, y, z], ...], its edges and corners rounded by
 * `radius`: the hull of a ball of that radius about each corner, drawn in by it. */
function hullGeometry(corners, radius = 5, crease = 0.5, detail = 2) {
  const middle = corners.reduce((t, p) => t.add(V(p)), new THREE.Vector3()).multiplyScalar(1 / corners.length);
  const ball = new THREE.IcosahedronGeometry(radius, detail).getAttribute('position'), points = [];
  for (const p of corners) {
    const c = V(p);
    for (const k of [0, 1, 2]) c.setComponent(k, c.getComponent(k) - radius * Math.sign(c.getComponent(k) - middle.getComponent(k)));
    for (let i = 0; i < ball.count; i++) points.push(new THREE.Vector3().fromBufferAttribute(ball, i).add(c));
  }
  return toCreasedNormals(new ConvexGeometry(points), crease);
}
const hull = (g, name, material, corners, radius, crease, detail) => addMesh(g, name, hullGeometry(corners, radius, crease, detail), material);
/** Points on a geometry's faces, about `step` apart (the geometry's own units). */
function pointsOn(geometry, step = 3) {
  const p = geometry.getAttribute('position'), index = geometry.index, out = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0, n = index ? index.count : p.count; i < n; i += 3) {
    const [i0, i1, i2] = [0, 1, 2].map(k => index ? index.getX(i + k) : i + k);
    a.fromBufferAttribute(p, i0); b.fromBufferAttribute(p, i1); c.fromBufferAttribute(p, i2);
    const m = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / step));
    for (let u = 0; u <= m; u++) for (let v = 0; u + v <= m; v++)
      out.push(new THREE.Vector3().addScaledVector(a, 1 - (u + v) / m).addScaledVector(b, u / m).addScaledVector(c, v / m));
  }
  return out;
}

// ---------------------------------------------------------------- frames
/** The arm's frame on the body: columns x, y, z of Ry(lean) Rx(-/+splay) Rz(-/+roll). */
export function armRotation(side) {
  const s = side === 'left' ? -1 : 1;
  return new THREE.Matrix4().makeRotationY(MOUNT.lean * deg)
    .multiply(new THREE.Matrix4().makeRotationX(s * MOUNT.splay * deg))
    .multiply(new THREE.Matrix4().makeRotationZ(s * MOUNT.roll * deg));
}
/** Where the first axis passes, in the base frame (mm). */
export const armThrough = side => [MOUNT.through[0], (side === 'left' ? 1 : -1) * MOUNT.through[1], MOUNT.through[2]];
/** A point of the arm frame (mm) in the base frame (mm). */
const onBody = (side, p) => V(p).applyMatrix4(armRotation(side)).add(V(armThrough(side))).toArray();
/** URDF roll-pitch-yaw of a rotation: R = Rz(yaw) Ry(pitch) Rx(roll). */
function rpyOf(matrix) {
  const e = matrix.elements;   // column-major
  return [Math.atan2(e[6], e[10]), -Math.asin(e[2]), Math.atan2(e[1], e[0])];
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
/** A picture drawn in mm about `origin`, as a link's visual: metres, in the link's frame. */
function visual(group, origin) {
  const inner = G(); group.position.set(-origin[0], -origin[1], -origin[2]); inner.add(ordered(group));
  return fromMillimeters(inner);
}

// ---------------------------------------------------------------- the body
function bodyVisual() {
  const g = G(), B = BODY, h = B.half;
  // The block that stands on the table: widest just under its top, drawn in to the foot.
  prism(g, 'base_block', shell, [[-147, B.bottom], [147, B.bottom], [183, -68], [183, -30], [h, -24], [h, -4], [h - 5, 0],
    [5 - h, 0], [-h, -4], [-h, -24], [-183, -30], [-183, -68]], B.block.rear, B.block.front, 'yzx', 4);
  // A rail along each side of it, running out ahead as a toe, and the ramp between them.
  for (const s of [1, -1]) {
    const side = s > 0 ? 'left' : 'right';
    hull(g, `rail_${side}`, shell, B.rail.corners.flatMap(([x, y, top]) => [[x, s * y, top], [x, s * y, B.rail.under]]), 6);
    B.louvre.rows.forEach(([z0, z1], k) => slab(g, `louvre_${side}_${k + 1}`, vent, B.louvre.x,
      s > 0 ? [B.louvre.y, B.louvre.y + 2.2] : [-B.louvre.y - 2.2, -B.louvre.y], [z0, z1], 1));
  }
  prism(g, 'deck', shell, [[B.column.x[1], B.rail.under], [B.block.front - 1, B.rail.under], ...B.deck.ramp.toReversed()],
    -B.deck.half, B.deck.half, 'xzy', 2);
  // The column at the back and the chest it carries over the work.
  slab(g, 'column', shell, B.column.x, [-B.column.half, B.column.half], [-5, B.column.top + 8], 26);
  slab(g, 'rear_panel', cap, [B.column.x[0] - 3, B.column.x[0] + 1], [-75, 75], [30, 250], 1.5);
  addMesh(g, 'chest', loftGeometry(B.chest.sections, ...B.chest.round, 12), shell);
  // A socket about each first axis, and the seam where the arm leaves it.
  for (const side of ['left', 'right']) {
    drum(g, `socket_${side}`, shell, onBody(side, [0, 0, -85]), onBody(side, [0, 0, SIZE.socketEnd]), SIZE.socket, [14, 5], 56);
    drum(g, `socket_seam_${side}`, cap, onBody(side, [0, 0, SIZE.socketEnd - 0.5]), onBody(side, [0, 0, SIZE.socketEnd + 1.5]), SIZE.collar + 1.5, 0.6, 56);
  }
  return g;
}

// ---------------------------------------------------------------- one arm, link by link (arm frame, zero pose)
const S = SIZE;
const SHOULDER = [-30, 0, 100], ELBOW = [40.5, 0, 351.5], WRIST = [305.5, 0, 365], LINE = 392;
const hinge = ([x, , z], y) => [x, y, z];
/** One half of a hinge's drum about the arm's y through `centre`, from the plane where the halves
 * meet (flat) out to `to`, drawn in to its end as a cone — `taper` [how far out that begins, the
 * radius at the end] — with a dark cover on the end. */
function hingeHalf(g, name, centre, from, to, radius, [taperFrom, endRadius]) {
  const out = Math.sign(to - from), length = Math.abs(to - from), start = Math.max(0, out * taperFrom - out * from);
  const slope = (radius - endRadius) / (length - start);
  revolve(g, `${name}_drum`, shell, hinge(centre, from), hinge(centre, to), [[0, 0], [0.4, radius - 1.2], [1.6, radius],
    ...(start > 1.6 ? [[start, radius]] : []), [length - 2, endRadius + 2 * slope], [length - 0.6, endRadius - 1], [length, endRadius - 3], [length, 0]]);
  drum(g, `${name}_cover`, cap, hinge(centre, to - out * 1.5), hinge(centre, to + out * 1.6), 0.5 * radius, 1.2, 32);
}
/** What collides for such a half: a cylinder of its radius, and from the first of `steps` equal
 * lengths of its cone onward one cylinder each, of the cone's radius where that length begins. */
function chalf(centre, from, to, radius, [taperFrom, endRadius], steps, o) {
  const out = Math.sign(to - from), t0 = out * taperFrom, cut = k => t0 + (to - t0) * k / steps;
  const at = y => radius - (radius - endRadius) * (y - t0) / (to - t0);
  return [ccyl(hinge(centre, from), hinge(centre, cut(1)), radius, o),
    ...Array.from({length: steps - 1}, (_, k) => ccyl(hinge(centre, cut(k + 1)), hinge(centre, cut(k + 2)), at(cut(k + 1)), o))];
}
/** One sleeve of a roll joint, from a to b: soft padding, with a dark groove on the end where the
 * other sleeve turns. */
function sleeve(g, name, a, b, radii, grooveAt) {
  barrel(g, name, pad, a, b, radii, grooveAt === 'a' ? [1.5, 9] : grooveAt === 'b' ? [9, 1.5] : 9);
  if (!grooveAt) return;
  const end = V(grooveAt === 'a' ? a : b), other = V(grooveAt === 'a' ? b : a), inward = other.sub(end).normalize();
  const radius = (grooveAt === 'a' ? radii[0] : radii.at(-1))[1];
  drum(g, `${name}_groove`, cap, end.clone().addScaledVector(inward, -0.8).toArray(), end.clone().addScaledVector(inward, 0.8).toArray(), radius - 1.6, 0.4, 36);
}
const along = (axis, span, k) => axis === 'z' ? [0, 0, span[k]] : [span[k], 0, LINE];

// Between a sleeve and a hinge's half a link is a web: the convex body about the sleeve's end and
// the half's drum. Measured, a web keeps to its own side of the plane where the hinge's halves
// meet — the half that joins a sleeve below it (links 1 and 3) stands wholly beyond that plane.
const circle = (centre, radius, y) => Array.from({length: 12}, (_, k) => [centre[0] + radius * Math.cos(k * 30 * deg), y, centre[2] + radius * Math.sin(k * 30 * deg)]);
/** Points [u, v] of the part of a ring of `radius` on one side of v = `split`: beyond it (side 1) or short of it (-1). */
function ring(radius, split, side) {
  const a0 = Math.asin(split / radius), from = side > 0 ? a0 : Math.PI - a0, sweep = side > 0 ? Math.PI - 2 * a0 : Math.PI + 2 * a0;
  return Array.from({length: 9}, (_, k) => { const a = from + sweep * k / 8; return [radius * Math.cos(a), radius * Math.sin(a)]; });
}
const ringZ = (z, radius, split, side) => ring(radius, split, side).map(([u, v]) => [u, v, z]);          // about the first axis and the upper arm's
const ringX = (x, radius, split, side) => ring(radius, split, side).map(([u, v]) => [x, v, LINE + u]);   // about the forearm's line
// where the sleeves of the upper arm and the forearm stand on their webs: a short base about the sleeve's axis
const BASE = {upper: [153, 167, 34], forearm: [92, 106, 33]};
// A web reaches out along the drum as far as the drum keeps its radius.
const WEB = {
  shoulder: hullGeometry([...ringZ(38, 44, S.shoulderSplit, 1), ...circle(SHOULDER, 47, S.shoulderSplit), ...circle(SHOULDER, 47, S.shoulderTaper[0])], 3, 0.5, 1),
  shoulderYoke: hullGeometry([...circle(SHOULDER, 47, S.shoulderSplit), ...circle(SHOULDER, 47, -S.shoulderTaper[0]), ...ringZ(170, 36.5, S.shoulderSplit, -1)], 3, 0.5, 1),
  elbow: hullGeometry([...ringZ(296, 45, S.elbowSplit, 1), ...circle(ELBOW, 47, S.elbowSplit), ...circle(ELBOW, 47, S.elbowTaper[0])], 3, 0.5, 1),
  elbowYoke: hullGeometry([...circle(ELBOW, 47, S.elbowWaistFrom), ...circle(ELBOW, 47, -S.elbowTaper[0]), ...ringX(108, 35, S.elbowSplit, -1)], 3, 0.5, 1),
};
// The side plate that carries the wrist, from the forearm's end to the ear, beyond the plane where
// the wrist's halves meet. Stations along x, each [x, [y, z from, z to] ...]: on that plane, part
// of the way out, and at its outer face — it stands out further toward the ear and is rounded
// across: lower the further out.
const PLATE = hullGeometry([
  [226, [S.wristSplit, 358, 426], [44, 364, 420], [54, 382, 402]], [238, [S.wristSplit, 359, 426], [48, 365, 419], [59, 378, 404]],
  [250, [S.wristSplit, 359, 426], [52, 365, 419], [63, 374, 409]], [264, [S.wristSplit, 357, 422], [56, 365, 413], [65.5, 380, 392]],
  [280, [S.wristSplit, 344, 418], [56, 350, 411], [66, 356, 396]], [298, [S.wristSplit, 334, 409], [56, 337, 403], [66, 341, 395]],
].flatMap(([x, ...levels]) => levels.flatMap(([y, z0, z1]) => [[x, y, z0], [x, y, z1]])), 3);
// The wrist's housing, over and behind the wrist's axis: where the last axis is driven. Sections
// along x like the chest's: a dome above (its crest some 70 mm from the wrist's axis behind and
// above — the forearm ends short of that), nearly square below, narrower to the rear, wider toward
// -y than toward the side plate.
const HOUSING = loftGeometry([
  {x: 241, w: [19, 13], mid: 376, lo: 356, hi: 396}, {x: 244, w: [23, 16], mid: 378, lo: 349, hi: 402},
  {x: 249, w: [29, 20], mid: 380, lo: 342, hi: 410}, {x: 257, w: [33.5, 22], mid: 382, lo: 337, hi: 418},
  {x: 265, w: [37.5, 24], mid: 384, lo: 335, hi: 423.5}, {x: 273, w: [39.5, 25.5], mid: 385, lo: 334, hi: 426.5},
  {x: 288, w: [39.5, 27], mid: 385, lo: 332.5, hi: 430}, {x: 304, w: [39.5, 27], mid: 385, lo: 332.5, hi: 431.5},
  {x: 320, w: [39.5, 27], mid: 385, lo: 334, hi: 433}, {x: 329, w: [39.5, 27], mid: 386, lo: 338, hi: 433},
  {x: S.flangeStart, w: [38, 26], mid: 386, lo: 341, hi: 431}].map(section => ({...section, nt: 2.5, nb: 6})), 0, 0, 10);
// toward the side plate the wrist's drum ends in a narrower hub: [where it begins, its radius]
const HUB = [26.5, 27];
const ARM_LINKS = [
  g => {   // 1: out of the socket, drawn in to a waist, and the shoulder's half standing on it
    const z0 = S.socketEnd - 2, profile = [[0, 0], [0.6, S.collarRadii[0][1] - 1.5], ...S.collarRadii.map(([z, r]) => [z - z0, r]), [S.collarTop - z0, 0]];
    revolve(g, 'collar', shell, [0, 0, z0], [0, 0, S.collarTop], profile);
    addMesh(g, 'shoulder_web', WEB.shoulder, shell);
    hingeHalf(g, 'shoulder', SHOULDER, S.shoulderSplit, S.shoulderSpan[1], S.shoulder, S.shoulderTaper);
  },
  g => {   // 2: the shoulder's other half and the sleeve of the upper arm
    hingeHalf(g, 'shoulder', SHOULDER, S.shoulderSplit, S.shoulderSpan[0], S.shoulder, S.shoulderTaper);
    addMesh(g, 'shoulder_yoke', WEB.shoulderYoke, shell);
    drum(g, 'upper_base', shell, [0, 0, BASE.upper[0]], [0, 0, BASE.upper[1]], BASE.upper[2], 4);
    sleeve(g, 'upper_sleeve', along('z', S.upper.span, 0), along('z', S.upper.span, 1), S.upper.radii, 'b');
  },
  g => {   // 3: the upper arm's end, and the elbow's half standing on it
    sleeve(g, 'upper_arm', along('z', S.upperTop.span, 0), along('z', S.upperTop.span, 1), S.upperTop.radii);
    addMesh(g, 'elbow_web', WEB.elbow, shell);
    hingeHalf(g, 'elbow', ELBOW, S.elbowSplit, S.elbowSpan[1], S.elbow, S.elbowTaper);
  },
  g => {   // 4: the elbow's other half behind its narrow waist, and the sleeve of the forearm
    hingeHalf(g, 'elbow', ELBOW, S.elbowWaistFrom, S.elbowSpan[0], S.elbow, S.elbowTaper);
    drum(g, 'elbow_waist', cap, hinge(ELBOW, S.elbowWaistFrom - 1), hinge(ELBOW, S.elbowSplit), S.elbowWaist, 0.6, 40);
    addMesh(g, 'elbow_yoke', WEB.elbowYoke, shell);
    drum(g, 'forearm_base', shell, [BASE.forearm[0], 0, LINE], [BASE.forearm[1], 0, LINE], BASE.forearm[2], 4);
    sleeve(g, 'forearm_sleeve', along('x', S.forearm.span, 0), along('x', S.forearm.span, 1), S.forearm.radii, 'b');
  },
  g => {   // 5: the forearm's end, and the side plate with the ear that carries the wrist
    sleeve(g, 'forearm', along('x', S.forearmTip.span, 0), along('x', S.forearmTip.span, 1), S.forearmTip.radii);
    addMesh(g, 'wrist_plate', PLATE, shell);
    hingeHalf(g, 'wrist', WRIST, S.wristSplit, S.wristSpan[1], S.ear, S.earTaper);
  },
  g => {   // 6: the wrist's drum, its cone toward -y, and the housing over it
    drum(g, 'wrist_drum', shell, hinge(WRIST, HUB[0]), hinge(WRIST, S.wristCapFrom), S.wrist, 1.2);
    drum(g, 'wrist_hub', shell, hinge(WRIST, S.wristSplit - 1), hinge(WRIST, HUB[0] - 2), HUB[1], 1.2);
    const from = S.wristCone[0][0], cone = [[0, 0], ...S.wristCone.map(([y, r]) => [from - y, r]), [from - S.wristSpan[0], 0]];
    revolve(g, 'wrist_cone', shell, hinge(WRIST, from), hinge(WRIST, S.wristSpan[0]), cone);
    drum(g, 'wrist_cover', cap, hinge(WRIST, S.wristSpan[0] + 1.5), hinge(WRIST, S.wristSpan[0] - 1.6), 9, 1.2, 32);
    addMesh(g, 'wrist_housing', HOUSING, shell);
    drum(g, 'flange_seam', cap, [S.flangeStart - 2.5, 0, LINE], [S.flangeStart + 0.6, 0, LINE], S.flange + 0.5, 0.5, 40);
  },
  g => {   // 7: the tool flange, 63 across
    drum(g, 'tool_flange', metal, [S.flangeStart, 0, LINE], [FLANGE[0], 0, LINE], S.flange, 1.5, 56);
  },
];

// ---------------------------------------------------------------- collisions (primitives)
const m = v => Number((v / 1000).toFixed(6));
/** A box by its extents (mm) in the frame of a link at `origin`. */
const cbox = (x, y, z, origin = [0, 0, 0]) => ({kind: 'box', size: [m(x[1] - x[0]), m(y[1] - y[0]), m(z[1] - z[0])],
  xyz: [m((x[0] + x[1]) / 2 - origin[0]), m((y[0] + y[1]) / 2 - origin[1]), m((z[0] + z[1]) / 2 - origin[2])]});
/** A cylinder of `radius` from `a` to `b` (mm), in the frame of a link at `origin`. */
function ccyl(a, b, radius, origin = [0, 0, 0]) {
  const axis = V(b).sub(V(a)), length = axis.length();
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis.normalize());
  return {kind: 'cylinder', radius: m(radius), length: m(length), xyz: a.map((v, k) => m((v + b[k]) / 2 - origin[k])),
    rpy: rpyOf(new THREE.Matrix4().makeRotationFromQuaternion(turn)).map(v => Number(v.toFixed(9)))};
}
/** A ball of `radius` about `c` (mm), in the frame of a link at `origin`. */
const cball = (c, radius, origin = [0, 0, 0]) => ({kind: 'sphere', radius: m(radius), xyz: c.map((v, k) => m(v - origin[k]))});
/** A box about what a drawn part (a geometry in mm) has inside every [axis, from, to] of `within`: cut
 * off at those planes, let out by `pad` elsewhere, written to half a millimetre. */
function boxAbout(geometry, within, origin, pad = 0.75) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], span = within.map(([axis, a, b]) => ['xyz'.indexOf(axis), a, b]);
  for (const p of pointsOn(geometry)) {
    if (!span.every(([k, a, b]) => p.getComponent(k) >= a - 3 && p.getComponent(k) <= b + 3)) continue;   // a step past the cut: no sliver between samples is left out
    for (const k of [0, 1, 2]) { lo[k] = Math.min(lo[k], p.getComponent(k)); hi[k] = Math.max(hi[k], p.getComponent(k)); }
  }
  const range = [0, 1, 2].map(k => [Math.floor((lo[k] - pad) * 2 + 1e-6) / 2, Math.ceil((hi[k] + pad) * 2 - 1e-6) / 2]);
  for (const [k, a, b] of span) range[k] = [Math.max(range[k][0], a), Math.min(range[k][1], b)];
  return cbox(...range, origin);
}
// The body and the first link meet in the socket: what collides for each stops GAP short of the
// rim, so that the pair never touches and stays checked (a pair that always touched would be
// taken for joined, and the shoulder's sweep past the chest would go unchecked with it).
const GAP = 1;
/** A sleeve as cylinders, one for each of `steps` equal lengths of it: the largest radius it has
 * there, less `under`. The upper arm's and the forearm's sleeves come within some 4 mm of each
 * other at the elbow's upper limit (measured on the maker's CAD: 7 to 9), so their cylinders
 * follow them closely and stand 1.5 mm inside. */
function csleeve(axis, {span, radii}, steps, under, o) {
  const at = u => span[0] + u * (span[1] - span[0]), point = v => axis === 'z' ? [0, 0, v] : [v, 0, LINE];
  const radius = u => { const k = Math.max(1, radii.findIndex(([v]) => v >= u)); const [u0, r0] = radii[k - 1], [u1, r1] = radii[k]; return r0 + (r1 - r0) * (u - u0) / (u1 - u0); };
  const largest = (u0, u1) => Math.max(radius(u0), radius(u1), ...radii.filter(([v]) => v > u0 && v < u1).map(([, r]) => r));
  return Array.from({length: steps}, (_, k) => ccyl(point(at(k / steps)), point(at((k + 1) / steps)), largest(k / steps, (k + 1) / steps) - under, o));
}
// What collides for an arm, drawn about its picture (to 3 mm): cylinders about the joint axes for
// the collar, the drums, the wrist's cone and, in steps, the sleeves; boxes about the webs, the
// side plate and the housing, slab by slab; a cylinder along the housing's dome.
const ARM_COLLISIONS = [
  o => [ccyl([0, 0, S.socketEnd + GAP], [0, 0, 12], S.collar, o), ccyl([0, 0, 12], [0, 0, 22], 59.5, o), ccyl([0, 0, 22], [0, 0, 31], 53.5, o),
    ccyl([0, 0, 31], [0, 0, S.collarTop], 48.5, o),
    ...chalf(SHOULDER, S.shoulderSplit, S.shoulderSpan[1], S.shoulder, S.shoulderTaper, 2, o),
    boxAbout(WEB.shoulder, [['z', 36, 70]], o), boxAbout(WEB.shoulder, [['z', 70, 118]], o)],
  o => [...chalf(SHOULDER, S.shoulderSplit, S.shoulderSpan[0], S.shoulder, S.shoulderTaper, 2, o), ...csleeve('z', S.upper, 4, 1.5, o),
    boxAbout(WEB.shoulderYoke, [['z', 86, 130]], o), boxAbout(WEB.shoulderYoke, [['z', 130, 172]], o),
    ccyl([0, 0, BASE.upper[0]], [0, 0, S.upper.span[0]], BASE.upper[2], o)],
  o => [...csleeve('z', S.upperTop, 1, 0, o), ...chalf(ELBOW, S.elbowSplit, S.elbowSpan[1], S.elbow, S.elbowTaper, 3, o),
    boxAbout(WEB.elbow, [['z', 294, 336]], o), boxAbout(WEB.elbow, [['z', 336, 377]], o)],
  o => [...chalf(ELBOW, S.elbowWaistFrom, S.elbowSpan[0], S.elbow, S.elbowTaper, 3, o), ccyl(hinge(ELBOW, S.elbowWaistFrom), hinge(ELBOW, S.elbowSplit), S.elbowWaist, o),
    ...csleeve('x', S.forearm, 4, 1.5, o), boxAbout(WEB.elbowYoke, [['x', 22, 66]], o), boxAbout(WEB.elbowYoke, [['x', 66, 110]], o),
    ccyl([BASE.forearm[0], 0, LINE], [S.forearm.span[0], 0, LINE], BASE.forearm[2], o)],
  o => [...csleeve('x', S.forearmTip, 1, 0, o), ...chalf(WRIST, S.wristSplit, S.wristSpan[1], S.ear, S.earTaper, 2, o),
    // the plate's boxes begin on the plane where the wrist's halves meet (the tool flange turns 1 mm inside it); two layers across it
    ...[[222, 246], [246, 270], [270, 302]].flatMap(([x0, x1]) => [[S.wristSplit, 50], [50, 100]].map(([y0, y1]) => boxAbout(PLATE, [['x', x0, x1], ['y', y0, y1]], o)))],
  o => [ccyl(hinge(WRIST, S.wristCapFrom), hinge(WRIST, HUB[0]), S.wrist, o), ccyl(hinge(WRIST, HUB[0]), hinge(WRIST, S.wristSplit - 1), HUB[1], o),
    ccyl(hinge(WRIST, -46), hinge(WRIST, S.wristCone[0][0]), 38.5, o), ccyl(hinge(WRIST, -57), hinge(WRIST, -46), 32, o),
    ccyl(hinge(WRIST, S.wristSpan[0]), hinge(WRIST, -57), 24, o),
    ...[[240, 250], [250, 259], [259, 268]].map(([x0, x1]) => boxAbout(HOUSING, [['x', x0, x1]], o)),
    boxAbout(HOUSING, [['x', 268, S.flangeStart], ['z', 300, 398]], o), ccyl([268, -4, 398], [S.flangeStart, -4, 398], 35.5, o),
    ccyl([S.flangeStart - 3, 0, LINE], [S.flangeStart, 0, LINE], S.flange + 0.5, o)],
  o => [ccyl([S.flangeStart, 0, LINE], [FLANGE[0], 0, LINE], S.flange, o)],
];

function bodyCollisions(origin) {
  const B = BODY, mirror = ([x, y, z]) => [x, -y, z], out = [
    // the block in two steps, the column, the ramp between the rails
    cbox([B.block.rear, B.block.front], [-183, 183], [B.bottom, -30], origin),
    cbox([B.block.rear, B.block.front], [-B.half, B.half], [-30, 0], origin),
    cbox(B.column.x, [-B.column.half, B.column.half], [0, B.column.top], origin),
    ...B.deck.boxes.map(([x0, x1, top]) => cbox([x0, x1], [-B.deck.half, B.deck.half], [0, top], origin)),
    // the chest: boxes, a cylinder along each rounded corner, one across its rear top, a ball about each rear top corner
    ...B.chest.boxes.map(([x0, x1, half, z0, z1]) => cbox([x0, x1], [-half, half], [z0, z1], origin)),
    ...B.chest.edges.flatMap(([a, b, r]) => [ccyl(a, b, r, origin), ccyl(mirror(a), mirror(b), r, origin)]),
    ccyl(...B.chest.crown, origin), cball(B.chest.corner[0], B.chest.corner[1], origin), cball(mirror(B.chest.corner[0]), B.chest.corner[1], origin),
  ];
  for (const s of [1, -1]) for (const [x0, x1, y0, y1, top] of B.rail.boxes)
    out.push(cbox([x0, x1], s > 0 ? [y0, y1] : [-y1, -y0], [B.rail.under, top], origin));
  for (const side of ['left', 'right']) out.push(ccyl(onBody(side, [0, 0, -85]), onBody(side, [0, 0, S.socketEnd - GAP]), S.socket, origin));
  return out;
}

// ---------------------------------------------------------------- the definition
const jointName = (side, axis) => `${side}_joint_${axis}`;
export function definition() {
  const baseOrigin = [0, 0, -MOUNT.baseHeight];           // base_link stands on the mounting plane
  const links = [{name: 'base_link', visual: visual(bodyVisual(), baseOrigin), collisions: bodyCollisions(baseOrigin)}, {name: 'base'}];
  const joints = [{name: 'base_link_base', type: 'fixed', parent: 'base_link', child: 'base', xyz: [0, 0, m(MOUNT.baseHeight)], rpy: [0, 0, 0]}];
  for (const side of ['left', 'right']) {
    const through = armThrough(side);
    links.push({name: `${side}_arm_base`});
    joints.push({name: `${side}_arm_mount`, type: 'fixed', parent: 'base_link', child: `${side}_arm_base`,
      xyz: through.map((v, k) => m(v - baseOrigin[k])), rpy: rpyOf(armRotation(side))});
    CHAIN.forEach(({link, axis, origin}, i) => {
      const g = G(); ARM_LINKS[i](g);
      links.push({name: `${side}_link_${link}`, visual: visual(g, origin), collisions: ARM_COLLISIONS[i](origin)});
      const before = i ? CHAIN[i - 1].origin : [0, 0, 0], a = AXES[i];
      joints.push({name: jointName(side, a.axis), type: 'revolute', parent: i ? `${side}_link_${CHAIN[i - 1].link}` : `${side}_arm_base`,
        child: `${side}_link_${link}`, xyz: origin.map((v, k) => m(v - before[k])), rpy: [0, 0, 0], axis: UNIT[axis],
        limit: {lower: a.lower * deg, upper: a.upper * deg, velocity: a.speed * deg}});
    });
    links.push({name: `${side}_flange`}, {name: `${side}_tool0`});
    joints.push({name: `${side}_link_7_flange`, type: 'fixed', parent: `${side}_link_7`, child: `${side}_flange`,
      xyz: FLANGE.map((v, k) => m(v - CHAIN[6].origin[k])), rpy: [0, Math.PI / 2, 0]},
    {name: `${side}_flange_tool0`, type: 'fixed', parent: `${side}_flange`, child: `${side}_tool0`, xyz: [0, 0, 0], rpy: [0, 0, 0]});
  }
  return {name: 'abb_irb14000_reference', links, joints};
}

/** The maker's calibration position (operating manual 3HAC052986-001, 4.2): axes 1..6 = 0, -130,
 * 30, 0, 40, 0 and axis 7 = -135 (right) / +135 (left), degrees — the arms folded clear of
 * each other and of the body. At zero they are not: the two flanges stand in one place. */
export function calibrationPose() {
  const pose = {};
  for (const side of ['left', 'right']) {
    const q = {1: 0, 2: -130, 7: side === 'left' ? 135 : -135, 3: 30, 4: 0, 5: 40, 6: 0};
    for (const [axis, value] of Object.entries(q)) pose[jointName(side, axis)] = value * deg;
  }
  return pose;
}
