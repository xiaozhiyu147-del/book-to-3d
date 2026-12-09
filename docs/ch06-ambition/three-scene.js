import {openHandwriting} from './activities.js';
import {finishTable,upholster} from './surfaces.js';
import * as T from '../vendor/three.module.js';
import {buildFigure} from './figures.js?v=original-hair-1';
import {paperLeaf,readPaper,exchanges,passages,acquisitionTerms} from './archive.js?v=ambition-terms-1';

const $=s=>document.querySelector(s), canvas=$('#world'), stage=$('#stage');
const ray=new T.Raycaster(), pointer=new T.Vector2(), clock=new T.Clock();
const palette={wall:'#777d78',plaster:'#92958d',wood:'#75583c',woodLight:'#aa8358',brass:'#a98655',metal:'#626968',floor:'#333838',paper:'#d4c9b1',ink:'#242624',skin:'#c0a58b',suit:'#41494b',screen:'#27312f',green:'#66776d',rust:'#a26851'};
const scenes=[
 {year:'2013 · 战略会议',place:'深度学习 · 招募决策',eyebrow:'一个决定',title:'“那就真正做大。”',text:'Larry Page 把深度学习列为优先事项。Alan Eustace 看到了机会，也承担了把人才聚拢起来的任务。',progress:'01 — 雄心的起点',hint:'点击会议桌上的研究档案，看看这项决定意味着什么。',primary:'strategy',secondary:'eustace'},
 {year:'2005—2010 · 伦敦',place:'游戏设计 × 脑科学',eyebrow:'两条路汇在一起',title:'用游戏，寻找智能的线索。',text:'Hassabis 想把游戏中的模拟世界，与他对大脑的研究连在一起。与 Shane Legg、Mustafa Suleyman 一起，这个长期目标有了公司形状。',progress:'02 — 两种兴趣交汇',hint:'看看游戏模型与研究笔记，再聚焦人物了解他们各自带来的想法。',primary:'bridge',secondary:'notes'},
 {year:'2010 · 旧金山',place:'Peter Thiel 的家',eyebrow:'从共同话题开始',title:'先谈棋，再谈公司。',text:'Hassabis 和 Legg 没有一上来就推介 DeepMind。棋盘先让谈话开始；第二天，他们才讲出那个远大的目标。',progress:'03 — 棋盘旁的提案',hint:'点棋盘，亲自走几步。',primary:'board',secondary:'thiel'},
 {year:'2013 · DeepMind，伦敦',place:'Atari · Breakout',eyebrow:'游戏成为量尺',title:'从一次次尝试中，长出策略。',text:'Vlad Mnih 团队让神经网络反复玩 Breakout。书中描述：它先学会追球，之后提高稳定性，再发现球能钻到砖墙后方的路线。',progress:'04 — 机器学习玩游戏',hint:'开始训练看策略如何变化，也可以接管挡板；黑板会实时记录学习过程。',primary:'breakout',secondary:'blackboard'},
 {year:'2013—2014 · 罗素广场',place:'Google 考察 · DeepMind',eyebrow:'雄心遇见现实',title:'把研究做大，要交出什么？',text:'伦敦考察后，Google 想把这支团队和它的研究纳入自己的计划。Hassabis 曾承诺 DeepMind 会保持独立，可巨头争抢研究员，团队越来越难留住人才。创始人同意出售，同时坚持把两项条件写进协议。',progress:'05 — 收购考察与条件',hint:'打开电梯查看研究演示，离开前翻阅桌上的收购协议。',primary:'lift',secondary:'contract'}
];
const objectInfo={
 strategy:['“Let’s really go big.”','在一次南太平洋战略会议上，Larry Page 把深度学习列为优先事项。Eustace 回忆，其他人退开时，他选择承担这项工作。','原文短引 · Larry Page'],
 eustace:['Alan Eustace','Google 工程负责人。此前他已从多伦多引进 Hinton、Sutskever 与 Krizhevsky；这次，他飞往伦敦考察 DeepMind。人物造型为匿名风格化重建。','依据正文改述'],
 page:['Larry Page','他在战略会议上把深度学习列为公司的优先事项，并用“真正做大”明确了投入规模。人物为抽象重建。','依据正文改述 · pp. 86–87'],
 bridge:['两种兴趣，一条长线','Hassabis 对游戏设计和人工智能都着迷。2005 年，他决定创办一家试图重建人类智能的公司；在此之前，他先去研究神经科学。','时间线：Elixir → UCL → DeepMind'],
 notes:['大脑与机器学习','Hassabis 和 Legg 在伦敦 Gatsby Unit 相遇。Silver 则在加拿大阿尔伯塔大学研究人工智能。体验中的连线图是概念示意，并非历史文件。','体验改编 · 概念示意'],
 hassabis:['Demis Hassabis','棋类与策略游戏、计算机游戏设计、神经科学研究，逐渐汇入他关于智能的长期目标。人物造型是风格化模型，不还原真人肖像。','依据正文改述'],
 legg:['Shane Legg','他与 Hassabis 共享解决智能的雄心，也思考强大智能技术可能带来的风险；公司计划从可衡量的游戏任务起步。','依据正文改述'],
 silver:['David Silver','他与 Hassabis 共同经营过 Elixir，之后回到学术界研究人工智能，后来加入 DeepMind，研究强化学习。','依据正文改述'],
 suleyman:['Mustafa Suleyman','他参与创办 DeepMind，并承担公司商业与收入相关工作，使长期研究能够先从小步开始。','依据正文改述'],
 board:['棋盘上的共同语言','Hassabis 谈到骑士与象（主教）之间的张力。点选棋子，再点亮起的格子落子。','双人西洋棋 · 体验改编'],
 thiel:['第二天的提案','Hassabis 解释他们想以游戏为起点，逐步探索通用人工智能。Thiel 对计划规模感到意外，之后持续与创始人和 Founders Fund 讨论；最终，他为最初 £2m 种子资金中的 £1.4m 提供投资。','正文改述'],
 breakout:['学习演示','操作的是一个缩小的教学环境：智能体真实运行表格型 Q-learning，根据状态、动作和奖励更新策略。它不是 DeepMind 原系统、论文代码或当年演示的复刻。','机制说明 · 体验改编'],
 blackboard:['学习记录板','这里会实时记录探索率、更新次数与最近奖励。你输入的文字也会逐笔写到板上。黑板是本次交互设计，不是正文中的历史道具。','实时写入 · 体验改编'],
 mnih:['Vlad Mnih','他带领团队研发 Atari 游戏学习系统，并在 Google 的考察中演示 Breakout。展示后的关键问题是：系统究竟是在学习，还是只在播放？','依据正文改述'],
 hinton:['Geoff Hinton','演示时他躺在会议桌旁的地板上，偶尔举手提问。Mnih 后来觉得，那让他想起两人在多伦多共事的日子。','依据正文改述'],
 dean:['Jeff Dean 看代码','Breakout 演示后，Dean 询问系统是否真的学会了策略；随后，他和 Koray Kavukcuoglu 一起查看代码。','依据正文改述'],
 lift:['电梯停在两层之间','Google 团队乘坐的电梯短暂故障。Hinton 担心这会让办公室里的人难堪；电梯恢复后，他们被带进会议室。','情节重建 · 点击进入办公室'],
 contract:['收购中的两项条件','Hassabis、Legg 和 Suleyman 同意由 Google 收购 DeepMind，同时坚持把两项条件写进合同。','依据本章对谈判的叙述'],
 code:['十五分钟的代码审查','Hassabis 起初犹豫，后来同意让 Dean 查看代码。约十五分钟后，Dean 认为团队的工程工作清楚而扎实。','正文改述'],
 graves:['Alex Graves 的手写生成演示','Graves 展示了神经网络从手写样本中学习并生成字样的工作。房间里的手写板为概念化重建，不是历史画面复刻。','正文改述 · 展示改编'],
 'return-flight':['返程的掩护','Hinton 原本说自己会搭火车回加拿大。返程包机在多伦多短暂停留，让预先安排的说法与实际抵达时间对上。','正文改述'],
 offer:['收购竞标','Google 于 2014 年 1 月宣布以 6.5 亿美元收购 DeepMind。Facebook 也参与竞购，并曾向创始人提出更高的个人报价。','正文改述 · pp. 98–99']
};
let renderer,world,camera,room,rayTargets=[],characters=new Map(),sceneIndex=0,focusActor=null,shotTarget=null,homeShot=null,detailOpen=false,dragState=null;
let liftDoors=[],entered=false,game=null,gameTexture=null,gameCanvas=null,gameCtx=null,gameMesh=null,brickMeshes=[],paddleMesh=null,ballMesh=null,blackboard=null,chalk=null,rafTime=0;
let chess=null,chessSquares=[],chessSelection=null,cardReturn=null;
const mats={};
function mat(color,roughness=.72,metalness=0){const key=`${color}|${roughness}|${metalness}`;return mats[key]||(mats[key]=new T.MeshStandardMaterial({color,roughness,metalness}))}
function clearRoom(){if(!room)return;const shared=new Set(Object.values(mats));room.traverse(o=>{o.geometry?.dispose();if(o.material&&!shared.has(o.material)){o.material.map?.dispose();o.material.dispose()}});for(const m of shared)if(m.map){m.map.dispose();m.map=null}room.removeFromParent()}
function mesh(geo,color,pos,opts={}){const m=new T.Mesh(geo,mat(color,opts.roughness??.72,opts.metalness??0));m.position.set(...pos);m.castShadow=opts.shadow!==false;m.receiveShadow=true;m.name=opts.name||'';if(opts.pick){m.userData.object=opts.pick;rayTargets.push(m)}if(opts.userData)Object.assign(m.userData,opts.userData);(opts.parent||room).add(m);return m}
function box(name,p,s,color,opts={}){return mesh(new T.BoxGeometry(...s),color,p,{...opts,name})}
function bevelBox(name,position,[width,height,depth],color,opts={}){
 const edge=Math.min(.027,width*.16,height*.16,depth*.16);
 const x=width/2-edge,y=height/2-edge,profile=new T.Shape();
 profile.moveTo(-x,-y);profile.lineTo(x,-y);profile.lineTo(x,y);profile.lineTo(-x,y);profile.closePath();
 const geometry=new T.ExtrudeGeometry(profile,{depth:depth-2*edge,bevelEnabled:true,bevelSize:edge,bevelThickness:edge,bevelSegments:2,steps:1});
 geometry.translate(0,0,-(depth-2*edge)/2);
 return mesh(geometry,color,position,{...opts,name});
}
function sphere(name,p,s,color,opts={}){const m=mesh(new T.SphereGeometry(1,28,20),color,p,{...opts,name});m.scale.set(...s);return m}
function cyl(name,p,rt,rb,h,color,opts={}){return mesh(new T.CylinderGeometry(rt,rb,h,28),color,p,{...opts,name})}
function line(name,a,b,color,r=.018){const d=new T.Vector3(...b).sub(new T.Vector3(...a)),m=mesh(new T.CylinderGeometry(r,r,d.length(),8),color,new T.Vector3(...a).add(new T.Vector3(...b)).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.name=name;return m}
function woodTexture(){const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');g.fillStyle='#72563c';g.fillRect(0,0,512,512);for(let i=0;i<90;i++){g.strokeStyle=['#d3ae7725','#34271d30','#ad87543a'][i%3];g.lineWidth=(i%4)+1;g.beginPath();const y=i*6;g.moveTo(0,y);g.bezierCurveTo(130,y-10,350,y+14,512,y-4);g.stroke()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.repeat.set(2,1);return t}
function labelSprite(text,opts={}){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle=opts.bg||'#202321e8';x.fillRect(0,0,512,128);x.strokeStyle='#c4a16b';x.globalAlpha=.8;x.strokeRect(1,1,510,126);x.globalAlpha=1;x.fillStyle='#efe8d9';x.font='36px Georgia, serif';x.textAlign='center';x.fillText(text,256,80,488);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set((opts.width||2.3)*.74,.29,1);s.position.set(...(opts.pos||[0,2.25,0]));(opts.parent||room).add(s);return s}
function pickedMesh(m,id){m.userData.object=id;rayTargets.push(m);return m}
function addLamp(p,color='#e7c58d',power=28){const lamp=mesh(new T.SphereGeometry(.09,14,10),color,p,{roughness:.25,emissive:color,shadow:false});lamp.material.emissiveIntensity=.22;const light=new T.PointLight(color,power,8,2);light.position.set(...p);room.add(light);return lamp}
function baseRoom({width=14,depth=11,height=5,wall=palette.plaster,floor=palette.floor,window=false}={}){
 room=new T.Group();world.add(room);rayTargets=[];characters.clear();focusActor=null;liftDoors=[];entered=false;blackboard=null;chalk=null;game=null;brickMeshes=[];paddleMesh=null;ballMesh=null;gameMesh=null;gameCanvas=null;chess=null;chessSquares=[];chessSelection=null;
 const w=width,d=depth,h=height;
 const floorMesh=box('floor',[0,-.14,0],[w,.28,d],floor);floorMesh.material.map=woodTexture();floorMesh.material.map.needsUpdate=true;floorMesh.material.color.set('#b4a18a');
 box('back wall',[0,h/2,-d/2],[w,h,.2],wall);box('wall return',[-w/2,h/2,-d/2+.8],[.16,h,1.6],wall);
 for(let i=-3;i<=3;i++)box('wall moulding',[i*1.7,1.36,-d/2+.12],[.035,2.4,.035],palette.woodLight);
 box('wainscot rail',[0,2.65,-d/2+.12],[w,.08,.08],palette.wood);
 if(window){
   for(let i=-1;i<=1;i++){
    const x=i*2.4;box('window recess',[x,3.1,-d/2+.1],[2.08,2.1,.12],'#303838');box('window glass',[x,3.1,-d/2+.18],[1.86,1.86,.035],'#72817d',{roughness:.28});
    box('window mullion vertical',[x,3.1,-d/2+.14],[.035,1.9,.08],palette.metal);box('window mullion cross',[x,3.1,-d/2+.14],[1.9,.035,.08],palette.metal);
   }
 }
 const ceiling=new T.Mesh(new T.PlaneGeometry(w-1,d-1),new T.MeshStandardMaterial({color:'#c3bcae',roughness:.9,side:T.DoubleSide}));ceiling.rotation.x=Math.PI/2;ceiling.position.y=h-.17;ceiling.geometry.dispose();ceiling.material.dispose();
 for(let i=-1;i<=1;i++){box('ceiling light',[i*3.1,h-.26,-.6],[2.1,.035,.46],'#c9c5b7',{roughness:.32});const l=new T.PointLight('#f2dfc0',13,11);l.position.set(i*3.1,h-.45,-.6);room.add(l)}
 const rug=box('rug',[0,.025,1.35],[Math.min(w-3,8),.035,Math.min(d-3,5)],'#4a514c');rug.material.roughness=.95;
}
function table(p,size,color=palette.wood){const top=box('table top',[p[0],p[1]+.82,p[2]],size,color);finishTable(top);for(const dx of [-1,1])for(const dz of [-1,1]){const leg=box('turned table leg',[p[0]+dx*(size[0]*.42),p[1]+.39,p[2]+dz*(size[2]*.4)],[.15,.82,.15],palette.woodLight);cyl('foot ferrule',[leg.position.x,.08,leg.position.z],.09,.09,.08,palette.brass)}}
function chair(p,color='#515957'){
 const frame='#343938',wood='#9c754a';
 const g=new T.Group();g.position.set(...p);room.add(g);
 bevelBox('seat chassis',[0,.53,0],[.77,.1,.72],frame,{parent:g});
 bevelBox('seat cushion',[0,.614,.015],[.8,.14,.74],color,{parent:g,roughness:.92});
 bevelBox('upholstered back',[0,1.17,-.3],[.73,1.04,.15],color,{parent:g,roughness:.9}).rotation.x=-.07;
 for(const x of [-.34,.34]){
  bevelBox('chair armrest',[x,.89,.015],[.105,.075,.56],wood,{parent:g,roughness:.46});
  box('chair arm bracket',[x,.72,.08],[.05,.27,.065],frame,{parent:g});
  for(const z of [-.28,.28]){
   const leg=bevelBox('chair leg',[x,.275,z],[.064,.51,.064],frame,{parent:g,metalness:.32});
   leg.rotation.x=Math.sign(z)*.11;
   box('chair foot',[x,.029,z*1.1],[.087,.04,.086],frame,{parent:g});
  }
 }
 return g;
}
function person(name,id,p,{jacket=palette.suit,trousers='#303637',hair='#514b43',tie='#8f795c',pose='stand',label=true}={}){
 const g=new T.Group();g.position.set(...p);g.userData.object=id;room.add(g);const root=new T.Group();g.add(root);
 const rig=buildFigure(id,root);
 root.traverse(part=>{if(part.isMesh)pickedMesh(part,id)});
 const badge=new T.Group();badge.position.set(.22,2.06,0);g.add(badge);badge.visible=false;
 const ring=mesh(new T.TorusGeometry(.17,.012,8,28),palette.brass,[0,0,0],{parent:badge,roughness:.36,pick:id});ring.rotation.x=-.2;
 mesh(new T.CylinderGeometry(.022,.022,.105,8),palette.paper,[0,.025,.035],{parent:badge,pick:id});sphere('attention dot',[0,-.075,.035],[.025,.025,.025],palette.paper,{parent:badge,pick:id});
 const nameTag=labelSprite(name,{parent:g,pos:[0,2.24,0],width:1.75});
 characters.set(id,{group:g,root,badge,name,nameTag,...rig,pose,action:0});return g;
}

function restOn(actor, supportY){
 actor.root.rotation.set(-Math.PI/2,Math.PI/2,0,'YXZ');
 actor.root.updateWorldMatrix(true,true);
 const back=new T.Box3().setFromObject(actor.torso,true);
 actor.group.position.y+=supportY-back.min.y;
 actor.group.updateWorldMatrix(true,true);
}

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function moveCamera(pose,duration,arc=0){
 shotTarget={from:camera.position.clone(),rotation:camera.quaternion.clone(),pose,
   start:performance.now(),ms:reducedMotion.matches?0:duration*1000,arc};
}
function setShot(position,target,duration=1.05){
 const pose=camera.clone();pose.up.set(0,1,0);pose.position.fromArray(position);pose.lookAt(new T.Vector3(...target));
 moveCamera(pose,duration);
}
function approachPaper(leaf,lift=0){
 const pose=camera.clone();readPaper(pose,leaf,camera.aspect);pose.position.y+=lift;
 moveCamera(pose,1.35,Math.min(1.1,camera.position.distanceTo(pose.position)*.14));
}
function animateCamera(){
 if(!shotTarget)return;
 const {from,rotation,pose,start,ms,arc}=shotTarget;
 const t=ms?Math.min(1,(performance.now()-start)/ms):1;
 const eased=t*t*(3-2*t);
 camera.position.lerpVectors(from,pose.position,eased);
 camera.position.y+=arc*Math.sin(Math.PI*eased);
 camera.quaternion.slerpQuaternions(rotation,pose.quaternion,eased);
 if(presentation)presentation.file.position.y=presentation.origin.y+.22*eased;
 if(t===1){
  shotTarget=null;
  if(presentation){presentation.ready=true;continuePassage.disabled=false;}
 }
}

const paperCopies=new Map();
let straps=[],handwritingSheet=null;
let reading=null,talk=null,exitPaper=null,agreementOpened=false;
function addDocument(id,title,position,size=[.75,.04,.98],color=palette.paper,documentInfo){
 const file=new T.Group();file.position.set(...position);room.add(file);
 bevelBox('pressed folder',[0,0,0],size,documentInfo?.accent??(color===palette.paper?'#9a815e':color),{parent:file,pick:id});
 const info=objectInfo[id]||[documentInfo.title,documentInfo.action];
 for(let i=0;i<3;i++)box('paper edge',[0,size[1]/2+i*.0015,0],[size[0]*.955-i*.002,.0015,size[2]*.946],['#c5bba6','#f2e8cf','#d1c8b4'][i],{parent:file,pick:id});
 const leaf=paperLeaf(title,info[0],info[1],size[0]*.95,size[2]*.94,documentInfo);
 leaf.position.y=size[1]/2+.008;
 leaf.userData.object=id;file.add(leaf);rayTargets.push(leaf);
 if(documentInfo){
  const clasp=mesh(new T.TorusGeometry(.012,.0021,5,16),'#b39c76',[-size[0]*.444,size[1]/2+.013,-size[2]*.42],{parent:file,pick:id,metalness:.54});
  clasp.rotation.x=Math.PI/2;clasp.scale.y=1.8;
 }
 file.userData.paper=leaf;
 if(!paperCopies.has(id))paperCopies.set(id,leaf);
 file.traverse(part=>{part.userData.sheet=leaf});
 return file;
}
function placePassage(){
 const documentInfo=passages[sceneIndex];
 const {position}=documentInfo;
 if(sceneIndex===5)table([position[0],0,position[2]],[1.2,.15,1]);
 const file=addDocument('passage','CHAPTER VI',position,[.51,.024,.72],palette.paper,documentInfo);
 exitPaper=file.userData.paper;
 $('#passage').hidden=false;
 updatePassageLabel();
}
function needsAgreement(){
 return sceneIndex===4&&!agreementOpened;
}
function updatePassageLabel(){
 const {title,action}=passages[sceneIndex];
 $('#passage').textContent=needsAgreement()?'翻阅收购协议':title+' · '+action;
}
function updateNextLabel(){
 let label='继续故事';
 if(sceneIndex===4)label=needsAgreement()?'翻阅收购协议':'飞往多伦多';
 if(sceneIndex===7)label='回到开场';
 $('#next').querySelector('span').textContent=label;
}
let presentation=null;
const passageControls=$('#passage-controls'),continuePassage=$('#passage-forward');
function liftPassage(){
 if(needsAgreement()){card('contract');return}
 if(presentation){if(presentation.ready)advance(1);return}
 if(detailOpen)closeCard();
 const file=exitPaper.parent;
 presentation={file,origin:file.position.clone(),ready:false};
 detailOpen=true;cardReturn='passage';focusActor=null;
 stage.classList.add('presenting');$('.hs-a').hidden=true;$('.hs-b').hidden=true;$('#passage').hidden=true;
 const {title,rows,noteTitle,note}=passages[sceneIndex];
 const readingPanel=$('#passage-reading');
 readingPanel.hidden=false;
 readingPanel.querySelector('summary').textContent='展开大字版 · '+title;
 const table=readingPanel.querySelector('dl');
 table.replaceChildren(...rows.flatMap(([label,value])=>{
  const dt=document.createElement('dt'),dd=document.createElement('dd');
  dt.textContent=label;dd.textContent=value;return [dt,dd];
 }));
 readingPanel.querySelector('h2').textContent=noteTitle;
 readingPanel.querySelector('p').textContent=note;
 continuePassage.textContent=passages[sceneIndex].action+' →';continuePassage.disabled=true;
 passageControls.hidden=false;approachPaper(exitPaper,.22);
}
function putPassageBack(){
 if(!presentation)return;
 presentation.file.position.copy(presentation.origin);
 presentation=null;passageControls.hidden=true;
 $('#passage-reading').hidden=true;$('#passage-reading').open=false;stage.classList.remove('presenting');
}
function resetInsert(){
 shotTarget=null;putPassageBack();
 stage.classList.remove('chalk-mode'); chalkPointer=null;
 for(const actor of characters.values()){actor.nameTag.visible=true;}
 reading=null;talk=null;camera.up.set(0,1,0);$('#spoken').hidden=true;stage.classList.remove('insert');
}
function showLine(){
 const [id,line]=talk.lines[talk.index],actor=characters.get(id);
 focusActor=actor||null;
 const subject=actor||characters.get(talk.host);
 if(subject){
  subject.action=0;
 
  const eye=subject.head.localToWorld(new T.Vector3(0,.135,.08));
  const direction=new T.Vector3(.22,.10,1).applyQuaternion(subject.root.getWorldQuaternion(new T.Quaternion()));
  // On the flat seats look down across the reclining speaker's shoulder.
  if(subject.pose==='lying')direction.set(.32,.96,.38);
  setShot(eye.clone().addScaledVector(direction,.88).toArray(),eye.toArray());
 }
 $('#speaker').textContent=(actor?.name||'读者提问')+'　·　情境改述';
 $('#spoken-line').textContent=line;
 $('#reply').textContent=talk.index+1<talk.lines.length?'听下一句':'结束对话';
 $('#spoken').hidden=false;
}
function converse(id){
 for(const actor of characters.values()){actor.badge.visible=false;actor.nameTag.visible=false;}
 const lines=exchanges[sceneIndex];
 // Ancillary speakers have their own contextual exchange.
 const openings={
  eustace:sceneIndex===5?'我们得想个办法，让你一路躺着。':'如果要把这件事做大，我们得先找到做研究的人。',
  hassabis:sceneIndex===1?'我们俩都想研究通用智能，问题是在哪里做。':'我们先聊聊棋吧。',
  thiel:'你也是棋手？那我们就从棋盘说起。',
  legg:'我想研究的，是在许多环境里都能学习的智能。',
  mnih:'请看看球接下来会怎么走。',
  hinton:sceneIndex===4?'我躺在这里也能看到演示。':'返程还得考虑我的背。',
  silver:'我从游戏设计转向了强化学习研究。',
  suleyman:'办公司以后，长期研究的经费从哪里来？',
  graves:'我给你们看看网络学到的手写笔迹。'
 };
 const intro=[id,openings[id]||'我们来看看当时的问题。'];
 talk={host:id,index:0,lines:lines[0][0]===id?lines:[intro,...lines]};
 showLine();
}
function strategyScene(){
 baseRoom({width:15,depth:12,height:5.4,wall:'#bbab8c',floor:'#424a48',window:true});
 // A neutral, deliberately non-specific strategy room: the book does not identify the island or exact room.
 const top=box('boardroom table',[0,.88,-.05],[7.2,.2,3.4],'#59483b',{pick:'strategy'});top.material.map=woodTexture();top.material.map.needsUpdate=true;
 for(const x of [-3,3])for(const z of [-1.3,1.3])box('table pedestal',[x,.42,z],[.2,.78,.2],palette.metal);
 for(const x of [-2.6,-.9,.9,2.6]){chair([x,0,2.1],'#4c5452').rotation.y=Math.PI;chair([x,0,-2.05],'#4c5452')}
 for(const x of [-2.25,-.75,.75,2.25]){const f=addDocument('strategy',x===-2.25?'DEEP LEARNING':'RESEARCH PORTFOLIO',[x,.995,-.08],[.68,.035,.96]);f.rotation.y=(x%1)*.12}
 box('slide projection screen',[0,3.25,-5.75],[5.5,2.8,.1],'#d6d1c5');box('slide inner field',[0,3.25,-5.66],[5.05,2.35,.025],'#b9b7ac');
 for(let i=0;i<8;i++){const h=.45+((i*37)%11)*.13;box('projection chart bar',[-1.7+i*.48,2.5+h/2,-5.62],[.28,h,.025],['#596964','#a17a52','#6f7b70'][i%3])}
 for(const x of [-3.5,3.5])addLamp([x,4.72,-.5],'#e2c594',23);
 person('A. EUSTACE','eustace',[2.13,0,2.88],{jacket:'#47514f',tie:'#aa8e64'});person('L. PAGE','page',[-2.1,0,2.87],{jacket:'#565a56',tie:'#9b7650'});
 characters.get('eustace').group.rotation.y=-.38;characters.get('page').group.rotation.y=.42;
 camera.position.set(3.2,3.55,8.6);camera.lookAt(0,1.6,-.35);homeShot={p:camera.position.clone(),look:new T.Vector3(0,1.6,-.35)};
}
function artifact(name,p,color,scale=1){const g=new T.Group();g.position.set(...p);g.scale.setScalar(scale);room.add(g);cyl('artifact plinth',[0,.18,0],.62,.72,.28,palette.wood);cyl('artifact brass foot',[0,.34,0],.49,.49,.05,palette.brass);sphere(name,[0,.8,0],[.5,.42,.38],color);return g}
function bridgeScene(){
 baseRoom({width:14,depth:11,height:5.2,wall:'#bbb6a4',floor:'#3c4140',window:true});
 // Long work table links game design models and neuroscience notes; it is a thematic reconstruction.
 table([0,0,-.1],[7.7,.18,2.55]);
 for(const x of [-3.1,3.1]){cyl('display plinth',[x,1.12,-.12],.72,.84,.24,palette.brass);}
 // A playable park model is represented as a paper planning model, without branded imagery.
 const park=box('amusement park model',[ -2.35,1.27,-.1],[1.8,.2,1.28],'#6b7b6c',{pick:'bridge'});
 for(let i=0;i<4;i++){const x=-2.9+i*.36;const wheel=mesh(new T.TorusGeometry(.19,.035,8,28),palette.rust,[x,1.68,-.1],{pick:'bridge'});wheel.rotation.y=Math.PI/2;line('park ride support',[x,1.35,-.1],[x,1.58,-.1],palette.brass,.018)}
 const roller=mesh(new T.TorusGeometry(.5,.028,7,60,Math.PI*1.42),palette.paper,[-2.35,1.83,-.1],{pick:'bridge'});roller.rotation.set(Math.PI/2,0,0);line('track support',[-2.3,1.3,-.1],[-2.3,1.75,-.1],palette.metal,.02);
 // Abstract neural network sculpture is an explicitly labeled concept model, not an anatomical brain.
 const nodes=[];for(let i=0;i<19;i++){const a=i*2.399,r=.22+(i%5)*.105,y=1.45+Math.sin(i*1.8)*.48;const pos=[2.2+Math.cos(a)*r,y,-.05+Math.sin(a)*r];nodes.push(pos);sphere('network node',pos,[.055,.055,.055],i%4===0?palette.brass:'#c7c2b2',{pick:'notes'})}
 for(let i=0;i<nodes.length;i++)for(const j of [i+1,i+4])if(j<nodes.length&&Math.random()>.35)line('network connection',nodes[i],nodes[j],'#959a91',.009);
 addDocument('notes','RESEARCH NOTES',[0,1.03,-.1],[1.1,.035,.9]);addDocument('bridge','AGI · BUSINESS PLAN',[0,1.03,.92],[1.05,.035,.82]);
 box('timeline frame',[0,3.2,-5.3],[7.1,1.4,.12],'#353d3b');
 const years=[['1998','Pentamind'],['2005','公司构想'],['2007','研究突破'],['2010','DeepMind']];years.forEach((v,i)=>{const x=-2.65+i*1.78; sphere('timeline pin',[x,3.32,-5.19],[.07,.07,.07],palette.brass);box('timeline stem',[x,3.03,-5.19],[.014,.55,.018],'#b4aa91');const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.fillStyle='#202524';q.fillRect(0,0,512,128);q.fillStyle='#d6b57c';q.font='22px monospace';q.fillText(v[0],18,43);q.fillStyle='#e1ded5';q.font='25px Georgia';q.fillText(v[1],18,92);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false}));sp.position.set(x,2.62,-5.17);sp.scale.set(1.4,.36,1);room.add(sp)});
 person('D. HASSABIS','hassabis',[-2,0,2.2],{jacket:'#4c5552',hair:'#494742'});person('S. LEGG','legg',[2,0,2.2],{jacket:'#505a59',hair:'#6b655a'});person('D. SILVER','silver',[-4.56,0,1.32],{jacket:'#525e5b'});person('M. SULEYMAN','suleyman',[4.56,0,1.32],{jacket:'#555a55'});
 camera.position.set(2.3,3.6,8.4);camera.lookAt(0,1.6,-.3);homeShot={p:camera.position.clone(),look:new T.Vector3(0,1.6,-.3)};
}
function addChessPiece(file,rank,kind,color){
 const g=new T.Group(),dark=color==='black',finish=dark?'#292b2a':'#e3d8ba';g.position.set(-1.4+file*.4,1.1,-1.56+rank*.36);g.userData.chess={file,rank,kind,color,moved:false,group:g};room.add(g);const datum=g.userData.chess;
 const lathe=(points,h,scale=1)=>{const geo=new T.LatheGeometry(points.map(v=>new T.Vector2(v[0]*scale,v[1]*scale)),24);const m=mesh(geo,finish,[0,0,0],{parent:g,roughness:.42,metalness:dark?.14:.03});m.userData.chess=datum;rayTargets.push(m);return m};
 lathe([[.149,0],[.166,.017],[.172,.034],[.169,.058],[.156,.076],[.157,.101],[.145,.121],
  [.114,.154],[.093,.206],[.091,.255],[.116,.299],[.142,.315],[.149,.334],[.14,.351],[.107,.363],[.093,.42]],1);
 if(kind==='pawn'){sphere('chess pawn head',[0,.52,0],[.12,.14,.12],finish,{parent:g});}
 else if(kind==='rook'){cyl('rook tower',[0,.55,0],.13,.14,.18,finish,{parent:g});for(let i=0;i<6;i++){const a=i*Math.PI/3;box('rook crenellation',[Math.cos(a)*.108,.67,Math.sin(a)*.108],[.07,.1,.07],finish,{parent:g})}}
 else if(kind==='knight'){const h=sphere('knight head',[0,.59,0],[.15,.23,.11],finish,{parent:g});h.rotation.z=-.26;const snout=sphere('knight muzzle',[.09,.55,.06],[.12,.055,.07],finish,{parent:g});const ear=mesh(new T.ConeGeometry(.055,.16,5),finish,[-.035,.77,0],{parent:g});ear.rotation.z=-.2}
 else if(kind==='bishop'){const stem=cyl('bishop mitre stem',[0,.55,0],.06,.1,.18,finish,{parent:g});sphere('bishop mitre',[0,.69,0],[.1,.17,.09],finish,{parent:g});const slash=box('bishop cut',[.02,.71,.08],[.12,.025,.018],dark?'#b6ae9f':'#605d56',{parent:g});slash.rotation.z=-.65}
 else {sphere(kind+' crown',[0,.57,0],[.14,.15,.12],finish,{parent:g});if(kind==='queen'){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const jewel=sphere('queen crown point',[Math.cos(a)*.11,.73,Math.sin(a)*.1],[.035,.085,.035],palette.brass,{parent:g});jewel.rotation.z=-Math.cos(a)*.35}}else{cyl('king cross',[0,.75,0],.024,.024,.18,finish,{parent:g});box('king crossbar',[0,.76,0],[.2,.035,.035],finish,{parent:g})}}
 const base=g.children[0];if(base){base.userData.chess=datum;}
 g.traverse(part=>{if(part.isMesh&&!rayTargets.includes(part)){part.userData.chess=datum;rayTargets.push(part)}});return datum;
}
function chessScene(){
 baseRoom({width:13,depth:11,height:5,wall:'#9a8567',floor:'#444846'});
 // Private home setting suggested by the narrative; furniture is a neutral reconstruction.
 table([-3.85,0,-2.35],[1.3,.15,1.05]);cyl('lamp base',[-3.85,.98,-2.35],.24,.29,.09,palette.brass);cyl('lamp stem',[-3.85,1.4,-2.35],.035,.045,.85,palette.brass);const shade=mesh(new T.SphereGeometry(.44,28,12,0,Math.PI*2,0,Math.PI/2),'#397053',[-3.85,1.8,-2.35]);shade.scale.set(1,.62,.7);addLamp([-3.85,1.68,-2.35],'#f8c982',8);
 for(const x of [-4.9,4.9]){box('bookcase',[x,2.25,-4.9],[1.35,4.2,.34],'#494039');for(let y=0;y<4;y++){box('bookcase shelf',[x,0.55+y*.9,-4.65],[1.32,.08,.35],palette.woodLight);for(let i=0;i<5;i++){const b=box('books',[x-.5+i*.22,.86+y*.9,-4.63],[.14,.54,.23],['#556258','#755548','#a17b4f','#666a63'][i%4]);b.rotation.z=(i%2?-.035:.035)}}}
 box('fireplace surround',[0,1.85,-4.8],[2.7,2.6,.4],'#5a544b');box('fireplace opening',[0,1.48,-4.56],[1.6,1.48,.1],'#242423');box('mantel shelf',[0,3.2,-4.52],[3.25,.15,.52],palette.woodLight);addLamp([0,1.32,-4.4],'#bb7651',10);
 chair([-2.75,0,1.2],'#59605b');chair([2.75,0,-1.0],'#545b57');
 table([0,0,0],[4.8,.2,3.8]);
 // Board is centered and scaled so all 64 squares and move markers remain visible in the insert shot.
 chessSquares=Array.from({length:8},()=>Array(8));chess={board:Array.from({length:8},()=>Array(8).fill(null)),turn:'white',enPassant:null,ended:false,log:[],ply:0,lastMove:null};
 bevelBox('chess board backing',[0,1.01,-.3],[3.85,.14,3.42],'#49352b');
 bevelBox('chess frame inlay',[0,1.084,-.3],[3.73,.033,3.29],'#946d48',{roughness:.44});
 for(const x of [-1.81,1.81])for(const z of [-1.87,1.27]){
  cyl('brass corner pin',[x,1.103,z],.026,.024,.008,palette.brass,{metalness:.65,roughness:.3});
 }
 const coordinates=document.createElement('canvas');coordinates.width=512;coordinates.height=452;
 const print=coordinates.getContext('2d');print.fillStyle='#f4d9a3';print.font='600 15px Georgia';print.textAlign='center';print.textBaseline='middle';
 for(let i=0;i<8;i++){
  const x=(.465+i*.4)/3.73*512,y=(.385+i*.36)/3.29*452;
  for(const edge of [13,439])print.fillText(String.fromCharCode(97+i),x,edge);
  for(const edge of [16,496])print.fillText(String(8-i),edge,y);
 }
 const lettering=new T.CanvasTexture(coordinates);lettering.colorSpace=T.SRGBColorSpace;
 const printLayer=new T.Mesh(new T.PlaneGeometry(3.73,3.29),new T.MeshBasicMaterial({map:lettering,transparent:true,depthWrite:false}));
 printLayer.rotation.x=-Math.PI/2;printLayer.position.set(0,1.114,-.3);room.add(printLayer);
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){const sq=box('chess square',[-1.4+x*.4,1.095,-1.56+y*.36],[.395,.035,.355],(x+y)%2?'#c6bdab':'#555b57',{pick:'board',userData:{chessSquare:{x,y}}});sq.material=sq.material.clone();chessSquares[y][x]=sq}
 const rank=['rook','knight','bishop','queen','king','bishop','knight','rook'];for(let x=0;x<8;x++){for(const [y,kind,color] of [[0,rank[x],'black'],[1,'pawn','black'],[6,'pawn','white'],[7,rank[x],'white']])chess.board[y][x]=addChessPiece(x,y,kind,color)}
 person('D. HASSABIS','hassabis',[-2.2,0,2.45],{jacket:'#434d4f'});person('S. LEGG','legg',[3.1,0,2.52],{jacket:'#5a615d'});person('P. THIEL','thiel',[0,0,3.55],{jacket:'#4e504c'});
 camera.position.set(0,5.4,9.6);camera.lookAt(0,1.3,.25);homeShot={p:camera.position.clone(),look:new T.Vector3(0,1.3,.25)};
}
function drawGameTexture(){if(!gameCtx)return;const c=gameCanvas,x=gameCtx;x.fillStyle='#141b19';x.fillRect(0,0,c.width,c.height);const pad=32;x.strokeStyle='#899387';x.lineWidth=2;x.strokeRect(pad,pad,c.width-pad*2,c.height-pad*2);x.fillStyle='#a9916a';x.font='18px monospace';x.fillText('DEEPMIND · BREAKOUT / LEARNING MODEL',52,46);
 const cols=9,bw=(c.width-2*pad-8*(game.gap))/cols,bh=25;for(let i=0;i<game.bricks.length;i++){if(!game.bricks[i])continue;const xx=pad+(i%cols)*(bw+game.gap),yy=74+Math.floor(i/cols)*(bh+7);x.fillStyle=['#aa7159','#b79662','#788a7c'][Math.floor(i/cols)%3];x.fillRect(xx,yy,bw,bh);x.fillStyle='#f3dec0';x.globalAlpha=.18;x.fillRect(xx,yy,bw,2);x.globalAlpha=1}
 x.fillStyle='#e3dac7';x.beginPath();x.arc(game.ball.x*c.width,game.ball.y*c.height,10,0,Math.PI*2);x.fill();x.fillStyle='#bca783';x.fillRect(game.paddle*c.width-42,c.height-62,84,10);
 x.fillStyle='#aab0a5';x.font='15px monospace';x.fillText(`EPISODE ${String(game.episode).padStart(3,'0')}    SCORE ${game.score}    UPDATES ${game.updates}`,52,c.height-23);const q=game.q[gameState()];x.fillStyle='#d7c6a2';x.font='14px monospace';x.fillText(`CURRENT STATE Q(left / hold / right)  ${q.map(v=>v.toFixed(2)).join('   ')}`,52,c.height-52);gameTexture.needsUpdate=true}
