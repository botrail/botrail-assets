/** UBE Machinery UB850iS2 cold-chamber die casting machine (8,500 kN, toggle
 * clamp): published dimensions, own geometry.
 *
 * Facts (UBE Machinery "UB-iS2 Series" catalogue, English edition — the
 * numbers only, none of its drawings is reproduced):
 *   Main Specifications, the UB850iS2 column: die stroke 760, die thickness
 *   400 to 950, ejector stroke 125, 646 from the moving platen to the
 *   ejection plate, plunger stroke 750 of which 355 past the die-mounting
 *   face, shot position 250 under the machine centre, plunger tips
 *   80 / 90 / 100 (90 the standard one), injection speed up to 7.0 m/s.
 *   Dimensional Diagram, the UB850iS2 row: B 9059 the machine's length, C 3609
 *   from the die-mounting face to the injection end, E 1400 the shot
 *   cylinder's centre over the floor, F 4135 the accumulator's top, H 3850
 *   from the die-mounting face to the control panel, M 906 from the machine
 *   centre to the control panel's face, N 1372 to the helper-side cover, and
 *   the control panel's 1600 x 540 written on the plan.
 *   Die Mounting Dimensional Diagram, the UB850iS2 views: fixed platen
 *   1485 x 1440.5 with 194.5 printed under it, moving platen 1452 x 1400
 *   with 60 under it (read here as the depth of the feet and of the shoes),
 *   tie bars 1111 apart with 931 between them (so 180 across), T-slot lines
 *   300 either side of the centre and 100 / 300 above and below it, 38 mm
 *   ejector holes.
 * Derived: the machine centre 1650 over the floor (E + 250).
 * The cell's envelope (botrail's `die_casting_machine`, design values the
 * catalogue does not print): platens 250 and 515 thick, the bed 1600 wide
 * with its top at 730, the toggle end from 2325, the covers' top at 2450,
 * the injection end 900 wide and 1750 high, a 440 mm accumulator, the
 * control panel 1950 high, the safety door's plane and travel.
 * Estimated (README): every shape — castings, covers, the shot end, the
 * hydraulic unit, the cabinet, the door's leaf. The toggle's links are drawn
 * as four bars on the moving platen: a picture only, in a space where the
 * envelope has nothing.
 * No vendor CAD, mesh, drawing, photograph, logo or nameplate.
 *
 * Lengths here are millimetres, as the catalogue prints them, in the
 * machine's own frame: the floor point under the centre of the fixed
 * platen's die-mounting face, +X the way the die opens (toward the moving
 * platen and the toggle end), -Y the operator's side, +Y the helper's, +Z up.
 * Each link's picture is built where it stands with every joint at 0 and
 * handed over in metres, in the link's frame.
 */
import * as THREE from 'three';
import {addMesh,cylinderBetween,cylinderZ,fromMillimeters,namedMaterial} from '@botrail/authoring/geometry.mjs';

export const dimensions={
  // ---- published: Main Specifications (mm as printed) ----
  dieStroke:760,dieThickness:[400,950],
  ejectorStroke:125,ejectorPlate:646,                         // the plate stands 646 behind the moving platen's face
  plungerStroke:750,tipProjection:355,shotPosition:-250,
  tips:[80,90,100],tip:90,injectionSpeed:7.0,                 // m/s, the top of the published 0.02 to 7.0
  // ---- published: Dimensional Diagram (the table's row, and the two figures written on the plan) ----
  B:9059,C:3609,E:1400,F:4135,H:3850,M:906,N:1372,panel:[1600,540],
  // ---- published: Die Mounting Dimensional Diagram ----
  fixedPlaten:[1485,1440.5],fixedFoot:194.5,
  movingPlaten:[1452,1400],movingShoe:60,
  tieBarPitch:1111,tieBarClear:931,
  slotLines:{upright:300,level:[100,300]},
  ejectorHole:38,
  // ---- the cell's envelope: botrail's die_casting_machine (design values, not published) ----
  env:{
    platen:[250,515],                       // the fixed platen's thickness and the moving one's
    bed:[1600,730],bedFrom:-1000,           // the base's width, the height of its top, where it starts
    housingGap:100,coverOver:100,           // the toggle end behind the platen's last position; its covers over the platen
    injection:{width:900,over:350},         // the injection end's width and its top over the shot centre
    accumulator:{from:750,off:300,radius:220},
    sleeve:{radius:75},
    tieBarEnds:[220,600],                   // behind the fixed platen, into the toggle end
    door:{off:220,lead:150,stop:100,thick:40},
    cabinetHeight:1950,
    speed:{clamp:0.40,eject:0.30,door:0.40},   // m/s
  },
  // ---- estimated: what is drawn and no figure fixes ----
  slot:{throat:28,head:48,throatDepth:18,headDepth:28},        // a T-slot's section
  sleeveSeat:200,                                              // the bore the sleeve's flange sits in (the diagram prints a 200 mm circle there)
  pour:{x:[-380,-290],half:35,rear:-560},                      // the pour hole and the sleeve's rear end
  plunger:{tip:110,rod:60,rodLength:825,coupling:124,couplingLength:120,piston:100,pistonLength:900},
  way:{from:330,y:[450,650],plate:12},
  moving:{plate:200,rim:250,side:126,pocket:25,hub:250,lug:{y:300,z:420,reach:185,pin:105},post:{at:170,reach:245},
    link:{section:[70,140],length:1480,eye:[85,120]}},         // the toggle's links as bars: a picture only, outside the envelope
  ejector:{rods:[[120,100],[-120,100],[120,-100],[-120,-100]],rod:36,rodLength:200,plate:[420,420,90]},
  shot:{deck:560,head:[-1620,-1540],barrel:[-2500,180],intensifier:[-3040,215]},
  toggle:{wall:20,mouth:{y:440,z:[1100,2200]},linkHousing:3900,windows:[1450,2150],tail:100},
  hydraulic:{tank:{x:[3050,5300],y:[940,1290],top:1200},motor:{y:1115,z:1410,radius:180},
    cover:{from:2900,posts:[3750,4600],member:50,foot:60,rail:760,top:1700}},
  cabinet:{pocket:80,pocketEnd:60,plinth:100},
  leaf:{member:70,mullions:[675,1500],rail:[1250,1310]},
};

