import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {referenceScene, origin} from '@botrail/authoring/reference-model.mjs';
import {definition, radiusAt, drawnRadiusAt, slotAt, hollowAt, inNose, SPEC, SHELL, SLOT, FINGER, PAD, BODY_SLABS} from './model.mjs';

const mm = 0.001;
const SIDES = ['left', 'right'];
const at = (s, name) => s.links.get(name).getWorldPosition(new THREE.Vector3());
const axisOf = (s, name, k) => new THREE.Vector3().setFromMatrixColumn(s.links.get(name).matrixWorld, k);
const near = (p, q, tol, what = '') => assert.ok(p.distanceTo(q) < tol, `${what} ${p.toArray().map(v => v.toFixed(6))} vs ${q.toArray().map(v => v.toFixed(6))}`);
const meshes = (s, name) => { const out = []; s.links.get(name).children[0].traverse(o => { if (o.isMesh) out.push(o); }); return out; };
const bounds = (s, name, only) => {
  const box = new THREE.Box3();
  for (const mesh of meshes(s, name)) if (!only || only(mesh.name)) box.union(new THREE.Box3().setFromObject(mesh, true));
  return box;
};

test('one driven axis: a finger travels 25 mm at 25 mm/s with 20 N, the other follows it', () => {
  const d = definition(), moving = d.joints.filter(j => j.type !== 'fixed');
  assert.deepEqual(moving.map(j => [j.name, j.type]), [['finger_joint', 'prismatic'], ['finger_mirror_joint', 'prismatic']]);
  for (const joint of moving) {
    assert.deepEqual(joint.limit, {lower: 0, upper: SPEC.perFingerMm * mm, velocity: SPEC.speedMmS * mm, effort: SPEC.forceN});
    assert.deepEqual(joint.axis, [-1, 0, 0]);
  }
  assert.equal(moving[0].mimic, undefined);
  assert.deepEqual(moving[1].mimic, {joint: 'finger_joint', multiplier: 1, offset: 0});
  assert.equal(2 * SPEC.perFingerMm, SPEC.travelMm);
  assert.equal(SPEC.massG, SPEC.bodyG + SPEC.fingersG);
  assert.equal(SPEC.loadG, 500 - SPEC.massG);
});

test('the fingers stand on rails 6.5 either side of the middle, 83.7 from the tool flange; the gripping point 40 further', () => {
  const d = definition(), s = referenceScene(d);
  assert.equal(d.links[0].name, 'mount');                      // the root: the tool flange's face
  near(at(s, 'left_finger'), new THREE.Vector3(0, -6.5, 83.7).multiplyScalar(mm), 1e-9);
  near(at(s, 'right_finger'), new THREE.Vector3(0, 6.5, 83.7).multiplyScalar(mm), 1e-9);
  near(at(s, 'tcp'), new THREE.Vector3(0, 0, 123.7).multiplyScalar(mm), 1e-9);
  assert.equal(2 * FINGER.rail, SPEC.railsMm);
  for (const side of SIDES) {
    // the face a finger is screwed onto is the finger link's own frame; the same part either side, turned half round
    near(at(s, `${side}_finger_flange`), at(s, `${side}_finger`), 1e-12);
    near(axisOf(s, `${side}_finger_flange`, 2), new THREE.Vector3(0, 0, 1), 1e-9);
    near(axisOf(s, `${side}_finger_flange`, 0), new THREE.Vector3(side === 'left' ? 1 : -1, 0, 0), 1e-9, `${side}: +x looks at the other finger`);
  }
  for (const q of [0, 0.004, 0.0125, 0.025]) {
    s.pose({finger_joint: q});
    // the contact frames stand on the gripping faces at the published gripping point, looking at each other, 2 q apart
    near(at(s, 'left_contact'), new THREE.Vector3(-q, 0, 0.1237), 1e-9, `q ${q}`);
    near(at(s, 'right_contact'), new THREE.Vector3(q, 0, 0.1237), 1e-9, `q ${q}`);
    near(axisOf(s, 'left_contact', 0), new THREE.Vector3(1, 0, 0), 1e-9);
    near(axisOf(s, 'right_contact', 0), new THREE.Vector3(-1, 0, 0), 1e-9);
  }
});

