import * as T from '../vendor/three.module.js';

function finish(mesh,fabric){
  const width=512,height=256,bytes=new Uint8Array(width*height*4);
  let seed=417;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/4294967296;
    const grain=y+1.8*Math.sin(x/86+y/21)+4.7*Math.sin(x/155+y/41)+2*Math.sin(x/121-y/26);
    const pore=Math.pow((1+Math.sin(grain*1.51+.3*Math.sin(x/9)))/2,9);
    const shade=fabric? .9+.04*Math.cos(x*Math.PI)*Math.cos(y*Math.PI)+noise*.08 :
      .87+.033*Math.sin(grain*.26)+.018*Math.sin(grain*.69)+noise*.055-pore*.064;
    const base=fabric?[210,183,149]:[157,112,77];
    const i=(y*width+x)*4;
    for(let c=0;c<3;c++)bytes[i+c]=base[c]*shade;
    bytes[i+3]=255;
  }
  const tex=new T.DataTexture(bytes,width,height,T.RGBAFormat);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.repeat.set(fabric?2:1,fabric?2:1.6);
  tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.anisotropy=4;tex.needsUpdate=true;
  mesh.material=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:fabric?.003:.005,roughness:fabric?.85:.45});
}
export function finishTable(mesh){finish(mesh,false);}
export function upholster(mesh){finish(mesh,true);}
