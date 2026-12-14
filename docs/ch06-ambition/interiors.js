import * as T from '../vendor/three.module.js';

// Room finishes are generated locally. Each room owns its maps, so leaving a
// scene releases its textures along with the existing chapter geometry.
function texture(w,h,draw){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  let seed=1907;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  draw(c.getContext('2d'),w,h,random);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

function gradient(g,w,h,stops){
  const light=g.createLinearGradient(0,0,0,h);
  stops.forEach(([p,c])=>light.addColorStop(p,c));
  g.fillStyle=light;g.fillRect(0,0,w,h);
}
function dust(g,w,h,rand,count){
  for(let i=0;i<count;i++){
    g.fillStyle=i%2?'#ffefd928':'#231e181c';
    g.fillRect(rand()*w,rand()*h,1+rand()*2,1);
  }
}
function halo(g,x,y,r,center,edge){
  const light=g.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,center);light.addColorStop(1,edge);
  g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2);
}

function parquet(g,w,h,rand){
  g.fillStyle='#443125';g.fillRect(0,0,w,h);
  for(let j=0;j<32;j++){
    for(let i=-1;i<4;i++){
      const x=i*256+(j*97)%256,y=j*32;
      g.save();g.beginPath();g.rect(x,y,255,31.4);g.clip();
      g.fillStyle=['#906044','#9f7051','#a07151','#916447','#85573c'][Math.floor(rand()*5)];
      g.fillRect(x,y,256,32);
      for(let n=0;n<32;n++){
        const v=y+rand()*32;
        g.beginPath();g.moveTo(x,v);g.bezierCurveTo(x+70,v+rand()*7,x+175,v-rand()*7,x+256,v);
        g.strokeStyle=n%3?'#4a2e201c':'#fdd09f29';g.stroke();
      }
      g.fillStyle='#f4cb8940';g.fillRect(x,y,256,1);g.restore();
    }
  }
  dust(g,w,h,rand,33000);
}

function carpet(cabin,study){
  return texture(1024,640,(g,w,h,r)=>{
    g.fillStyle=cabin?'#455364':study?'#854c40':'#365356';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){
      g.strokeStyle='#f5db991c';g.beginPath();g.moveTo(x,y+8);g.lineTo(x+8,y);g.lineTo(x+16,y+8);g.lineTo(x+8,y+16);g.closePath();g.stroke();
    }
    for(const [d,l,c] of [[5,9,'#1d2627'],[16,3,'#c69863'],[34,26,'#253c40'],[52,4,'#c99c67'],[62,2,'#bd9366']]){
      g.lineWidth=l;g.strokeStyle=c;g.strokeRect(d,d,w-2*d,h-2*d);
    }
    for(let x=34;x<w-20;x+=24)for(const y of [34,h-34]){
      g.save();g.translate(x,y);g.rotate(.785);g.fillStyle='#b69362';g.fillRect(-5,-5,10,10);g.restore();
    }
    dust(g,w,h,r,73000);
  });
}

