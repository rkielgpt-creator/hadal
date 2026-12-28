import {boot,HELP} from './boot.mjs';const g=await boot({w:852,h:393,q:+(process.argv[2]||1)});await g.page.evaluate(HELP);
console.log(process.env.BASE?'main':'new ','tier',process.argv[2]||1,JSON.stringify(await g.page.evaluate(async()=>{const f=await stage('chorister',0,30,{seed:5});for(let i=0;i<300&&!(f.hides&&f.hides.length);i++){stepFrame(2);await new Promise(r=>setTimeout(r,3))}
f.hp=f.maxHp=9999;f.stanceMax=1e9;resetSeed();const c=F.core();cam(vadd(c,[-1.2,.3,-1.3]),c,.8);
for(let i=0;i<9;i++)Wounds.open(f,[3,2,7,11,15,3,4,2,1][i],[0,1.2,.1],{size:1.2});stepFrame(20);
const px=new Uint8Array(4),fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const med=a=>a.sort((x,y)=>x-y)[a.length>>1].toFixed(1);
const t=(n,pre)=>{const a=[];for(let i=0;i<n;i++){pre&&pre();const s=performance.now();R.render(G.player.pos);fin();a.push(performance.now()-s)}return med(a)};
R.render(G.player.pos);fin();const calm=t(7);const burst=()=>{Beads.t.fill(0);Spill.n=0;for(let i=0;i<3;i++){Spill.burst(c,[.2,.3,-1],{blood:'blood',amount:1.6,speed:3.5});Spill.sheet&&Spill.sheet(c,[.2,.3,-1],SPILLS.blood,1.7)}Spill.step(1/60);Spill.step(1/60);Spill.step(1/60)};
const spray=t(7,burst);const s=[];for(let i=0;i<40;i++){burst();const q=performance.now();for(let j=0;j<20;j++){Wounds.update(1/600);Spill.step(1/600)}s.push((performance.now()-q)/20)}
return{wounded_ms:calm,spray_ms:spray,js_ms:(s.sort((a,b)=>a-b)[20]).toFixed(3)}})));await g.close();
