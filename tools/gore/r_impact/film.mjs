// node film.mjs <ids> <tag> [tier=2] [moves=atk,heavy] : film strips of the hero's own blows. For every creature and move one picture <tag>_<id>_<move>.jpg:
// the rows from the play camera (locked on), then the rows from the side. FR: frames after contact; W,H: size of a single picture; KEEP=1 keeps the single frames
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,ids='chorister',tag='f',q='2',moves='atk,heavy']=process.argv;const E=process.env;
const W=+(E.W||960),H=+(E.H||600),FR=(E.FR||'0,1,2,4,7,10,14,19,26,36').split(',').map(Number),cams=(E.CAMS||'play,side').split(',');
const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{fs.writeFileSync(`/tmp/r_impact/o/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(n=>{if(n)Debris.draw=()=>{}},+(E.NOCHIP||0));await ev(t=>{window.TAA=t;R.noTaa=!t;window.playShot=()=>{R.render(G.focus||G.player.pos);return App.cv.toDataURL('image/jpeg',.93)}},+(E.TAA||0));
for(const id of ids.split(','))for(const mv of moves.split(',')){const base=`${tag}_${id}_${mv}`;
 await ev(async([id,mv,FR,cams,base,lamp,seed,sideA,sideD])=>{
  const f=await stage(id,0,30,{seed:seed||5});G.cine=null;stepFrame(20);f.hp=f.maxHp=4000;f.stanceMax=1e9;resetSeed();
  const tall=Math.max(1.5,(f.core()[1]-World.height(f.pos[0],f.pos[2]))*1.5);G.player.trail.s.length=0;
  if(!G.player.lock)G.lockOn(f);
  const near=()=>{G.player.hp=9999;const d=dist2(f.pos,G.player.pos),want=(f.r||.5)+1.15;if(d>want+.4||d<want-.5)G.put({p:vadd(f.pos,vmul(vnorm([G.player.pos[0]-f.pos[0],0,G.player.pos[2]-f.pos[2]]),want)),yaw:yawOf(G.player.pos,f.pos)});G.player.yaw=yawOf(G.player.pos,f.pos);if(!G.player.lock)G.lockOn(f)};
  near();for(let i=0;i<50;i++){G.update(1/60);G.player.hp=9999}
  let hit=0;const kill=mv==='kill'||mv==='killheavy';if(kill){f.hp=f.maxHp=100}
  if(mv==='stab'||mv==='stabheavy'){ // a thrust along the way he looks, at the breast
   near();let c=f.core();for(let m=0;m<(f.hides||[]).length;m++){const w0=vnorm([G.player.pos[0]-f.pos[0],.1,G.player.pos[2]-f.pos[2]]);const q=spot(f,{matter:['skin','flesh'],mesh:m,dir:w0,face:.45});if(q.p&&vdist(q.world,G.player.pos)<3.2&&q.world[1]>.5){c=q.world.slice();break}}
   const to=vnorm(vsub(c,vadd(G.player.pos,[0,1.35,0]))),P=vmad(c,to,-1.0);
   const k=mv==='stabheavy';window.STAB={t:0};const sw=u=>{const b0=vmad(P,to,u-.25),b1=vmad(P,to,u);return{who:G.player,a0:vmad(b0,to,-1.1),b0,a1:vmad(b1,to,-1.1),b1,kind:'stab',power:k?1.7:1,ed:[0,1,0],dt:1/60,blade:x=>vmad(vmad(b1,to,-1.1),to,1.1*x)}};
   const e={who:G.player,a0:vmad(c,to,-1.9),b0:vmad(c,to,-.7),a1:vmad(c,to,-1.2),b1:vmad(c,to,k?.25:.14),kind:'stab',power:k?1.7:1,ed:[0,1,0],dt:1/60,blade:x=>vmad(c,to,lerp(-1.2,k?.25:.14,x))};Wounds.swing(e);G.hitstop(k?.095:.055);f.hurt(20,1,{p:c,dir:to,swing:to,by:G.player,heavy:k});for(let i=0;i<3;i++)Wounds.still(1/60);Wounds.finish();hit=1;
  }else{const a0=f.hp;if(kill)f.hp=1;let a=f.hp;for(let t=0;t<6&&!hit;t++){near();G.player.press(mv==='kill'?'atk':mv==='killheavy'?'heavy':mv);for(let i=0;i<90;i++){G.update(1/60);G.player.hp=9999;if(f.hp<a){hit=1;break}}}}
  if(!hit){say(id,mv,'NO HIT');return}
  const c=f.core().slice(),g0=World.height(f.pos[0],f.pos[2]),y0=yawOf(f.pos,G.player.pos)+(sideA||1.25),d=(sideD||2.6)+tall*.35;
  const side=()=>{camAt([c[0]+Math.sin(y0)*d,g0+1.45,c[2]+Math.cos(y0)*d],vadd(c,[0,.02,0]),.75)};
  let at=0;for(let i=0;i<FR.length;i++){while(at<FR[i]){G.update(1/60);G.player.hp=9999;at++;if(window.TAA)R.render(G.focus||G.player.pos)}
   for(const w of cams){if(w==='play')await saveShot(base+'_p'+String(i).padStart(2,'0'),playShot());else{const K=R.cam;STUDIO=lamp;side();await saveShot(base+'_s'+String(i).padStart(2,'0'),snap(1));STUDIO=0}}}
  const L=wounds();say(id,mv,'wounds',L.length,L.map(w=>w.kind+'/'+w.matter+'/L'+w.L.toFixed(2)).join(' '),'beads',Spill.n,'haze',Haze.n);
 },[id,mv,FR,cams,base,+(E.LAMP||0),+(E.SEED||0),+(E.SA||0),+(E.SD||0)]);
 const n=FR.length,T=+(E.COLS||5),cw=+(E.CW||480),ch=Math.round(cw*H/W);const files=[];for(const w of cams)for(let i=0;i<n;i++){const f=`/tmp/r_impact/o/${base}_${w[0]}${String(i).padStart(2,'0')}.jpg`;if(fs.existsSync(f))files.push(f)}
 if(files.length){execSync(`montage ${files.join(' ')} -tile ${T}x -geometry ${cw}x${ch}+2+2 -quality 92 /tmp/r_impact/o/${base}.jpg`);if(!E.KEEP)for(const f of files)fs.unlinkSync(f)}
}
await g.close();