// ---- finishes: plain colours, nobody's livery ----
const M=(name,color,metal,rough)=>namedMaterial(name,color,metal,rough);
const sheet=M('cover_light_grey','#d4d7d9',0.1,0.55);
const base=M('base_charcoal','#33373b',0.1,0.6);
const platenPaint=M('platen_grey','#8a939b',0.2,0.55);
const casting=M('casting_grey','#737a80',0.3,0.6);
const castingDark=M('casting_dark','#474c51',0.3,0.6);
const steel=M('machined_steel','#b8bcc0',0.8,0.35);
const chrome=M('tie_bar_chrome','#d2d6d9',0.9,0.2);
const sleeveSteel=M('sleeve_steel','#6f7376',0.7,0.4);
const copper=M('tip_copper','#b0703a',0.8,0.35);
const dark=M('black_oxide','#1b1c1e',0.4,0.5);
const trim=M('trim_grey','#5a5e63',0.2,0.5);
const yellow=M('guard_yellow','#f2c200',0.0,0.5);
const guardSheet=M('guard_sheet_grey','#bfc3c6',0.1,0.55);
const glass=Object.assign(M('window_polycarbonate','#a9c4c2',0.0,0.1),{transparent:true,opacity:0.3});
const hydraulic=M('hydraulic_grey','#5f6a73',0.2,0.5);
const bottle=M('accumulator_grey','#3e454c',0.2,0.45);
const cabinetPaint=M('cabinet_grey','#cfd2d4',0.1,0.55);
const pendant=M('pendant_grey','#3d4045',0.1,0.5);
const screen=M('screen_black','#0b1016',0.2,0.15);
const key=M('key_grey','#c6c8ca',0.0,0.6);
const green=M('button_green','#2e9d48',0.0,0.4);
const red=M('button_red','#c8102e',0.0,0.4);

// ---- construction ----
const G=()=>new THREE.Group();
const side=s=>s>0?'helper':'operator';
/** An axis-aligned box by its extents. */
function bx(g,name,mat,x,y,z){
  return addMesh(g,name,new THREE.BoxGeometry(Math.abs(x[1]-x[0]),Math.abs(y[1]-y[0]),Math.abs(z[1]-z[0])),mat,
    [(x[0]+x[1])/2,(y[0]+y[1])/2,(z[0]+z[1])/2]);
}
function outline(points){
  const s=new THREE.Shape();points.forEach(([u,v],i)=>i?s.lineTo(u,v):s.moveTo(u,v));s.closePath();return s;
}
const basis=(a,b,c)=>new THREE.Matrix4().makeBasis(new THREE.Vector3(...a),new THREE.Vector3(...b),new THREE.Vector3(...c));
/** A shape in (y, z) swept along X from x0 to x1; `round` is the segments of a full circle in it. */
function sweepX(g,name,mat,shape,x0,x1,round=24){
  const geometry=new THREE.ExtrudeGeometry(shape,{bevelEnabled:false,curveSegments:round/2,depth:x1-x0});
  geometry.applyMatrix4(basis([0,1,0],[0,0,1],[1,0,0]));
  return addMesh(g,name,geometry,mat,[x0,0,0]);
}
/** An (x, z) profile swept along Y from y0 to y1. */
function prismY(g,name,mat,points,y0,y1){
  const geometry=new THREE.ExtrudeGeometry(outline(points),{bevelEnabled:false,curveSegments:8,depth:y1-y0});
  geometry.applyMatrix4(basis([1,0,0],[0,0,1],[0,-1,0]));
  return addMesh(g,name,geometry,mat,[0,y1,0]);
}
const circle=(y,z,r)=>{const p=new THREE.Path();p.absarc(y,z,r,0,2*Math.PI,true);return p;};
/** A plate across X: the rectangle y by z between x0 and x1, bored through at `holes` = [y, z, radius]. */
function plateX(g,name,mat,y,z,x0,x1,holes=[],round=24){
  const shape=outline([[y[0],z[0]],[y[1],z[0]],[y[1],z[1]],[y[0],z[1]]]);
  for(const [hy,hz,r] of holes)shape.holes.push(circle(hy,hz,r));
  return sweepX(g,name,mat,shape,x0,x1,round);
}
/** A tube along X about (y, z), from x0 to x1. */
function tubeX(g,name,mat,outer,inner,x0,x1,y,z,round=24){
  const shape=new THREE.Shape();shape.absarc(y,z,outer,0,2*Math.PI,false);shape.holes.push(circle(y,z,inner));
  return sweepX(g,name,mat,shape,x0,x1,round);
}
/** A +Z cylinder from z0 to z1. */
function cyl(g,name,mat,r,x,y,z0,z1,radial=24){
  return addMesh(g,name,cylinderZ(r,z1-z0,{radial}),mat,[x,y,(z0+z1)/2]);
}
/** A cylinder along X or Y, between a0 and a1 on that axis. */
function rod(g,name,mat,r,axis,a0,a1,p,q,radial=20){
  const mesh=addMesh(g,name,cylinderZ(r,Math.abs(a1-a0),{radial}),mat,axis==='x'?[(a0+a1)/2,p,q]:[p,(a0+a1)/2,q]);
  if(axis==='x')mesh.rotateY(Math.PI/2);else mesh.rotateX(Math.PI/2);
  return mesh;
}
/** The four strips of a frame around a window, in the plane across `normal`. */
function frame(g,name,mat,normal,at,u,v,width){
  const strips=[['lower',u,[v[0]-width,v[0]]],['upper',u,[v[1],v[1]+width]],
    ['front',[u[0]-width,u[0]],[v[0]-width,v[1]+width]],['rear',[u[1],u[1]+width],[v[0]-width,v[1]+width]]];
  for(const [tag,a,b] of strips)normal==='x'?bx(g,`${name}_${tag}`,mat,at,a,b):bx(g,`${name}_${tag}`,mat,a,at,b);
}
/** A wall along X at `y` with windows cut through it: `band` is the windows' height, `windows` their x extents. */
function windowedWall(g,name,mat,x,y,z,band,windows){
  bx(g,`${name}_sill`,mat,x,y,[z[0],band[0]]);
  bx(g,`${name}_head`,mat,x,y,[band[1],z[1]]);
  let from=x[0];
  windows.forEach(([a,b],i)=>{bx(g,`${name}_post_${i}`,mat,[from,a],y,band);from=b;});
  bx(g,`${name}_post_${windows.length}`,mat,[from,x[1]],y,band);
}
/** Meshes of one finish stand together, the smallest finish first: the catalog's USD writes each finish
 * of a link as a mesh of its own, with the link's vertices up to the last one that finish uses. */
