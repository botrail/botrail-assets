import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {referenceScene, origin} from '@botrail/authoring/reference-model.mjs';
import {definition, calibrationPose, armRotation, armThrough, AXES, CHAIN, FLANGE, MOUNT, SPEC, BODY, SIZE} from './model.mjs';

const deg = Math.PI / 180, mm = 0.001;
const SIDES = ['left', 'right'];
const at = (s, name) => s.links.get(name).getWorldPosition(new THREE.Vector3());
const near = (p, q, tol, what = '') => assert.ok(p.distanceTo(q) < tol, `${what} ${p.toArray().map(v => v.toFixed(6))} vs ${q.toArray().map(v => v.toFixed(6))}`);
/** A point of an arm's frame (mm) in the model's world (m): base_link stands on the mounting plane. */
const world = (side, p) => new THREE.Vector3(...p).applyMatrix4(armRotation(side)).add(new THREE.Vector3(...armThrough(side)))
  .multiplyScalar(mm).add(new THREE.Vector3(0, 0, MOUNT.baseHeight * mm));
const jointsOf = (d, side) => d.joints.filter(j => j.type === 'revolute' && j.name.startsWith(side));

test('fourteen commanded axes in the maker\'s order, with the datasheet\'s ranges and speeds', () => {
  const d = definition(), moving = d.joints.filter(j => j.type !== 'fixed');
  assert.equal(moving.length, 14);
  for (const side of SIDES) {
    const joints = jointsOf(d, side);
    assert.deepEqual(joints.map(j => j.name), [1, 2, 7, 3, 4, 5, 6].map(k => `${side}_joint_${k}`));
    joints.forEach((j, i) => {
      assert.ok(Math.abs(j.limit.lower - AXES[i].lower * deg) < 1e-12 && Math.abs(j.limit.upper - AXES[i].upper * deg) < 1e-12, j.name);
      assert.ok(Math.abs(j.limit.velocity - AXES[i].speed * deg) < 1e-12, j.name);
      assert.ok(!j.mimic && !('effort' in j.limit));
    });
    // each link hangs off the one before it: one chain per arm
    joints.forEach((j, i) => assert.equal(j.parent, i ? joints[i - 1].child : `${side}_arm_base`));
  }
  assert.deepEqual(AXES.map(a => [a.lower, a.upper, a.speed]), [[-168.5, 168.5, 180], [-143.5, 43.5, 180], [-168.5, 168.5, 180],
    [-123.5, 80, 180], [-290, 290, 400], [-88, 138, 400], [-229, 229, 400]]);
  assert.ok(d.links.every(l => !l.inertial));          // 38 kg is published for the robot, nothing per link
});

test('zero pose: the link frames and joint axes of the published kinematic parameters, in each arm\'s frame', () => {
  const d = definition(), s = referenceScene(d);
  const dir = {x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1]};
  for (const side of SIDES) {
    const R = armRotation(side), joints = jointsOf(d, side);
    CHAIN.forEach(({link, axis, origin: o}, i) => {
      near(at(s, `${side}_link_${link}`), world(side, o), 1e-9, `${side} link ${link}`);
      // the joint's axis in the world is the arm frame's x, y or z
      const drawn = new THREE.Vector3(...joints[i].axis).transformDirection(s.links.get(`${side}_link_${link}`).matrixWorld);
      near(drawn, new THREE.Vector3(...dir[axis]).applyMatrix4(R), 1e-9, `${side} axis ${AXES[i].axis}`);
    });
    near(at(s, `${side}_flange`), world(side, FLANGE), 1e-9, `${side} flange`);
    near(at(s, `${side}_tool0`), world(side, FLANGE), 1e-9, `${side} tool0`);
    // tool0: +Z out of the flange along the arm's x, +X against the arm's z (the paper's R(ey, 90 deg))
    const m = s.links.get(`${side}_tool0`).matrixWorld;
    near(new THREE.Vector3(0, 0, 1).transformDirection(m), new THREE.Vector3(1, 0, 0).applyMatrix4(R), 1e-9, 'tool z');
    near(new THREE.Vector3(1, 0, 0).transformDirection(m), new THREE.Vector3(0, 0, -1).applyMatrix4(R), 1e-9, 'tool x');
  }
  // what the offsets say: -30 and +30 put the third axis of the chain back on the first one's line, the
  // fourth sits 40.5 off it and 251.5 on, the fifth 40.5 further, the sixth 265 along and 27 under the
  // line of the fifth and seventh, the flange 36 beyond
  const o = CHAIN.map(c => c.origin), sub = (a, b) => a.map((v, k) => v - b[k]);
  assert.deepEqual([sub(o[1], o[0]), sub(o[2], o[1]), sub(o[3], o[2]), sub(o[4], o[3]), sub(o[5], o[4]), sub(o[6], o[5]), sub(FLANGE, o[6])],
    [[-30, 0, 100], [30, 0, 0], [40.5, 0, 251.5], [0, 0, 40.5], [265, 0, -27], [0, 0, 27], [36, 0, 0]]);
});

