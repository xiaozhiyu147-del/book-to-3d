import * as T from '../vendor/three.module.js';

export function paperLeaf(title, heading, copy, width, height, documentInfo) {
  const surface=document.createElement('canvas');
  surface.width=1024;surface.height=Math.round(1024*height/width);
  const g=surface.getContext('2d'),h=surface.height,w=surface.width;
  g.fillStyle='#f3e9d4';g.fillRect(0,0,w,h);
  for(let i=0;i<14000;i++){
    g.fillStyle=i%2?'#61513e0b':'#ffffff45';
    g.fillRect((i*389)%w,(i*613+Math.floor(i/w)*17)%h,2,1);
  }
  const margin=68;
  if(documentInfo){
    drawArchivePage(g,w,h,documentInfo);
  }else{
    g.fillStyle='#745637';g.font='28px Georgia,serif';g.fillText(title,margin,80,w-2*margin);
    g.fillRect(margin,111,w-2*margin,3);
    g.fillStyle='#302b25';g.font='bold 59px SimSun,serif';g.fillText(heading,margin,190,w-2*margin);
    g.font='48px SimSun,serif';g.fillStyle='#463e33';
    writeLines(g,copy,margin,268,w-2*margin,73);
    g.fillStyle='#87715a';g.font='24px SimSun,serif';g.fillText('第六章　·　依据正文重建',margin,h-45);
  }
  const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const leaf=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,toneMapped:false}));
  leaf.rotation.x=-Math.PI/2;
  return leaf;
}

function writeLines(ctx,text,x,y,width,lineHeight){
  let line='';
  for(const char of text){
    if(ctx.measureText(line+char).width>width){ctx.fillText(line,x,y);y+=lineHeight;line='';}
    line+=char;
  }
  ctx.fillText(line,x,y);
}

function drawArchivePage(ctx,width,height,doc){
  const gutter=76, content=width-gutter*2;
  ctx.strokeStyle=doc.accent;ctx.lineWidth=3;ctx.strokeRect(33,33,width-66,height-66);
  ctx.fillStyle=doc.accent;ctx.fillRect(gutter,78,content,88);
  ctx.fillStyle='#fff7e5';ctx.font='600 38px system-ui';
  ctx.fillText(doc.kind,gutter+25,136);
  ctx.textAlign='right';ctx.fillText(doc.number,width-gutter-25,136);ctx.textAlign='left';
  ctx.fillStyle='#292a23';ctx.font='700 78px system-ui';ctx.fillText(doc.title,gutter,295,content);
  ctx.font='49px system-ui';
  doc.rows.forEach(([label,value],index)=>{
    const y=426+index*105;
    ctx.fillStyle=doc.accent;ctx.fillText(label,gutter,y,158);
    ctx.fillStyle='#34342d';ctx.fillText(value,gutter+185,y,content-185);
    ctx.fillStyle='#9c8a6f88';ctx.fillRect(gutter,y+28,content,2);
  });
  ctx.fillStyle=doc.accent;ctx.font='600 43px system-ui';ctx.fillText(doc.noteTitle,gutter,807);
  ctx.fillStyle='#352e25';ctx.font='50px system-ui';writeLines(ctx,doc.note,gutter,894,content,73);
  ctx.fillStyle=doc.accent;ctx.fillRect(gutter,height-150,content,3);
  ctx.font='29px system-ui';ctx.fillText('第六章 · 依据书中叙述改编',gutter,height-94);
}

export function readPaper(camera,leaf,aspect){
  leaf.updateWorldMatrix(true,false);
  const center=leaf.getWorldPosition(new T.Vector3());
  const rotation=leaf.getWorldQuaternion(new T.Quaternion());
  const normal=new T.Vector3(0,0,1).applyQuaternion(rotation);
  const up=new T.Vector3(0,1,0).applyQuaternion(rotation);
  const {width,height}=leaf.geometry.parameters;
  const distance=Math.max(height,width/aspect)*.58/Math.tan(T.MathUtils.degToRad(camera.fov/2));
  camera.up.copy(up);
  camera.position.copy(center).addScaledVector(normal,distance);
  camera.lookAt(center);
}

// Conversations are staged paraphrases of chapter events. A reader prompt
// stands in for an interviewer when the passage describes a solo presentation.
export const exchanges={
  0:[['page','深度学习会改变这个行业。我们得尽早把研究人才聚到一起。'],['eustace','多伦多团队只是开始。接下来，我想看看伦敦的 DeepMind。']],
  5:[['hinton','普通航班要求我在起降时坐直，我的背受不了。'],['eustace','我们可以放平两张座椅，用固定带让你躺着同行。']],
  1:[['legg','我们能不能先留在大学里研究通用智能？'],['hassabis','这个目标要用到的算力和资金太多。办公司，会更有机会把研究做下去。']],
  6:[[null,'如果目标是通用智能，怎样判断研究正在进步？'],['legg','先说清楚智能指什么，再找一种能衡量它的方法。']],
  2:[['hassabis','马能跳过阻挡，象能沿斜线走很远。两种棋子彼此牵制，这也是国际象棋耐玩的地方。'],['thiel','明早再来吧。那时我们谈谈你们想办的公司。']],
  3:[[null,'球钻进砖墙后面的那条路，是谁教给它的？'],['mnih','系统反复打球，比较哪些动作能赢得更多分数，逐渐找到了这个打法。']],
  4:[['dean','它真的学到了打砖块的策略吗？'],['mnih','是的。那些策略能带来更多奖励，在这里就是更多分数。']],
  7:[[null,'原先对外说的是坐火车，你最后怎样回到多伦多？'],['hinton','返程飞机绕道把我放下。到达时，差不多正是那趟火车该进站的时候。']]
};