function ordered(group){
  const size=new Map(),name=o=>o.material.name;
  for(const o of group.children)size.set(name(o),(size.get(name(o))??0)+o.geometry.getAttribute('position').count);
  group.children.sort((a,b)=>size.get(name(a))-size.get(name(b))||(name(a)<name(b)?-1:name(a)>name(b)?1:0));
  return group;
}
/** A picture built in the machine's frame (mm), as a link's visual: metres, in the link's frame. */
function visual(group,origin){
  const inner=G();group.position.set(-origin[0],-origin[1],-origin[2]);inner.add(ordered(group));
  return fromMillimeters(inner);
}
const m=v=>Number((v/1000).toFixed(6));
/** A collision box by its extents (mm, machine frame), in the frame of a link at `origin`. */
const cbox=(x,y,z,origin=[0,0,0])=>({kind:'box',size:[m(x[1]-x[0]),m(y[1]-y[0]),m(z[1]-z[0])],
  xyz:[m((x[0]+x[1])/2-origin[0]),m((y[0]+y[1])/2-origin[1]),m((z[0]+z[1])/2-origin[2])]});
/** A collision cylinder along X from x[0] to x[1] about (y, z). */
const cbar=(radius,x,y,z,origin=[0,0,0])=>({kind:'cylinder',radius:m(radius),length:m(x[1]-x[0]),
  xyz:[m((x[0]+x[1])/2-origin[0]),m(y-origin[1]),m(z-origin[2])],rpy:[0,Math.PI/2,0]});

/** Where things stand, from the numbers above (mm, machine frame, every joint at 0). */
export function layout(){
  const d=dimensions,e=d.env;
  const centre=d.E-d.shotPosition;                                          // the machine centre: 1650
  const housing=d.dieThickness[1]+d.dieStroke+e.platen[1]+e.housingGap;     // where the toggle end starts: 2325
  const far=d.B-d.C;                                                        // the toggle end's far end: 5450
  const half=d.tieBarPitch/2,bar=d.tieBarPitch-d.tieBarClear;               // 555.5 and 180
  const coverTop=centre+d.movingPlaten[1]/2+e.coverOver;                    // 2450
  const fixedTop=centre+d.fixedPlaten[1]/2;                                 // 2370.25
  const injectionTop=d.E+e.injection.over;                                  // 1750
  const rest=-(d.plungerStroke-d.tipProjection);                            // the tip at rest: -395
  const doorY=-(d.movingPlaten[0]/2+e.door.off);                            // the leaf's plane: -946
  const leaf={x:[-e.door.lead,housing],y:[doorY-e.door.thick/2,doorY+e.door.thick/2],z:[e.bed[1],coverTop]};
  const bars=[['ul',1,1],['ur',-1,1],['ll',1,-1],['lr',-1,-1]].map(([tag,sy,sz])=>({tag,y:sy*half,z:centre+sz*half}));
  // What the cell checks against: the boxes and cylinders of botrail's generator.
  const envelope={
    bed:{x:[e.bedFrom,housing],y:[-e.bed[0]/2,e.bed[0]/2],z:[0,e.bed[1]]},
    fixed_platen:{x:[-e.platen[0],0],y:[-d.fixedPlaten[0]/2,d.fixedPlaten[0]/2],z:[e.bed[1],fixedTop]},
    toggle:{x:[housing,far],y:[-d.M,d.N],z:[0,coverTop]},
    control_panel:{x:[d.H,d.H+d.panel[0]],y:[-d.M-d.panel[1],-d.M],z:[0,e.cabinetHeight]},   // H + 1600 is the far end
    injection:{x:[-d.C,e.bedFrom],y:[-e.injection.width/2,e.injection.width/2],z:[0,injectionTop]},
    accumulator:{at:[-d.C+e.accumulator.from,e.accumulator.off],radius:e.accumulator.radius,z:[injectionTop,d.F]},
    sleeve:{x:[e.bedFrom,-e.platen[0]],radius:e.sleeve.radius},
    tie_bar:{x:[-e.platen[0]-e.tieBarEnds[0],housing+e.tieBarEnds[1]],radius:bar/2},
    moving_platen:{x:[d.dieThickness[0],d.dieThickness[0]+e.platen[1]],y:[-d.movingPlaten[0]/2,d.movingPlaten[0]/2],
      z:[centre-d.movingPlaten[1]/2,centre+d.movingPlaten[1]/2]},
    door:leaf,
  };
  return {centre,housing,far,half,bar,bars,coverTop,fixedTop,injectionTop,rest,leaf,envelope,
    travel:housing+e.door.lead-e.door.stop,                                 // the door's: 2375
    shoe:centre-d.movingPlaten[1]/2-d.movingShoe,                           // what the moving platen's shoes ride on: 890
    platen:[d.dieThickness[0],0,centre],                                    // the moving platen's face at clamp 0
    tip:[rest,0,d.E],                                                       // the plunger tip's face at rest
    door:[(leaf.x[0]+leaf.x[1])/2,doorY,(leaf.z[0]+leaf.z[1])/2],           // the leaf's centre, shut
  };
}

/** A platen's die-mounting face between x0 (the face) and x1: lands with the T-slots between them —
 * upright ones through the height, level ones in from each edge — and the middle bored at `holes`. */
function slotted(g,prefix,mat,size,zc,x0,x1,holes,round=24){
  const d=dimensions,s=d.slot,[W,H]=size,u=d.slotLines.upright,[v1,v2]=d.slotLines.level;
  const xt=x0+Math.sign(x1-x0)*s.throatDepth;                               // where the throat ends and the head begins
  plateX(g,`${prefix}_centre`,mat,[-u+s.head/2,u-s.head/2],[zc-H/2,zc+H/2],Math.min(x0,x1),Math.max(x0,x1),holes,round);
  for(const sy of [-1,1]){
    bx(g,`${prefix}_lip_${side(sy)}`,mat,[x0,xt],[sy*(u-s.head/2),sy*(u-s.throat/2)],[zc-H/2,zc+H/2]);
    for(const [layer,a,b,gap] of [['land',x0,xt,s.throat],['under',xt,x1,s.head]]){
      const h=gap/2,bands=[[-H/2,-v2-h],[-v2+h,-v1-h],[-v1+h,v1-h],[v1+h,v2-h],[v2+h,H/2]];
      bands.forEach(([z0,z1],i)=>bx(g,`${prefix}_${layer}_${side(sy)}_${i}`,mat,[a,b],[sy*(u+h),sy*W/2],[zc+z0,zc+z1]));
    }
  }
}

