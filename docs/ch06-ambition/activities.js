const dialog=document.querySelector('#activity-dialog');
const body=document.querySelector('#activity-body');
document.querySelector('#activity-close').onclick=()=>dialog.close();

function sample(stroke,count=64){
  const lengths=[0];
  for(let i=1;i<stroke.length;i++){
    lengths.push(lengths[i-1]+Math.hypot(stroke[i][0]-stroke[i-1][0],stroke[i][1]-stroke[i-1][1]));
  }
  let j=1;
  return Array.from({length:count},(_,i)=>{
    const d=lengths.at(-1)*i/(count-1);
    while(j<stroke.length-1&&lengths[j]<d)j++;
    const t=(d-lengths[j-1])/(lengths[j]-lengths[j-1]||1);
    return stroke[j].map((v,k)=>stroke[j-1][k]+(v-stroke[j-1][k])*t);
  });
}
function ink(canvas,points){
  const g=canvas.getContext('2d');g.fillStyle='#f3ead7';g.fillRect(0,0,320,140);
  g.strokeStyle='#c8bfa9';g.lineWidth=1;g.beginPath();g.moveTo(0,104);g.lineTo(320,104);g.stroke();
  g.strokeStyle='#393c38';g.lineWidth=3.3;g.lineCap='round';g.lineJoin='round';g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
}
export function openHandwriting(onPrint){
  if(dialog.open)return;
  body.innerHTML='<small>罗素广场 · 考察演示</small><h2 id="activity-title">从样本生成笔迹</h2><p>Graves 展示过从手写样本生成文字的网络。在下面两张纸上各写一次同一个连笔字母，试试用两份笔迹合成第三份。这里用曲线插值模拟这个过程。</p><div class="pen-pair"><label>样本 A<canvas width="320" height="140"></canvas></label><label>样本 B<canvas width="320" height="140"></canvas></label></div><label class="pen-mix">调节两份样本的比重<input type="range" min="0" max="100" value="50"></label><label>合成笔迹<canvas class="pen-result" width="320" height="140"></canvas></label><p class="pen-status" role="status">纸上已备好两份字母 e，可以直接调节，也可以自己写。</p><button class="study-go">投到办公室演示板</button>';
  const inputs=[...body.querySelectorAll('.pen-pair canvas')],output=body.querySelector('.pen-result'),mix=body.querySelector('input');
  const curves=[sample([[38,101],[91,86],[129,69],[141,53],[135,44],[116,47],[97,62],[88,84],[94,99],[117,106],[150,102],[197,85],[230,73]]),sample([[55,100],[106,90],[154,63],[171,36],[167,29],[143,38],[119,61],[110,88],[117,99],[144,100],[195,92],[234,80],[267,66]])];
  function render(){const t=Number(mix.value)/100;ink(output,curves[0].map((point,i)=>point.map((v,k)=>v*(1-t)+curves[1][i][k]*t)));}
  inputs.forEach((canvas,index)=>{
    let points=null;
    function record(e){const r=canvas.getBoundingClientRect();points.push([Math.max(0,Math.min(320,(e.clientX-r.left)*320/r.width)),Math.max(0,Math.min(140,(e.clientY-r.top)*140/r.height))]);ink(canvas,points);}
    ink(canvas,curves[index]);
    canvas.onpointerdown=e=>{if(!e.isPrimary)return;points=[];canvas.setPointerCapture(e.pointerId);record(e);};
    canvas.onpointermove=e=>{if(points&&e.isPrimary)record(e);};
    canvas.onpointerup=e=>{if(!points||!e.isPrimary)return;record(e);
      if(points.length>2){curves[index]=sample(points);render();body.querySelector('.pen-status').textContent='新样本已加入，调节比重可观察合成笔迹的变化。';}else ink(canvas,curves[index]);points=null;};
    canvas.onpointercancel=()=>{points=null;ink(canvas,curves[index]);};
  });
  mix.oninput=render;render();body.querySelector('.study-go').onclick=()=>{onPrint(output);dialog.close();};dialog.showModal();
}