function updateChalk(){if(!chalk)return;const {ctx,texture,canvas:c}=chalk;ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#263a32';ctx.fillRect(0,0,c.width,c.height);for(let i=0;i<1700;i++){ctx.fillStyle=`rgba(224,225,203,${.018+(i%5)*.004})`;ctx.fillRect((i*71)%c.width,(i*131)%c.height,2,2)}ctx.fillStyle='#d9d9c4';ctx.font='26px Georgia';ctx.fillText('DEEPMIND · LEARNING NOTES',36,45);ctx.strokeStyle='#a7b09e';ctx.globalAlpha=.5;ctx.beginPath();ctx.moveTo(38,63);ctx.lineTo(750,63);ctx.stroke();ctx.globalAlpha=1;ctx.font='italic 31px Georgia';ctx.shadowColor='#dbe3c9';ctx.shadowBlur=1;const heading=game?[`探索率 ε  ${Math.round((game?.epsilon??.25)*100)}%`,`学习更新    ${game?.updates||0}`,`最近奖励    ${game?.lastReward||0}`]:['伦敦 · 考察记录','演示：从游戏奖励中学会回球'];const lines=[...heading,...chalk.history];lines.slice(-6).forEach((s,i)=>ctx.fillText(s,44,123+i*87));if(chalk.current){const s=chalk.current.slice(0,chalk.count);ctx.fillText(s,44,123+Math.min(5,lines.length)*87)}ctx.shadowBlur=0;ctx.drawImage(chalk.marks,0,0);texture.needsUpdate=true}
function buildBoard(x,y,z,width,height){
 box('blackboard frame',[x,y,z],[width,height,.18],palette.wood,{pick:'blackboard'});
 const surface=document.createElement('canvas');surface.width=800;surface.height=640;
 const marks=surface.cloneNode();const texture=new T.CanvasTexture(surface);texture.colorSpace=T.SRGBColorSpace;
 chalk={canvas:surface,ctx:surface.getContext('2d'),marks,texture,history:[],queue:[],current:null,count:0,elapsed:0};
 blackboard=mesh(new T.PlaneGeometry(width-.18,height-.18),palette.green,[x,y,z+.105],{shadow:false,pick:'blackboard'});
 blackboard.material=new T.MeshBasicMaterial({map:texture});
}
function faceBoard(){
 const {width,height}=blackboard.geometry.parameters,center=blackboard.position;
 const distance=Math.max(height,width/camera.aspect)*.64/Math.tan(T.MathUtils.degToRad(camera.fov/2));
 setShot([center.x,center.y,center.z+distance],center.toArray());
}
function breakoutScene(){
 baseRoom({width:15,depth:11,height:5.2,wall:'#707875',floor:'#363d3c',window:true});table([0,0,1.0],[8.4,.18,2.4]);
 box('monitor pedestal',[0,1.42,-1.2],[6.6,.3,.56],'#343a38');bevelBox('monitor frame',[0,3.04,-2.65],[6.7,3.55,.46],'#414846',{pick:'breakout',roughness:.55});bevelBox('monitor inner bezel',[0,3.04,-2.424],[6.36,3.2,.06],'#242925');
 gameCanvas=document.createElement('canvas');gameCanvas.width=1200;gameCanvas.height=600;gameCtx=gameCanvas.getContext('2d');gameTexture=new T.CanvasTexture(gameCanvas);gameTexture.colorSpace=T.SRGBColorSpace;gameTexture.anisotropy=8;gameMesh=mesh(new T.PlaneGeometry(6.12,3.05),palette.ink,[0,3.04,-2.385],{shadow:false,pick:'breakout'});gameMesh.material=new T.MeshBasicMaterial({map:gameTexture});
 bevelBox('monitor lower bezel',[0,1.4,-2.43],[6.8,.19,.25],palette.metal);
 for(let slit=0;slit<15;slit++)box('monitor speaker slot',[-3.16+slit*.059,1.4,-2.3],[.031,.053,.007],'#222826');
 sphere('monitor power light',[2.92,1.403,-2.3],[.029,.014,.008],'#8dbb99',{roughness:.39});
 for(const x of [3.025,3.113,3.201])bevelBox('monitor control',[x,1.407,-2.296],[.062,.049,.016],'#303635',{pick:'breakout'});for(const x of [-2.9,2.9])box('screen foot',[x,1.16,-2.25],[.16,.3,.35],palette.metal);
 buildBoard(5.24,3.03,-2.48,3.5,2.65);
 for(const x of [3.92,6.56]){box('board support',[x,.89,-2.56],[.08,1.77,.09],palette.metal);box('board foot',[x,.045,-2.56],[.22,.09,.65],palette.metal);}
 addDocument('video','FOUNDERS FUND · VIDEO',[2.5,1.01,1.15]);person('V. MNIH','mnih',[-5.32,0,2.32],{jacket:'#454f50'});
 game={bricks:Array.from({length:27},()=>true),ball:{x:.52,y:.66,vx:.18,vy:-.25},paddle:.52,score:0,episode:0,updates:0,epsilon:.28,alpha:.16,gamma:.88,q:Array.from({length:8*3*2*3},()=>[0,0,0]),running:false,manual:false,misses:0,lastReward:0,steps:0,uiElapsed:0,gap:5};
 drawGameTexture();updateChalk();camera.position.set(.65,3.85,10.8);camera.lookAt(.3,2,-.45);homeShot={p:camera.position.clone(),look:new T.Vector3(.3,2,-.45)};
}
function officeScene(){
 baseRoom({width:15,depth:12,height:5.2,wall:'#7c817a',floor:'#454a48',window:true});
 // Elevator doors sit in the near wall; the room behind is the visit described in the chapter.
 box('elevator surround',[-4.4,2.15,-5.3],[2.9,4.3,.38],'#373e3c');box('elevator interior',[-4.4,2.1,-5.05],[2.45,3.8,.12],'#777a73');
 const left=box('left elevator door',[-5.02,2.08,-4.92],[1.18,3.58,.12],'#a29f94',{pick:'lift'}),right=box('right elevator door',[-3.79,2.08,-4.92],[1.18,3.58,.12],'#b0ab9d',{pick:'lift'});liftDoors=[left,right];
 box('floor indicator',[-4.4,4.35,-4.88],[.52,.2,.1],palette.metal);sphere('indicator lamp',[-4.4,4.35,-4.81],[.045,.045,.035],palette.brass,{pick:'lift'});
 box('elevator call panel',[-2.85,1.65,-4.9],[.24,.62,.1],palette.metal,{pick:'lift'});sphere('call button',[-2.85,1.78,-4.82],[.065,.065,.04],palette.brass,{pick:'lift'});
 table([.1,0,-.25],[5.4,.18,2.7]);
 for(const x of [-1.55,0,1.55])chair([x,0,-2.35],'#505957');
 buildBoard(.1,3.1,-4.9,4.2,2.45);updateChalk();
 box('handwriting study frame',[4.62,3.03,-4.7],[2.25,2.15,.16],palette.wood,{pick:'handwriting'});const hc=document.createElement('canvas');hc.width=512;hc.height=512;const hx=hc.getContext('2d');hx.fillStyle='#d7d1c3';hx.fillRect(0,0,512,512);hx.fillStyle='#474a45';hx.font='italic 74px Georgia';hx.fillText('intelligence',34,180);hx.fillText('learn & imagine',34,288);for(let i=0;i<13;i++){hx.strokeStyle='#69685f33';hx.lineWidth=2;hx.beginPath();hx.moveTo(28,330+i*10);hx.lineTo(480,330+i*10);hx.stroke()}const ht=new T.CanvasTexture(hc);ht.colorSpace=T.SRGBColorSpace;const handwriting=mesh(new T.PlaneGeometry(2.05,1.93),'#d7d1c3',[4.62,3.03,-4.61],{shadow:false,pick:'handwriting'});handwritingSheet={ctx:hx,texture:ht};handwriting.material=new T.MeshBasicMaterial({map:ht});
 addDocument('code','TORCH · CODE REVIEW',[.9,1.0,-.15],[.9,.03,.65]);addDocument('contract','ACQUISITION TERMS',[1.75,1.0,-.18],[.78,.036,1.02],palette.paper,acquisitionTerms);addDocument('offer','GOOGLE · $650M',[0,1.0,-.9],[.85,.03,.6]);addDocument('return-flight','TORONTO · ARRIVAL',[2.65,1.0,-.3],[.7,.03,.55]);
 bevelBox('laptop aluminum base',[0,.952,.37],[1.18,.061,.73],'#747a77',{pick:'code',metalness:.55,roughness:.42});
 bevelBox('keyboard recess',[0,.984,.27],[1.01,.012,.36],'#282c29',{pick:'code'});
 for(let row=0;row<4;row++)for(let key=0;key<12;key++){
  box('keyboard key',[-.46+key*.083,.993,.143+row*.079],[.067,.009,.063],'#3e4340',{pick:'code'});
 }
 bevelBox('trackpad',[0,.986,.562],[.38,.005,.181],'#606762',{pick:'code',roughness:.63});
 const lid=bevelBox('laptop display',[0,1.285,.026],[1.14,.605,.058],'#555b57',{pick:'code',metalness:.48});
 lid.rotation.x=-.14;
 box('recessed display',[0,0,.031],[1.055,.498,.008],'#1c2421',{parent:lid,pick:'code'});
 for(let row=0;row<6;row++){
  const width=[.53,.37,.69,.49,.57,.26][row];
  box('code line',[-.428+width*.5,-row*.058+.142,.037],[width,.011,.003],row%2?'#778e78':'#baa579',{parent:lid,pick:'code'});
 }
 sphere('webcam lens',[0,.272,.035],[.013,.013,.004],'#1c2421',{parent:lid,pick:'code'});
 for(const x of [-.385,.385]){
  const hinge=cyl('display hinge',[x,.995,.055],.035,.035,.19,'#353a38',{metalness:.42,pick:'code'});hinge.rotation.z=Math.PI/2;
 }
 person('D. HASSABIS','hassabis',[-5.5,0,.7],{jacket:'#46514e'});person('V. MNIH','mnih',[2.76,0,2.36],{jacket:'#4d5554'});person('J. DEAN','dean',[-3.08,0,2.64],{jacket:'#575e5a'});person('A. GRAVES','graves',[4.91,0,-.62],{jacket:'#65645c'});person('G. HINTON','hinton',[.74,0,3.12],{jacket:'#565a56',pose:'lying'});const resting=characters.get('hinton');restOn(resting,.0425);
 for(const [id,yaw] of [['hassabis',.66],['dean',.46],['mnih',-.58],['graves',-.72]])characters.get(id).group.rotation.y=yaw;resting.nameTag.position.set(0,.83,.02);resting.badge.position.set(-.3,.82,.35);
 camera.position.set(-.7,5.9,11.1);homeShot={p:camera.position.clone(),look:new T.Vector3(-.35,1.12,-.6)};
}
function setupRenderer(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.045;
 world=new T.Scene();world.background=new T.Color('#ad9d83');world.fog=new T.Fog('#333a39',18,34);camera=new T.PerspectiveCamera(38,1,.1,100);world.add(new T.HemisphereLight('#d8d9cf','#292d2b',1.45));const key=new T.DirectionalLight('#f0dfc2',2.55);key.position.set(-6,10,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-12;key.shadow.camera.right=12;key.shadow.camera.top=12;key.shadow.camera.bottom=-12;world.add(key);const fill=new T.DirectionalLight('#aebbb7',.75);fill.position.set(5,4,-5);world.add(fill);
 resize();new ResizeObserver(resize).observe(stage);drawScene(0);renderer.setAnimationLoop(frame);$('#loading').classList.add('loaded');
}
function resize(){if(!renderer)return;const r=stage.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=Math.max(.5,r.width/r.height);camera.updateProjectionMatrix();if(presentation){presentation.file.position.copy(presentation.origin);presentation.ready=false;continuePassage.disabled=true;approachPaper(exitPaper,.22)}else if(reading)approachPaper(reading);else if(detailOpen&&cardReturn==='blackboard')faceBoard()}
function drawScene(index){sceneIndex=index;agreementOpened=false;resetInsert();paperCopies.clear();straps=[];handwritingSheet=null;clearRoom();characters.clear();focusActor=null;detailOpen=false;shotTarget=null;homeShot=null;document.body.dataset.scene=String(index);const build=[strategyScene,bridgeScene,chessScene,breakoutScene,officeScene,outboundScene,summitScene,returnScene][index];build();placePassage();$('#activity-slot').innerHTML=index===5?'<button class="activity-launch" data-inspect="harness">试扣机舱固定带 ↗</button>':index===3?'<button class="activity-launch" data-inspect="blackboard">在黑板上写字 ↗</button>':index===4?'<button class="activity-launch" data-inspect="blackboard">在黑板上写字 ↗</button> <button class="activity-launch" data-inspect="handwriting">试用 Graves 的手写演示板 ↗</button>':'';if(homeShot){camera.position.copy(homeShot.p);camera.lookAt(homeShot.look)}const leads=[['eustace','page'],['hassabis','legg'],['hassabis','thiel'],['mnih'],['hassabis','hinton'],['hinton','eustace'],['legg'],['hinton']][index];characters.forEach((c,id)=>{if(c.badge)c.badge.visible=leads.includes(id)});updateText();document.querySelectorAll('.nav-item').forEach((b,i)=>b.classList.toggle('active',Number(b.dataset.scene)===index));$('#object-card').hidden=true;$('#caption').hidden=false;$('.hs-a').dataset.object=scenes[index].primary;$('.hs-b').dataset.object=scenes[index].secondary;$('.hs-a').hidden=false;$('.hs-b').hidden=false;$('#interaction-hint').innerHTML=`<span class="hint-dot"></span><span>${scenes[index].hint}</span><kbd>ESC</kbd>`;}
function updateText(){const s=scenes[sceneIndex],number=route.indexOf(sceneIndex)+1;$('#scene-num').textContent=`0${number} / 08`;$('#scene-year').textContent=s.year;$('#scene-coordinate').textContent=s.place;$('#eyebrow').textContent=s.eyebrow;$('#title').textContent=s.title;$('#narrative').textContent=s.text;$('#progress-label').textContent=String(number).padStart(2,'0')+' — '+s.progress.split(' — ').pop();$('#progress-fill').style.width=`${number*100/route.length}%`;$('#rail-progress').style.height=`${number*100/route.length}%`;$('#attribution').textContent='依据第六章叙述改编 · 场景装饰为体验重建';$('#prev').disabled=sceneIndex===0;updateNextLabel();}
function renderAction(id){
 if(id==='harness')return '<div class="card-actions">'+straps.map((s,i)=>'<button class="action-button" data-strap="'+i+'" '+(s.tight.visible?'disabled':'')+'>'+(s.tight.visible?['左侧已扣好','右侧已扣好']:['扣上左侧固定带','扣上右侧固定带'])[i]+'</button>').join('')+'<p role="status">'+(straps.every(s=>s.tight.visible)?'两条带子都已绷紧。Hinton 可以躺着随考察团去伦敦。':'点机舱内壁的金属环，观察对应的黑色固定带。')+'</p><button class="action-button" id="unhook">松开重试</button></div>';
 if(id==='blackboard')return '<p>在板面按住拖动即可留下粉笔笔迹，也可以输入文字。</p>';
 if(id==='handwriting')return '<button class="activity-launch" id="write-demo">在演示板上取样</button>';
 if(id==='bridge')return '<p><b>1998</b>　五项智力运动夺冠<br><b>2005</b>　Elixir 结束后决定研究人类智能<br><b>2007</b>　记忆与想象研究获关注<br><b>随后</b>　在 Gatsby 与 Legg 商讨创业</p>';
 if(id==='page')id='strategy';
 if(id==='board')return `<div class="chess-panel"><p id="chess-status">白方先行 · 点击棋子，再选亮起的格子</p><div class="move-log" id="move-log">棋谱只记录本次体验</div><button class="action-button" id="chess-reset">重新开局</button></div>`;
 if(id==='offer' && sceneIndex===7)return '<p>据本章记载，当时 DeepMind 约有五十人。</p>';
 if(id==='breakout' && !game)return '<p>Mnih 展示了打砖块的策略，Dean 追问系统怎样从奖励中学习。</p>';
 if(game && (id==='breakout'||id==='blackboard'))return `<div class="learning-panel"><div class="learning-actions"><button class="action-button primary" id="train">开始训练</button><button class="action-button" id="takeover">接管挡板</button><button class="action-button quiet" id="game-reset">重置</button></div><label class="epsilon-control">探索率 <b id="epsilon-label">28%</b><input id="epsilon" type="range" min="0" max="100" value="28"></label><p id="learning-status">选择开始训练。更换探索率会改变智能体尝试新动作的频率。</p><div class="chalk-input"><textarea id="chalk-input" maxlength="120" placeholder="写下一条观察，最多 120 字"></textarea><button class="action-button" id="chalk-write">写到黑板</button></div><small>小游戏为实时教学模型，不复刻 DeepMind 原系统。</small></div>`;
 if(id==='video')return '<button class="action-button" data-visit="4">随考察团进入伦敦办公室</button>';
 if(id==='lift')return `<div class="card-actions"><button class="action-button primary" id="enter">打开电梯，进入办公室</button></div>`;
 if(id==='contract'){
  const clauses=acquisitionTerms.clauses.map(([title,copy])=>'<li><strong>'+title+'</strong><p>'+copy+'</p></li>').join('');
  return '<ol class="contract-clauses">'+clauses+'</ol><div class="contract-actions"><button class="action-button primary" id="agreement-depart" type="button">飞往多伦多 →</button><button class="action-button" id="show-terms" type="button">查看收购竞标</button></div>';
 }
 if(id==='strategy')return `<div class="quote-block"><span>LARRY PAGE · 会议中的话</span><blockquote>“Let’s really go big.”</blockquote><p>“那就真正做大。”</p></div>`;
 if(id==='thiel')return `<div class="quote-block"><span>PETER THIEL · 听完提案后</span><blockquote>“This might be a bit much.”</blockquote><p>“这可能有点太过了。”</p></div>`;
 return '';
}
function card(id,sheet=null){if(id==='passage'){liftPassage();return}resetInsert();const info=objectInfo[id]||['现场注释','这件物品帮助还原章节中的处境。','依据正文改述'];$('#card-label').textContent=info[2];$('#card-title').textContent=info[0];$('#card-copy').textContent=sceneCopy(id,info[1]);$('#card-action').innerHTML=renderAction(id);$('#object-card').hidden=false;$('#caption').hidden=true;$('.hs-a').hidden=true;$('.hs-b').hidden=true;detailOpen=true;cardReturn=id;focusActor=null;
 const leaf=sheet||paperCopies.get(id);
 if(id==='contract'){
  agreementOpened=true;
  updatePassageLabel();
  updateNextLabel();
  $('#card-title').focus();
 }
 if(leaf){reading=leaf;shotTarget=null;stage.classList.add('insert');approachPaper(leaf);return}
 const c=characters.get(id);if(c){converse(id);return;}
 else if(id==='board'){chessUpdateStatus();chessMovesList();setShot([0,7,1.4],[0,1.1,-.29]);}
 else if(id==='blackboard'){stage.classList.add('chalk-mode');faceBoard();}
 else if(id==='breakout'){setShot(id==='blackboard'?[7.5,4.8,3.4]:[3.7,4.8,5.7],id==='blackboard'?[4.72,3.1,-4.3]:[0,3,-2.5]);}
 else if(id==='code'){setShot([2.6,3.3,3.6],[1.1,1.2,-.05]);}
 else if(id==='harness'){setShot([-.72,2.05,1.45],[-.83,1.28,-1.98]);}
 else if(id==='handwriting'){setShot([4.62,3.03,-1.25],[4.62,3.03,-4.61]);}
 else if(id==='lift'){setShot([-7.8,4.3,1.2],[-4.4,2,-5]);}
 else if(id==='strategy'){setShot([2.8,5.8,6.7],[0,1.3,0]);}
 else if(id==='notes'||id==='bridge'){setShot([3.8,4.1,4.8],[0,1.4,0]);}
}
function closeCard(){resetInsert();cardReturn=null;detailOpen=false;focusActor=null;const leads=[['eustace','page'],['hassabis','legg'],['hassabis','thiel'],['mnih'],['hassabis','hinton'],['hinton','eustace'],['legg'],['hinton']][sceneIndex];characters.forEach((c,id)=>{if(c.badge)c.badge.visible=leads.includes(id)});$('#object-card').hidden=true;$('#caption').hidden=false;$('.hs-a').hidden=false;$('.hs-b').hidden=false;if(homeShot)setShot(homeShot.p.toArray(),homeShot.look.toArray(),.65)}
function raycast(e){if(reading||talk||stage.classList.contains('chalk-mode'))return;const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(pointer,camera);if(presentation){if(presentation.ready&&ray.intersectObject(presentation.file,true).length)advance(1);return}const hits=ray.intersectObjects(rayTargets,true);let o=null;for(const hit of hits){let candidate=hit.object;while(candidate&&!candidate.userData.object&&!candidate.userData.chess&&!candidate.userData.chessSquare)candidate=candidate.parent;if(candidate?.userData.chess&&!candidate.userData.chess.group.visible)continue;if(candidate){o=candidate;break}}if(!o)return;
 if(o.userData.chess||o.userData.chessSquare){if(sceneIndex!==2)return;const p=o.userData.chess;if(!detailOpen||cardReturn!=='board'){card('board');return}chessClick(p||null,o.userData.chessSquare||null);return}
 if(cardReturn==='harness'&&detailOpen&&o.userData.strapIndex!==undefined){fasten(o.userData.strapIndex);return}
 const id=o.userData.object;if(id)card(id,o.userData.sheet);
}
function chessSquarePos(x,y){return [-1.4+x*.4,1.125,-1.56+y*.36]}
function chessAttacked(x,y,color,b=chess.board){for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f];if(!p||p.color!==color)continue;const dx=x-f,dy=y-r;if(p.kind==='pawn'){const d=color==='white'?-1:1;if(Math.abs(dx)===1&&dy===d)return true}else if(p.kind==='knight'){if(Math.abs(dx)*Math.abs(dy)===2)return true}else if(p.kind==='king'){if(Math.max(Math.abs(dx),Math.abs(dy))===1)return true}else{const diag=Math.abs(dx)===Math.abs(dy),straight=dx===0||dy===0;if((p.kind==='bishop'&&!diag)||(p.kind==='rook'&&!straight)||(p.kind==='queen'&&!diag&&!straight))continue;const sx=Math.sign(dx),sy=Math.sign(dy);let cx=f+sx,cy=r+sy,clear=true;while(cx!==x||cy!==y){if(b[cy]?.[cx]){clear=false;break}cx+=sx;cy+=sy}if(clear)return true}}return false}
function chessInCheck(color,b=chess.board){let k;for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(b[y][x]?.color===color&&b[y][x].kind==='king')k=[x,y];return !k||chessAttacked(k[0],k[1],color==='white'?'black':'white',b)}
function rawMoves(p,b=chess.board,attacks=false){const f=p.file,r=p.rank,out=[],enemy=p.color==='white'?'black':'white';const add=(x,y,meta={})=>{if(x<0||x>7||y<0||y>7||b[y][x]?.color===p.color)return false;if(b[y][x]?.kind==='king')return false;if(attacks||!b[y][x]||b[y][x].color===enemy)out.push({x,y,...meta});return !b[y][x]};
 if(p.kind==='pawn'){const d=p.color==='white'?-1:1;if(attacks){for(const dx of [-1,1])add(f+dx,r+d);return out}if(r+d>=0&&r+d<8&&!b[r+d][f]){add(f,r+d);if(r===(p.color==='white'?6:1)&&!b[r+2*d][f])add(f,r+2*d,{double:true})}for(const dx of [-1,1]){const x=f+dx,y=r+d;if(b[y]?.[x]?.color===enemy)add(x,y);else if(chess.enPassant?.x===x&&chess.enPassant?.y===y)out.push({x,y,enPassant:true})}return out}
 if(p.kind==='knight'){for(const [dx,dy] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]])add(f+dx,r+dy);return out}
 if(p.kind==='king'){for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(dx||dy)add(f+dx,r+dy);if(!attacks&&!p.moved&&f===4&&r===(p.color==='white'?7:0)&&!chessAttacked(f,r,enemy,b)){for(const [side,rf,empties,through,to] of [['king',7,[5,6],5,6],['queen',0,[1,2,3],3,2]]){const rook=b[r][rf];if(rook?.kind==='rook'&&!rook.moved&&empties.every(x=>!b[r][x])&&!chessAttacked(through,r,enemy,b)&&!chessAttacked(to,r,enemy,b))out.push({x:to,y:r,castle:side})}}return out}
 const dirs=p.kind==='rook'?[[1,0],[-1,0],[0,1],[0,-1]]:p.kind==='bishop'?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];for(const [dx,dy] of dirs){let x=f+dx,y=r+dy;while(x>=0&&x<8&&y>=0&&y<8){const more=add(x,y);if(!more)break;x+=dx;y+=dy}}return out}
