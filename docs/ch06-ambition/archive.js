import * as T from '../vendor/three.module.js';

export function paperLeaf(title, heading, copy, width, height) {
  const surface=document.createElement('canvas');
  surface.width=1024;surface.height=Math.round(1024*height/width);
  const g=surface.getContext('2d'),h=surface.height,w=surface.width;
  g.fillStyle='#f3e9d4';g.fillRect(0,0,w,h);
  for(let i=0;i<14000;i++){
    g.fillStyle=i%2?'#61513e0b':'#ffffff45';
    g.fillRect((i*389)%w,(i*613+Math.floor(i/w)*17)%h,2,1);
  }
  const margin=68;
  g.fillStyle='#745637';g.font='28px Georgia,serif';g.fillText(title,margin,80,w-2*margin);
  g.fillRect(margin,111,w-2*margin,3);
  g.fillStyle='#302b25';g.font='bold 59px SimSun,serif';g.fillText(heading,margin,190,w-2*margin);
  g.font='48px SimSun,serif';g.fillStyle='#463e33';
  let line='',y=268;
  for(const char of copy){
    if(g.measureText(line+char).width>w-2*margin){g.fillText(line,margin,y);y+=73;line='';}
    line+=char;
  }
  g.fillText(line,margin,y);
  g.fillStyle='#87715a';g.font='24px SimSun,serif';g.fillText('第六章　·　依据正文重建',margin,h-45);
  const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const leaf=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,toneMapped:false}));
  leaf.rotation.x=-Math.PI/2;
  return leaf;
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

export const passages={
  0:['伦敦行程单','搭乘包机',[-1.55,1.045,1.13]],
  5:['登机随身档案','翻到创办人的往事',[1.55,.96,.7]],
  1:['峰会请柬','前往旧金山',[2.82,1.01,.72]],
  6:['晚会请柬','赴 Thiel 家的聚会',[-.28,1.91,-1.75]],
  2:['Atari 演示索引','查看伦敦实验室的录像',[2.04,1.03,.75]],
  3:['考察行程单','抵达罗素广场',[-1.75,1.02,1.5]],
  4:['返程航班卡','飞往多伦多',[-.56,.926,.77]],
  7:['章节首页','回到开场',[2.34,1.02,.71]]
};

