// finishing moves: node r.mjs <id> <tag> <n finishers>
import {boot,HELP} from './boot.mjs';import {execSync} from 'child_process';const [,,id,tag,q='2']=process.argv;const g=await boot({w:640,h:400,q:+q});await g.page.evaluate(HELP);const ev=(f,a)=>g.page.evaluate(f,a);const names=[];
await ev(async id=>{const f=await stage(id,0,30,{seed:5});for(let i=0;i<300&&!(f.hides&&f.hides.length);i++){stepFrame(2);G.player.hp=9999;await new Promise(r=>setTimeout(r,3))}stepFrame(30);
G.cine={t:0,d:1e9,f:()=>{const m=vlerp(G.player.pos,F.pos,.5);return{p:[m[0]+2.9,m[1]+1.5,m[2]+.2],l:[m[0],m[1]+1,m[2]],f:.75}}}},id);
for(let r=0;r<2;r++){const st=await ev(()=>{F.hp=F.maxHp=2000;F.dormant=false;G.put({p:vadd(F.pos,[0,0,-1.5]),yaw:0});F.yaw=Math.PI;F.breakOpen&&F.breakOpen(3);stepFrame(20);G.player.yaw=yawOf(G.player.pos,F.pos);G.player.press('atk');stepFrame(24);return [F.state,G.player.state]});console.log(id,st);
for(const n of [6,16,16,16,16]){await ev(n=>stepFrame(n),n);await g.shot(tag+names.length);names.push(tag+names.length)}await ev(()=>stepFrame(150))}
execSync(`montage ${names.map(n=>n+'.jpg').join(' ')} -tile 5x -geometry 480x300+2+2 ${tag}.jpg`);await g.close();
