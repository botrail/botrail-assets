import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {referenceScene} from '@botrail/authoring/reference-model.mjs';
import {definition,dimensions,layout} from './model.mjs';

const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<=tol,`${a} != ${b}`);
const at=(s,link)=>s.links.get(link).getWorldPosition(new THREE.Vector3());
/** A link's own meshes (its picture is its group's first child; the links it carries hang beside it). */
function meshes(s,link){
  const out=[];
  s.links.get(link).children[0].traverse(o=>{if(o.isMesh)out.push(o);});
  return out;
}
/** The bounds of the meshes of `link` whose names start with `prefix` (or are `prefix`, when `exact`). */
function part(s,link,prefix='',exact=false){
  const b=new THREE.Box3();
  for(const o of meshes(s,link))if(exact?o.name===prefix:o.name.startsWith(prefix))b.expandByObject(o);
  assert.ok(!b.isEmpty(),`${link} has no ${prefix}`);
  return b;
}
const box=(x,y,z)=>new THREE.Box3(new THREE.Vector3(x[0],y[0],z[0]).divideScalar(1000),new THREE.Vector3(x[1],y[1],z[1]).divideScalar(1000));
/** `b` stands inside `e` grown by `[low, high]` millimetres on each axis. */
function inside(b,e,{x=[0,0],y=[0,0],z=[0,0]}={},what=''){
  const t=1e-9,g=[x,y,z];
  for(const [i,k] of ['x','y','z'].entries())
    assert.ok(b.min[k]>=e.min[k]-g[i][0]/1000-t&&b.max[k]<=e.max[k]+g[i][1]/1000+t,
      `${what} stands out along ${k}: ${b.min[k]} … ${b.max[k]} of ${e.min[k]} … ${e.max[k]}`);
}

test('the machine is the published 9059 mm long: 3609 from the die-mounting face to the injection end, 5450 beyond it',()=>{
  const s=referenceScene(definition()),d=dimensions;
  const all=new THREE.Box3().setFromObject(s.root);
  near(all.min.x,-3.609);near(all.max.x,5.450);near(all.max.x-all.min.x,d.B/1000);near(all.min.z,0);
  // Nothing moves out of that length: the door opens toward the far end and stops short of it.
  s.pose({clamp:1.31,eject:0.125,shot:0.75,door:2.375});
  const moved=new THREE.Box3().setFromObject(s.root);
  near(moved.min.x,-3.609);near(moved.max.x,5.450);
});

test('the accumulator stands to 4135 mm, the shot centre 1400 mm over the floor and 250 mm under the machine centre',()=>{
  const s=referenceScene(definition()),L=layout();
  near(new THREE.Box3().setFromObject(s.root).max.z,4.135);
  near(part(s,'body','accumulator_').max.z,4.135);
  near(at(s,'plunger').z,1.400);near(at(s,'moving_platen').z,1.650);near(L.centre,1650);
  near(at(s,'moving_platen').z-at(s,'plunger').z,0.250);
  // The shot cylinder lies on the same line as the sleeve.
  const barrel=part(s,'body','shot_barrel',true),sleeve=part(s,'body','sleeve_rear');
  near((barrel.min.z+barrel.max.z)/2,1.400);near((sleeve.min.z+sleeve.max.z)/2,1.400);near((sleeve.min.y+sleeve.max.y)/2,0);
});

test('the helper-side cover stands 1372 mm from the machine centre; the control panel 906 mm, 1600 x 540, 3850 from the die face',()=>{
  const s=referenceScene(definition());
  const all=new THREE.Box3().setFromObject(s.root);
  near(part(s,'body','helper_cover_').max.y,1.372);near(all.max.y,1.372);
  const cabinet=part(s,'body','cabinet',true).union(part(s,'body','cabinet_duct',true));
  near(cabinet.max.y,-0.906);near(cabinet.min.y,-0.906-0.540);
  near(cabinet.min.x,3.850);near(cabinet.max.x-cabinet.min.x,1.600);
  // H + the panel's length is the far end: B - C.
  near(cabinet.max.x,(dimensions.B-dimensions.C)/1000);
});