test('shut, the gripping faces meet on the tool axis; open, they stand 50 mm apart', () => {
  const s = referenceScene(definition());
  for (const [q, gap] of [[0, 0], [0.0125, 25], [0.025, SPEC.travelMm]]) {
    s.pose({finger_joint: q});
    const left = bounds(s, 'left_finger', name => name === 'blade'), right = bounds(s, 'right_finger', name => name === 'blade');
    assert.ok(Math.abs((right.min.x - left.max.x) / mm - gap) < 0.02, `q ${q}: ${((right.min.x - left.max.x) / mm).toFixed(3)} mm between the faces`);
    // both blades stand about the gripper's middle
    for (const box of [left, right]) assert.ok(Math.abs(box.min.y + box.max.y) / mm < 0.5, `q ${q}: a blade stands ${((box.min.y + box.max.y) / 2 / mm).toFixed(2)} off the middle`);
  }
});

test('drawn to the published sizes: body 83 x 69, 136 overall, the slot 23.4 across, a finger 52.14 beyond its flange', () => {
  const s = referenceScene(definition()), close = (v, w, tol) => assert.ok(Math.abs(v / mm - w) < tol, `${(v / mm).toFixed(2)} vs ${w}`);
  const body = bounds(s, 'mount', name => name === 'shell' || name === 'nose');
  close(body.max.x - body.min.x, SPEC.bodyMm[0], 0.2); close(body.max.y - body.min.y, SPEC.bodyMm[1], 0.2);
  close(body.min.z, 0, 1e-6); close(body.max.z, SLOT.top, 0.05);
  // the widest sections are the published sizes
  assert.equal(2 * Math.max(...SHELL.map(row => row[1])), SPEC.bodyMm[0]);
  assert.equal(Math.max(...SHELL.map(row => row[2])) + Math.max(...SHELL.map(row => row[3])), SPEC.bodyMm[1]);
  assert.equal(2 * SLOT.half[1], SPEC.slotMm);
  const finger = bounds(s, 'left_finger', name => name === 'blade' || name === 'neck' || name === 'foot');
  close(finger.max.z - at(s, 'left_finger').z, SPEC.fingerMm[0], 0.02);
  close(finger.max.z, SPEC.overallMm, 0.2);                           // 83.7 + 52.14 = 135.84: published as 136
  close(finger.max.x - finger.min.x, SPEC.fingerMm[1], 0.1);          // the foot's length, the blade's back to the foot's end
  close(finger.max.y - finger.min.y, SPEC.fingerMm[2], 0.5);          // across: measured 21.5 where the drawing says 21.16
  // the fingers stand 3 mm over the slot's floor, on the carriages
  close(at(s, 'left_finger').z, SPEC.fingerFlangeMm, 1e-6); assert.equal(FINGER.flange.z[0], SLOT.floor - SPEC.fingerFlangeMm);
});

test('the body carries the published mass, centre of gravity and moments of inertia; the fingers none', () => {
  const d = definition(), body = d.links.find(l => l.name === 'mount').inertial;
  assert.equal(body.mass, 0.215);
  assert.deepEqual(body.xyz, [0.0087, 0.0123, 0.0492]);
  assert.deepEqual(body.inertia, {ixx: 0.00017, ixy: 0, ixz: 0, iyy: 0.0002, iyz: 0, izz: 0.00008});
  for (const side of SIDES) assert.equal(d.links.find(l => l.name === `${side}_finger`).inertial, undefined);
});

