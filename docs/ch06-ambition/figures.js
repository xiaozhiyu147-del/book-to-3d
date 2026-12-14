import * as T from '../vendor/three.module.js';

// Chapter 6 • original sculpted miniatures. Dimensions below are in millimetres.
// Width, height, tailoring, wool, hair, skin, hairstyle, jaw, frames, accent.
const cast = {
  page:     [1.02,.98,'knit',  '#406377','#51352e','#ffbd91','wave', 1.04, null,   '#c87a46'],
  eustace:  [.93,1.05,'suit',  '#354e65','#66534c','#ffc398','high', 1.08,'square','#b3503f'],
  hinton:   [.96,1.03,'jacket','#566975','#d2cdc1','#fac4a7','silver',.92,'round','#597684'],
  hassabis: [.95,.97,'jacket', '#30465d','#332628','#eeb083','part',1.04,'dark', '#498486'],
  legg:     [.93,1.06,'knit',  '#557066','#996344','#ffcca3','crop',.95,null,   '#cf8d4d'],
  silver:   [1.01,1,'knit',    '#385578','#644033','#f8bb94','part',1.01,null,  '#81b3b4'],
  suleyman: [1.04,1.02,'jacket','#704b3f','#382628','#d79369','curl',1.09,null,  '#c79350'],
  thiel:    [1.04,1.01,'suit', '#344b53','#956747','#ffcaab','part',.98,null,   '#487e86'],
  mnih:     [.96,.99,'knit',   '#28635e','#48312e','#f4b58c','curl',.96,null,   '#db9456'],
  dean:     [1.04,1.02,'jacket','#566456','#6b4738','#f8b88a','high',1.08,null,  '#b27343'],
  graves:   [.94,1.04,'knit',  '#764859','#58352a','#ffc29e','wave',.95,'round','#ce9455']
};

const vec = p => new T.Vector3(...p);
const tint = (color, amount) => new T.Color(color).multiplyScalar(amount);
const tau = Math.PI * 2;
const sides = [-1,1];

// Combine static details per moving part, so e.g. the full hairstyle is one draw call.
function batch(parent, name, roughness=.77) {
  const positions=[], colors=[], indices=[];
  function add(geometry, shade) {
    const p=geometry.attributes.position, start=positions.length/3;
    const flat=typeof shade==='function' ? null : new T.Color(shade);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      const c=flat || shade(x,y,z);
      positions.push(x/1000,y/1000,z/1000);
      colors.push(c.r,c.g,c.b);
    }
    for(const index of geometry.index.array) indices.push(start+index);
    geometry.dispose();
  }
  function oval(center, radii, color, tilt=0) {
    add(new T.SphereGeometry(1,24,16).scale(...radii).rotateZ(tilt).translate(...center),color);
  }
  function line(points, radius, color, closed=false) {
    const path=new T.CatmullRomCurve3(points.map(vec),closed);
    add(new T.TubeGeometry(path,Math.max(12,points.length*2),radius,8,closed),color);
    if(!closed) for(const p of [points[0],points.at(-1)]) oval(p,[radius,radius,radius],color);
  }
  function finish() {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness}));
    m.castShadow=true;
    m.name=name;
    parent.add(m);
    return m;
  }
  return {add,oval,line,finish,count:()=>positions.length/3};
}