test('the platens: fixed 1485 x 1440.5 on feet 194.5 deep, moving 1452 x 1400 on shoes 60 deep, both about the machine centre',()=>{
  const s=referenceScene(definition());
  const fixed=part(s,'body','fixed_platen',true).union(part(s,'body','fixed_face_'));
  near(fixed.max.y-fixed.min.y,1.485);near(fixed.max.z-fixed.min.z,1.4405);near((fixed.min.z+fixed.max.z)/2,1.650);
  near(fixed.max.x,0);near(fixed.min.x,-0.250);near(fixed.max.z,2.37025);
  near(fixed.min.z-part(s,'body','fixed_foot_').min.z,0.1945);
  const moving=new THREE.Box3();
  for(const o of meshes(s,'moving_platen'))if(/^(face_|platen$|rim_|hub$|web_)/.test(o.name))moving.expandByObject(o);
  near(moving.max.y-moving.min.y,1.452);near(moving.max.z-moving.min.z,1.400);near((moving.min.z+moving.max.z)/2,1.650);
  near(moving.min.x,0.400);near(moving.max.x-moving.min.x,0.515);
  near(moving.min.z-part(s,'moving_platen','shoe_').min.z,0.060);
  // The shoes ride the ways.
  near(part(s,'moving_platen','shoe_').min.z,part(s,'body','way_plate_').max.z);
});

test('four tie bars 180 mm across stand 1111 mm apart, 931 mm between them',()=>{
  const s=referenceScene(definition()),bars={};
  for(const tag of ['ul','ur','ll','lr']){
    const b=part(s,'body',`tie_bar_${tag}`,true);
    near(b.max.y-b.min.y,0.180);near(b.max.z-b.min.z,0.180);near(b.min.x,-0.470);near(b.max.x,2.925);
    bars[tag]=b.getCenter(new THREE.Vector3());
  }
  near(bars.ul.y-bars.ur.y,1.111);near(bars.ul.z-bars.ll.z,1.111);near(bars.ll.y-bars.lr.y,1.111);near(bars.ur.z-bars.lr.z,1.111);
  near(bars.ul.y-bars.ur.y-0.180,0.931);
  near((bars.ul.z+bars.ll.z)/2,1.650);near((bars.ul.y+bars.ur.y)/2,0);
  assert.ok(bars.ul.y>0&&bars.ur.y<0&&bars.ul.z>bars.ll.z,'ul is the upper bar on the helper side');
});

test('T-slots stand 300 mm either side of the centre and 100 / 300 mm above and below it, on both platens',()=>{
  const s=referenceScene(definition()),throat=dimensions.slot.throat/1000;
  for(const [link,prefix] of [['body','fixed_face'],['moving_platen','face']])for(const side of ['helper','operator']){
    const sign=side==='helper'?1:-1,lands=[0,1,2,3,4].map(i=>part(s,link,`${prefix}_land_${side}_${i}`,true));
    // The level slots: the gaps between the lands.
    const lines=lands.slice(1).map((b,i)=>[(lands[i].max.z+b.min.z)/2-1.650,b.min.z-lands[i].max.z]);
    assert.deepEqual(lines.map(([z])=>Number(z.toFixed(6))),[-0.3,-0.1,0.1,0.3]);
    for(const [,gap] of lines)near(gap,throat);
    // The upright slot: between the lands and the middle's lip.
    const lip=part(s,link,`${prefix}_lip_${side}`,true),inner=sign>0?lip.max.y:lip.min.y,outer=sign>0?lands[0].min.y:lands[0].max.y;
    near((inner+outer)/2,sign*0.300);near(Math.abs(outer-inner),throat);
  }
});