test('the arms stand where the maker\'s base frame puts them: 60 deg forward, 20 deg out, mirrored', () => {
  const s = referenceScene(definition());
  for (const side of SIDES) {
    const sign = side === 'left' ? 1 : -1, first = new THREE.Vector3(0, 0, 1).applyMatrix4(armRotation(side));
    near(first, new THREE.Vector3(Math.cos(20 * deg) * Math.sin(60 * deg), sign * Math.sin(20 * deg), Math.cos(20 * deg) * Math.cos(60 * deg)), 1e-12, 'first axis');
    near(at(s, `${side}_arm_base`), new THREE.Vector3(0.05355, sign * 0.0725, 0.41492 + 0.1), 1e-9, 'arm base');
  }
  // the maker's base frame is 100 above the mounting plane the model stands on
  near(at(s, 'base'), new THREE.Vector3(0, 0, 0.1), 1e-12, 'base');
  // one arm twice: every frame of the right arm is the left one's mirrored in y
  const mirror = v => new THREE.Vector3(v.x, -v.y, v.z);
  s.pose({left_joint_1: 0.4, left_joint_2: -1.1, left_joint_7: 0.7, left_joint_3: 0.5, left_joint_4: -2, left_joint_5: 1.2, left_joint_6: 3,
    right_joint_1: -0.4, right_joint_2: -1.1, right_joint_7: -0.7, right_joint_3: 0.5, right_joint_4: 2, right_joint_5: 1.2, right_joint_6: -3});
  for (const name of ['link_1', 'link_3', 'link_5', 'link_7', 'flange'])
    near(at(s, `right_${name}`), mirror(at(s, `left_${name}`)), 1e-9, name);
});

test('reach 559 mm: from the shoulder, 100 up the first axis, to the wrist centre on the forearm\'s axis', () => {
  const s = referenceScene(definition());
  let reach = 0;
  for (let q2 = AXES[1].lower; q2 <= AXES[1].upper; q2 += 0.5) for (let q3 = AXES[3].lower; q3 <= AXES[3].upper; q3 += 0.5) {
    s.pose({left_joint_2: q2 * deg, left_joint_3: q3 * deg});
    const shoulder = s.links.get('left_link_1').localToWorld(new THREE.Vector3(0, 0, 0.1));
    const wrist = s.links.get('left_link_5').localToWorld(new THREE.Vector3(0.265, 0, 0));
    reach = Math.max(reach, shoulder.distanceTo(wrist));
  }
  assert.ok(Math.abs(reach * 1000 - SPEC.reachMm) < 0.5, `reach ${(reach * 1000).toFixed(2)} mm`);
});