// Closed horizontal rings. Shared vertices at the seam keep the lighting continuous.
function rings(rows, point, count=48) {
  const positions=[], indices=[];
  for(let j=0;j<=rows;j++) for(let i=0;i<count;i++){
    positions.push(...point(j/rows,tau*i/count));
    if(j===rows)continue;
    const a=j*count+i, b=j*count+(i+1)%count;
    indices.push(a,b,a+count,b,b+count,a+count);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setIndex(indices);
  return g;
}

function loft(profile) {
  return rings(profile.length-1,(v,a)=>{
    const [y,w,d,z=0,x=0]=profile[Math.round(v*(profile.length-1))];
    return [x+w*Math.sin(a),y,z+d*Math.cos(a)];
  },32);
}

// Tapered, swept locks with an elliptical cross-section following the curve.
function lock(hair,points,width,depth,color) {
  const path=new T.CatmullRomCurve3(points.map(vec));
  hair.add(rings(24,(t,a)=>{
    const p=path.getPoint(t), tangent=path.getTangent(t);
    const normal=new T.Vector3(-tangent.y,tangent.x,0).normalize();
    const binormal=new T.Vector3().crossVectors(tangent,normal);
    const f=Math.sin(Math.PI*t)**.63*(1.23-.54*t);
    return p.addScaledVector(normal,width*f*Math.cos(a))
      .addScaledVector(binormal,depth*f*Math.sin(a)).toArray();
  },20),color);
}

function hairstyle(head,style,color,mirror) {
  const hair=batch(head,'sculpted hair',.68);
  const short=style==='high'||style==='silver', curly=style==='curl';
  hair.add(rings(44,(t,a)=>{
    const front=Math.cos(a), x=Math.sin(a);
    const edge=1.83-.67*front-(short ? .24 : 0)*Math.max(front,0)
      +.22*Math.exp(-((Math.abs(front)-.26)**2)/.022)*(front>0?1:0)
      +.055*Math.sin(4*a)*Math.max(front,0);
    // Turn the hairline inward so it meets the skull at the nape and temples.
    const fold=Math.max(0,1-18*t);
    const angle=(1-t)*edge, radius=Math.sin(angle)*(1-.34*fold*fold);
    return [172*radius*x,158+(short?188:198)*Math.cos(angle)+fold*12,-7+168*radius*front+fold*12];
  },64),(x,y,z)=>tint(color,.72+.32*T.MathUtils.smoothstep(y,130,340)));
  const sweep=(p,w,d,k)=>lock(hair,p.map(([x,y,z])=>[mirror*x,y,z]),w,d,tint(color,k));
  if(style==='crop'){
    for(let i=-2;i<=2;i++){
      sweep([[i*40-17,312-i*i*6,38],[i*42-5,333-i*i*10,68],
        [i*44+15,304-i*i*9,101],[i*45+27,274-i*i*11,107]],33,28,1.08+i*.05);
    }
  }else if(curly){
    for(let i=-3;i<=3;i++){
      const x=i*39,y=298-i*i*5;
      hair.oval([x,y+8*Math.cos(i*4),86-i*i*3],[51,53,52],tint(color,1+i%2*.16),i*.22);
      hair.oval([x,y+28,27],[49,44,57],tint(color,1.1));
    }
  }else if(short){
    sweep([[110,268,24],[58,323,63],[-30,335,55],[-119,274,44]],30,32,1.1);
    sweep([[74,310,68],[8,304,113],[-80,283,105],[-143,232,53]],23,24,1.18);
    for(const s of sides) sweep([[s*83,290,42],[s*135,249,66],[s*153,193,51],[s*153,142,39]],20,22,.94);
  }else{
    const drop=style==='wave'?25:0;
    sweep([[82,296,54],[24,333,72],[-72,325,65],[-137,256,34]],45,48,1.08);
    sweep([[73,298,83],[9,308,115],[-95,277,101],[-145,211,61]],37,33,1.23);
    sweep([[72,304,91],[26,282,135],[-49,257-drop*.55,147],[-108,241-drop,107]],24,20,1.05);
    sweep([[52,304,76],[94,288,94],[139,235,78],[152,163,43]],34,26,.96);
    sweep([[65,299,100],[96,261,118],[129,229,91]],16,13,1.25);
    if(style==='wave')sweep([[-46,319,53],[-117,298,83],[-156,241,43],[-151,185,34]],25,24,1.06);
  }
  hair.finish();
}

function spectacles(head,type){
  const frames=batch(head,'spectacles',.39);
  const wire=type==='round', color=wire?'#745240':'#302e35';
  const power=wire ? 1 : type==='square' ? .58 : .87;
  const curve=v=>Math.sign(v)*Math.abs(v)**power;
  for(const s of sides){
    const rim=Array.from({length:40},(_,i)=>{
      const a=i*tau/40, u=curve(Math.cos(a));
      return [s*(66+52*u),147+(wire?44:37)*curve(Math.sin(a)),168-14*u];
    });
    frames.line(rim,wire?3.5:5.2,color,true);
    frames.line([[s*118,154,154],[s*143,155,127],[s*163,151,55],[s*166,141,15]],3.7,color);
    frames.oval([s*116,155,160],[5,2.7,2.4],'#d2aa68');
  }
  frames.line([[-15,150,182],[0,154,184],[15,150,182]],wire?3:4,color);
  frames.finish();
}

function portrait(head,id,skin,hair,style,jaw,frames) {
  const face=batch(head,'face');
  head.scale.x=1+(jaw-1)*.83;
  head.scale.y=1-(jaw-1)*.48;
  const blush=new T.Color('#ed806a');
  const shape=y=>{
    const h=(y-148)/170, r=Math.sqrt(Math.max(0,1-Math.abs(h)**2.35));
    const cheek=Math.exp(-(((y-84)/53)**2));
    return [r*(156+(jaw-1)*116*cheek),r*150,6+cheek*5];
  };
  function front(x,y){
    const [w,d,z]=shape(y);
    return z+d*Math.sqrt(Math.max(0,1-(x/w)**2));
  }
  face.add(rings(48,(v,a)=>{
    const y=148-170*Math.cos(Math.PI*v), [w,d,z]=shape(y);
    return [w*Math.sin(a),y,z+d*Math.cos(a)];
  },72),(x,y,z)=>{
    const flush=Math.exp(-(((Math.abs(x)-94)/40)**2+((y-94)/26)**2));
    const shade=1-.15*T.MathUtils.smoothstep(y,202,270)-.12*T.MathUtils.smoothstep(-y,-37,18);
    return tint(skin,shade).lerp(blush,z>40?flush*.58:0);
  });
  for(const s of sides){
    face.oval([154*s,114,10],[32,41,24],skin,-s*.22);
    face.oval([164*s,114,28],[15,24,7],new T.Color(skin).lerp(blush,.61),-s*.22);
    face.oval([155*s,104,32],[9,12,6],skin);
  }
  face.oval([0,110,153],[18,16,17],new T.Color(skin).lerp(blush,.23));
  const eyes=batch(head,'eyes and brows',.46);
  const eyeX=id==='legg'?57:63, brow=style==='silver'?'#837068':hair;
  for(const s of sides){
    const x=s*eyeX,z=front(x,144);
    const eyeHeight=['thiel','hinton','dean'].includes(id)?17:21;
    eyes.oval([x,144,z],[14,eyeHeight,9],'#30232a');
    eyes.oval([x-3,151,z+8],[4.2,5,2.1],'#fff8e9');
    eyes.oval([x+3,135,z+8],[2,2,1.5],'#c19167');
    const rise=(s===1 && ['page','hassabis','mnih'].includes(id))?6:0;
    const arch=[[36,200],[54,206],[74,206],[94,198]].map(([u,y])=>[s*u,y+rise,front(u,y+rise)+3]);
    lock(eyes,arch,7,5,brow);
  }
  eyes.finish();
  // The existing dialogue controller expects the first face morph to open the mouth.
  const firstLip=face.count();
  const smile=['mnih','page','legg','hinton'].includes(id)?12:8;
  const lipPoint=(x,v)=>{
    const y=57+smile*(x/35)**2+v;
    return [x,y,front(x,y)+2];
  };
  face.line([-35,-24,-12,0,12,24,35].map(x=>lipPoint(x,0)),3.2,'#793d37');
  const mesh=face.finish(), g=mesh.geometry, p=g.attributes.position;
  mesh.material.emissive.copy(tint(skin,.045));
  const open=p.clone();
  for(let i=firstLip;i<p.count;i++){
    const x=p.getX(i)*1000, y=p.getY(i)*1000;
    const weight=Math.max(0,1-(x/35)**2);
    const delta=y-57-smile*(x/35)**2;
    const nextY=y+(delta*2.5-6)*weight;
    open.setY(i,nextY/1000);
    open.setZ(i,p.getZ(i)+(front(x,nextY)-front(x,y))/1000);
  }
  g.morphAttributes.position=[open];
  mesh.updateMorphTargets();
  hairstyle(head,style,hair,['thiel','silver','graves','dean'].includes(id)?-1:1);
  if(frames)spectacles(head,frames);
  return mesh;
}

// Map shirt fronts, lapels and seams onto the same curved surface as the coat.
function clothing(root,cut,coat,accent,skin){
  const body=batch(root,'coat');
  const profile=[
    [753,1,1],[754,164,102],[764,195,122],[789,205,128],[844,204,127],
    [991,188,123],[1130,192,132],[1260,215,144],[1330,224,139],
    [1377,213,120],[1405,169,109],[1433,94,83],[1438,67,63],[1439,1,1]
  ];
  body.add(loft(profile),coat);
  const shirt=cut==='jacket'?'#c7dce1':'#f1dec1', trim=tint(coat,.63), lapel=tint(coat,1.36);
  function surface(x,y,lift=0){
    const j=profile.findIndex(row=>row[0]>=y);
    const [y0,w0,d0]=profile[j-1], [y1,w1,d1]=profile[j];
    const t=(y-y0)/(y1-y0), w=w0+(w1-w0)*t;
    return [x,y,lift+(d0+(d1-d0)*t)*Math.sqrt(Math.max(0,1-(x/w)**2))];
  }
  function patch(rows,color,lift){
    const pos=[],idx=[],n=12;
    for(let j=1;j<rows.length;j++){
      const a=vec(rows[j-1]),b=vec(rows[j]);
      const steps=Math.ceil((b.x-a.x)/10);
      for(let k=j===1?0:1;k<=steps;k++){
        const {x:y,y:left,z:right}=a.clone().lerp(b,k/steps);
        const base=pos.length/3;
        for(let i=0;i<=n;i++){
          pos.push(...surface(left+(right-left)*i/n,y,lift));
          const m=base+i;
          if(base && i<n)idx.push(m-n-1,m-n,m,m-n,m+1,m);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setIndex(idx);body.add(g,color);
  }
  body.add(loft([[1380,68,65],[1464,61,61],[1530,63,64]]),tint(skin,.8));
  body.add(loft([[1414,94,88],[1429,91,91],[1444,85,80],[1455,72,69],[1455,61,60]]),shirt);
  const knit=cut==='knit', formal=cut==='suit';
  patch([[knit?1326:1150,-1,1],[1384,-84,84],[1431,-85,85]],shirt,4);
  if(formal) {
    patch([[1145,-18,18],[1348,-11,11],[1380,-17,17]],accent,9);
    patch([[1355,-12,12],[1382,-26,26],[1405,-20,20]],tint(accent,1.16),12);
  }
  for(const s of sides){
    function sidePatch(rows,color,lift){
      patch(rows.map(([y,a,b])=>s>0?[y,a,b]:[y,-b,-a]),color,lift);
    }
    if(!knit){
      sidePatch([[1125,0,1],[1314,51,146],[1332,57,119],[1342,60,151],[1411,78,109],[1420,79,84]],lapel,8);
      body.line([[0,1126],[32,1242],[66,1360],[78,1410]].map(([x,y])=>surface(s*x,y,11)),2,trim);
    }else{
      body.line([[0,1312],[49,1352],[91,1391],[88,1425]].map(([x,y])=>surface(s*x,y,5)),9,trim);
    }
    sidePatch([[1348,53,54],[1396,14,78],[1429,58,72]],'#fff6e2',15);
  }
  if(!knit){
    for(const y of [1088,973,858])body.oval(surface(0,y,4),[11,11,5],'#24232a');
    body.line([surface(94,1245,5),surface(129,1245,5),surface(164,1245,5)],5,trim);
    patch([[1246,107,152],[1265,140,142]],formal?accent:shirt,8);
  }else{
    body.add(loft([[767,196,123],[783,206,129],[810,207,130]]),trim);
  }
  return body.finish();
}

export function buildFigure(id,root) {
  const [width,height,cut,coat,hair,skin,style,jaw,frames,accent]=cast[id];
  root.scale.set(width,height,width);
  const head=new T.Group();
  head.position.set(0,1.48,.03);
  root.add(head);
  const face=portrait(head,id,skin,hair,style,jaw,frames);
  const torso=clothing(root,cut,coat,accent,skin);
  const legs=batch(root,'trousers and shoes');
  const arms=[];
  for(const s of sides){
    const arm=new T.Group();
    arm.position.set(s*.207,1.335,0);
    arm.rotation.z=s*.09;
    root.add(arm);
    const sleeve=batch(arm,'sleeve and hand');
    sleeve.add(loft([[-476,52,53,51],[-463,62,61,47],[-430,63,65,39],
      [-300,71,74,5],[-259,79,77,1],[-229,75,77],[-88,80,86],
      [0,84,89],[35,74,78],[57,54,63],[71,26,32],[74,1,1]]),coat);
    sleeve.add(loft([[-487,52,52,56],[-480,55,56,54],[-466,55,56,49]]),
      cut==='knit'?tint(coat,.68):'#fff2df');
    sleeve.oval([0,-524,60],[45,71,51],skin);
    sleeve.oval([-s*24,-516,98],[24,39,23],skin,-s*.3);
    sleeve.finish();
    arms.push(arm);
    const x=106*s, leather=cut==='suit'?'#482e29':'#393337';
    legs.add(loft([[89,74,77,0,x],[118,86,91,0,x],[163,79,85,0,x],
      [407,87,91,18,x],[454,92,98,21,x],[509,91,99,11,x],
      [694,101,110,0,s*99],[806,103,116,0,s*94]]),'#353c4a');
    legs.add(loft([[7,1,1,41,x],[9,88,152,41,x],[30,91,154,41,x],
      [40,89,151,41,x],[44,1,1,41,x]]),cut==='knit'?'#d6c7af':'#292329');
    legs.add(loft([[38,88,149,40,x],[60,86,146,40,x],[86,81,124,23,x],
      [122,77,87,0,x],[134,70,76,0,x]]),leather);
  }
  legs.finish();
  return {head,arms,torso,face};
}