test('clamp: 0 with the faces the least die (400 mm) apart, up to the thickest die (950 mm) opened by the 760 mm die stroke',()=>{
  const d=definition(),s=referenceScene(d),L=layout(),j=d.joints.find(q=>q.name==='clamp');
  assert.equal(j.type,'prismatic');assert.deepEqual(j.axis,[1,0,0]);assert.equal(j.parent,'body');assert.equal(j.child,'moving_platen');
  assert.equal(j.limit.lower,0);near(j.limit.upper,0.950+0.760-0.400);
  const face=()=>at(s,'moving_platen').x-part(s,'body','fixed_face_').max.x;
  near(face(),0.400);near(at(s,'moving_platen').y,0);
  s.pose({clamp:0.760});near(face(),0.400+0.760);
  // Full back, the platen stops short of the toggle end, and what it carries behind it stands in the covers' mouth.
  s.pose({clamp:j.limit.upper,eject:0});near(face(),0.950+0.760);
  const platen=part(s,'moving_platen','rim_'),q=dimensions.toggle.mouth;
  near(L.housing/1000-platen.max.x,0.100);
  for(const link of ['moving_platen','ejector'])for(const o of meshes(s,link)){
    const b=new THREE.Box3().setFromObject(o);
    if(b.max.x<=L.housing/1000-0.02)continue;                                   // the collars on the front stand 20 mm out
    assert.ok(b.max.x<dimensions.toggle.linkHousing/1000&&Math.abs(b.min.y)<=q.y/1000&&Math.abs(b.max.y)<=q.y/1000
      &&b.min.z>=q.z[0]/1000&&b.max.z<=q.z[1]/1000,`${link}/${o.name} does not pass the mouth`);
  }
  // ... and short of what stands in it — but for the link bars, which run on beside it (the next test).
  const back=new THREE.Box3();
  for(const link of ['moving_platen','ejector'])for(const o of meshes(s,link))if(!o.name.startsWith('link_bar_'))back.expandByObject(o);
  assert.ok(back.max.x<part(s,'body','toggle_guide_rod_').min.x);
});