/** A mesh's volume by the divergence theorem, in its own frame: positive when its faces look outward. */
function volume(mesh) {
  const g = mesh.geometry, p = g.getAttribute('position'), index = g.index, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  let total = 0;
  for (let i = 0, n = index ? index.count : p.count; i < n; i += 3) {
    const [i0, i1, i2] = [0, 1, 2].map(k => index ? index.getX(i + k) : i + k);
    a.fromBufferAttribute(p, i0); b.fromBufferAttribute(p, i1); c.fromBufferAttribute(p, i2);
    total += a.dot(b.cross(c)) / 6;
  }
  return total;
}
test('every shell is closed the right way round: its faces look outward', () => {
  for (const link of definition().links) link.visual?.traverse(o => {
    if (o.isMesh) assert.ok(volume(o) > 0, `${link.name}/${o.name}: volume ${volume(o)}`);
  });
});

test('each finish\'s meshes stand together in a link, the smallest finish first', () => {
  // The catalog's USD writes each finish of a link as a mesh of its own, with the link's vertices up to
  // the last one that finish uses: in any other order the package grows.
  for (const link of definition().links) {
    if (!link.visual) continue;
    const order = [], size = new Map();
    link.visual.traverse(o => {
      if (!o.isMesh) return;
      if (order.at(-1) !== o.material.name) order.push(o.material.name);
      size.set(o.material.name, (size.get(o.material.name) ?? 0) + o.geometry.getAttribute('position').count);
    });
    assert.ok(order.every(Boolean), `${link.name} has an unnamed finish`);
    assert.equal(new Set(order).size, order.length, `${link.name}: ${order.join(', ')}`);
    const sizes = order.map(name => size.get(name));
    assert.deepEqual(sizes, [...sizes].sort((a, b) => a - b), `${link.name}: ${order.join(', ')}`);
  }
});

test('the nose is a shell about the opening: 93.1 at its top, 2 thick, hollow under its edge', () => {
  const s = referenceScene(definition()), nose = meshes(s, 'mount').find(o => o.name === 'nose'), box = new THREE.Box3().setFromObject(nose, true);
  assert.ok(Math.abs(box.max.z / mm - SLOT.top) < 0.05);
  assert.ok(Math.abs(box.min.z / mm - SLOT.floor) < 1e-3);
  assert.ok(Math.abs(slotAt(0) - SLOT.half[0]) < 1e-9 && Math.abs(slotAt(Math.PI / 2) - SLOT.half[1]) < 1e-9);
  for (const angle of [0, 0.3, 0.8, Math.PI / 2, 2.2, Math.PI, 4, 5.5]) {
    const lip = slotAt(angle), hollow = hollowAt(angle), outer = radiusAt(SLOT.floor, angle), c = Math.cos(angle), t = Math.sin(angle);
    // on the floor the hollow reaches past the opening, to a wall's thickness short of the shell
    assert.ok(hollow > lip + 1 && outer - hollow > 1.2 && outer - hollow < SLOT.wall + 1.5, `toward ${angle}: opening ${lip.toFixed(1)}, hollow ${hollow.toFixed(1)}, shell ${outer.toFixed(1)}`);
    assert.ok(!inNose((hollow - 0.3) * c, (hollow - 0.3) * t, SLOT.floor + 0.2) && inNose((hollow + 0.5) * c, (hollow + 0.5) * t, SLOT.floor + 0.2));
    assert.ok(!inNose((lip - 0.2) * c, (lip - 0.2) * t, SLOT.top - 1) && !inNose((outer + 0.2) * c, (outer + 0.2) * t, SLOT.floor + 0.2));
    assert.ok(Math.abs(radiusAt(30, angle) - radiusAt(30, -angle)) < 4);       // the two halves differ by their exponents only
  }
});