function bed(g,L){
  const d=dimensions,e=d.env,[bw,bt]=e.bed,hb=bw/2;
  // One base under the platens and under the toggle end: sole, web and top flange, ribs and pads along it.
  for(const [tag,a,b] of [['bed',e.bedFrom,L.housing],['toggle_base',L.housing,L.far]]){
    bx(g,`${tag}_sole`,base,[a,b],[-hb,hb],[30,120]);
    bx(g,`${tag}_web`,base,[a,b],[-hb+25,hb-25],[120,bt-80]);
    bx(g,`${tag}_top`,base,[a,b],[-hb,hb],[bt-80,bt]);
    for(let x=a+275,i=0;x<b-100;x+=640,i++)for(const s of [-1,1]){
      bx(g,`${tag}_rib_${i}_${side(s)}`,base,[x-20,x+20],[s*(hb-25),s*hb],[120,bt-80]);
      bx(g,`${tag}_pad_${i}_${side(s)}`,dark,[x-100,x+100],[s*(hb-190),s*(hb-10)],[0,30]);
    }
  }
  // The ways the moving platen's shoes ride: the platen's foot is 60 deep where the fixed one's is 194.5.
  const w=d.way;
  for(const s of [-1,1]){
    bx(g,`way_${side(s)}`,casting,[w.from,L.housing],[s*w.y[0],s*w.y[1]],[bt,L.shoe-w.plate]);
    bx(g,`way_plate_${side(s)}`,steel,[w.from,L.housing],[s*(w.y[0]+15),s*(w.y[1]-15)],[L.shoe-w.plate,L.shoe]);
  }
}

function fixedPlaten(g,L){
  const d=dimensions,e=d.env,[W,H]=d.fixedPlaten,hw=W/2,z0=L.centre-H/2,xb=-e.platen[0],s=d.slot,face=s.throatDepth+s.headDepth;
  // The slab, bored for the sleeve, and the slotted die-mounting face in front of it.
  plateX(g,'fixed_platen',platenPaint,[-hw,hw],[z0,L.fixedTop],xb,-face,[[0,d.E,e.sleeve.radius]],20);
  slotted(g,'fixed_face',steel,d.fixedPlaten,L.centre,0,-face,[[0,d.E,d.sleeveSeat/2]],20);
  // Its feet on the bed, shimmed.
  for(const sy of [-1,1]){
    const y=[sy*(hw-290),sy*hw];
    bx(g,`fixed_foot_${side(sy)}`,platenPaint,[xb,0],y,[z0-d.fixedFoot,z0]);
    bx(g,`fixed_shim_${side(sy)}`,trim,[xb,0],y,[e.bed[1],z0-d.fixedFoot]);
  }
  // The tie bars: a collar where each leaves the face, its nut behind the platen.
  for(const b of L.bars){
    rod(g,`fixed_collar_${b.tag}`,steel,135,'x',0,14,b.y,b.z,20);
    rod(g,`tie_nut_${b.tag}`,dark,160,'x',xb-170,xb,b.y,b.z,6);
  }
  tubeX(g,'fixed_sleeve_retainer',trim,120,e.sleeve.radius,xb-22,xb,0,d.E,20);
}

function tieBars(g,L){
  const [x0,x1]=L.envelope.tie_bar.x;
  for(const b of L.bars)rod(g,`tie_bar_${b.tag}`,chrome,L.bar/2,'x',x0,x1,b.y,b.z,28);
}

/** The shot sleeve: through the fixed platen to its face, open on top where the ladle pours. */
function sleeve(g,L){
  const d=dimensions,R=d.env.sleeve.radius,r=d.tip/2,z=d.E,p=d.pour,face=d.slot.throatDepth+d.slot.headDepth;
  tubeX(g,'sleeve_rear',sleeveSteel,R,r,p.rear,p.x[0],0,z,20);
  const points=[],n=20,a0=Math.asin(p.half/R),a1=Math.asin(p.half/r);
  for(let i=0;i<=n;i++){const a=Math.PI/2-a0-i*(2*Math.PI-2*a0)/n;points.push([R*Math.cos(a),z+R*Math.sin(a)]);}
  for(let i=0;i<=n;i++){const a=Math.PI/2+a1-2*Math.PI+i*(2*Math.PI-2*a1)/n;points.push([r*Math.cos(a),z+r*Math.sin(a)]);}
  sweepX(g,'sleeve_pour',sleeveSteel,outline(points),p.x[0],p.x[1]);
  tubeX(g,'sleeve_front',sleeveSteel,R,r,p.x[1],-face,0,z,20);
  tubeX(g,'sleeve_flange',sleeveSteel,d.sleeveSeat/2,r,-face,0,0,z,20);
  // The pour hole's rim.
  const top=z+R+15;
  for(const s of [-1,1])bx(g,`sleeve_rim_${side(s)}`,trim,[p.x[0]-12,p.x[1]+12],[s*p.half,s*(p.half+12)],[z+R-22,top]);
  bx(g,'sleeve_rim_rear',trim,[p.x[0]-12,p.x[0]],[-p.half,p.half],[z+R-12,top]);
  bx(g,'sleeve_rim_front',trim,[p.x[1],p.x[1]+12],[-p.half,p.half],[z+R-12,top]);
}