test('the toggle\'s links are four bars 140 x 70 mm running 1480 mm from the lugs\' pins into the covers\' mouth: a picture only, outside the collision envelope',()=>{
  const d=definition(),s=referenceScene(d),L=layout(),D=dimensions,q=D.toggle.mouth;
  const tags=['lower_helper','lower_operator','upper_helper','upper_operator'];
  const named=prefix=>meshes(s,'moving_platen').filter(o=>o.name.startsWith(prefix));
  assert.deepEqual(named('link_bar_').map(o=>o.name).sort(),tags.map(tag=>`link_bar_${tag}`));
  assert.deepEqual(named('link_eye_').map(o=>o.name).sort(),tags.map(tag=>`link_eye_${tag}`));
  const ties=['ul','ur','ll','lr'].map(tag=>part(s,'body',`tie_bar_${tag}`,true)),radius=L.bar/2000;
  const inner=Math.min(...ties.map(t=>Math.min(Math.abs(t.min.y),Math.abs(t.max.y))));              // the tie bars' inner faces: 465.5
  const lines=ties.map(t=>(t.min.z+t.max.z)/2);                                                     // their centre lines: 1094.5, 2205.5
  const posts=named('ejector_post_').map(o=>new THREE.Box3().setFromObject(o)),gaps=[];
  assert.equal(posts.length,4);
  for(const tag of tags){
    const bar=part(s,'moving_platen',`link_bar_${tag}`,true),eye=part(s,'moving_platen',`link_eye_${tag}`,true);
    const axis=part(s,'moving_platen',`lug_pin_${tag}`,true).getCenter(new THREE.Vector3());
    // The section and the length: 70 wide, 140 deep, 1480 from the pin's axis.
    near(bar.max.y-bar.min.y,0.070);near(bar.max.z-bar.min.z,0.140);near(bar.max.x-bar.min.x,1.480);
    near(bar.min.x,axis.x);near((bar.min.y+bar.max.y)/2,axis.y);near((bar.min.z+bar.max.z)/2,axis.z);
    // Its eye turns on the lug's pin, between the lug's two plates.
    const centre=eye.getCenter(new THREE.Vector3());
    near(centre.x,axis.x);near(centre.y,axis.y);near(centre.z,axis.z);
    assert.ok(part(s,'moving_platen',`lug_${tag}_0`,true).max.y<eye.min.y&&eye.max.y<part(s,'moving_platen',`lug_${tag}_1`,true).min.y);
    // Inside the tie bars' cage: between their inner faces and their centre lines, 140 mm from the nearest.
    assert.ok(Math.abs(bar.min.y)<inner&&Math.abs(bar.max.y)<inner,`${tag} stands outside the tie bars`);
    assert.ok(bar.min.z>Math.min(...lines)&&bar.max.z<Math.max(...lines),`${tag} stands over or under the tie bars`);
    for(const t of ties){
      const c=t.getCenter(new THREE.Vector3());
      const gap=Math.hypot(Math.max(bar.min.y-c.y,0,c.y-bar.max.y),Math.max(bar.min.z-c.z,0,c.z-bar.max.z))-radius;
      assert.ok(gap>=0.100,`${tag} passes a tie bar at ${gap}`);gaps.push(gap);
    }
    // ... and clear of the posts the ejector plate rides, which stand on the platen beside it.
    for(const post of posts)assert.ok(!post.intersectsBox(bar)&&!post.intersectsBox(eye),`${tag} meets an ejector post`);
  }
  near(Math.min(...gaps),0.140,1e-3);
  // Declared trim: the platen's collision stays the envelope's one box, and the bars stand 1585 mm out behind it.
  const collisions=d.links.find(l=>l.name==='moving_platen').collisions;
  assert.equal(collisions.length,1);assert.deepEqual(collisions[0].size,[0.515,1.452,1.4]);
  near(part(s,'moving_platen','link_bar_').max.x-L.envelope.moving_platen.x[1]/1000,1.585);
  // At every die height the bars' ends stand in the covers' mouth — past the front's sheet, short of the link
  // housing, inside the opening — and the links meet nothing that stands still, nor the ejector as it comes out.
  const front=part(s,'body','toggle_front_').max.x,housing=part(s,'body','toggle_link_housing',true).min.x;
  const limit=d.joints.find(j=>j.name==='clamp').limit.upper,reach=[];
  for(const clamp of [0,0.25,0.5,0.76,1.0,1.2,limit])for(const eject of [0,D.ejectorStroke/1000]){
    s.pose({clamp,eject});
    const others=[...meshes(s,'body').map(o=>[o.name,new THREE.Box3().setFromObject(o)]),
      ...meshes(s,'ejector').map(o=>[`the ejector's ${o.name}`,new THREE.Box3().setFromObject(o)])];
    for(const o of named('link_')){
      const b=new THREE.Box3().setFromObject(o);
      for(const [name,other] of others)assert.ok(!other.intersectsBox(b),`${o.name} at clamp ${clamp}, eject ${eject} meets ${name}`);
      if(!o.name.startsWith('link_bar_'))continue;
      assert.ok(b.max.x>front&&b.max.x<housing,`${o.name} at clamp ${clamp} ends at ${b.max.x}`);
      assert.ok(Math.abs(b.min.y)<q.y/1000&&Math.abs(b.max.y)<q.y/1000&&b.min.z>q.z[0]/1000&&b.max.z<q.z[1]/1000,
        `${o.name} does not pass the mouth`);
      reach.push(b.max.x);
    }
  }
  // 155 mm into the mouth with the least die shut; 90 mm short of the link housing with the thickest die open,
  // and by then the whole bar is under the covers.
  near(Math.min(...reach)-front,0.155);near(housing-Math.max(...reach),0.090);
  assert.ok(part(s,'moving_platen','link_bar_').min.x>=L.housing/1000);
});