test('a flat pad about the port in each end: the shell cut flat under it, a boss where the shell falls away, the ring on it', () => {
  const s = referenceScene(definition()), turn = PAD.azimuth * Math.PI / 180, [cx, cy, cz] = PAD.centre;
  const offset = cx * Math.cos(turn) + cy * Math.sin(turn);                 // the plane's distance from the tool axis
  for (const [end, side] of [['a', 1], ['b', -1]]) {
    const out = new THREE.Vector3(side * Math.cos(turn), Math.sin(turn), 0), over = p => p.dot(out) / mm - offset;
    // the port's ring: on the plane, about the published point — 37.5 from the tool flange, 18.5 off the middle
    const ring = new THREE.Box3().setFromObject(meshes(s, 'mount').find(o => o.name === `port_ring_${end}`), true), middle = ring.getCenter(new THREE.Vector3());
    assert.ok(Math.abs(middle.y / mm - SPEC.portMm[1]) < 0.2 && Math.abs(middle.z / mm - SPEC.portMm[0]) < 0.05, `${end}: ring about ${middle.toArray().map(v => (v / mm).toFixed(2))}`);
    assert.ok(Math.abs((ring.max.z - ring.min.z) / mm - 2 * PAD.ring[1]) < 0.05);
    // the pad: an oval, its face a hair over the plane, 15 up and down
    const pad = meshes(s, 'mount').find(o => o.name === `pad_${end}`), heights = surface(pad, 0.002).map(over);
    assert.ok(Math.abs(Math.max(...heights) - 0.05) < 1e-3, `${end}: the pad's face stands ${Math.max(...heights).toFixed(3)} over its plane`);
    const box = new THREE.Box3().setFromObject(pad, true);
    assert.ok(Math.abs(box.max.z / mm - (cz + PAD.up)) < 0.01 && Math.abs(box.min.z / mm - (cz - PAD.up)) < 0.01);
    assert.ok(box.max.y / mm < Math.max(...SHELL.map(row => row[3])) && Math.abs(box.max.x) / mm < SPEC.bodyMm[0] / 2 && Math.abs(box.min.x) / mm < SPEC.bodyMm[0] / 2);
    // nothing of the shell stands over the plane; at the pad's edge the shell has fallen 2.5 to 3.5 mm away from it
    // toward +y, and less than 0.3 mm toward -y, where the pad runs into it
    for (const p of surface(meshes(s, 'mount').find(o => o.name === 'shell'), 0.003)) assert.ok(over(p) < 1e-3, `${end}: the shell stands ${over(p).toFixed(3)} over the pad's plane`);
    const proud = u => { const edge = [side * (cx - u * Math.sin(turn)), cy + u * Math.cos(turn)]; return Math.hypot(...edge) - drawnRadiusAt(cz, Math.atan2(edge[1], edge[0])); };
    assert.ok(proud(PAD.across[1]) > 2.5 && proud(PAD.across[1]) < 3.5, `${end}: toward +y the pad's edge stands ${proud(PAD.across[1]).toFixed(2)} proud`);
    assert.ok(Math.abs(proud(-PAD.across[0])) < 0.3, `${end}: toward -y the pad's edge stands ${proud(-PAD.across[0]).toFixed(2)} proud`);
    assert.ok(radiusAt(cz, turn) - drawnRadiusAt(cz, side > 0 ? turn : Math.PI - turn) > 0.5);     // cut flat under it, by 0.5 to 1 mm
    assert.ok(radiusAt(cz, turn) - drawnRadiusAt(cz, side > 0 ? turn : Math.PI - turn) < 1.2);
  }
  // away from the pads the shell is drawn as its sections say
  for (const [z, angle] of [[38, -0.5], [38, Math.PI / 2], [38, -Math.PI / 2], [10, 0.26], [70, 0.26]]) assert.equal(drawnRadiusAt(z, angle), radiusAt(z, angle));
});

