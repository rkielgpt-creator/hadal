// node sev.mjs <id> <tag> [tier] : what comes off, and what is left. One picture of the stump and one of the piece for each of the first three parts
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,id='hermit',tag='sev',q='2',n='2']=process.argv;
const g=await boot({w:720,h:450,q:+q});await g.page.evaluate(LIB);const names=[];
await g.page.exposeFunction('saveShot',(n,u)=>{const f=`/tmp/r/o/${tag}_${n}.jpg`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));names.push(f)});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await g.page.evaluate(async([id,n])=>{R.noTaa=true;window.shot=async n=>saveShot(n,snap(1));
 const f=await stage(id,0,30,{seed:5});G.cine=null;stepFrame(20);f.hp=f.maxHp=4000;f.stanceMax=1e9;calmOf(f);G.player.press=()=>{};G.put({p:vadd(f.pos,[5,0,-6]),yaw:0});stepFrame(2);f.update=()=>{};
 const parts=(Wounds.facts(f).parts||[]).filter(p=>p.bone!==undefined&&!p.dry);say(id,'parts',parts.map(p=>p.id));
 for(const p of parts.slice(0,n)){const before=Debris.pieces.length;const h=f.hides[0],b=BodyParts.bones(f,h);const r=Wounds.sever(f,p.id);say(p.id,'severed',!!r,'pieces',Debris.pieces.length-before);
  const at=h.toWorld?h.toWorld(b[p.bone][3]>=0?b[p.bone][3]:p.bone,[b[p.bone][0],b[p.bone][1],b[p.bone][2]]):f.core();stepFrame(4);
  const c=f.core();let dir=vnorm([at[0]-c[0],.25,at[2]-c[2]]);STUDIO=.6;camAt(vmad(at,dir,.75),at,.7);await shot(p.id+'_stump');stepFrame(70);
  const pc=Debris.pieces[Debris.pieces.length-1];if(pc){const m=pc.act&&pc.act.m;let q=pc.p||pc.pos||(m&&[m[12],m[13],m[14]]);if(pc.core)q=pc.core();if(q){q=[q[0],q[1],q[2]];STUDIO=.6;camAt(vadd(q,[.55,.6,.55]),q,.8);await shot(p.id+'_piece')}else say('no place',Object.keys(pc).slice(0,20))}}
},[id,+n]);
execSync(`montage ${names.join(' ')} -tile 4x -geometry 480x300+2+2 /tmp/r/o/${tag}.jpg`);await g.close();