/** The injection end: the shot cylinder on its C-frame, the intensifier behind it, valves on top. */
function shotEnd(g,L){
  const d=dimensions,e=d.env,z=d.E,x0=-d.C,x1=e.bedFrom,hw=e.injection.width/2,top=L.injectionTop,s=d.shot;
  const [ax]=L.envelope.accumulator.at;
  bx(g,'shot_base',base,[x0,x1],[-hw+30,hw-30],[30,s.deck]);
  for(const [i,x] of [x0+200,(x0+x1)/2,x1-200].entries())for(const sy of [-1,1])
    bx(g,`shot_pad_${i}_${side(sy)}`,dark,[x-110,x+110],[sy*(hw-170),sy*hw],[0,30]);
  // The C-frame: two cheeks from the bed back to the cylinder's head, open over the plunger rod.
  const cheek=[[x1,s.deck],[x1,1130],[x1-180,1130],[x1-330,1280],[x1-330,1680],[s.head[0],1680],[s.head[0],s.deck]];
  prismY(g,'shot_cheek_helper',casting,cheek,330,400);
  prismY(g,'shot_cheek_operator',casting,cheek,-400,-330);
  bx(g,'shot_cheek_tie',casting,[x1-60,x1],[-330,330],[s.deck,1130]);
  bx(g,'shot_head',casting,s.head,[-400,400],[1060,1700]);
  rod(g,'shot_gland',steel,110,'x',s.head[1],s.head[1]+40,0,z,24);
  // The shot cylinder between its head and its rear flange, four tie rods round it.
  const [xr,rb]=s.barrel,[xi,ri]=s.intensifier;
  rod(g,'shot_barrel',hydraulic,rb,'x',xr,s.head[0],0,z,32);
  bx(g,'shot_barrel_flange',casting,[xr-60,xr],[-230,230],[z-230,z+230]);
  for(const [i,[sy,sz]] of [[1,1],[-1,1],[1,-1],[-1,-1]].entries())
    rod(g,`shot_tie_rod_${i}`,steel,16,'x',xr-80,s.head[0],sy*195,z+sz*195,12);
  // The intensifier, and the block the accumulator stands on beside it.
  rod(g,'shot_intensifier',hydraulic,ri,'x',xi,xr-60,0,z,32);
  rod(g,'shot_intensifier_cap',casting,ri+17,'x',xi-40,xi,0,z,32);
  bx(g,'shot_accumulator_block',casting,[ax-200,ax+200],[100,hw],[z,top]);
  cylinderBetween(g,'shot_charge_pipe',[ax+200,275,1640],[-2380,90,1640],32,steel,{radial:12});
  // Valves over the barrel.
  bx(g,'shot_manifold',trim,[-2380,-1900],[-150,150],[z+rb-10,z+290]);
  for(const i of [0,1,2])bx(g,`shot_valve_${i}`,dark,[-2340+i*150,-2250+i*150],[-60,60],[z+290,top]);
  // Gas bottles in a rack at the far end, piped to the intensifier.
  const xg=x0+230;
  for(const [i,y] of [-250,0,250].entries()){
    cyl(g,`shot_bottle_${i}`,bottle,110,xg,y,s.deck+40,1480,16);
    cyl(g,`shot_bottle_neck_${i}`,trim,42,xg,y,1480,1560,10);
  }
  bx(g,'shot_bottle_rack',trim,[xg-140,xg+140],[-390,390],[s.deck,s.deck+40]);
  bx(g,'shot_bottle_clamp',trim,[xg-122,xg+122],[-372,372],[1090,1140]);
  rod(g,'shot_gas_header',steel,20,'y',-250,250,xg,1580,8);
  cylinderBetween(g,'shot_gas_pipe',[xg,0,1580],[xi-40,0,1580],20,steel,{radial:8});
}

function accumulator(g,L){
  const {at:[x,y],z:[z0,top]}=L.envelope.accumulator;
  cyl(g,'accumulator_foot',casting,215,x,y,z0,z0+50,24);
  cyl(g,'accumulator_shell',bottle,200,x,y,z0+50,top-235,24);
  const dome=new THREE.SphereGeometry(200,24,4,0,2*Math.PI,0,Math.PI/2);
  dome.rotateX(Math.PI/2);dome.scale(1,1,0.55);
  addMesh(g,'accumulator_dome',dome,bottle,[x,y,top-235]);
  cyl(g,'accumulator_valve_guard',trim,70,x,y,top-130,top,16);
  for(const [i,zb] of [2450,3350].entries())cyl(g,`accumulator_band_${i}`,trim,212,x,y,zb-30,zb+30,24);
}

/** The toggle end under its covers: the mouth the moving platen's back runs into, windows either side, the tail. */
function toggleEnd(g,L){
  const d=dimensions,e=d.env,t=d.toggle,x0=L.housing,x1=L.far,Y=d.M,zt=L.coverTop,bt=e.bed[1],w=t.wall,q=t.mouth,roof=zt-2*w;
  // The front: sheet round the mouth, a collar where each tie bar goes in.
  bx(g,'toggle_front_lower',sheet,[x0,x0+w],[-Y,Y],[bt,q.z[0]]);
  bx(g,'toggle_front_upper',sheet,[x0,x0+w],[-Y,Y],[q.z[1],roof]);
  for(const s of [-1,1])bx(g,`toggle_front_${side(s)}`,sheet,[x0,x0+w],[s*q.y,s*Y],q.z);
  for(const b of L.bars)rod(g,`toggle_collar_${b.tag}`,trim,150,'x',x0-20,x0,b.y,b.z,20);
  // The mouth: a dark trunk back to the link housing, with the crosshead standing in it. The moving platen's
  // link bars run in at its corners, beside the crosshead, and stop short of the link housing.
  const xl=t.linkHousing;
  bx(g,'toggle_trunk_top',dark,[x0+w,xl],[-q.y-12,q.y+12],[q.z[1],q.z[1]+12]);
  bx(g,'toggle_trunk_floor',dark,[x0+w,xl],[-q.y-12,q.y+12],[q.z[0]-12,q.z[0]]);
  for(const s of [-1,1])bx(g,`toggle_trunk_${side(s)}`,dark,[x0+w,xl],[s*q.y,s*(q.y+12)],q.z);
  bx(g,'toggle_link_housing',castingDark,[xl,xl+60],[-q.y-12,q.y+12],[q.z[0]-12,q.z[1]+12]);
  for(const s of [-1,1])rod(g,`toggle_guide_rod_${side(s)}`,steel,35,'x',2480,xl,s*130,L.centre,8);
  bx(g,'toggle_crosshead',castingDark,[3350,3550],[-230,230],[L.centre-150,L.centre+150]);
  rod(g,'toggle_clamp_rod',steel,70,'x',3550,xl,0,L.centre,8);
  // The sides: a window toward the operator (the cabinet stands before the rest), two toward the helper.
  const [b0,b1]=t.windows,panes={operator:[[2650,3550]],helper:[[2650,3550],[3950,4850]]};
  for(const s of [-1,1]){
    const tag=side(s),y=[s*(Y-w),s*Y];
    windowedWall(g,`toggle_wall_${tag}`,sheet,[x0+w,x1],y,[bt,roof],[b0,b1],panes[tag]);
    panes[tag].forEach(([a,b],i)=>{
      bx(g,`toggle_pane_${tag}_${i}`,glass,[a,b],[s*(Y-w/2-3),s*(Y-w/2+3)],[b0,b1]);
      frame(g,`toggle_gasket_${tag}_${i}`,dark,'y',[s*Y,s*(Y+2)],[a,b],[b0,b1],28);
      frame(g,`toggle_hatch_${tag}_${i}`,trim,'y',[s*Y,s*(Y+2)],[a-150,b+150],[bt+120,roof-80],6);
    });
  }
  // Handles on the helper's side only: the door's leaf runs 20 mm off the operator's.
  for(const [i,[,b]] of panes.helper.entries())bx(g,`toggle_handle_${i}`,dark,[b+70,b+100],[Y,Y+32],[1650,1950]);
  bx(g,'toggle_roof',sheet,[x0,x1],[-Y,Y],[roof,zt]);
  for(const [i,x] of [3360,4400].entries())bx(g,`toggle_roof_seam_${i}`,trim,[x-4,x+4],[-Y+30,Y-30],[zt,zt+2]);
  // The tail, set back in the covers: the tie bars' nuts and the die-height adjustment's drive between them.
  const xt=x1-t.tail;
  bx(g,'toggle_tail',sheet,[xt-w,xt],[-Y+w,Y-w],[bt,roof]);
  for(const b of L.bars)rod(g,`toggle_tail_nut_${b.tag}`,casting,150,'x',xt,x1-10,b.y,b.z,20);
  rod(g,'toggle_tail_gear',casting,300,'x',xt,xt+50,0,L.centre,24);
  rod(g,'toggle_tail_motor',dark,70,'x',xt+50,x1-4,0,L.centre,12);
}

