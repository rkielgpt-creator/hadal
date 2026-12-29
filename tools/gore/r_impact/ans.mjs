// node ans.mjs <tag> [tier] <id:matter,id:matter…> : one cut into a given stuff, close up, at frames FR after contact
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,tag='ans',q='2',list='mourner:cloth']=process.argv;const E=process.env;const W=+(E.W||800),H=+(E.H||500),FR=(E.FR||'1,3,6,10,16,26').split(',').map(Number);
const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{fs.writeFileSync(`/tmp/r_impact/o/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(()=>{R.noTaa=true});let last='';const names=[];
for(const it of list.split(',')){const [id,mt]=it.split(':');
 const ok=await ev(async([id,mt,FR,base,lamp,seed,D,heavy])=>{
  const f=await stage(id,0,30,{seed:seed||5});G.cine=null;stepFrame(20);calmOf(f);for(let i=0;i<30;i++){G.update(1/60);G.player.hp=9999}f.update=()=>{};G.put({p:vadd(f.pos,[6,0,-2]),yaw:0});for(let i=0;i<20;i++)G.update(1/60);resetSeed();
  let s=null;for(let m=0;m<(f.hides||[]).length;m++){const q=spot(f,{matter:[mt],mesh:m,dir:[0,.1,-1]});if(q.p){s=q;break}say(id,'mesh',m,q.seen)}
  if(!s){say(id,'has no',mt);return 0}
  const c=s.world,P=[c[0],c[1],c[2]];const n=vnorm([c[0]-f.pos[0],.1,c[2]-f.pos[2]-.6]);const t=vnorm(vcross([0,1,0],n));const a=vadd(vmad(P,t,-.3),[0,.12,0]),b=vadd(vmad(P,t,.3),[0,-.12,0]);
  const r=slash(f,a,b,{into:vmul(n,-1),reach:.16,n:6,heavy:!!heavy,power:heavy?1.7:1.1});
  let at=0;const d=D||1.1;for(let i=0;i<FR.length;i++){while(at<FR[i]){G.update(1/60);G.player.hp=9999;at++}STUDIO=lamp;camAt(vadd(vadd(P,vmul(n,d)),vadd(vmul(t,-d*.45),[0,d*.22,0])),vadd(P,[0,.02,0]),.75);await saveShot(base+'_'+String(i).padStart(2,'0'),snap(1));STUDIO=0}
  say(id,mt,r,'fx',FX.list.length,'chips',Chip.t.filter(t=>t>0).length,'haze',Haze.n,wounds().map(w=>w.kind+'/'+w.matter).join(' '));return 1},[id,mt,FR,`${tag}_${id}_${mt}`,+(E.LAMP||0),+(E.SEED||0),+(E.D||0),+(E.HEAVY||0)]);
 if(ok)names.push(`${tag}_${id}_${mt}`)}
for(const n of names){const files=FR.map((_,i)=>`/tmp/r_impact/o/${n}_${String(i).padStart(2,'0')}.jpg`);execSync(`montage ${files.join(' ')} -tile ${E.COLS||3}x -geometry ${E.CW||640}x+2+2 -quality 92 /tmp/r_impact/o/${n}.jpg`);if(!E.KEEP)for(const f of files)fs.unlinkSync(f)}
await g.close();
