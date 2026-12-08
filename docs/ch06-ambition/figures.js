import * as T from '../vendor/three.module.js';

const response = await fetch(new URL('./art/study-mesh.json', import.meta.url));
if (!response.ok) throw Error('人物网格未能载入');
const studies = await response.json();

const wardrobe = {
  page:     [1.02, .98, '#515b5e', '#4d4034', 'pullover'],
  eustace:  [.93, 1.05, '#394852', '#5a5349', 'jacket'],
  hinton:   [.96, 1.03, '#5d6668', '#a09b8f', 'jacket'],
  hassabis: [.95, .97, '#46545c', '#322f2c', 'jacket'],
  legg:     [.93, 1.06, '#565c4e', '#594637', 'cardigan'],
  silver:   [1.01, 1, '#4f626c', '#574a40', 'pullover'],
  suleyman: [1.04, 1.02, '#564a40', '#42372e', 'jacket'],
  thiel:    [1.04, 1.01, '#394448', '#716452', 'jacket'],
  mnih:     [.96, .99, '#365951', '#4d4136', 'cardigan'],
  dean:     [1.04, 1.02, '#5c6053', '#615447', 'pullover'],
  graves:   [.94, 1.04, '#625b63', '#594a40', 'cardigan']
};

// Jaw width, cheek width, nose relief, and complexion for the cast.
const features={
 page:[1.08,1.04,1.02,'#c6a08a'], eustace:[1.12,1.05,1.06,'#c4a08a'],
 hinton:[.9,.96,1.12,'#c8a18e'], hassabis:[.95,1.07,.95,'#b68b71'],
 legg:[.90,.96,1.04,'#c2a18c'], silver:[.97,1.06,1,'#c49a84'],
 suleyman:[1.09,1.06,1.09,'#ae8268'], thiel:[1.12,.98,1.05,'#cda892'],
 mnih:[.96,1,.96,'#c19a82'], dean:[1.12,1.03,1.01,'#c29980'],
 graves:[.92,1.04,1.06,'#c6a08b']
};

// Head coordinates are in the source mesh's scale.
const headProfiles = {
  eustace: {hairlineOffset: .02, templeRise: .12, partSlope: .075, crownReduction: .15, hairVolume: .012, eyeScale: 1.07},
  legg: {hairlineOffset: -.17, templeRise: .145, partSlope: -.11, crownReduction: .24, hairVolume: .014, eyeScale: 1}
};