/** The hydraulic unit beside the toggle end, behind the helper-side cover. */
function hydraulicUnit(g,L){
  const d=dimensions,h=d.hydraulic,x1=L.far,N=d.N,Y=d.M,[tx0,tx1]=h.tank.x,[ty0,ty1]=h.tank.y,zt=h.tank.top,{y:ym,z:zm,radius:rm}=h.motor;
  for(const [i,y] of [ty0+50,ty1-50].entries())bx(g,`hydraulic_skid_${i}`,base,[tx0,tx1],[y-30,y+30],[0,120]);
  bx(g,'hydraulic_tank',hydraulic,[tx0,tx1],[ty0,ty1],[120,zt-20]);
  bx(g,'hydraulic_lid',trim,[tx0-20,tx1+20],[ty0-12,ty1+12],[zt-20,zt]);
  bx(g,'hydraulic_level_gauge',key,[tx0-8,tx0],[ym-20,ym+20],[500,1000]);
  // Motor and pump on the lid, the pressure line into the machine.
  rod(g,'hydraulic_motor',casting,rm,'x',3400,4100,ym,zm,24);
  rod(g,'hydraulic_motor_cowl',dark,rm+8,'x',3310,3400,ym,zm,24);
  bx(g,'hydraulic_motor_foot',casting,[3450,4050],[ym-150,ym+150],[zt,zm-rm+40]);
  bx(g,'hydraulic_terminal_box',casting,[3650,3850],[ym-80,ym+80],[zm+rm-20,zm+rm+60]);
  rod(g,'hydraulic_bell',castingDark,150,'x',4100,4290,ym,zm,20);
  bx(g,'hydraulic_pump',dark,[4290,4560],[ym-100,ym+100],[zm-100,zm+100]);
  rod(g,'hydraulic_pressure_line',steel,30,'y',Y,ym-100,4430,zm,12);
  cyl(g,'hydraulic_filter',steel,80,4850,ym,zt,zt+300,16);
  cyl(g,'hydraulic_filter_cap',dark,90,4850,ym,zt+300,zt+330,16);
  cyl(g,'hydraulic_breather',dark,45,5150,ym+70,zt,zt+90,12);
  // The helper-side cover round it: posts and rails, sheet below and windows above. N is its outside.
  const c=h.cover,t=c.member,xs=[c.from+t/2,...c.posts,x1-t/2],zs=[c.foot,c.rail,c.top];
  const panel=(tag,x,y)=>{                                   // a bay between two posts, along X or along Y
    const along=x[1]-x[0]>y[1]-y[0],mid=along?(y[0]+y[1])/2:(x[0]+x[1])/2,skin=o=>along?[x,[mid-o,mid+o]]:[[mid-o,mid+o],y];
    for(const [k,z] of zs.entries())bx(g,`helper_cover_rail_${tag}_${k}`,trim,x,y,[z,z+t]);
    bx(g,`helper_cover_sheet_${tag}`,sheet,...skin(4),[zs[0]+t,zs[1]]);
    bx(g,`helper_cover_pane_${tag}`,glass,...skin(3),[zs[1]+t,zs[2]]);
  };
  for(let i=0;i+1<xs.length;i++)panel(`side_${i}`,[xs[i]+t/2,xs[i+1]-t/2],[N-t,N]);
  for(const [i,x] of xs.entries())bx(g,`helper_cover_post_${i}`,trim,[x-t/2,x+t/2],[N-t,N],[0,c.top+t]);
  for(const [tag,x] of [['near',xs[0]],['far',xs.at(-1)]]){
    panel(tag,[x-t/2,x+t/2],[Y+t,N-t]);
    bx(g,`helper_cover_post_${tag}`,trim,[x-t/2,x+t/2],[Y,Y+t],[0,c.top+t]);
  }
}

/** The control panel on the operator's side: the cabinet set back along the door's run, joined to the machine past it. */
function controlCabinet(g,L){
  const d=dimensions,c=d.cabinet,{x:[x0,x1],y:[yo,yi],z:[,h]}=L.envelope.control_panel;
  const yp=yi-c.pocket,xp=L.leaf.x[1]+L.travel+c.pocketEnd;                 // the pocket's back, and where it ends: -986, 4760
  bx(g,'cabinet_plinth',base,[x0+20,x1-20],[yo+20,yp-20],[0,c.plinth]);
  bx(g,'cabinet',cabinetPaint,[x0,x1],[yo,yp],[c.plinth,h]);
  bx(g,'cabinet_duct',cabinetPaint,[xp,x1],[yp,yi],[c.plinth,h]);
  // Three doors on the front, their handles, the main switch on the last.
  const doors=[[x0+30,x0+545],[x0+565,x0+1065],[x0+1085,x1-30]];
  doors.forEach(([a,b],i)=>{
    frame(g,`cabinet_door_${i}`,trim,'y',[yo-3,yo],[a+6,b-6],[c.plinth+56,h-56],6);
    bx(g,`cabinet_handle_${i}`,dark,[b-60,b-35],[yo-28,yo],[950,1130]);
  });
  bx(g,'cabinet_switch_plate',yellow,[x1-330,x1-210],[yo-3,yo],[1420,1540]);
  rod(g,'cabinet_switch',red,28,'y',yo-30,yo-3,x1-270,1480,16);
  for(let i=0;i<6;i++)bx(g,`cabinet_vent_${i}`,dark,[x0-3,x0],[yo+90,yp-90],[1620+i*30,1634+i*30]);
  // The operator's panel on the first door: screen, the buttons a cell reaches for, the emergency stop.
  const px=[x0+95,x0+480],zb=1160;
  bx(g,'cabinet_panel',pendant,px,[yo-12,yo],[1040,1630]);
  bx(g,'cabinet_screen',screen,[px[0]+35,px[1]-35],[yo-14,yo-12],[1290,1580]);
  for(const [name,x,mat] of [['cycle_start',px[0]+55,green],['stop',px[0]+120,red],['reset',px[0]+185,key]])
    rod(g,`cabinet_${name}`,mat,15,'y',yo-22,yo-12,x,zb,12);
  rod(g,'cabinet_key_switch',dark,13,'y',yo-26,yo-12,px[0]+250,zb,12);
  rod(g,'cabinet_estop_collar',yellow,30,'y',yo-16,yo-12,px[1]-55,zb,16);
  rod(g,'cabinet_estop',red,22,'y',yo-36,yo-16,px[1]-55,zb,16);
}