export const acquisitionTerms={
  number:'07',kind:'收购谈判',title:'收购协议',accent:'#674739',
  rows:[['第一项','限制军事用途'],['第二项','设立独立伦理委员会'],['谈判方','DeepMind 创始人 / Google']],
  noteTitle:'接受收购的条件',
  note:'创始人同意出售公司，同时坚持约束技术的用途。此处依据书中对谈判的叙述改编。',
  clauses:[
    ['限制军事用途','Google 不得将 DeepMind 的技术用于军事目的。'],
    ['设立独立伦理委员会','Google 须设立独立伦理委员会。将来如果通用人工智能技术问世，由该委员会监督其使用。']
  ]
};

export const passages={
  0:{
    number:'01',kind:'考察行程',title:'伦敦行程单',action:'搭乘包机',position:[-1.55,1.045,1.13],accent:'#694931',
    rows:[['时间','2013 年 12 月'],['路线','圣何塞 → 伦敦'],['目的','考察 DeepMind 的技术和团队']],
    noteTitle:'出发前',note:'Eustace 和 Jeff Dean 计划在罗素广场停留两天。Hinton 原本无法搭乘常规航班，Eustace 因此改用湾流包机。'
  },
  5:{
    number:'02',kind:'登机备忘',title:'登机随身档案',action:'翻到创办人的往事',position:[1.55,.96,.7],accent:'#455d58',
    rows:[['乘客','Geoff Hinton'],['设备','放平的座椅、固定带'],['去向','伦敦罗素广场']],
    noteTitle:'抵达之前',note:'Eustace 把跳伞时用过的固定方法带上了飞机。镜头从这趟航班回到几年前，看看 Hassabis 和 Legg 如何开始研究通用智能。'
  },
  1:{
    number:'03',kind:'峰会节目单',title:'峰会请柬',action:'前往旧金山',position:[2.82,1.01,.72],accent:'#58644e',
    rows:[['时间','2010 年夏'],['地点','旧金山 · 奇点峰会'],['讲者','Demis Hassabis / Shane Legg']],
    noteTitle:'两场演讲',note:'Hassabis 从系统神经科学谈起，Legg 讨论怎样衡量机器智能。演讲之后，两人还有一次与投资人见面的机会。'
  },
  6:{
    number:'04',kind:'晚会邀请',title:'晚会请柬',action:'赴 Thiel 家的聚会',position:[-.28,1.91,-1.75],accent:'#774c46',
    rows:[['东道主','Peter Thiel'],['地点','旧金山 · Baker Street'],['引见人','Eliezer Yudkowsky']],
    noteTitle:'从棋聊起',note:'Hassabis 和 Legg 想争取投资。经 Yudkowsky 引见，Hassabis 先和 Thiel 聊起棋子各自的长处。正式提案等到第二天早上。'
  },
  2:{
    number:'05',kind:'演示录像',title:'Atari 演示索引',action:'查看伦敦实验室的录像',position:[2.04,1.03,.75],accent:'#516267',
    rows:[['项目','Breakout'],['研究','强化学习'],['团队','Vlad Mnih 与 DeepMind 同事']],
    noteTitle:'观看要点',note:'观察挡板如何回球，以及球何时从砖墙侧面进入上方。系统通过一局局游戏累积经验，逐步学会用这种打法拿到更多分数。'
  },
  3:{
    number:'06',kind:'访客行程',title:'考察行程单',action:'抵达罗素广场',position:[-1.75,1.02,1.5],accent:'#545d4d',
    rows:[['目的地','DeepMind 伦敦办公室'],['来访','Alan Eustace、Jeff Dean 等'],['安排','团队交流与研究演示']],
    noteTitle:'现场观察',note:'考察团在会议室看了打砖块演示。Hinton 躺在桌旁的地板上，时不时举手提问。Jeff Dean 想知道系统究竟怎样学会这套打法。'
  },
  4:{
    number:'07',kind:'返程记录',title:'返程航班卡',action:'飞往多伦多',position:[-.56,.926,.77],accent:'#536374',
    rows:[['出发','伦敦'],['经停','多伦多'],['乘客','Geoff Hinton']],
    noteTitle:'抵达安排',note:'Hinton 对外说自己会坐火车回多伦多。包机返程时在当地短暂停留，让他差不多在原定列车抵达的时间到达。'
  },
  7:{
    number:'08',kind:'章节索引',title:'章节首页',action:'回到开场',position:[2.34,1.02,.71],accent:'#6c5138',
    rows:[['书名','Genius Makers'],['章节','第六章 · 雄心'],['公告','2014 年 1 月 · Google 收购 DeepMind']],
    noteTitle:'把研究做大的代价',note:'Google 得到了一支能把深度学习研究做大的团队。DeepMind 的创始人交出了公司的独立，同时坚持为技术的用途设下约束。'
  }
};