// ---------------------------------------------------------------- collisions
/** A link's collision primitives with their frames in the world: {..., matrix, inverse}. */
function placed(s, link) {
  const frame = s.links.get(link.name).matrixWorld;
  return (link.collisions ?? []).map(c => {
    const o = origin(new THREE.Object3D(), c.xyz, c.rpy ?? [0, 0, 0]); o.updateMatrix();
    const matrix = frame.clone().multiply(o.matrix);
    return {...c, matrix, inverse: matrix.clone().invert()};
  });
}
/** Points on a primitive's surface (and its centre), in the world. */
function samples(shape, step = 0.003) {
  const out = [new THREE.Vector3()];
  if (shape.kind === 'box') {
    const [hx, hy, hz] = shape.size.map(v => v / 2), n = shape.size.map(v => Math.max(2, Math.ceil(v / step)));
    for (let i = 0; i <= n[0]; i++) for (let j = 0; j <= n[1]; j++) for (let k = 0; k <= n[2]; k++)
      if (i === 0 || i === n[0] || j === 0 || j === n[1] || k === 0 || k === n[2])
        out.push(new THREE.Vector3(-hx + 2 * hx * i / n[0], -hy + 2 * hy * j / n[1], -hz + 2 * hz * k / n[2]));
  } else {
    const h = shape.length / 2, rings = Math.max(2, Math.ceil(shape.length / step)), around = Math.max(12, Math.ceil(2 * Math.PI * shape.radius / step));
    for (let j = 0; j < around; j++) {
      const a = 2 * Math.PI * j / around, x = shape.radius * Math.cos(a), y = shape.radius * Math.sin(a);
      for (let i = 0; i <= rings; i++) out.push(new THREE.Vector3(x, y, -h + 2 * h * i / rings));
      for (const f of [0.33, 0.66]) out.push(new THREE.Vector3(f * x, f * y, -h), new THREE.Vector3(f * x, f * y, h));
    }
  }
  return out.map(p => p.applyMatrix4(shape.matrix));
}
function holds(shape, point, slack = 1e-6) {
  const p = point.clone().applyMatrix4(shape.inverse);
  if (shape.kind === 'box') return shape.size.every((v, k) => Math.abs(p.getComponent(k)) < v / 2 - slack);
  return Math.abs(p.z) < shape.length / 2 - slack && Math.hypot(p.x, p.y) < shape.radius - slack;
}
/** Whether two links' collision shapes meet: a sampled test, good to the sampling step. */
function meet(s, a, b) {
  const A = placed(s, a), B = placed(s, b);
  return A.some(sa => B.some(sb => samples(sa).some(p => holds(sb, p)) || samples(sb).some(p => holds(sa, p))));
}
/** Points on a mesh's faces, in the world, about `step` apart. */
function surface(mesh, step = 0.002) {
  const g = mesh.geometry, p = g.getAttribute('position'), index = g.index, out = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0, n = index ? index.count : p.count; i < n; i += 3) {
    const [i0, i1, i2] = [0, 1, 2].map(k => index ? index.getX(i + k) : i + k);
    a.fromBufferAttribute(p, i0).applyMatrix4(mesh.matrixWorld); b.fromBufferAttribute(p, i1).applyMatrix4(mesh.matrixWorld);
    c.fromBufferAttribute(p, i2).applyMatrix4(mesh.matrixWorld);
    const m = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / step));
    for (let u = 0; u <= m; u++) for (let v = 0; u + v <= m; v++)
      out.push(new THREE.Vector3().addScaledVector(a, 1 - (u + v) / m).addScaledVector(b, u / m).addScaledVector(c, v / m));
  }
  return out;
}
/** How far a point stands outside a primitive (0 inside it). */
function outside(shape, point) {
  const q = point.clone().applyMatrix4(shape.inverse);
  if (shape.kind === 'box') return Math.hypot(...shape.size.map((v, k) => Math.max(Math.abs(q.getComponent(k)) - v / 2, 0)));
  return Math.hypot(Math.max(Math.hypot(q.x, q.y) - shape.radius, 0), Math.max(Math.abs(q.z) - shape.length / 2, 0));
}
/** The points gathered in cells of `cell`, and how far the nearest of them stands from a point (at most `reach`). */
function nearestIn(points, cell) {
  const grid = new Map(), key = (i, j, k) => `${i},${j},${k}`, cellOf = v => Math.floor(v / cell);
  for (const p of points) { const id = key(cellOf(p.x), cellOf(p.y), cellOf(p.z)); if (!grid.has(id)) grid.set(id, []); grid.get(id).push(p); }
  return (p, reach) => {
    const n = Math.ceil(reach / cell), [ci, cj, ck] = [cellOf(p.x), cellOf(p.y), cellOf(p.z)]; let best = reach;
    for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) for (let k = ck - n; k <= ck + n; k++)
      for (const q of grid.get(key(i, j, k)) ?? []) best = Math.min(best, p.distanceTo(q));
    return best;
  };
}