function legalMoves(p){return rawMoves(p).filter(m=>{const b=chess.board.map(row=>row.slice()),cp={...p,file:m.x,rank:m.y};b[p.rank][p.file]=null;if(m.enPassant)b[p.rank][m.x]=null;b[m.y][m.x]=cp;if(m.castle){const rf=m.castle==='king'?7:0,rt=m.castle==='king'?5:3;b[m.y][rt]=b[m.y][rf]?{...b[m.y][rf],file:rt}:null;b[m.y][rf]=null}return !chessInCheck(p.color,b)})}
function paintChess(){for(let y=0;y<8;y++)for(let x=0;x<8;x++){const s=chessSquares[y][x],base=(x+y)%2?'#c6bdab':'#555b57';s.material.color.set(base);if(chessSelection?.p.file===x&&chessSelection.p.rank===y)s.material.color.set('#b99a60');else if(chessSelection?.moves.some(m=>m.x===x&&m.y===y))s.material.color.set(chess.board[y][x]?'#a66f58':'#84927c') }}
function status(msg){const s=$('#chess-status');if(s)s.textContent=msg;paintChess()}
function chessMovesList(){const el=$('#move-log');if(!el)return;const moves=chess.log||[];el.textContent=moves.length?moves.slice(-8).join('   '):'棋谱只记录本次体验';}
function chessUpdateStatus(){const side=chess.turn,check=chessInCheck(side);let n=0;for(const row of chess.board)for(const p of row)if(p?.color===side)n+=legalMoves(p).length;if(!n){chess.ended=true;status(check?`${side==='white'?'白':'黑'}方被将死。`:'和棋：当前一方无合法走法。');return}status(`${side==='white'?'白':'黑'}方走${check?' · 将军':''} · 点选棋子查看合法落点`)}
function chessClick(p,sq){if(!chess||chess.ended)return;if(chessSelection){const m=chessSelection.moves.find(v=>sq&&v.x===sq.x&&v.y===sq.y||p&&v.x===p.file&&v.y===p.rank);if(m){moveChess(chessSelection.p,m);return}}if(p){if(p.color!==chess.turn){status(`现在轮到${chess.turn==='white'?'白':'黑'}方。`);return}chessSelection={p,moves:legalMoves(p)};status(`已选中${chessName(p.kind)} · 高亮处为合法走法`);return}if(sq&&chessSelection)status('这步不合法，请选择高亮的格子。')}
function chessName(k){return ({pawn:'兵',rook:'车',knight:'马',bishop:'象',queen:'后',king:'王'})[k]||k}
function moveChess(p,m){const fromRank=p.rank,from=`${String.fromCharCode(97+p.file)}${8-p.rank}`,dest=chess.board[m.y][m.x];if(dest)dest.group.visible=false;chess.board[p.rank][p.file]=null;if(m.enPassant){const victim=chess.board[p.rank][m.x];if(victim)victim.group.visible=false;chess.board[p.rank][m.x]=null}if(m.castle){const rf=m.castle==='king'?7:0,rt=m.castle==='king'?5:3,rook=chess.board[m.y][rf];chess.board[m.y][rf]=null;chess.board[m.y][rt]=rook;if(rook){rook.file=rt;rook.moved=true;rook.group.position.set(...chessSquarePos(rt,m.y))}}p.file=m.x;p.rank=m.y;p.moved=true;p.group.position.set(...chessSquarePos(m.x,m.y));if(p.kind==='pawn'&&(m.y===0||m.y===7)){p.kind='queen';sphere('promotion crown',[0,.78,0],[.13,.09,.13],p.color==='white'?'#d4cbb8':'#3b3d3b',{parent:p.group})}chess.board[m.y][m.x]=p;chess.enPassant=p.kind==='pawn'&&Math.abs(m.y-fromRank)===2?{x:m.x,y:(m.y+fromRank)/2}:null;const notation=`${from}${String.fromCharCode(97+m.x)}${8-m.y}${dest?'×':''}`;chess.log.push(notation);chess.turn=chess.turn==='white'?'black':'white';chessSelection=null;chessMovesList();chessUpdateStatus()}
function resetChess(){const old=chess;const all=room.children.filter(o=>o.userData.chess);all.forEach(o=>o.removeFromParent());rayTargets=rayTargets.filter(o=>{let p=o;while(p&&!p.userData.chess)p=p.parent;return !p});chess.board=Array.from({length:8},()=>Array(8).fill(null));chess.turn='white';chess.enPassant=null;chess.ended=false;chess.log=[];const back=['rook','knight','bishop','queen','king','bishop','knight','rook'];for(let x=0;x<8;x++){for(const [y,k,c] of [[0,back[x],'black'],[1,'pawn','black'],[6,'pawn','white'],[7,back[x],'white']])chess.board[y][x]=addChessPiece(x,y,k,c)}chessSelection=null;chessMovesList();chessUpdateStatus()}
function gameState(){const g=game,b=g.ball,x=Math.max(0,Math.min(7,Math.floor(b.x*8))),vx=Math.max(0,Math.min(2,Math.floor((b.vx+0.32)/.22))),vy=b.vy>0?1:0,relative=b.x-g.paddle,offset=relative<-.12?0:relative>.12?2:1;return (((x*3+vx)*2+vy)*3+offset)}
function gameChoose(s){const g=game;if(Math.random()<g.epsilon)return Math.floor(Math.random()*3);const q=g.q[s],mx=Math.max(...q),a=q.indexOf(mx);return Math.max(0,a)}
function gameTrain(){if(!game)return;game.running=!game.running;game.manual=false;$('#train').textContent=game.running?'暂停训练':'继续训练';$('#takeover').classList.remove('selected');$('#learning-status').textContent=game.running?'训练中：每次碰撞都会更新 Q 值；暂停后可查看当前策略。':'训练暂停。策略值保留，可以继续或接管挡板。'}
function gameReset(){if(!game)return;const eps=game.epsilon;game.bricks=Array.from({length:27},()=>true);game.ball={x:.49,y:.66,vx:.18,vy:-.25};game.paddle=.5;game.score=0;game.episode=0;game.updates=0;game.misses=0;game.lastReward=0;game.steps=0;game.q=Array.from({length:8*3*2*3},()=>[0,0,0]);game.running=false;game.manual=false;game.epsilon=eps;$('#train').textContent='开始训练';$('#learning-status').textContent='已重置。策略、砖块和奖励都从初始状态开始。';updateChalk();drawGameTexture()}
function gameTick(dt){if(!game)return;const g=game;if(!g.running&&!g.manual)return;const b=g.ball,s=gameState();let action;if(g.manual){action=g.paddle< b.x-.04?2:g.paddle>b.x+.04?0:1}else action=gameChoose(s);if(!g.manual){const target=action===0?g.paddle-.34:action===2?g.paddle+.34:g.paddle;g.paddle+=Math.max(-.75*dt,Math.min(.75*dt,(target-g.paddle)*Math.min(1,dt*4)))}
 b.x+=b.vx*dt*1.7;b.y+=b.vy*dt*1.7;if(b.x<.09){b.x=.09;b.vx=Math.abs(b.vx)}if(b.x>.91){b.x=.91;b.vx=-Math.abs(b.vx)}if(b.y<.16){b.y=.16;b.vy=Math.abs(b.vy)}
 let reward=-.002;const col=Math.floor((b.x-.1)/.088),row=Math.floor((b.y-.14)/.065);if(row>=0&&row<3&&col>=0&&col<9){const i=row*9+col;if(g.bricks[i]){g.bricks[i]=false;b.vy=b.vy<0?Math.abs(b.vy):-Math.abs(b.vy);reward=1;g.score+=10}}
 if(b.y>.82&&b.y<.88&&b.vy>0&&Math.abs(b.x-g.paddle)<.095){b.vy=-Math.abs(b.vy);b.vx=Math.max(-.34,Math.min(.34,b.vx+(b.x-g.paddle)*.95));reward=.2}
 if(b.y>.99){reward=-1;g.misses++;g.episode++;g.bricks=Array.from({length:27},()=>true);b.x=.2+Math.random()*.6;b.y=.65;b.vx=(Math.random()-.5)*.3;b.vy=-.25;g.score=0;}
 g.paddle=Math.max(.11,Math.min(.89,g.paddle));if(!g.manual){const ns=gameState(),q=g.q[s],target=reward+g.gamma*Math.max(...g.q[ns]);q[action]+=g.alpha*(target-q[action]);g.updates++;g.lastReward=reward;}
 g.steps++;g.uiElapsed+=dt;if(g.steps>5000){g.steps=0;g.episode++}if(g.uiElapsed>.2){g.uiElapsed=0;drawGameTexture();if(chalk)updateChalk()}
}
function paintChalk(dt){if(!chalk)return;chalk.elapsed+=dt;if(!chalk.current&&chalk.queue.length){chalk.current=chalk.queue.shift();chalk.count=0;chalk.elapsed=0}if(chalk.current&&chalk.elapsed>.065){chalk.elapsed=0;chalk.count++;if(chalk.count>=chalk.current.length){chalk.history.push(chalk.current);chalk.history=chalk.history.slice(-3);chalk.current=null}updateChalk()}}
function writeChalk(text){if(!chalk||!text.trim())return;text.trim().slice(0,120).split(/\r?\n/).forEach(line=>{for(let i=0;i<line.length;i+=25)chalk.queue.push(line.slice(i,i+25))})}
function animateCharacters(dt){
 for(const actor of characters.values()){
   actor.action+=dt;
   const speaking=actor===focusActor;
   const beat=speaking?(1-Math.exp(-actor.action*4))*(.45+.20*Math.sin(actor.action*2.8)):0;
   actor.head.rotation.y=beat*.15;
   actor.face.morphTargetInfluences[0]=speaking?(.48+.38*Math.sin(actor.action*13))*(1-Math.exp(-actor.action*8)):0;
   actor.head.rotation.x=speaking?.025*Math.sin(actor.action*4.2):0;
   actor.arms[1].rotation.x=-beat*.82;
   actor.arms[1].rotation.z=.09+beat*.22;
 }
}
const markerTargets = {
 strategy:[0,1.15,0],harness:[-.6,1.3,-1.4],bridge:[-2.35,1.9,-.1],notes:[2.2,2.1,0],
 board:[.2,1.65,-.4],breakout:[0,3,-2.39],blackboard:[4.65,3.3,-4.32],lift:[-4.4,2.6,-4.8],
 contract:[1.75,1.25,-.18],podium:[0,1.85,-1.8],'return-flight':[1.8,1.1,.35],offer:[1.6,1.45,-1.6]
};
const markerPosition=new T.Vector3();
function alignMarkers(){
 const exitButton=$('#passage');exitButton.hidden=detailOpen;
 if(detailOpen) return;
 const passageAnchor=needsAgreement()?paperCopies.get('contract'):exitPaper;
 if(passageAnchor){passageAnchor.getWorldPosition(markerPosition).project(camera);exitButton.style.left=T.MathUtils.clamp((markerPosition.x+1)*50,15,85)+'%';exitButton.style.top=T.MathUtils.clamp((1-markerPosition.y)*50+5,13,81)+'%';}
 for(const button of [$('.hs-a'),$('.hs-b')]){
  const id=button.dataset.object,actor=characters.get(id);
  if(id==='blackboard'&&blackboard)blackboard.getWorldPosition(markerPosition);
  else if(actor)actor.badge.getWorldPosition(markerPosition);
  else if(markerTargets[id])markerPosition.fromArray(markerTargets[id]);
  else continue;
  markerPosition.project(camera);
  button.style.left=((markerPosition.x+1)*50)+'%';
  button.style.top=((1-markerPosition.y)*50)+'%';
  button.querySelector('span').textContent=actor?'!':'＋';
  button.setAttribute('aria-label',actor?actor.name:objectInfo[id][0]);
  button.title=button.getAttribute('aria-label');
 }
}