test('eject: 125 mm toward the die, the plate 646 mm behind the face at rest and short of the platen at the end',()=>{
  const d=definition(),s=referenceScene(d),j=d.joints.find(q=>q.name==='eject');
  assert.equal(j.type,'prismatic');assert.deepEqual(j.axis,[-1,0,0]);assert.equal(j.parent,'moving_platen');assert.equal(j.child,'ejector');
  assert.equal(j.limit.lower,0);near(j.limit.upper,0.125);
  assert.deepEqual(at(s,'ejector').toArray(),at(s,'moving_platen').toArray());
  near(part(s,'ejector','rod_').min.x,0.400);                                   // the rods' ends in the face
  near(part(s,'ejector','plate',true).min.x-0.400,0.646);
  // Its collision is the rods' ends — what comes out of the face — and not the plate behind the platen.
  const shapes=d.links.find(l=>l.name==='ejector').collisions,rods=part(s,'ejector','rod_');
  assert.equal(shapes.length,1);assert.equal(shapes[0].kind,'box');
  const middle=rods.getCenter(new THREE.Vector3()).sub(at(s,'ejector')),size=rods.getSize(new THREE.Vector3());
  shapes[0].size.forEach((v,i)=>near(v,size.getComponent(i)));shapes[0].xyz.forEach((v,i)=>near(v,middle.getComponent(i)));
  for(const [y,z] of dimensions.ejector.rods)assert.ok(Math.abs(y)<dimensions.slotLines.upright-dimensions.slot.head/2-dimensions.ejectorHole/2&&Math.abs(z)<700);
  s.pose({eject:0.125});
  near(part(s,'ejector','rod_').min.x,0.275);
  const back=part(s,'moving_platen','rim_').max.x;
  assert.ok(part(s,'ejector','plate',true).min.x>back&&part(s,'ejector','plate',true).min.x-back<0.02);
  // It rides with the platen.
  s.pose({clamp:0.5,eject:0.125});near(part(s,'ejector','rod_').min.x,0.775);
});

test('shot: a 90 mm tip 750 mm from rest behind the pour hole to 355 mm past the die-mounting face',()=>{
  const d=definition(),s=referenceScene(d),j=d.joints.find(q=>q.name==='shot'),p=dimensions.pour;
  assert.equal(j.type,'prismatic');assert.deepEqual(j.axis,[1,0,0]);assert.equal(j.parent,'body');assert.equal(j.child,'plunger');
  assert.equal(j.limit.lower,0);near(j.limit.upper,0.750);near(j.limit.velocity,7.0);
  assert.deepEqual(at(s,'plunger').toArray().map(v=>Number(v.toFixed(9))),[-0.395,0,1.4]);
  const tip=part(s,'plunger','tip',true);
  near(tip.max.x,-0.395);near(tip.max.y-tip.min.y,0.090);near(tip.max.z-tip.min.z,0.090);
  assert.ok(dimensions.tips.includes(dimensions.tip));
  // At rest the tip stands just behind the pour hole, inside the sleeve; the hole is 60 mm in front of it.
  assert.ok(tip.max.x<=p.x[0]/1000&&tip.min.x>=part(s,'body','sleeve_rear').min.x);
  near((p.x[0]+p.x[1])/2000-tip.max.x,0.060);
  const hole=part(s,'body','sleeve_pour');
  near(hole.min.x,p.x[0]/1000);near(hole.max.x,p.x[1]/1000);
  assert.ok(hole.max.z<part(s,'body','sleeve_rear').max.z,'open on top');
  near(part(s,'body','sleeve_rear').max.z,1.400+dimensions.env.sleeve.radius/1000);
  // The sleeve: 150 mm outside, the tip's bore, from behind the pour hole to the die-mounting face.
  const sleeve=part(s,'body','sleeve_front');
  near(sleeve.max.z-sleeve.min.z,0.150);near(part(s,'body','sleeve_flange').max.x,0);
  s.pose({shot:0.750});
  near(part(s,'plunger','tip',true).max.x,0.355);
  // The coupling never reaches the sleeve, and the cylinder's rod never leaves its gland.
  assert.ok(part(s,'plunger','coupling',true).max.x<part(s,'body','sleeve_rear').min.x);
  assert.ok(part(s,'plunger','piston_rod',true).min.x<part(s,'body','shot_gland').min.x);
  s.pose({});
  assert.ok(part(s,'plunger','coupling',true).min.x>part(s,'body','shot_gland').max.x);
  assert.ok(part(s,'plunger','piston_rod',true).min.x>part(s,'body','shot_barrel',true).min.x);
});