/** The rails the safety door runs on, from where its leading edge stands shut to where its tail stands open. */
function doorRails(g,L){
  const d=dimensions,e=d.env,[bw,bt]=e.bed,x=[L.leaf.x[0],L.leaf.x[1]+L.travel],y=[L.leaf.y[1]+2,-d.M];
  bx(g,'door_rail_top',trim,x,y,[L.coverTop-50,L.coverTop]);
  bx(g,'door_rail_bottom',trim,x,y,[bt,bt+40]);
  // Carried off the fixed platen's top corner and off the bed's side.
  bx(g,'door_bracket_top',trim,[x[0],-30],[y[0],-d.fixedPlaten[0]/2],[L.fixedTop-70,L.coverTop-50]);
  for(const [i,xb] of [-90,650,1400,2150].entries())bx(g,`door_bracket_bottom_${i}`,trim,[xb-40,xb+40],[y[0],-bw/2],[bt-40,bt]);
}

function bodyVisual(L){
  const g=G();
  bed(g,L);fixedPlaten(g,L);tieBars(g,L);sleeve(g,L);shotEnd(g,L);accumulator(g,L);
  toggleEnd(g,L);hydraulicUnit(g,L);controlCabinet(g,L);doorRails(g,L);
  return g;
}

/** What the cell's envelope stands, as this model's own primitives. */
function bodyCollisions(L){
  const d=dimensions,E=L.envelope,c=d.cabinet,p=E.control_panel,out=[];
  const whole=b=>cbox(b.x,b.y,b.z);
  out.push(whole(E.bed),whole(E.fixed_platen),whole(E.toggle),whole(E.injection));
  // The cabinet, without the pocket the door's leaf runs into.
  out.push(cbox(p.x,[p.y[0],p.y[1]-c.pocket],p.z),cbox([L.leaf.x[1]+L.travel+c.pocketEnd,p.x[1]],[p.y[1]-c.pocket,p.y[1]],p.z));
  for(const b of L.bars)out.push(cbar(E.tie_bar.radius,E.tie_bar.x,b.y,b.z));
  out.push(cbar(E.sleeve.radius,E.sleeve.x,0,d.E));
  const a=E.accumulator;
  out.push({kind:'cylinder',radius:m(a.radius),length:m(a.z[1]-a.z[0]),xyz:[m(a.at[0]),m(a.at[1]),m((a.z[0]+a.z[1])/2)]});
  return out;
}