test('the body is drawn to the published 399 x 496 x 571 mm, the toes 134 ahead of the block', () => {
  const s = referenceScene(definition()), box = new THREE.Box3().setFromObject(s.links.get('base_link').children[0], true);   // by its vertices
  const close = (v, w, tol = 0.6) => assert.ok(Math.abs(v * 1000 - w) < tol, `${(v * 1000).toFixed(2)} vs ${w}`);
  close(box.max.x - box.min.x, SPEC.baseMm[1]); close(box.max.y - box.min.y, SPEC.baseMm[0]); close(box.max.z - box.min.z, SPEC.heightMm);
  close(box.min.z, 0); close(box.min.x, BODY.rear); close(box.max.x, BODY.front);
  assert.ok(Math.abs(BODY.front - BODY.block.front - SPEC.toesMm[1]) < 1);      // both in mm
  // the mesh's own frame is base_link: the mounting plane is its z = 0
  assert.equal(MOUNT.baseHeight, -BODY.bottom);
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
function samples(shape, step = 0.012) {
  const out = [new THREE.Vector3()];
  if (shape.kind === 'sphere') {
    const rings = Math.max(6, Math.ceil(Math.PI * shape.radius / step));
    for (let i = 0; i <= rings; i++) {
      const polar = Math.PI * i / rings, around = Math.max(1, Math.ceil(2 * Math.PI * shape.radius * Math.sin(polar) / step));
      for (let j = 0; j < around; j++) out.push(new THREE.Vector3().setFromSphericalCoords(shape.radius, polar, 2 * Math.PI * j / around));
    }
  } else if (shape.kind === 'box') {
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
  if (shape.kind === 'sphere') return p.length() < shape.radius - slack;
  if (shape.kind === 'box') return shape.size.every((v, k) => Math.abs(p.getComponent(k)) < v / 2 - slack);
  return Math.abs(p.z) < shape.length / 2 - slack && Math.hypot(p.x, p.y) < shape.radius - slack;
}
/** Whether two links' collision shapes meet: a sampled test, good to the sampling step. */
function meet(s, a, b) {
  const A = placed(s, a), B = placed(s, b);
  return A.some(sa => B.some(sb => samples(sa).some(p => holds(sb, p)) || samples(sb).some(p => holds(sa, p))));
}

/** Points on a mesh's faces, in the world, about `step` apart. */
function surface(mesh, step = 0.004) {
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
const meshes = (s, name) => { const out = []; s.links.get(name).children[0].traverse(o => { if (o.isMesh) out.push(o); }); return out; };
/** How far a point stands outside a primitive (0 inside it). */
function outside(shape, point) {
  const q = point.clone().applyMatrix4(shape.inverse);
  if (shape.kind === 'sphere') return Math.max(q.length() - shape.radius, 0);
  if (shape.kind === 'box') return Math.hypot(...shape.size.map((v, k) => Math.max(Math.abs(q.getComponent(k)) - v / 2, 0)));
  return Math.hypot(Math.max(Math.hypot(q.x, q.y) - shape.radius, 0), Math.max(Math.abs(q.z) - shape.length / 2, 0));
}

test('what is drawn of a link stands inside what collides for it', () => {
  // The arms to 3 mm (the covers on the hinges' ends, the seam in the socket); the body to 8 mm — the
  // ridge and the nose between the sockets, where boxes behind the planes of the rims cannot follow it.
  const d = definition(), s = referenceScene(d);
  for (const link of d.links.filter(l => l.visual && !l.name.startsWith('right'))) {
    const shapes = placed(s, link);
    let worst = 0, where = '';
    for (const mesh of meshes(s, link.name)) for (const p of surface(mesh, 0.006)) {
      const far = Math.min(...shapes.map(shape => outside(shape, p)));
      if (far > worst) { worst = far; where = mesh.name; }
    }
    const allowed = link.name === 'base_link' ? 0.008 : 0.0031;
    assert.ok(worst < allowed, `${link.name}: ${where} stands ${(worst * 1000).toFixed(1)} mm outside`);
  }
});

test('as its first axis turns, an arm clears the body: the picture and what collides for it', () => {
  const d = definition(), s = referenceScene(d), body = d.links.find(l => l.name === 'base_link');
  for (const side of SIDES) {
    const first = d.links.find(l => l.name === `${side}_link_1`), frame = s.links.get(`${side}_arm_base`).matrixWorld.clone().invert();
    const bin = z => Math.round(z * 250);                                   // 4 mm slices along the first axis
    const profile = points => { const m = new Map(); for (const p of points) { const q = p.clone().applyMatrix4(frame); m.set(bin(q.z), Math.max(m.get(bin(q.z)) ?? 0, Math.hypot(q.x, q.y))); } return m; };
    const within = (m, p, slack) => { const q = p.clone().applyMatrix4(frame); return m.has(bin(q.z)) && Math.hypot(q.x, q.y) < m.get(bin(q.z)) - slack; };
    // the picture: the collar is a solid of revolution about the axis (what is inside it stays hidden); the rest sweeps
    const collar = profile(meshes(s, first.name).filter(o => o.name === 'collar').flatMap(o => surface(o, 0.002)));
    const sweep = profile(meshes(s, first.name).filter(o => o.name !== 'collar').flatMap(o => surface(o, 0.002)));
    for (const mesh of meshes(s, 'base_link').filter(o => !o.name.startsWith('socket')))
      for (const p of surface(mesh)) assert.ok(!within(sweep, p, 0) || within(collar, p, 0.001), `${side}: the ${mesh.name} stands in the first link's sweep`);
    // what collides: nothing of the body inside what the first link's shapes sweep, with 1 mm to spare
    const turning = profile(placed(s, first).flatMap(shape => samples(shape, 0.003)));
    for (const shape of placed(s, body)) for (const p of samples(shape, 0.004))
      assert.ok(!within(turning, p, -0.001), `${side}: a ${shape.kind} of the body stands in what collides for the first link`);
    // and the shapes themselves never meet over the axis's travel
    const joint = jointsOf(d, side)[0];
    for (let k = 0; k <= 16; k++) {
      s.pose({[joint.name]: joint.limit.lower + (joint.limit.upper - joint.limit.lower) * k / 16});
      assert.ok(!meet(s, body, first), `${side}: the body meets the first link at step ${k}`);
    }
    s.pose({});
  }
});

test('the collisions are boxes, cylinders and balls on every drawn link', () => {
  const d = definition();
  for (const link of d.links) {
    if (!link.visual) { assert.ok(!link.collisions, link.name); continue; }
    assert.ok(link.collisions.length > 0, link.name);
    assert.ok(link.collisions.every(c => ['box', 'cylinder', 'sphere'].includes(c.kind)), link.name);
  }
  assert.deepEqual(d.links.filter(l => l.visual).map(l => l.name),
    ['base_link', ...SIDES.flatMap(side => [1, 2, 3, 4, 5, 6, 7].map(k => `${side}_link_${k}`))]);
});

test('the maker\'s calibration posture stands clear: no two links meet but where a joint joins them', () => {
  const d = definition(), s = referenceScene(d), drawn = d.links.filter(l => l.collisions);
  // The body and an arm's first link are not joined: the arm base, a bare frame, stands between them.
  const joined = new Set(d.joints.flatMap(j => [`${j.parent} ${j.child}`, `${j.child} ${j.parent}`]));
  s.pose(calibrationPose());
  let pairs = 0;
  for (const [i, a] of drawn.entries()) for (const b of drawn.slice(i + 1)) {
    if (joined.has(`${a.name} ${b.name}`)) continue;
    pairs++;
    assert.ok(!meet(s, a, b), `${a.name} meets ${b.name} in the calibration posture`);
  }
  assert.equal(pairs, 15 * 14 / 2 - 12);
  // at zero the two flanges stand a few millimetres apart: the arms cannot both be there
  s.pose({});
  assert.ok(at(s, 'left_flange').distanceTo(at(s, 'right_flange')) < 0.02);
  assert.ok(meet(s, d.links.find(l => l.name === 'left_link_7'), d.links.find(l => l.name === 'right_link_7')));
});

test('from the calibration position the folded arms have room: 4 deg on axis 2, 5 on axis 7, 12 on axis 3', () => {
  // Measured on the maker's CAD the folded arm touches the body some 7, 12 and 35 deg from that position.
  // Boxes and cylinders about the picture give part of that away; this much they keep.
  const d = definition(), s = referenceScene(d), body = d.links.find(l => l.name === 'base_link'), calibration = calibrationPose();
  for (const [axis, by] of [[2, -4], [7, 5], [3, 12]]) {
    const pose = {...calibration};
    // axis 7 further the way it is folded: + on the left arm, - on the right
    for (const side of SIDES) pose[`${side}_joint_${axis}`] += (axis === 7 && side === 'right' ? -by : by) * deg;
    s.pose(pose);
    for (const link of d.links.filter(l => l.collisions && l !== body))
      assert.ok(!meet(s, body, link), `axis ${axis} moved ${by} deg from the calibration position: the body meets ${link.name}`);
  }
});

test('within the travel of the two joints between them, links two apart on an arm never meet', () => {
  // The halves of a hinge keep to their sides and a sleeve ends before the next joint's drum, so what a
  // joint does not join it does not strike either — whatever the two joints between do.
  const d = definition(), s = referenceScene(d), link = k => d.links.find(l => l.name === `left_link_${k}`);
  const joints = jointsOf(d, 'left'), grid = (j, n) => Array.from({length: n + 1}, (_, k) => j.limit.lower + (j.limit.upper - j.limit.lower) * k / n);
  for (let k = 1; k <= 5; k++) {
    const [ja, jb] = [joints[k], joints[k + 1]];           // the joints into links k+1 and k+2
    for (const qa of grid(ja, 12)) for (const qb of grid(jb, 12)) {
      s.pose({[ja.name]: qa, [jb.name]: qb});
      assert.ok(!meet(s, link(k), link(k + 2)), `link ${k} meets link ${k + 2} at ${ja.name} ${(qa / deg).toFixed(1)}, ${jb.name} ${(qb / deg).toFixed(1)}`);
    }
  }
});

test('the hinges\' halves and the sleeves are where the sizes say', () => {
  // the two halves of each hinge share one axis, split on a plane; the flange is 63 across
  assert.ok(SIZE.shoulderSpan[0] < SIZE.shoulderSplit && SIZE.shoulderSplit < SIZE.shoulderSpan[1]);
  assert.ok(SIZE.elbowSpan[0] < SIZE.elbowWaistFrom && SIZE.elbowWaistFrom < SIZE.elbowSplit && SIZE.elbowSplit < SIZE.elbowSpan[1]);
  assert.ok(SIZE.wristSpan[0] < SIZE.wristCapFrom && SIZE.wristCapFrom < SIZE.wristSplit && SIZE.wristSplit < SIZE.wristSpan[1]);
  assert.equal(2 * SIZE.flange, 63);
  // the flange turns inside the plane where the wrist's halves meet: clear of the ear and its plate beyond it
  assert.ok(SIZE.flange < SIZE.wristSplit);
  // each half keeps its radius some way out and is drawn in from there to its end; the ear from the plate on
  for (const [span, taper, radius] of [[SIZE.shoulderSpan, SIZE.shoulderTaper, SIZE.shoulder], [SIZE.elbowSpan, SIZE.elbowTaper, SIZE.elbow]])
    assert.ok(taper[0] > 0 && taper[0] < Math.min(-span[0], span[1]) && taper[1] < radius);
  assert.ok(SIZE.earTaper[0] === SIZE.wristSplit && SIZE.earTaper[1] < SIZE.ear);
  // the wrist's cone narrows all the way to the end
  assert.ok(SIZE.wristCone.every(([y, r], k) => k === 0 || (y < SIZE.wristCone[k - 1][0] && r < SIZE.wristCone[k - 1][1])));
  assert.equal(SIZE.wristCone.at(-1)[0], SIZE.wristSpan[0]);
  // the sleeves follow one another along their axes, each roll joint between two of them
  assert.equal(SIZE.upper.span[1], SIZE.upperTop.span[0]);
  assert.equal(SIZE.forearm.span[1], SIZE.forearmTip.span[0]);
  for (const sleeve of [SIZE.upper, SIZE.upperTop, SIZE.forearm, SIZE.forearmTip]) {
    assert.ok(sleeve.span[0] < sleeve.span[1]);
    assert.deepEqual([sleeve.radii[0][0], sleeve.radii.at(-1)[0]], [0, 1]);
    assert.ok(sleeve.radii.every(([t, r], k) => r > 30 && r < 60 && (k === 0 || t > sleeve.radii[k - 1][0])));
  }
  // the forearm ends short of what the wrist's housing sweeps about the wrist's axis
  assert.ok(CHAIN[5].origin[0] - SIZE.forearmTip.span[1] > 73);
  const d = definition(), flange = d.links.find(l => l.name === 'left_link_7').collisions[0];
  assert.ok(Math.abs(flange.radius - 0.0315) < 1e-9 && Math.abs(flange.length - (FLANGE[0] - SIZE.flangeStart) * mm) < 1e-9);
});