test('door: the operator-side leaf slides 2375 mm toward the toggle end, behind the control panel',()=>{
  const d=definition(),s=referenceScene(d),L=layout(),j=d.joints.find(q=>q.name==='door');
  assert.equal(j.type,'prismatic');assert.deepEqual(j.axis,[1,0,0]);assert.equal(j.parent,'body');assert.equal(j.child,'door');
  assert.equal(j.limit.lower,0);near(j.limit.upper,2.375);
  // The frame is the leaf's centre, shut: where the cell's envelope stands it.
  assert.deepEqual(at(s,'door').toArray().map(v=>Number(v.toFixed(9))),[1.0875,-0.946,1.59]);
  const leaf=()=>{const b=new THREE.Box3();for(const o of meshes(s,'door'))if(!o.name.startsWith('handle'))b.expandByObject(o);return b;};
  let b=leaf();
  near(b.min.x,-0.150);near(b.max.x,2.325);near(b.min.y,-0.966);near(b.max.y,-0.926);near(b.min.z,0.730);near(b.max.z,2.450);
  assert.deepEqual(b.getCenter(new THREE.Vector3()).toArray().map(v=>Number(v.toFixed(9))),[1.0875,-0.946,1.59]);
  assert.ok(b.max.y<-dimensions.movingPlaten[0]/2000,'on the operator side');
  // All the way, it touches nothing that stands still: the cabinet has a pocket for it.
  for(const q of [0,0.6,1.2,1.8,2.375]){
    s.pose({door:q});b=leaf();near(b.min.x,-0.150+q);
    const still=meshes(s,'body').map(o=>[o.name,new THREE.Box3().setFromObject(o)]);
    for(const o of meshes(s,'door')){
      const mine=new THREE.Box3().setFromObject(o);
      for(const [name,b] of still)assert.ok(!b.intersectsBox(mine),`the door's ${o.name} at ${q} meets ${name}`);
    }
  }
  near(b.max.x,4.700);
  // Its rails run its whole way.
  for(const rail of ['door_rail_top','door_rail_bottom']){
    const r=part(s,'body',rail,true);near(r.min.x,-0.150);near(r.max.x,4.700);
  }
  assert.ok(L.travel===2375);
});