// Continuous view through adjacent windows. Cloud banks, water and silhouettes
// use the same horizon, but each pane shows a different part of the view.
function outlook(coast,flight,evening){
  return texture(1536,640,(g,w,h,r)=>{
    gradient(g,w,h,evening?[[0,'#30466b'],[.46,'#ba91a1'],[.62,'#ffc28a'],[1,'#4b5974']]:
      [[0,'#6598bd'],[.36,'#aed4df'],[.62,'#fff0cf'],[1,'#8eabac']]);
    halo(g,315,252,310,'#fff4ccba','#fff1bb00');
    for(let j=0;j<32;j++){
      const x=r()*w,y=56+r()*275;
      g.fillStyle=evening?'#ffd3a635':'#fff7e84d';
      g.beginPath();
      for(let i=0;i<8;i++){
        g.moveTo(x+i*21,y);g.ellipse(x+i*21,y-r()*14,28+r()*51,4+r()*12,0,0,Math.PI*2);
      }
      g.fill();
    }
    if(flight){
      for(let j=0;j<7;j++){
        g.fillStyle=evening?['#ffddbf','#d4b8b9','#bfa9b3','#a59bb0','#8b879e','#75768f','#575f80'][j]:
          ['#fff6da','#e6ebed','#fff9ee','#ccdde5','#f7f6ef','#b9d2e0','#e6eef1'][j];
        for(let x=-20;x<w+80;x+=27){
          g.beginPath();g.ellipse(x,425+j*49+25*Math.sin(x*.009+j)+r()*34,60+r()*80,20+r()*55,0,0,Math.PI*2);g.fill();
        }
      }
    }else if(coast){
      for(let j=0;j<3;j++){
        g.fillStyle=['#9eb6b5','#739698','#456d72'][j];
        g.beginPath();g.moveTo(0,h);
        for(let x=0;x<=w;x+=3)g.lineTo(x,324+j*32+51*Math.sin(x*.008-j*.5)+13*Math.sin(x*.029)+r()*5);
        g.lineTo(w,h);g.fill();
      }
      g.save();g.translate(0,397);gradient(g,w,243,[[0,'#95c5c8'],[1,'#346c76']]);g.restore();
      for(let i=0;i<1800;i++){
        const x=r()*w;g.fillStyle=Math.abs(x-315)<100?'#fff0b792':'#ecfcff62';g.fillRect(x,398+r()*243,2+r()*27,1+r()*1.5);
      }
    }else{
      for(let j=0;j<3;j++)for(let x=0;x<w;){
        const y=265+r()*175+j*79, b=42+r()*102;
        g.fillStyle=['#9baab1','#7a8e96','#526874'][j];g.fillRect(x,y,b,h-y);
        g.fillRect(x+9,y-9,b*.66,11);
        for(let q=x+7;q<x+b-9;q+=17)for(let v=y+10;v<h;v+=25){
          g.fillStyle=r()>.84?'#f4d49cba':'#2f445358';g.fillRect(q,v,10,15);
        }
        x+=b+2;
      }
    }
    dust(g,w,h,r,20000);
  });
}

function presentation(summit){
  return texture(1280,560,(g,w,h,r)=>{
    gradient(g,w,h,[[0,'#19323b'],[1,'#2d5155']]);
    g.strokeStyle='#c4ded216';g.lineWidth=1;
    for(let x=0;x<w;x+=32)g.strokeRect(x,0,32,h);
    for(let y=0;y<h;y+=32)g.strokeRect(0,y,w,32);
    dust(g,w,h,r,32000);
    g.strokeStyle='#d7bc85';g.lineWidth=3;g.strokeRect(22,22,w-44,h-44);
    g.fillStyle='#e5bd7e';g.font='bold 29px Georgia';
    g.fillText(summit?'SAN FRANCISCO    /    2010':'RESEARCH    /    2013',72,104);
    g.fillStyle='#fff1d6';g.font='74px Georgia';
    if(summit){
      g.font='54px Georgia';
      ['Measuring','Machine','Intelligence'].forEach((line,i)=>g.fillText(line,70,217+i*74));
    }else{g.fillText('Deep',70,257);g.fillText('Learning',70,338)}
    const layer=[4,6,7,5,3].map((n,i)=>Array.from({length:n},(_,k)=>[550+i*150,280+(k-(n-1)/2)*62]));
    for(let i=1;i<layer.length;i++)for(const [x,y] of layer[i])for(const [u,v] of layer[i-1]){
      g.strokeStyle=r()>.75?'#f7c06b9c':'#a8ddd353';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
    }
    layer.forEach((list,i)=>list.forEach(([x,y])=>{
      g.fillStyle=i%2?'#f6c17c':'#d9eee0';g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fill();
    }));
    g.fillStyle='#d1b487';g.fillRect(74,454,308,3);
  });
}

