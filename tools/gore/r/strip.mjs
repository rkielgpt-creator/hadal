// node strip.mjs <id> <tag> [tier] [move] [frames] : one blow through the game's own camera, picture after picture, cut out round the foe at the size a phone draws it
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,id='chorister',tag='st',q='1',move='heavy',fr='1,3,5,8,12,17,24,34']=process.argv;
const W=+(process.env.W||1352),H=+(process.env.H||624),CW=+(process.env.CW||460),CH=+(process.env.CH||400);
const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const names=[];
await g.page.exposeFunction('saveShot',(n,u)=>{const f=`/tmp/r/o/${tag}_${n}.jpg`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));names.push(f)});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await g.page.evaluate(async([id,m,fr,CW,CH,opt])=>{
 const f=await stage(id,opt.x||0,opt.z||30,{seed:opt.seed||5});G.cine=null;if(id==='abbess'&&f.intro){f.intro();for(let i=0;i<900&&f.state==='intro';i++)stepFrame(1)}
 G.veils=G._veils;stepFrame(20);f.hp=f.maxHp=4000;f.stanceMax=1e9;G.lock=f;if(G.setLock)G.setLock(f);
 say('drawn',R.main.w+'x'+R.main.h,'shown',R.comp.w+'x'+R.comp.h,'up',R.up,'dual',!!R.dual,'canvas',App.cv.width+'x'+App.cv.height);
 const pic=async n=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;const o=f.pos,V=R.cam.VP,P=[o[0],1.35,o[2]],w=V[3]*P[0]+V[7]*P[1]+V[11]*P[2]+V[15],x=(V[0]*P[0]+V[4]*P[1]+V[8]*P[2]+V[12])/w,y=(V[1]*P[0]+V[5]*P[1]+V[9]*P[2]+V[13])/w,k=App.cv.width/innerWidth;
  const px=(x*.5+.5)*App.cv.width,py=(.5-y*.5)*App.cv.height;c.getContext('2d').drawImage(App.cv,Math.max(0,Math.min(App.cv.width-CW,px-CW/2)),Math.max(0,Math.min(App.cv.height-CH,py-CH/2)),CW,CH,0,0,CW,CH);await saveShot(n,c.toDataURL('image/jpeg',.93))};
 let a=f.hp,hit=0;for(let t=0;t<6&&!hit;t++){G.player.hp=9999;const d=dist2(f.pos,G.player.pos),want=(f.r||.5)+1.15;if(d>want+.4||d<want-.5)G.put({p:vadd(f.pos,vmul(dirY(yawOf(f.pos,G.player.pos)),want)),yaw:yawOf(G.player.pos,f.pos)});
  G.player.yaw=yawOf(G.player.pos,f.pos);G.player.st=G.player.stam=999;a=f.hp;G.player.press(m);for(let i=0;i<70;i++){stepFrame(1);if(f.hp<a-.01){hit=1;break}}}
 if(!hit){say('no hit');return}
 const L=fr.split(',').map(Number);let at=0;for(let i=0;i<4;i++)R.render(G.player.pos);
 for(const n of L){while(at<n){stepFrame(1);R.render(G.player.pos);at++}if(opt.count)say(n,'beads',Spill.n,'sheets',Spill.sheets.length,'haze',Haze.n||0,'stop',(G.stop||0).toFixed(3),'chips',(Tissue.n||0),'wounds',f.hides.map(h=>h.w.filter(w=>w.on).map(w=>w.kind+':'+w.matter+' L'+(w.L*100).toFixed(0)+' W'+(w.W*100).toFixed(1)+' D'+(w.D*100).toFixed(1)).join(', ')).join(' | '));await pic(String(n).padStart(2,'0'));if(opt.without){const d=Spill.draw;Spill.draw=()=>{};R.render(G.player.pos);await pic(String(n).padStart(2,'0')+'x');Spill.draw=d}}
},[id,move,fr,CW,CH,JSON.parse(process.env.OPT||'{}')]);
if(names.length)execSync(`montage ${names.join(' ')} -tile ${process.env.TILE||4}x -geometry +3+3 -quality 92 /tmp/r/o/${tag}.jpg`);await g.close();