function frame(){if(!renderer)return;animateCamera();const dt=Math.min(clock.getDelta(),.05);
 if(sceneIndex===3)gameTick(dt);if(chalk)paintChalk(dt);if(sceneIndex===4&&entered&&liftDoors.length){liftDoors[0].position.x=Math.max(-6.14,liftDoors[0].position.x-dt*1.15);liftDoors[1].position.x=Math.min(-2.67,liftDoors[1].position.x+dt*1.15)}animateCharacters(dt);renderer.render(world,camera);alignMarkers()}


let chalkPointer=null,lastChalk=null;
function inkPoint(e){
 const r=canvas.getBoundingClientRect();
 pointer.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
 ray.setFromCamera(pointer,camera);const uv=ray.intersectObject(blackboard)[0]?.uv;
 if(!uv){lastChalk=null;return}
 const x=uv.x*chalk.marks.width,y=(1-uv.y)*chalk.marks.height;
 const pen=chalk.marks.getContext('2d');pen.strokeStyle='#f5edd5';pen.lineWidth=4;pen.lineCap='round';pen.beginPath();
 pen.moveTo(lastChalk?.x??x-.1,lastChalk?.y??y);pen.lineTo(x,y);pen.stroke();lastChalk={x,y};updateChalk();
}
canvas.addEventListener('pointerdown',e=>{
 if(!stage.classList.contains('chalk-mode')||!e.isPrimary||e.button!==0)return;
 chalkPointer=e.pointerId;lastChalk=null;canvas.setPointerCapture(e.pointerId);inkPoint(e);
});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===chalkPointer)inkPoint(e)});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(e.pointerId===chalkPointer){chalkPointer=null;lastChalk=null}});
$('#board-form').addEventListener('submit',e=>{e.preventDefault();const input=$('#board-text');if(input.value.trim()){writeChalk(input.value);input.value='';}});
$('#leave-board').onclick=()=>closeCard();
let orbitStart=null,suppressPick=false;
canvas.addEventListener('pointerdown',event=>{
 if(detailOpen||game?.manual)return;
 const delta=camera.position.clone().sub(homeShot.look);
 orbitStart={x:event.clientX,angle:Math.atan2(delta.x,delta.z),radius:Math.hypot(delta.x,delta.z)};
 suppressPick=false;canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove',event=>{
 if(!orbitStart)return;
 const dx=event.clientX-orbitStart.x;
 if(Math.abs(dx)<5&&!suppressPick)return;
 suppressPick=true;shotTarget=null;
 const angle=T.MathUtils.clamp(orbitStart.angle-dx*.003,-1,1);
 camera.position.x=homeShot.look.x+Math.sin(angle)*orbitStart.radius;
 camera.position.z=homeShot.look.z+Math.cos(angle)*orbitStart.radius;
 camera.lookAt(homeShot.look);
});
for(const type of ['pointerup','pointercancel'])canvas.addEventListener(type,()=>{orbitStart=null});