// All new items are scenery. Navigation, picking and the chapter's actors stay
// in three-scene.js. Use local dimensions to keep the same shots and sightlines.
export function dressRoom(index,room,{box,bevelBox,cyl,sphere,line,pickedMesh}){
  const cabin=index===5||index===7, study=index===2, summit=index===6;
  const wall=room.getObjectByName('back wall'), floor=room.getObjectByName('floor');
  const {width:w,height:h}=wall.geometry.parameters, z=wall.position.z+.10;
  const brass='#c7985b', walnut='#644131', ink='#203639', cream='#eed4a7';
  const metal={metalness:.42,roughness:.34};
  const all=name=>room.children.filter(o=>o.name===name);
  function coat(mesh,map,roughness=.74){
    mesh.material=new T.MeshStandardMaterial({map,roughness});
    return mesh;
  }
  function lit(mesh,map,color='#ffffff'){
    mesh.material=new T.MeshBasicMaterial({map,color,toneMapped:false});
    mesh.castShadow=mesh.receiveShadow=false;
    return mesh;
  }
  function card(x,y,depth,width,height,map){
    const plane=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,toneMapped:false}));
    plane.position.set(x,y,depth);room.add(plane);return plane;
  }
  const soft=texture(128,128,g=>halo(g,64,64,64,'#140e0bc9','#130d0900'));
  function contact(x,y,depth,width,length){
    const m=card(x,y,depth,width,length,soft);
    m.rotation.x=-Math.PI/2;m.material.transparent=true;m.material.depthWrite=false;
  }
  const wood=texture(768,256,(g,w,h,r)=>{
    gradient(g,w,h,[[0,'#835139'],[.34,'#af7551'],[.62,'#936040'],[1,'#865039']]);
    for(let i=0;i<460;i++){
      const y=r()*h;
      g.strokeStyle=i%2?'#ffe19726':'#45261732';g.beginPath();g.moveTo(0,y);
      g.bezierCurveTo(180,y+Math.sin(y/31)*27,474,y-10+r()*8,w,y);g.stroke();
    }
    dust(g,w,h,r,11000);
  });
  const linen=texture(256,256,(g,w,h,r)=>{
    g.fillStyle='#416064';g.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=3){
      g.fillStyle='#e0d3ac22';g.fillRect(i,0,1,h);g.fillStyle='#0d151629';g.fillRect(0,i,w,1);
    }
    dust(g,w,h,r,9000);
  });
  const boards=texture(1024,1024,parquet);
  coat(floor,boards,.49);
  floor.material.color.set(study?'#b6a08e':index===3||index===4?'#a8bdc8':'#d2cbbe');
  const rug=room.getObjectByName('rug');
  coat(rug,carpet(cabin,study),.98);
  if(cabin){rug.position.z=1.23;rug.scale.set(1.28,1,1.12)}
  const plaster=texture(1024,512,(g,w,h,r)=>{
    const tint=cabin?'#dacbb3':study?'#436060':summit?'#555357':index===0?'#c1b196':'#839797';
    gradient(g,w,h,[[0,'#504339'],[.08,tint],[.76,tint],[1,'#574337']]);
    for(let i=0;i<6;i++)halo(g,90+i*169,92,127,'#ffe9b138','#fff2d600');
    dust(g,w,h,r,28000);
  });
  coat(wall,plaster);

  // Return walls enclose the set without extending into the camera aisle.
  const length=floor.geometry.parameters.depth;
  const sideMap=texture(768,512,(g,w,h,r)=>{
    const hue=cabin?'#cdbda5':study?'#435e57':summit?'#69463f':index===0?'#b9a78a':'#7e908f';
    gradient(g,w,h,[[0,'#423932'],[.13,hue],[.78,hue],[1,'#433637']]);
    for(let j=0;j<4;j++){
      const x=192*j;
      g.fillStyle='#00000016';g.fillRect(x,0,3,h);
      halo(g,x+96,148,140,'#ffdd9980','#ffdc9900');
    }
    dust(g,w,h,r,22000);
  });
  const sides=[];
  for(const s of [-1,1]){
    const start=room.children.length;
    const x=s*w/2;
    const side=box('side wall',[x,h/2,0],[.12,h,length],'#92765d',{shadow:false});
    coat(side,sideMap);side.receiveShadow=false;
    for(const y of [.15,cabin?1.22:1.35,h-.18]){
      box('side rail',[x-s*.07,y,0],[.12,.122,length],walnut,{shadow:false});
      box('side rail fillet',[x-s*.13,y+.04,0],[.016,.023,length],brass,{shadow:false});
    }
    for(let i=0;i<4;i++){
      const depth=length*((i+.5)/4-.5);
      if(!cabin){
        box('sconce backplate',[x-s*.11,2.75,depth],[.086,.68,.33],ink,{shadow:false});
        lit(cyl('opal glass',[x-s*.24,2.75,depth],.109,.107,.5,cream,{shadow:false}),null,'#ffe6aa');
        for(const y of [2.48,3.02])cyl('sconce finial',[x-s*.24,y,depth],.129,.128,.068,brass,metal);
      }
    }
    const group=new T.Group();
    group.add(...room.children.slice(start));room.add(group);
    sides.push(group);
  }
  const roofStart=room.children.length;
  // A shallow cove, set back from the view so high-angle shots remain clear.
  const ceiling=box('ceiling',[0,h+.07,0],[w,.13,length],'#d8cbb7',{shadow:false});
  ceiling.receiveShadow=false;
  for(const s of [-1,1]){
    lit(box('cove light',[s*(w/2-.22),h-.09,0],[.16,.05,length],cream,{shadow:false}),null,'#fff2c6');
  }
  for(const fixture of all('ceiling light')){
    if(cabin)continue;
    lit(fixture,null,'#fff0ce');
    const {x,z}=fixture.position;
    bevelBox('overhead housing',[x,h-.174,z],[2.19,.126,.55],ink,{shadow:false});
  }
  const roof=new T.Group();
  roof.add(...room.children.slice(roofStart),...all('ceiling light'));
  room.add(roof);
  // The original chess, office and elevator close-ups cross the set boundary.
  // Move no cameras. Hide only the scenery that would block those sightlines.
  room.userData.cutaway=position=>{
    roof.visible=position.y<h-.31;
    sides[0].visible=position.x>-w/2+.42;
    sides[1].visible=position.x<w/2-.42;
  };
  // Shallow contact shading stays on the floor, independent of actor meshes.
  for(const actor of room.children.filter(o=>o.isGroup&&o.userData.object)){
    const {x,z:depth}=actor.position;
    if(actor.position.y>.1||cabin&&x<1)continue;
    const onRug=Math.abs(x)<rug.geometry.parameters.width*rug.scale.x/2&&Math.abs(depth-rug.position.z)<rug.geometry.parameters.depth*rug.scale.z/2;
    contact(x,onRug ? .044 : .002,depth,.91,.568);
  }

  if(!cabin){
    // Glazing sits outside the central projection area. The lower rails and
    // deep sills also hide seams where the wall and floor meet.
    for(const [y,thick,depth,color] of [[.15,.25,.12,walnut],[1.34,.11,.16,walnut],[1.41,.022,.17,brass],[h-.17,.23,.23,walnut],[h-.32,.046,.25,brass]]){
      box('architectural trim',[0,y,z+depth/2],[w,thick,depth],color);
    }
    const panels=texture(768,192,(g,w,h,r)=>{
      gradient(g,w,h,[[0,'#322922'],[.15,'#79523a'],[1,'#523323']]);
      for(let x=0;x<w;x+=192){
        g.strokeStyle='#372319';g.lineWidth=6;g.strokeRect(x+14,12,164,166);
        g.strokeStyle='#ad7a4a';g.lineWidth=2;g.strokeRect(x+18,16,156,158);
      }
      dust(g,w,h,r,10000);
    });
    panels.repeat.x=2;
    coat(box('walnut panelling',[0,.76,z+.029],[w,1.21,.055],walnut),panels);
    if(!study&&!summit){
      const sky=outlook(index===0,false,false);
      const xs=index===4?[3.53,6.13]:[-w/2+1.95,w/2-1.95];
      xs.forEach((x,i)=>{
        const width=index===4?2.18:3.2, height=h-2.1, mid=1.56+height/2;
        const view=sky.clone();view.repeat.set(.49,1);view.offset.x=i*.5;view.needsUpdate=true;
        box('deep window reveal',[x,mid,z+.083],[width+.28,height+.25,.16],ink);
        card(x,mid,z+.175,width,height,view);
        for(const side of [-1,1]){
          box('hardwood casing',[x+side*(width/2+.065),mid,z+.19],[.13,height+.23,.14],walnut);
          box('metal glazing bead',[x+side*width/2,mid,z+.216],[.028,height,.045],brass);
        }
        for(const k of [-1,1])box('window mullion',[x+k*width/6,mid,z+.204],[.055,height,.065],ink);
        box('transom',[x,mid+height*.227,z+.208],[width,.058,.062],ink);
        bevelBox('oak window sill',[x,1.47,z+.17],[width+.44,.13,.42],walnut);
        for(let j=0;j<4;j++)box('venetian blind',[x,mid+height/2-j*.082,z+.255],[width+.04,.044,.11],cream).rotation.x=.23;
      });
    }
  }

  // Add stitched edges and small bevels to the furniture already in the room.
  const chairs=room.children.filter(m=>m.isGroup&&m.getObjectByName('seat cushion'));
  for(const chair of chairs){
    for(const name of ['seat cushion','upholstered back'])coat(chair.getObjectByName(name),linen,.94);
    for(const s of [-1,1]){
      bevelBox('chair piping',[0,1.17,-.30+s*.077],[.652,.93,.016],'#263d40',{parent:chair}).rotation.x=-.07;
      for(const y of [.91,1.18,1.45]){
        box('stitched seam',[0,y,-.30+s*.09-(y-1.17)*.07],[.624,.009,.009],'#79918a',{parent:chair});
      }
      box('armrest cap',[s*.34,.877,.268],[.107,.056,.037],brass,{...metal,parent:chair});
    }
    contact(chair.position.x,.044,chair.position.z,1.66,1.2);
  }
  for(const table of [...all('table top'),...all('boardroom table')]){
    const {x,y,z:depth}=table.position, size=table.geometry.parameters;
    const {width,height,depth:length}=size, surface=y+height/2;
    coat(table,wood,.43);table.material.color.set('#d6c3aa');
    for(const s of [-1,1]){
      box('table brass edging',[x,y-.012,depth+s*length*.5],[width,.018,.008],brass,metal);
      box('side edging',[x+s*width*.5,y-.012,depth],[.009,.018,length],brass,metal);
      bevelBox('table apron',[x,y-height*.5-.069,depth+s*(length*.5-.135)],[width-.18,.14,.087],walnut);
    }
    if(width>3){
      contact(x,.044,depth,width*1.42,length*1.6);
      for(const s of [-1,1]){
        box('table inlay',[x,surface+.001,depth+s*(length/2-.074)],[width-.14,.002,.008],cream);
        box('table inlay return',[x+s*(width/2-.07),surface+.001,depth],[.008,.002,length-.14],cream);
      }
    }
  }

  function plant(x,depth,scale=1){
    const pot=new T.Group();pot.position.set(x,.042,depth);pot.scale.setScalar(scale);room.add(pot);
    const parent={parent:pot};
    cyl('glazed planter',[0,.35,0],.43,.31,.69,'#b57450',parent);
    cyl('ceramic lip',[0,.67,0],.47,.47,.105,'#d29969',parent);
    cyl('potting soil',[0,.73,0],.418,.419,.028,'#3a271f',parent);
    cyl('planter band',[0,.56,0],.402,.404,.033,brass,parent);
    contact(x,.046,depth,scale*1.85,scale*1.5);
    const pos=[],rgb=[],tri=[];
    for(let i=0;i<24;i++){
      const a=i*2.4,r=.44+.49*(i%7)/7,h=1.06+(i%6)*.3;
      const color=new T.Color(['#276158','#68834a','#3c7561','#4e7547'][i%4]);
      for(let j=0;j<=14;j++){
        const t=j/14, width=.168*Math.sin(Math.PI*t)**.81;
        const y=.71+h*t-.59*t**5, radius=r*t**1.7;
        for(let k=-1;k<=1;k++){
          const n=pos.length/3;
          pos.push(radius*Math.cos(a)-k*width*Math.sin(a),y-.36*width*Math.abs(k),radius*Math.sin(a)+k*width*Math.cos(a));
          rgb.push(...color.clone().multiplyScalar((k===0?1.4:.82)*(.52+t)).toArray());
          if(j<14&&k<1)tri.push(n,n+1,n+3,n+1,n+4,n+3);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(tri);geo.computeVertexNormals();
    const leaves=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
    leaves.castShadow=true;pot.add(leaves);
  }

  function coffee(x,y,depth){
    contact(x,y+.003,depth,.56,.46);
    cyl('coffee saucer',[x,y+.02,depth],.196,.15,.034,cream);
    cyl('porcelain cup',[x,y+.134,depth],.119,.089,.205,'#e5ddc7');
    cyl('roasted coffee',[x,y+.238,depth],.103,.103,.002,'#402419');
    const handle=new T.Mesh(new T.TorusGeometry(.063,.015,8,20),new T.MeshStandardMaterial({color:'#f1e8d5'}));
    handle.position.set(x+.123,y+.142,depth);room.add(handle);
  }
  function pen(x,y,depth){
    line('fountain pen',[x,y+.023,depth],[x+.13,y+.023,depth+.48],ink,.023);
    line('gold nib',[x+.13,y+.023,depth+.48],[x+.14,y+.023,depth+.52],brass,.016);
    line('pen cap',[x-.005,y+.023,depth-.02],[x+.03,y+.023,depth+.11],brass,.026);
  }

  if(index===0||index===1){
    plant(-w/2+1.16,z+1.15,1.08);
    plant(w/2-1.09,z+1.25,.87);
    if(index===0){
      const field=room.getObjectByName('slide inner field');
      lit(field,presentation(false));
      coat(room.getObjectByName('slide projection screen'),wood);
      for(const y of [1.99,4.52])box('projection frame',[0,y,-5.625],[5.32,.044,.045],brass,metal);
      for(const x of [-2.25,-.75,.75,2.25]){
        bevelBox('leather writing pad',[x,.985,-.08],[1.32,.009,1.23],ink);
        pen(x+.438,.991,-.35);
      }
      for(const x of [-2.66,2.49])coffee(x,.981,.88);
      for(const x of [-2.64,-.88,.88,2.64]){
        const glass=cyl('tumbler',[x,1.151,-1.05],.106,.087,.332,'#9bc9d7');
        glass.material=new T.MeshPhysicalMaterial({transparent:true,opacity:.44,roughness:.18,color:'#b3dce7',side:T.DoubleSide});
        cyl('tumbler rim',[x,1.32,-1.05],.106,.106,.008,'#d8ece8');
        cyl('coaster',[x,.987,-1.05],.137,.137,.013,ink);
      }
    }else{
      for(const y of [2.46,3.94])box('timeline brass trim',[0,y,-5.23],[7.2,.052,.065],brass,metal);
      pen(.68,.917,.17);
      // Brass ferris wheel and enamel gondolas on the existing exhibit plinth.
      const rideStart=room.children.length;
      const wheelX=-2.64, wheelY=1.913, wheelZ=-.05;
      const wheel=new T.Group();wheel.position.set(wheelX,wheelY,wheelZ);room.add(wheel);
      for(const side of [-1,1]){
        const rim=new T.Mesh(new T.TorusGeometry(.469,.018,8,56),new T.MeshStandardMaterial({color:'#a83b2e'}));
        rim.position.z=side*.055;wheel.add(rim);
        line('axle support',[wheelX+side*.27,1.37,wheelZ+.154],[wheelX,wheelY,wheelZ+.154],ink,.026);
      }
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6, x=wheelX+.466*Math.cos(a), y=wheelY+.466*Math.sin(a);
        line('spoke',[wheelX,wheelY,wheelZ],[x,y,wheelZ],brass,.009);
        bevelBox('gondola',[x,y-.046,wheelZ],[.106,.08,.167],[brass,'#ac4631','#437784'][j%3]);
        box('canopy',[x,y+.016,wheelZ],[.114,.014,.176],cream);
      }
      sphere('axle',[wheelX,wheelY,wheelZ+.107],[.08,.08,.106],brass);
      const path=[];
      for(let j=0;j<32;j++){
        const a=j*Math.PI/16;
        const x=-1.967+.379*Math.sin(a), y=1.648+.157*Math.sin(a*2)+.06*Math.cos(a), depth=-.1+.493*Math.cos(a);
        path.push(new T.Vector3(x,y,depth));
        if(j%3===0)line('trestle',[x,1.366,depth],[x,y,depth],ink,.011);
      }
      for(const shift of [-.026,.026]){
        const rail=new T.CatmullRomCurve3(path.map(v=>v.clone().add(new T.Vector3(shift,0,0))),true);
        room.add(new T.Mesh(new T.TubeGeometry(rail,80,.014,7,true),new T.MeshStandardMaterial({color:'#e4bc7c'})));
      }

      for(const part of room.children.slice(rideStart)){
        part.traverse(m=>{if(m.isMesh)pickedMesh(m,'bridge')});
      }
      for(const x of [-2.35,2.2]){
        cyl('exhibit stand',[x,1.03,-.1],.82,.86,.238,walnut);
        cyl('plinth band',[x,1.14,-.1],.827,.828,.025,brass,metal);
      }
    }
  }

  if(cabin){
    const sky=outlook(false,true,index===7);
    // Keep the original oval surrounds and belts in their measured locations.
    for(const [i,x] of [-3.5,-1.75,0,1.75,3.5].entries()){
      const map=sky.clone();map.repeat.x=.194;map.offset.x=i*.2;map.needsUpdate=true;
      const pane=new T.Mesh(new T.CircleGeometry(1,64),new T.MeshBasicMaterial({map,toneMapped:false}));
      pane.scale.set(.453,.63,1);pane.position.set(x,2.13,-2.697);room.add(pane);
      box('overhead seam',[x+.875,2.2,z+.01],[.012,1.97,.016],'#968573',{shadow:false});
      bevelBox('window latch',[x,2.78,-2.66],[.24,.042,.04],cream);
      box('reading panel',[x,3.04,-2.756],[.92,.093,.12],ink);
      lit(box('warm strip',[x,3.042,-2.686],[.85,.05,.03],cream),null,'#ffedc1');
      for(let j=0;j<10;j++)box('vent',[x-.234+j*.052,1.04,-2.716],[.027,.108,.024],ink);
    }
    coat(box('cabin sideboard',[0,.636,-2.802],[10,1.24,.17],walnut),wood);
    for(const y of [.16,1.21])box('sideboard trim',[0,y,-2.69],[10,.035,.077],brass,metal);
    bevelBox('window ledge',[0,1.276,-2.737],[10,.085,.33],walnut);
    for(const x of [-4.43,-2.62,-.875,.875,2.62,4.43]){
      box('panel join',[x,.68,-2.708],[.021,1.01,.019],ink);
    }
    for(const x of [-1.65,.04]){
      for(const y of [.73,.85])box('leather seam',[x,y,-.574],[1.65,.012,.012],'#a47c55');
      for(let i=-3;i<=3;i++)box('stitch',[x+i*.21,.807,-.573],[.006,.112,.011],'#b89671');
    }
    contact(-.8,.004,-1.12,5,1.7);
    for(const x of [-3.34,3.54]){
      const depth=-1.57;
      bevelBox('club chair base',[x,.34,depth],[1.02,.58,.94],walnut);
      bevelBox('club chair back',[x,.974,depth-.39],[1.07,1.27,.24],'#4c5b61').rotation.x=-.11;
      coat(bevelBox('club chair seat',[x,.665,depth],[.96,.188,.87],ink),linen);
      bevelBox('headrest',[x,1.45,depth-.284],[.72,.35,.15],cream);
      for(const s of [-1,1]){
        bevelBox('armrest',[x+s*.506,.716,depth],[.148,.514,1.08],'#424f52');
        bevelBox('veneered cap',[x+s*.506,.995,depth],[.158,.056,1.09],walnut);
      }
    }
    return;
  }

  if(study){
    for(const b of all('books')){
      b.scale.y=1+.14*Math.cos(12*b.position.x+b.position.y);
      b.position.y+=(b.scale.y-1)*.27;
      for(const y of [-.19,.147,.19])box('gilt spine',[0,y,.117],[.128,.012,.008],brass,{parent:b});
    }
    for(const x of [-4.9,4.9]){
      for(const s of [-1,1])box('bookcase stile',[x+s*.68,2.22,-4.62],[.09,4.27,.27],walnut);
      bevelBox('bookcase cornice',[x,4.37,-4.81],[1.58,.145,.73],walnut);
    }
    for(const x of [-1.12,1.12]){
      bevelBox('stone pilaster',[x,1.779,-4.51],[.39,2.71,.24],'#b79571');
      bevelBox('capital',[x,2.94,-4.48],[.55,.238,.31],'#d1b794');
      cyl('candlestick',[x,3.49,-4.47],.047,.09,.42,brass,metal);
      cyl('candle',[x,3.88,-4.47],.064,.064,.391,cream);
    }
    bevelBox('hearth',[0,.22,-4.39],[3.09,.4,1.07],'#5b5148');
    const fire=texture(512,440,(g,w,h,r)=>{
      gradient(g,w,h,[[0,'#180f11'],[.7,'#583121'],[1,'#fe8736']]);
      halo(g,256,360,264,'#ffbf5999','#ff771100');
      for(let i=0;i<50;i++){
        const x=40+r()*422, top=70+r()*265;
        g.fillStyle=i%3?'#f674294e':'#ffcd6466';
        g.beginPath();g.moveTo(x-38,h);g.bezierCurveTo(x+24,330,x-38,top+131,x+6,top);
        g.bezierCurveTo(x-8,top+118,x+74,310,x+34,h);g.fill();
      }
    });
    card(0,1.48,-4.496,1.575,1.45,fire);
    for(const s of [-1,1])line('charred log',[-.66,.89+s*.12,-4.37],[.66,.89-s*.12,-4.37],walnut,.091);
    for(let i=-4;i<=4;i++)box('grate',[i*.169,.956,-4.22],[.019,.48,.03],ink);
    plant(-3.2,-4,.74);plant(3,-3.91,.9);
    const maple=texture(256,128,(g,w,h,r)=>{
      g.fillStyle='#f3e9d9';g.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=2){g.strokeStyle='#75442218';g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(156,y+r()*16,w,y);g.stroke()}
    });
    for(const sq of all('chess square')){
      sq.material.map=maple;sq.material.roughness=.47;
    }
  }
  if(summit){
    lit(room.getObjectByName('projection'),presentation(true));
    for(const side of [-1,1]){
      const verts=[],tri=[];
      for(let i=0;i<=96;i++){
        const x=side*(2.71+3.24*i/96), depth=z+.43+.14*Math.cos(i*Math.PI/6);
        verts.push(x,.14,depth,x,h,depth);
        const j=i*2;
        if(i<96)tri.push(j,j+2,j+1,j+1,j+2,j+3);
      }
      const folds=new T.BufferGeometry();
      folds.setAttribute('position',new T.Float32BufferAttribute(verts,3));folds.setIndex(tri);folds.computeVertexNormals();
      room.add(new T.Mesh(folds,new T.MeshStandardMaterial({color:'#753637',side:T.DoubleSide,roughness:1})));
      plant(side*3.76,-2.58,.66);
    }
    box('stage edge',[0,.24,-1.24],[9,.04,.03],brass,metal);
    coat(room.getObjectByName('lectern'),wood);
    line('microphone stem',[.28,1.87,-1.9],[.29,2.26,-1.861],ink,.019);
    line('microphone boom',[.29,2.26,-1.861],[.03,2.37,-1.808],ink,.022);
    sphere('microphone',[.03,2.37,-1.808],[.09,.051,.049],'#232427');
    for(let i=-3;i<=3;i++)box('lectern fluting',[i*.114,1,-1.467],[.019,1.38,.023],brass);
  }

  if(index===3||index===4){
    const board=room.getObjectByName('blackboard frame'), {x,y,z:depth}=board.position;
    const width=board.geometry.parameters.width, bottom=y-board.geometry.parameters.height/2;
    coat(board,wood);
    bevelBox('chalk tray',[x,bottom,depth+.146],[width+.07,.079,.26],walnut);
    for(let i=0;i<4;i++){
      const stick=cyl('chalk stick',[x-.5+i*.23,bottom+.069,depth+.18],.028,.028,.182,[cream,'#eba099','#95c4d2','#f6efd9'][i]);
      stick.rotation.z=Math.PI/2;
    }
    bevelBox('felt eraser',[x+.69,bottom+.091,depth+.18],[.39,.1,.146],ink);
    if(index===3){
      for(const s of [-1,1]){
        bevelBox('monitor column',[s*2.8,.67,-1.26],[.21,1.32,.32],ink);
        bevelBox('monitor base',[s*2.8,.069,-1.26],[.54,.136,1.2],ink);
        box('stand trim',[s*2.8,.728,-1.096],[.035,1.15,.01],brass);
        bevelBox('shelf bracket',[s*2.8,1.34,-1.85],[.22,.148,1.44],ink);
      }
      coffee(-3.33,.912,1.36);pen(-2.61,.912,1.03);plant(-6.42,-3.33,.93);
      bevelBox('keyboard',[0,.962,1],[2.29,.073,.68],ink);
      const keys=new T.InstancedMesh(new T.BoxGeometry(.141,.038,.117),new T.MeshStandardMaterial(),52);
      for(let j=0;j<4;j++)for(let k=0;k<13;k++){
        keys.setMatrixAt(j*13+k,new T.Matrix4().makeTranslation((k-6)*.162,1.018,.791+j*.14));
        keys.setColorAt(j*13+k,new T.Color(j===3&&k===12?brass:'#707879'));
      }
      room.add(keys);
      sphere('mouse',[1.49,.993,1.053],[.14,.089,.216],'#505859');
    }else{
      coffee(-2.14,.912,.47);pen(-1.56,.912,.11);plant(6,-3.25,1.05);
      const steel=texture(512,512,(g,w,h,r)=>{
        gradient(g,w,h,[[0,'#8b9192'],[.28,'#c0c5bc'],[.7,'#929d9e'],[1,'#65757a']]);
        for(let y=0;y<h;y++){
          g.fillStyle=r()>.5?'#f8f4ed1a':'#15191a12';g.fillRect(0,y,w,1);
        }
      });
      for(const name of ['left elevator door','right elevator door'])coat(room.getObjectByName(name),steel,.32);
      for(const x of [-5.71,-3.09])box('elevator trim',[x,2.06,-4.845],[.047,4.08,.041],brass,metal);
    }
  }
}