test('the picture stands inside the envelope the cell checks, but for trim',()=>{
  const s=referenceScene(definition()),L=layout(),E=L.envelope,d=dimensions,env=e=>box(e.x,e.y,e.z);
  const round=(x,y,z,r)=>box(x,[y-r,y+r],[z-r,z+r]);
  const bars=Object.fromEntries(L.bars.map(b=>[b.tag,round(E.tie_bar.x,b.y,b.z,E.tie_bar.radius)]));
  const a=E.accumulator,bt=d.env.bed[1],run=[L.leaf.x[0],L.leaf.x[1]+L.travel];
  const rules=[
    ['bed_',()=>env(E.bed),{}],
    ['toggle_base_',()=>env(E.toggle),{}],
    // The ways stand 160 mm over the bed, under the lower tie bars: the moving platen's shoe is that much shorter than the fixed one's foot.
    ['way_',()=>env(E.bed),{z:[0,L.shoe-bt]}],
    ['fixed_',()=>env(E.fixed_platen),{x:[22,14]}],                             // the sleeve's retainer behind, the tie bars' collars in front
    ['tie_bar_',o=>bars[o.name.slice(-2)],{}],
    ['tie_nut_',o=>bars[o.name.slice(-2)],{y:[70,70],z:[70,70]}],
    // The sleeve runs on through the platen to its face; outside the platen it keeps to its 150 mm but for the pour hole's rim.
    ['sleeve_',o=>o.name==='sleeve_flange'?env(E.fixed_platen):round([E.sleeve.x[0],0],0,d.E,E.sleeve.radius),{z:[0,15]}],
    ['shot_',()=>env(E.injection),{}],
    ['accumulator_',()=>box([a.at[0]-a.radius,a.at[0]+a.radius],[a.at[1]-a.radius,a.at[1]+a.radius],a.z),{}],
    ['toggle_',()=>env(E.toggle),{x:[20,0],y:[2,0],z:[0,2]}],                   // tie-bar collars, window gaskets, roof seams
    ['hydraulic_',()=>env(E.toggle),{}],
    ['helper_cover_',()=>env(E.toggle),{}],
    ['cabinet',()=>env(E.control_panel),{x:[3,0],y:[36,0]}],                    // vents; handles, buttons and the emergency stop
    // The door's rails and their brackets: behind the leaf's plane, along its run.
    ['door_',()=>box(run,[L.leaf.y[1],-d.fixedPlaten[0]/2],[bt-40,L.coverTop]),{}],
  ];
  const seen=new Set();
  for(const o of meshes(s,'body')){
    // The longest prefix names the part of the envelope a mesh belongs to.
    const matching=rules.filter(([prefix])=>o.name.startsWith(prefix)).sort((a,b)=>b[0].length-a[0].length);
    assert.ok(matching.length>0,`${o.name} belongs to no part of the envelope`);
    const [[prefix,where,slack]]=matching;
    inside(new THREE.Box3().setFromObject(o),where(o),slack,o.name);seen.add(prefix);
  }
  assert.equal(seen.size,rules.length);
  // The links that move: the platen's box but for its bushings, its shoes and what it carries behind it —
  // and but for the toggle's link bars, a picture in a space where the envelope has nothing (their own test).
  const mp=env(E.moving_platen);
  for(const o of meshes(s,'moving_platen'))
    if(!o.name.startsWith('link_bar_'))inside(new THREE.Box3().setFromObject(o),mp,{x:[12,245],z:[60,0]},o.name);
  for(const o of meshes(s,'ejector'))inside(new THREE.Box3().setFromObject(o),mp,{x:[0,231]},o.name);
  for(const o of meshes(s,'plunger'))inside(new THREE.Box3().setFromObject(o),round([-d.C,0],0,d.E,E.sleeve.radius),{},o.name);
  for(const o of meshes(s,'door'))inside(new THREE.Box3().setFromObject(o),env(E.door),{y:[49,0]},o.name);
});

test('each finish\'s meshes stand together in a link, the smallest finish first',()=>{
  // The catalog's USD writes each finish of a link as a mesh of its own, with the link's vertices up to the
  // last one that finish uses: in any other order the package grows threefold.
  for(const link of definition().links){
    const order=[],size=new Map();
    link.visual.traverse(o=>{
      if(!o.isMesh)return;
      if(order.at(-1)!==o.material.name)order.push(o.material.name);
      size.set(o.material.name,(size.get(o.material.name)??0)+o.geometry.getAttribute('position').count);
    });
    assert.ok(order.every(Boolean),`${link.name} has an unnamed finish`);
    assert.equal(new Set(order).size,order.length,`${link.name}: ${order.join(', ')}`);
    const sizes=order.map(name=>size.get(name));
    assert.deepEqual(sizes,[...sizes].sort((a,b)=>a-b),`${link.name}: ${order.join(', ')}`);
  }
});