canvas.addEventListener('click',e=>{if(suppressPick){suppressPick=false;return}if(dragState?.dragged){dragState=null;return}raycast(e)});
canvas.addEventListener('pointerdown',e=>{if(presentation||sceneIndex!==3||!game?.manual||stage.classList.contains('chalk-mode'))return;dragState={x:e.clientX,y:e.clientY,dragged:false};canvas.setPointerCapture(e.pointerId);movePaddle(e)});
canvas.addEventListener('pointermove',e=>{if(dragState){if(Math.abs(e.clientX-dragState.x)>3)dragState.dragged=true;movePaddle(e)}});
canvas.addEventListener('pointerup',()=>{if(dragState)setTimeout(()=>dragState=null,20)});
function movePaddle(e){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;game.paddle=Math.max(.11,Math.min(.89,(x-.29)/.42))}
document.addEventListener('keydown',e=>{if(changingScene||$('#activity-dialog').open)return;if(e.target.matches('textarea,input')&&e.key!=='Escape')return;if(e.key==='Escape')closeCard();if(sceneIndex===3&&game?.manual){if(e.key==='ArrowLeft'||e.key==='a')game.paddle=Math.max(.11,game.paddle-.045);if(e.key==='ArrowRight'||e.key==='d')game.paddle=Math.min(.89,game.paddle+.045)}if(e.altKey&&e.key==='ArrowRight')advance(1);if(e.altKey&&e.key==='ArrowLeft')advance(-1)});
let changingScene=false;
const nextPaint=()=>new Promise(resolve=>requestAnimationFrame(resolve));
async function fadeScreen(curtain,from,to,duration){
 let previous=await nextPaint(),elapsed=0;
 while(elapsed<duration){
  const now=await nextPaint();
  // Keep intermediate shades visible even when rendering a heavy scene takes longer than a frame.
  elapsed+=Math.min(now-previous,80);previous=now;
  const t=Math.min(1,elapsed/duration);
  curtain.style.opacity=String(from+(to-from)*t*t*(3-2*t));
 }
}
async function go(n){
 if(changingScene||n===sceneIndex)return;
 changingScene=true;
 const curtain=$('#scene-curtain'),experience=$('.experience');
 // Destination scenes determine which silhouette accompanies the cut.
 curtain.dataset.travel=sceneIndex===7&&n===0?'defect':({2:'car',4:'car',5:'plane',7:'plane'})[n]||'walk';
 curtain.style.opacity='0';curtain.hidden=false;experience.inert=true;
 try{
  await fadeScreen(curtain,0,1,reducedMotion.matches?180:950);
  // Allow the opaque frame to be painted before rebuilding the scene.
  await nextPaint();await nextPaint();
  drawScene(n);world.updateMatrixWorld(true);renderer.render(world,camera);
  await new Promise(resolve=>setTimeout(resolve,reducedMotion.matches?80:260));
  await fadeScreen(curtain,1,0,reducedMotion.matches?220:1150);
 }finally{
  curtain.hidden=true;curtain.style.opacity='';experience.inert=false;changingScene=false;
 }
}
function advance(step){
 if(changingScene)return;
 if(step===1&&needsAgreement()){card('contract');return}
 const pos=route.indexOf(sceneIndex);
 go(route[Math.max(0,pos+step)%route.length]);
}
document.addEventListener('click',e=>{
 const inspect=e.target.closest('[data-inspect]');if(inspect){card(inspect.dataset.inspect);return}
 if(e.target.id==='write-demo'){openHandwriting(drawing=>{const {ctx,texture}=handwritingSheet;ctx.fillStyle='#efe5d0';ctx.fillRect(0,0,512,512);ctx.fillStyle='#504436';ctx.font='22px Georgia';ctx.fillText('GRAVES  /  HANDWRITING',26,55);ctx.drawImage(drawing,8,100,496,300);texture.needsUpdate=true;});return}
 const buckle=e.target.closest('[data-strap]');if(buckle){fasten(Number(buckle.dataset.strap));return}
 if(e.target.id==='unhook'){for(const pair of straps){pair.loose.visible=true;pair.tight.visible=false}$('#card-action').innerHTML=renderAction('harness');return}
 if(e.target.closest('#reply')&&talk){if(++talk.index>=talk.lines.length)closeCard();else showLine();return}
 if(e.target.closest('#passage')||e.target.closest('#passage-forward')){liftPassage();return}
 if(e.target.closest('#passage-back')){closeCard();$('#passage').hidden=false;$('#passage').focus({preventScroll:true});return}
 const visit=e.target.closest('[data-visit]');if(visit){go(Number(visit.dataset.visit));return}const nav=e.target.closest('button.nav-item[data-scene]');if(nav){go(Number(nav.dataset.scene));return}
 const hs=e.target.closest('.hotspot');if(hs){card(hs.dataset.object);return}
 if(e.target.closest('#next, #agreement-depart')){advance(1);return}if(e.target.closest('#prev')){advance(-1);return}
 if(e.target.closest('.close')){closeCard();return}if(e.target.id==='return-wide'){closeCard();return}
 if(e.target.id==='chess-reset'){resetChess();return}if(e.target.id==='train'){gameTrain();return}if(e.target.id==='takeover'){if(game){game.running=false;game.manual=true;$('#train').textContent='继续训练';$('#takeover').classList.add('selected');$('#learning-status').textContent='你已接管挡板：拖动场景或用左右方向键。碰砖与漏球会即时改变结果。'}return}if(e.target.id==='game-reset'){gameReset();return}
 if(e.target.id==='chalk-write'){const input=$('#chalk-input');if(input?.value.trim()){writeChalk(input.value);input.value='';$('#learning-status').textContent='你的文字正在逐笔写到场景中的黑板上。'}return}
 if(e.target.id==='enter'){entered=true;detailOpen=false;$('#object-card').hidden=true;$('#caption').hidden=false;$('.hs-a').hidden=false;$('.hs-b').hidden=false;homeShot={p:new T.Vector3(.8,5.35,10.4),look:new T.Vector3(.12,1.08,-.4)};setShot(homeShot.p.toArray(),homeShot.look.toArray(),.8);$('#interaction-hint').innerHTML='<span class="hint-dot"></span><span>办公室已进入：点击屏幕、代码或协议文件</span><kbd>ESC</kbd>';return}
 if(e.target.id==='show-terms'){card('offer');return}
});
document.addEventListener('input',e=>{if(e.target.id==='epsilon'&&game){game.epsilon=Number(e.target.value)/100;$('#epsilon-label').textContent=`${e.target.value}%`;updateChalk()}});
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(rayTargets,true).length>0;canvas.style.cursor=hit?'pointer':sceneIndex===3&&game?.manual?'crosshair':'grab'});

