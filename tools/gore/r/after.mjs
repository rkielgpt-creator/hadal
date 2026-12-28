// node after.mjs <id> <tag> [tier] [moves] : some blows, then he steps back and looks at what he has done, through the game's own camera at the size of a phone
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';
const [,,id='chorister',tag='af',q='1',moves='atk,atk,heavy,atk']=process.argv;
const g=await boot({w:1352,h:624,q:+q});await g.page.evaluate(LIB);
await g.page.exposeFunction('saveShot',(n,u)=>fs.writeFileSync(`/tmp/r/o/${tag}_${n}.jpg`,Buffer.from(u.split(',')[1],'base64')));
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await g.page.evaluate(async([id,moves,opt])=>{
 const f=await stage(id,opt.x||0,opt.z||30,{seed:opt.seed||5});G.cine=null;if(id==='abbess'&&f.intro){f.intro();for(let i=0;i<900&&f.state==='intro';i++)stepFrame(1)}
 G.veils=G._veils;stepFrame(20);f.hp=f.maxHp=4000;f.stanceMax=1e9;G.lock=f;if(G.setLock)G.setLock(f);
 for(const m of moves.split(',')){let a=f.hp,hit=0;for(let t=0;t<5&&!hit;t++){G.player.hp=9999;const d=dist2(f.pos,G.player.pos),want=(f.r||.5)+1.15;if(d>want+.4||d<want-.5)G.put({p:vadd(f.pos,vmul(dirY(yawOf(f.pos,G.player.pos)),want)),yaw:yawOf(G.player.pos,f.pos)});
  G.player.yaw=yawOf(G.player.pos,f.pos);G.player.st=G.player.stam=999;a=f.hp;G.player.press(m);for(let i=0;i<70;i++){stepFrame(1);if(f.hp<a-.01){hit=1;break}}}stepFrame(26)}
 say(id,'lost',Object.keys(f.lost||{}).join(','),'wounds',wounds(f).length);
 const back=opt.back||2.6;G.put({p:vadd(f.pos,vmul(dirY(yawOf(f.pos,G.player.pos)+(opt.side||.5)),(f.r||.5)+back)),yaw:0});G.player.yaw=yawOf(G.player.pos,f.pos);const u=f.update;if(opt.hold)f.update=()=>{};
 for(let i=0;i<70;i++){G.player.hp=9999;stepFrame(1);if(i>60)R.render(G.player.pos)}
 const w=900,h=Math.min(App.cv.height,600),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(App.cv,(App.cv.width-w)/2,App.cv.height-h,w,h,0,0,w,h);await saveShot('a',c.toDataURL('image/jpeg',.93));
},[id,moves,JSON.parse(process.env.OPT||'{}')]);await g.close();