test('within their travel, no two links\' collision shapes meet but where a joint joins them',()=>{
  const d=definition(),s=referenceScene(d);
  const joined=new Set(d.joints.flatMap(j=>[`${j.parent} ${j.child}`,`${j.child} ${j.parent}`]));
  // Every frame stands square to the machine's, so a shape's bounds follow from where its link stands.
  assert.ok(d.joints.every(j=>j.type==='prismatic'&&!j.rpy));
  const bounds=(link,c)=>{
    const centre=at(s,link.name).add(new THREE.Vector3(...c.xyz));
    const half=new THREE.Vector3(...(c.kind==='box'?c.size.map(v=>v/2):c.rpy?[c.length/2,c.radius,c.radius]:[c.radius,c.radius,c.length/2]));
    return new THREE.Box3(centre.clone().sub(half),centre.clone().add(half));
  };
  const t=1e-9,meet=(a,b)=>['x','y','z'].every(k=>a.max[k]>b.min[k]+t&&b.max[k]>a.min[k]+t);
  const top=Object.fromEntries(d.joints.map(j=>[j.name,j.limit.upper]));
  let pairs=0;
  for(const clamp of [0,0.25,0.5,0.75,0.9,1].map(f=>f*top.clamp))for(const eject of [0,top.eject])
    for(const shot of [0,top.shot/2,top.shot])for(const door of [0,top.door/2,top.door]){
      s.pose({clamp,eject,shot,door});
      for(const [i,a] of d.links.entries())for(const b of d.links.slice(i+1)){
        if(joined.has(`${a.name} ${b.name}`))continue;
        pairs++;
        for(const ca of a.collisions)for(const cb of b.collisions)
          assert.ok(!meet(bounds(a,ca),bounds(b,cb)),`${a.name} meets ${b.name} at clamp ${clamp}, eject ${eject}, shot ${shot}, door ${door}`);
      }
    }
  assert.equal(pairs,108*6);                     // body-ejector, platen-plunger, platen-door, ejector-plunger, ejector-door, plunger-door
});

test('the collisions are the envelope\'s boxes and cylinders, and no mass is invented',()=>{
  const d=definition(),L=layout(),E=L.envelope;
  for(const link of d.links){
    assert.ok(link.collisions.length>0,link.name);
    assert.ok(link.collisions.every(c=>c.kind==='box'||c.kind==='cylinder'));
    assert.ok(!link.inertial);
  }
  assert.deepEqual(d.links.map(l=>l.name),['body','moving_platen','ejector','plunger','door']);
  assert.deepEqual(d.joints.map(j=>j.name),['clamp','eject','shot','door']);
  assert.ok(d.joints.every(j=>j.type==='prismatic'));
  const body=d.links[0].collisions,boxes=body.filter(c=>c.kind==='box'),cylinders=body.filter(c=>c.kind==='cylinder');
  const same=(c,e)=>c.size.every((v,i)=>Math.abs(v-(e[i][1]-e[i][0])/1000)<1e-9)&&c.xyz.every((v,i)=>Math.abs(v-(e[i][0]+e[i][1])/2000)<1e-9);
  for(const name of ['bed','fixed_platen','toggle','injection']){
    const e=E[name];assert.ok(boxes.some(c=>same(c,[e.x,e.y,e.z])),name);
  }
  assert.equal(cylinders.filter(c=>c.radius===0.09).length,4);                 // tie bars
  assert.ok(cylinders.some(c=>c.radius===0.075&&Math.abs(c.length-0.75)<1e-9));       // sleeve
  assert.ok(cylinders.some(c=>c.radius===0.22&&Math.abs(c.xyz[2]+c.length/2-4.135)<1e-9));   // accumulator
  const platen=d.links[1].collisions[0];
  assert.deepEqual(platen.size,[0.515,1.452,1.4]);assert.deepEqual(platen.xyz,[0.2575,0,0]);
  const leaf=d.links[4].collisions[0];
  assert.deepEqual(leaf.size,[2.475,0.04,1.72]);assert.deepEqual(leaf.xyz,[0,0,0]);
});
