// node hz2.mjs <tag> : a puff of blood from 1.2, 2.5 and 5 metres
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,tag='hy',q='1']=process.argv;const g=await boot({w:1352,h:624,q:+q});await g.page.evaluate(LIB);const names=[];
await g.page.exposeFunction('saveShot',(n,u)=>{const f=`/tmp/r/o/${tag}_${n}.jpg`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));names.push(f)});
await g.page.evaluate(async pre=>{(0,eval)(pre);const f=await stage('chorister',4,34,{seed:5});G.veils=G._veils;stepFrame(20);
 for(const kind of ['blood','brine'])for(const d of [1.2,2.5,5]){const P=[0,1.5,31.5];G.cine={t:0,d:1e9,f:()=>({p:[P[0]+.35,1.6,P[2]-d],l:P,f:.75})};stepFrame(2);
 Haze.n=0;for(let k=0;k<2;k++)Spill.mist(P,[.8,.3,.1],spillOf(kind),1.4,true);
 for(let i=0;i<8;i++){stepFrame(1);R.render(P)}
 const w=Math.min(620,Math.round(760/d)),h=Math.round(w*.75);const c=document.createElement('canvas');c.width=620;c.height=465;const x2=c.getContext('2d');x2.imageSmoothingEnabled=false;x2.drawImage(App.cv,App.cv.width/2-w*.35,App.cv.height/2-h*.55,w,h,0,0,620,465);await saveShot(kind+String(d).replace('.','_'),c.toDataURL('image/jpeg',.93))}},process.env.PRE||'0');
execSync(`montage ${names.join(' ')} -tile 3x -geometry +3+3 /tmp/r/o/${tag}.jpg`);await g.close();