test('the collisions are boxes and cylinders on every drawn link', () => {
  const d = definition();
  for (const link of d.links) {
    if (!link.visual) { assert.ok(!link.collisions, link.name); continue; }
    assert.ok(link.collisions.length > 0, link.name);
    assert.ok(link.collisions.every(c => ['box', 'cylinder'].includes(c.kind)), link.name);
  }
  assert.deepEqual(d.links.filter(l => l.visual).map(l => l.name), ['mount', 'left_finger', 'right_finger']);
  // the body's slabs follow one another from the flange to the nose's top
  assert.equal(BODY_SLABS[0][0], 0); assert.equal(BODY_SLABS.at(-1)[1], SLOT.top);
  assert.ok(BODY_SLABS.every(([z0, z1], k) => z1 > z0 && (k === 0 || z0 === BODY_SLABS[k - 1][1])));
});

test('what is drawn of a link stands inside what collides for it, and what collides stands close about the picture', () => {
  // The picture stands out of its shapes by at most 0.6 mm on the body (the squarer half's shoulders) and 0.9 mm on a
  // finger (its neck where it leans over the other finger's foot); the shapes stand out of the picture by at most
  // 5.5 mm on the body (the slabs' steps where the nose draws in) and 4.3 mm on a finger (the blade's rounded back,
  // the steps down its taper).
  const d = definition(), s = referenceScene(d);
  for (const [name, out, about] of [['mount', 0.0008, 0.0058], ['left_finger', 0.0011, 0.0045]]) {
    const link = d.links.find(l => l.name === name), shapes = placed(s, link), picture = meshes(s, name).flatMap(mesh => surface(mesh));
    let worst = 0;
    for (const p of picture) worst = Math.max(worst, Math.min(...shapes.map(shape => outside(shape, p))));
    assert.ok(worst < out, `${name}: the picture stands ${(worst * 1000).toFixed(2)} mm outside`);
    // the other way: points on the shapes that no other shape of the link holds, against the picture's surface
    const nearest = nearestIn(picture, 0.004); let far = 0, where = null;
    for (const shape of shapes) for (const p of samples(shape)) {
      if (shapes.some(other => other !== shape && holds(other, p, -1e-4))) continue;      // in another shape, or on a face the two share
      if (name === 'mount' && p.z > SLOT.floor * mm && Math.hypot(p.x, p.y) < hollowAt(Math.atan2(p.y, p.x)) * mm) continue;   // over the hollow, which the shapes fill
      const distance = nearest(p, 0.02);
      if (distance > far) { far = distance; where = p; }
    }
    assert.ok(far < about, `${name}: what collides stands ${(far * 1000).toFixed(2)} mm off the picture at ${where?.toArray().map(v => (v * 1000).toFixed(1))}`);
  }
});

test('through their travel the fingers pass the nose and each other without meeting', () => {
  const d = definition(), s = referenceScene(d), left = d.links.find(l => l.name === 'left_finger'), right = d.links.find(l => l.name === 'right_finger');
  for (let k = 0; k <= 10; k++) {
    const q = SPEC.perFingerMm * mm * k / 10; s.pose({finger_joint: q});
    // what collides for the two fingers never overlaps: shut, the gripping faces touch and no more
    assert.ok(!meet(s, left, right), `the fingers meet at ${(q / mm).toFixed(1)} mm`);
    // nothing drawn of a finger stands in the nose's wall: its foot under the edge, its neck and blade through the opening
    for (const side of SIDES) for (const mesh of meshes(s, `${side}_finger`)) for (const p of surface(mesh, 0.003))
      assert.ok(!inNose(p.x / mm, p.y / mm, p.z / mm), `${side} ${mesh.name} stands in the nose at ${(q / mm).toFixed(1)} mm: (${(p.x / mm).toFixed(1)}, ${(p.y / mm).toFixed(1)}, ${(p.z / mm).toFixed(1)})`);
  }
});