/** The moving platen, standing with the platens the least die apart. */
function movingPlatenVisual(L){
  const d=dimensions,e=d.env,g=G(),[W,H]=d.movingPlaten,hw=W/2,zc=L.centre,xf=L.platen[0],xb=xf+e.platen[1],s=d.slot,p=d.moving;
  const face=s.throatDepth+s.headDepth,z0=zc-H/2,z1=zc+H/2;
  // The slotted face, bored for the ejector rods; the plate behind it.
  slotted(g,'face',steel,d.movingPlaten,zc,xf,xf+face,d.ejector.rods.map(([y,z])=>[y,zc+z,d.ejectorHole/2]),12);
  bx(g,'platen',platenPaint,[xf+face,xf+p.plate],[-hw,hw],[z0,z1]);
  // The casting behind: a rim the tie bars pass through, a hub for the ejector, webs between.
  const x=[xf+p.plate,xb];
  bx(g,'rim_top',platenPaint,x,[-hw,hw],[z1-p.rim,z1]);
  bx(g,'rim_bottom',platenPaint,x,[-hw,hw],[z0,z0+p.rim]);
  for(const sy of [-1,1]){
    // Each side cored: a pocket between the rim's bands.
    bx(g,`rim_${side(sy)}`,platenPaint,x,[sy*(hw-p.side),sy*(hw-p.pocket)],[z0+p.rim,z1-p.rim]);
    for(const [k,xs] of [[x[0],x[0]+60],[x[1]-60,x[1]]].entries())
      bx(g,`rim_${side(sy)}_band_${k}`,platenPaint,xs,[sy*(hw-p.pocket),sy*hw],[z0+p.rim,z1-p.rim]);
    bx(g,`web_${side(sy)}`,platenPaint,x,[sy*p.hub,sy*(hw-p.side)],[zc-60,zc+60]);
  }
  bx(g,'hub',platenPaint,x,[-p.hub,p.hub],[zc-p.hub,zc+p.hub]);
  for(const sz of [-1,1])bx(g,`web_${sz>0?'upper':'lower'}`,platenPaint,x,[-60,60],[zc+sz*p.hub,zc+sz*(H/2-p.rim)]);
  // Bushings on the tie bars, shoes on the ways.
  for(const b of L.bars){
    rod(g,`bushing_front_${b.tag}`,steel,140,'x',xf-12,xf,b.y,b.z,20);
    rod(g,`bushing_rear_${b.tag}`,steel,140,'x',xb,xb+20,b.y,b.z,20);
  }
  for(const sy of [-1,1])bx(g,`shoe_${side(sy)}`,platenPaint,[xf,xb],[sy*d.way.y[0],sy*d.way.y[1]],[L.shoe,z0]);
  // What the toggle links pin to, and the posts the ejector plate rides.
  const lug=p.lug,link=p.link,xp=xb+lug.pin,[lw,lh]=link.section,[er,ew]=link.eye;
  for(const [sy,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
    const tag=`${sz>0?'upper':'lower'}_${side(sy)}`,c=sy*lug.y,zl=zc+sz*lug.z;
    for(const [k,o] of [-85,85].entries())bx(g,`lug_${tag}_${k}`,platenPaint,[xb,xb+lug.reach],[c+o-20,c+o+20],[zl-90,zl+90]);
    rod(g,`lug_pin_${tag}`,steel,45,'y',c-115,c+115,xp,zl,12);
    rod(g,`ejector_post_${tag}`,steel,25,'x',xb,xb+p.post.reach,sy*p.post.at,zc+sz*p.post.at,12);
    // The toggle's link as a bar: an eye on the pin between the lug's plates, and a bar running back into the
    // covers' mouth, where its end stays at every die height. A picture only: the real links fold as the
    // platen moves, and the cell's envelope has nothing in this space, so the link carries no collision for it.
    rod(g,`link_eye_${tag}`,casting,er,'y',c-ew/2,c+ew/2,xp,zl,16);
    bx(g,`link_bar_${tag}`,casting,[xp,xp+link.length],[c-lw/2,c+lw/2],[zl-lh/2,zl+lh/2]);
  }
  return g;
}

/** The ejector: the rods' ends in the platen's face, the plate behind the platen that drives them. */
function ejectorVisual(L){
  const d=dimensions,e=d.env,g=G(),zc=L.centre,xf=L.platen[0],xb=xf+e.platen[1],j=d.ejector,xp=xf+d.ejectorPlate,post=d.moving.post.at;
  j.rods.forEach(([y,z],i)=>rod(g,`rod_${i}`,steel,j.rod/2,'x',xf,xf+j.rodLength,y,zc+z,8));
  bx(g,'plate',casting,[xp,xp+j.plate[2]],[-j.plate[0]/2,j.plate[0]/2],[zc-j.plate[1]/2,zc+j.plate[1]/2]);
  rod(g,'ram',steel,45,'x',xb-60,xp,0,zc,16);
  for(const [i,[sy,sz]] of [[1,1],[-1,1],[1,-1],[-1,-1]].entries())
    rod(g,`bushing_${i}`,trim,40,'x',xp-10,xp+j.plate[2]+10,sy*post,zc+sz*post,8);
  return g;
}

/** The plunger: tip, rod and coupling, and the shot cylinder's rod behind them. */
function plungerVisual(L){
  const d=dimensions,g=G(),p=d.plunger,z=d.E;
  let x=L.rest;
  const run=(name,mat,diameter,length,radial)=>{rod(g,name,mat,diameter/2,'x',x-length,x,0,z,radial);x-=length;};
  run('tip',copper,d.tip,p.tip,24);
  run('rod',steel,p.rod,p.rodLength,16);
  run('coupling',dark,p.coupling,p.couplingLength,16);
  run('piston_rod',chrome,p.piston,p.pistonLength,16);
  return g;
}

/** The operator-side safety door's leaf, standing shut. */
function doorVisual(L){
  const d=dimensions,g=G(),{x,y,z}=L.leaf,k=d.leaf,t=k.member,ym=(y[0]+y[1])/2,inner=[z[0]+t,z[1]-t];
  bx(g,'rail_bottom',yellow,x,y,[z[0],inner[0]]);
  bx(g,'rail_top',yellow,x,y,[inner[1],z[1]]);
  bx(g,'stile_lead',yellow,[x[0],x[0]+t],y,inner);
  bx(g,'stile_tail',yellow,[x[1]-t,x[1]],y,inner);
  const edges=[x[0]+t,...k.mullions.flatMap(c=>[c-t/2,c+t/2]),x[1]-t];
  k.mullions.forEach((c,i)=>bx(g,`mullion_${i}`,yellow,[c-t/2,c+t/2],y,inner));
  for(let i=0;i<edges.length/2;i++){
    const bay=[edges[2*i],edges[2*i+1]];
    bx(g,`rail_mid_${i}`,yellow,bay,y,k.rail);
    bx(g,`panel_${i}`,guardSheet,bay,[ym-4,ym+4],[inner[0],k.rail[0]]);
    bx(g,`pane_${i}`,glass,bay,[ym-3,ym+3],[k.rail[1],inner[1]]);
  }
  // The handle on the leading stile, toward the operator.
  const hx=x[0]+t/2,hy=y[0]-38;
  cyl(g,'handle',dark,11,hx,hy,1400,1700,12);
  for(const [i,hz] of [1430,1670].entries())rod(g,`handle_stub_${i}`,dark,8,'y',hy,y[0],hx,hz,8);
  return g;
}

export function definition(){
  const d=dimensions,e=d.env,L=layout(),E=L.envelope,links=[],joints=[];
  const slide=(name,parent,child,origin,axis,upper,velocity)=>joints.push({name,type:'prismatic',parent,child,
    xyz:origin.map(m),axis,limit:{lower:0,upper:m(upper),velocity,effort:0}});

  // --- body: everything that stands still. Its frame is the machine's. ---
  links.push({name:'body',visual:visual(bodyVisual(L),[0,0,0]),collisions:bodyCollisions(L)});

  // --- clamp: 0 with the platens the least die apart, up to the thickest die opened by the die stroke ---
  const mp=E.moving_platen;
  links.push({name:'moving_platen',visual:visual(movingPlatenVisual(L),L.platen),collisions:[cbox(mp.x,mp.y,mp.z,L.platen)]});
  slide('clamp','body','moving_platen',L.platen,[1,0,0],d.dieThickness[1]+d.dieStroke-d.dieThickness[0],e.speed.clamp);

  // --- eject: the ejector plate toward the die, out of the moving platen's face ---
  // Its collision is the rods' ends, which come out of the face into the die space. Not the plate behind the
  // platen: with a thick die open that plate stands in the covers' mouth, where the envelope's toggle end is
  // one solid box, and the model would meet itself.
  const j=d.ejector,[wide,high]=[0,1].map(i=>Math.max(...j.rods.map(r=>Math.abs(r[i])))+j.rod/2);
  links.push({name:'ejector',visual:visual(ejectorVisual(L),L.platen),
    collisions:[cbox([L.platen[0],L.platen[0]+j.rodLength],[-wide,wide],[L.centre-high,L.centre+high],L.platen)]});
  slide('eject','moving_platen','ejector',[0,0,0],[-1,0,0],d.ejectorStroke,e.speed.eject);

  // --- shot: the plunger tip from rest, behind the pour hole, toward the die ---
  links.push({name:'plunger',visual:visual(plungerVisual(L),L.tip),collisions:[cbar(d.tip/2,[L.rest-d.plunger.tip,L.rest],0,d.E,L.tip)]});
  slide('shot','body','plunger',L.tip,[1,0,0],d.plungerStroke,d.injectionSpeed);

  // --- door: the operator-side leaf, shut at 0, sliding toward the toggle end ---
  links.push({name:'door',visual:visual(doorVisual(L),L.door),collisions:[cbox(L.leaf.x,L.leaf.y,L.leaf.z,L.door)]});
  slide('door','body','door',L.door,[1,0,0],L.travel,e.speed.door);
  // No invented mass, centre of gravity or inertia.
  return {name:'ube_ub850is2_reference',links,joints};
}
