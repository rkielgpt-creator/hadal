// node gpu.mjs <id> [tier] : how long the software GPU takes over a picture, unhurt and hurt, from the game's own camera and from 2.2 m
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';
const [,,ids='hermit',q='1']=process.argv;
const g=await boot({w:844,h:390,q:+q});await g.page.evaluate(LIB);
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await g.page.evaluate(async ids=>{
 const px=new Uint8Array(4),time=(n,fn)=>{const l=[];for(let i=0;i<n;i++){const t=performance.now();fn();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);l.push(performance.now()-t)}l.sort((a,b)=>a-b);return +l[0].toFixed(0)};
 for(const id of ids.split(',')){const f=await stage(id,0,30,{seed:5});G.cine=null;stepFrame(20);f.hp=f.maxHp=4000;f.stanceMax=1e9;calmOf(f);f.update=()=>{};stepFrame(3);
  const cam=(d)=>{const c=f.core(),y=yawOf(f.pos,G.player.pos)+.9;camAt([c[0]+Math.sin(y)*d,c[1]+.3,c[2]+Math.cos(y)*d],c,.75)};
  const m=n=>{cam(2.2);const near=time(4,()=>snapless());const keep=Tissue.draw;Tissue.draw=()=>{};const noT=time(4,()=>snapless());Tissue.draw=keep;say(id,n,'near',near,'without tissue',noT)};
  window.snapless=()=>{const c=window.CAM;R.setCamera(c.pos,c.look,c.up,c.fov,App.cv.width/App.cv.height);R.render(c.look)};
  cam(2.2);snapless();snapless();m('unhurt');
  const c=f.core(),toward=vnorm(vsub(G.player.pos,f.pos)),sd=vnorm(vcross([0,1,0],toward));for(let i=0;i<6;i++){const h=(i-2.5)*.14;slash(f,vadd(vmad(vmad(c,toward,.9),sd,-.6),[0,h+.1,0]),vadd(vmad(vmad(c,toward,.9),sd,.6),[0,h-.1,0]),{heavy:i&1});stepFrame(6)}
  stepFrame(60);cam(2.2);snapless();m('hurt '+wounds().length)}
},ids);await g.close();