const route = [0,5,1,6,2,3,4,7];
scenes.push(
 {year:'2013 年 12 月 · 圣何塞飞往伦敦',place:'湾流包机',eyebrow:'出发',title:'怎样让 Hinton 一起去伦敦？',text:'起飞和降落时必须坐直，Hinton 的背承受不了。Eustace 想起跳伞用的固定带。两张座椅放平后，Hinton 就这样躺着飞过大西洋。',progress:'越洋航班',hint:'查看两条固定带，或点 Hinton 的行动标记。',primary:'harness',secondary:'hinton'},
 {year:'2010 年夏 · 旧金山市中心酒店',place:'奇点峰会',eyebrow:'倒叙 · 创业之前',title:'两场演讲，一张晚会请柬',text:'Hassabis 先讲大脑如何启发算法。第二天，Legg 讲怎样衡量智能。演讲者会获邀去 Thiel 家，两人想在那里见到他。',progress:'奇点峰会',hint:'点讲台看第一天的主张，点 Legg 看第二天的问题。',primary:'podium',secondary:'legg'},
 {year:'2013 年 12 月返程 · 2014 年 1 月公告',place:'多伦多',eyebrow:'尾声',title:'飞机赶上了火车的时刻',text:'返程飞机绕经多伦多，Hinton 差不多在原定列车抵达的时间下机，保住了这趟伦敦考察的秘密。2014 年 1 月，Google 公布收购。开场时，Page 想把研究真正做大；到这里，DeepMind 交出了公司的独立，也坚持为技术的用途划下界线。',progress:'返程与公告',hint:'点行程卡看返程安排，再翻阅收购公告。',primary:'return-flight',secondary:'offer'}
);
Object.assign(objectInfo,{
 handwriting:['Graves 的手写演示','考察团看完打砖块后，Alex Graves 展示了生成手写文字的系统。你可以写两个样本，再把合成的一笔送回墙上的演示板。这里用笔迹插值演示生成的概念。','第六章 · 罗素广场'],
 harness:['两条黑色固定带','Eustace 借用跳伞装备的思路，把固定带连到机舱内壁的金属环。折平的两张座椅成了一张临时床。','第六章 · 越洋考察'],
 podium:['先从大脑学什么？','Hassabis 在酒店的演讲里主张，从大脑解决问题的方式中提取算法和表征。第二天，Legg 把问题转向测量。','第六章 · 奇点峰会'],
 video:['一段传到飞机上的录像','据书中转述，投资人 Luke Nosek 和 Musk 在飞机上讨论 DeepMind 的演示录像，Page 听到谈话。作者由此把创业往事接回赴伦敦的考察。','据 Nosek 向同事的回忆']
});
scenes[1].eyebrow='倒叙 · 从棋手到研究者';
scenes[1].year='1998—2010 · 伦敦';
scenes[1].text='1998 年，Hassabis 赢得五项智力运动冠军。他后来做游戏、办 Elixir，又转向研究记忆与想象。在 Gatsby，他遇到同样想研究通用智能的 Legg。';
scenes[2].text='峰会后的聚会上，Yudkowsky 将两人介绍给 Thiel。Hassabis 先谈马与象各有所长，换来次晨正式提案的邀请。2010 年秋，Hassabis、Legg 和 Suleyman 创办 DeepMind。';
scenes[3].text='Mnih 团队先看到系统学会追球，约一小时后能稳定回球，约两小时后发现砖墙侧面的通道。投资人收到演示录像，这段录像也引起了 Page 的注意。';
function sceneCopy(id,fallback){
 if(sceneIndex===5 && id==='hinton')return '两张座椅拼成了临时床。Hinton 后来回忆，这样同行的人也坐上了私人飞机。';
 if(sceneIndex===7 && id==='hinton')return objectInfo['return-flight'][1];
 if(sceneIndex===6 && id==='legg')return '第二天，Legg 问听众怎样判断研究取得了进展。他认为，必须先定义智能，并找到衡量它的方法。';
 return fallback;
}
function installRoute(){
 const nav=$('.scene-nav');
 const names=['把目标放大','游戏与脑科学','棋盘旁的邀请','打砖块的录像','罗素广场考察','越洋航班','两场峰会演讲','返程与公告'];
 nav.replaceChildren(...route.map((id,index)=>{
   const b=document.createElement('button');b.className='nav-item';b.dataset.scene=id;
   b.innerHTML='<span class="nav-index">'+String(index+1).padStart(2,'0')+'</span><span class="nav-copy"><b>'+names[id]+'</b><small>'+scenes[id].year+'</small></span>';
   return b;
 }));
}
function fasten(index){
 const pair=straps[index];if(!pair)return;
 pair.tight.visible=true;pair.loose.visible=false;
 $('#card-action').innerHTML=renderAction('harness');
}
function cabin(returning){
 baseRoom({width:10,depth:6,height:3.2,wall:'#c3b49e',floor:'#675546'});
 for(const part of [...room.children]){
   if(['ceiling light','wall moulding','wainscot rail','wall return'].includes(part.name))part.visible=false;
 }
 for(let i=-2;i<=2;i++){
   const x=i*1.75;
   sphere('oval window reveal',[x,2.13,-2.83],[.59,.78,.105],'#84765f',{roughness:.62});
   const gasket=mesh(new T.TorusGeometry(1,.035,8,48),'#545951',[x,2.13,-2.73],{roughness:.78});
   gasket.scale.set(.46,.64,.26);
   const rim=mesh(new T.TorusGeometry(1,.055,8,48),'#c6b28e',[x,2.13,-2.78],{metalness:.24,roughness:.49});
   rim.scale.set(.57,.765,.34);
   sphere('sky outside',[x,2.13,-2.765],[.45,.635,.07],returning?'#96938a':'#7999aa',{roughness:.28});
   const skyHighlight=sphere('pane reflection',[x-.14,2.31,-2.697],[.024,.24,.006],returning?'#aca593':'#9bb4bd',{roughness:.31,shadow:false});
   skyHighlight.rotation.z=-.38;
 }
 for(const x of [-2.05,.45]){
  box('seat pedestal',[x,.125,-1.12],[.32,.25,.74],'#655d52');
  box('floor mount',[x,.026,-1.12],[.51,.052,.87],'#514b43');
 }
 box('leather bench',[-.8,.48,-1.12],[3.55,.48,1.04],'#817058');
 const cushions=[-1.65,.04].map(x=>box('folded cushion',[x,.79,-1.12],[1.69,.17,1.08],'#c6ae8e'));
 person('G. HINTON','hinton',[.2,0,-1.12],{jacket:'#566568',pose:'lying'});
 const h=characters.get('hinton');cushions.forEach(upholster);const cushionTop=new T.Box3().setFromObject(cushions[0]).max.y;restOn(h,cushionTop);
 const skull=new T.Box3().setFromObject(h.face,true);const headAt=skull.getCenter(new T.Vector3());
 const pillowHeight=skull.min.y-cushionTop+.012;if(pillowHeight>0)sphere('head cushion',[headAt.x,cushionTop+pillowHeight/2,headAt.z],[.19,pillowHeight/2,.24],'#c3a987');h.badge.position.set(-1.55,.48,.18);h.nameTag.position.set(-1.1,.85,0);
 if(!returning){
  person('A. EUSTACE','eustace',[1.9,0,-.4],{jacket:'#545e54'});
  for(const x of [-1.32,-.68]){
   const anchor=[x,1.55,-2.63],end=[x+.04,1.15,-1.12];
   const tight=line('taut harness webbing',anchor,end,'#252824',.031);tight.visible=false;
   const loose=new T.Group();room.add(loose);
   const belt=new T.CatmullRomCurve3([new T.Vector3(...end),new T.Vector3(x,.97,-1.45),new T.Vector3(x,.91,-1.66)]);
   mesh(new T.TubeGeometry(belt,24,.031,8,false),'#302e29',[0,0,0],{parent:loose,pick:'harness'});
   const ring=mesh(new T.TorusGeometry(.132,.024,10,32),'#baafa0',anchor,{pick:'harness',metalness:.72,roughness:.28});
   const hit=mesh(new T.CircleGeometry(.14,24),'#514d45',[x,1.55,-2.66],{pick:'harness'});
   hit.userData.strapIndex=ring.userData.strapIndex=straps.length;straps.push({loose,tight});
  }
 }else{table([1.8,0,.35],[1.6,.15,1.3]);addDocument('return-flight','TORONTO',[1.8,.95,.35]);}
 camera.position.set(.6,2.55,5.25);homeShot={p:camera.position.clone(),look:new T.Vector3(0,1.2,-1.1)};
}
function outboundScene(){cabin(false)}
function returnScene(){cabin(true)}
function summitScene(){
 baseRoom({width:12,depth:9,height:4.8,wall:'#a29b87'});
 box('podium platform',[0,.16,-2.6],[9,.3,2.7],'#725842');
 box('lectern',[0,1,-1.8],[.9,1.5,.65],'#7e5a3b',{pick:'podium'});
 box('angled reading shelf',[0,1.8,-1.8],[1.15,.11,.86],'#bb9665',{pick:'podium'}).rotation.x=.18;
 box('projection',[0,3,-4.29],[5.3,2.1,.12],'#d3c6a9',{pick:'podium'});
 labelSprite('MEASURING MACHINE INTELLIGENCE',{pos:[0,3,-4.16],width:4.4});
 for(const x of [-3,-1.5,1.5,3])chair([x,0,1.45]).rotation.y=Math.PI;
 person('S. LEGG','legg',[1.05,.32,-2],{jacket:'#586e68'});
 camera.position.set(-1.8,2.8,6.7);homeShot={p:camera.position.clone(),look:new T.Vector3(0,1.8,-2)};
}
installRoute();
setupRenderer();