function study(key, transform) {
  const vertices=[], colors=[];
  const source=studies[key];
  for(let i=0;i<source.positions.length;i+=3){
    const [x,y,z]=source.positions.slice(i,i+3).map(value=>value/1000);
    const [point,color]=transform(x,y,z);
    vertices.push(...point);colors.push(color.r,color.g,color.b);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(source.index);
  geometry.computeVertexNormals();
  return geometry;
}

// Elliptical cross sections follow the cut of each garment.
function garment(rings){
  const points=[],indices=[],sides=32;
  for(const [y,width,depth,offset=0] of rings){
    for(let i=0;i<sides;i++){
      const a=i*2*Math.PI/sides;
      points.push(width*Math.sin(a),y,offset+depth*Math.cos(a));
    }
  }
  for(let j=1;j<rings.length;j++)for(let i=0;i<sides;i++){
    const a=(j-1)*sides+i,b=(j-1)*sides+(i+1)%sides;
    indices.push(a,b,a+sides,b,b+sides,a+sides);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}

export function buildFigure(id,root){
  const [width,height,coat,hair,cut]=wardrobe[id];
  root.scale.set(width,height,width);
  function part(parent,geometry,color,name,position=[0,0,0],options={}){
    const material=new T.MeshStandardMaterial({color,roughness:.81,...options});
    const model=new T.Mesh(geometry,material);model.name=name;
    model.position.set(...position);model.castShadow=true;model.receiveShadow=true;
    parent.add(model);return model;
  }
  function panel(parent,points,color){
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
    geom.setIndex([0,1,2,0,2,3]);geom.computeVertexNormals();
    return part(parent,geom,color,'tailoring',[0,0,0],{side:T.DoubleSide});
  }
  const [jaw,cheek,nose,complexion]=features[id];
  const skin=new T.Color(complexion),lip=new T.Color('#975f55'),hairColor=new T.Color(hair);
  const profile=headProfiles[id];
  const eyeScale=profile?.eyeScale??1;
  const head=new T.Group();head.position.y=1.48;root.add(head);
  const headGeo=study('head',(x,y,z)=>{
    const front=T.MathUtils.clamp((z+.45)/1.75,0,1);
    const temples=Math.exp(-Math.pow((Math.abs(x)-.7)/.22,2));
    const line=6.72+front*.98+(profile?.templeRise??.22)*temples+
      (profile?.hairlineOffset??(id==='hinton'?.31:0))+(profile?.partSlope??0)*x*front;
    const outerTemple=T.MathUtils.smoothstep(Math.abs(x),.58,.77);
    const aboveEar=T.MathUtils.smoothstep(y,7.25,7.57);
    const earCoverage=profile?T.MathUtils.lerp(1,aboveEar,outerTemple):1;
    const scalp=T.MathUtils.smoothstep(y,line-.035,line+.045)*earCoverage;
    const lips=Math.exp(-Math.pow(x/.25,4)-Math.pow((y-6.57)/.09,2))*Math.min(1,Math.max(0,(z-1.38)*7));
    const eyebrow=Math.exp(-Math.pow((Math.abs(x)-.32)/.21,4)-Math.pow((y-7.48-.05*Math.cos(x*7))/.047,2))*Math.min(1,Math.max(0,z));
    const tone=skin.clone().lerp(lip,lips*.9).lerp(hairColor,Math.max(scalp,eyebrow*.84));
    const strandPhase=profile?36*x+14*z+2*Math.sin(8*y)+profile.partSlope*z*26:
      48*x+13*z+2*Math.sin(8*y);
    tone.multiplyScalar(1+.024*Math.sin(x*108+y*77+z*19)+scalp*.16*Math.sin(strandPhase));
    const shape=1+(jaw-1)*Math.exp(-((y-6.45)**2)/.13)+(cheek-1)*Math.exp(-((y-7.05)**2)/.12);
    const bridge=(nose-1)*Math.exp(-(x*x)/.1-((y-6.98)**2)/.12)*front;
    const crown=(profile?.crownReduction??0)*T.MathUtils.smoothstep(y,7.48,8.5);
    const hairLift=profile?profile.hairVolume*(.89+.11*Math.cos(strandPhase)):0;
    const eyelidWeight=Math.exp(-((Math.abs(x)-.3)**2)/.052-((y-7.29)**2)/.041)*front;
    const eyelidLift=(y-7.29)*(eyeScale-1)*eyelidWeight*.117;
    const height=(y-5.76-crown)*.117+(.008+hairLift)*scalp+eyelidLift;
    const breadth=x*.119*shape*(1+(.055+hairLift*2.5)*scalp);
    const depth=(z-.23+bridge)*.115*(1+(.06+hairLift*2)*scalp);
    return [[breadth,height,depth],tone];
  });
  const jawOpen=headGeo.attributes.position.clone();
  for(let i=0;i<jawOpen.count;i++){
    const x=jawOpen.getX(i),y=jawOpen.getY(i),z=jawOpen.getZ(i);
    const weight=T.MathUtils.smoothstep(z,.065,.13)*Math.exp(-((y-.078)**2)/.00021-(x*x)/.0012);
    jawOpen.setY(i,y-.009*weight);
  }
  headGeo.morphAttributes.position=[jawOpen];
  const face=part(head,headGeo,'#ffffff','face',[0,0,0],{vertexColors:true});
  for(const side of [-1,1]){
    const eye=part(head,new T.SphereGeometry(.0166,24,16),'#cfc7b5','eye',[side*.036,.179,.117],{roughness:.36});
    const iris=part(eye,new T.SphereGeometry(.0063,16,12),'#463d2f','iris',[0,0,.015]);iris.scale.z=.33;
    eye.scale.set(eyeScale,eyeScale,1);
    if(['hassabis','eustace','hinton'].includes(id)){
      const frame=part(head,new T.TorusGeometry(.033,.0014,8,44),'#625e54','frame',[side*.04,.179,.157],{metalness:.55});
      frame.scale.y=.63;
      part(head,new T.BoxGeometry(.008,.003,.134),'#625e54','temple',[side*.079,.179,.093]);
    }
  }
  if(['hassabis','eustace','hinton'].includes(id))part(head,new T.BoxGeometry(.024,.0022,.004),'#625e54','bridge',[0,.181,.158]);
  const torso=part(root,garment([[.77,.188,.118],[.82,.201,.126],[.99,.17,.116],[1.12,.18,.125],[1.32,.211,.142],[1.399,.231,.113],[1.431,.193,.101],[1.485,.086,.069],[1.50,.069,.065]]),coat,'coat');
  panel(root,[[-.075,1.47,.074],[.075,1.47,.074],[.025,1.26,.148],[-.025,1.26,.148]],'#c1c0b3');
  if(cut!=='pullover'){
    for(const sign of [-1,1]){
      panel(root,[[sign*.08,1.475,.075],[sign*.16,1.40,.09],[sign*.112,1.35,.134],[sign*.016,1.16,.14]],new T.Color(coat).multiplyScalar(1.17));
    }
    for(let i=0;i<3;i++)part(root,new T.SphereGeometry(.007,10,8),'#302d29','button',[.014,1.15-i*.092,.133]);
  }
  const arms=[];
  for(const side of [-1,1]){
    const leg=part(root,garment([[.075,.076,.083],[.106,.084,.086],[.16,.076,.085],[.425,.081,.085,.014],[.458,.087,.09,.021],[.51,.088,.094],[.72,.108,.113],[.88,.112,.126]]),'#373b3b','trousers',[side*.096,0,0]);
    leg.rotation.z=side*.026;
    const shoe=part(root,new T.SphereGeometry(1,30,18),'#38312d','shoe',[side*.105,.073,.051],{roughness:.42});
    shoe.scale.set(.08,.065,.15);
    const arm=new T.Group();root.add(arm);arm.position.set(side*.201,1.379,0);arm.rotation.z=side*.09;
    part(arm,garment([[-.519,.05,.047,.034],[-.49,.057,.055,.028],[-.32,.069,.068,-.011],[-.27,.076,.078,-.019],[-.15,.071,.075],[.012,.078,.088],[.042,.054,.064]]),coat,'sleeve');
    part(arm,garment([[-.53,.049,.044,.035],[-.515,.052,.047,.035]]),'#c0bdb1','shirt cuff');
    // Rotate the source hand from the rest pose into the line of the sleeve.
    const handGeo=study('hand',(x,y,z)=>{
      const a=(x-4.14)*.108,b=(y-2.6)*.108,c=(z-1.52)*.108;
      return [[.77*a+.32*b-.55*c,.62*b-.70*c-.36*a,.54*a+.70*b+.47*c],skin];
    });
    const hand=part(arm,handGeo,'#ffffff','hand',[0,-.525,.034],{vertexColors:true});
    hand.scale.x=side;arms.push(arm);
  }
  return {head,arms,torso,face};
}

