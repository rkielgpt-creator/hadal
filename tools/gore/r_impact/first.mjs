// node first.mjs [tier=1] : where the first use of the liquid spends its time
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';
const q=+(process.argv[2]||1);const g=await boot({w:320,h:200,q});await g.page.evaluate(LIB);
const r=await g.page.evaluate(async()=>{const out=[];
 const wrap=(o,n,f)=>{const w=o[f];o[f]=function(...a){const s=performance.now(),v=w.apply(this,a);const e=performance.now()-s;if(e>1)out.push(n+'.'+f+' '+e.toFixed(1));return v}};
 for(const f of ['fit','cell','group','fill','weave','draw','warm'])if(Spill[f])wrap(Spill,'Spill',f);for(const f of ['draw'])wrap(Haze,'Haze',f);wrap(WallMarks,'WallMarks','draw');wrap(Stains,'Stains','flush');wrap(Debris,'Debris','draw');
 for(const f of ['bufferSubData','drawArraysInstanced','drawElements','clearBufferfv','bindFramebuffer','checkFramebufferStatus','useProgram','generateMipmap','drawArrays','texStorage2D','getUniformLocation','getProgramParameter','getActiveUniform']){const w=gl[f];gl[f]=function(...a){const s=performance.now(),v=w.apply(this,a),e=performance.now()-s;if(e>1)out.push('   gl.'+f+' '+e.toFixed(1));return v}}
 const f=await stage('chorister',0,30,{seed:5});G.cine=null;stepFrame(20);f.hp=f.maxHp=1e6;f.stanceMax=1e9;resetSeed();
 for(let i=0;i<30;i++){G.update(1/60);R.render(G.player.pos)}out.push('--- the blow');
 const near=()=>{const d=dist2(f.pos,G.player.pos),want=(f.r||.5)+1.15;if(d>want+.4||d<want-.5)G.put({p:vadd(f.pos,vmul(vnorm([G.player.pos[0]-f.pos[0],0,G.player.pos[2]-f.pos[2]]),want)),yaw:yawOf(G.player.pos,f.pos)});G.player.yaw=yawOf(G.player.pos,f.pos);if(!G.player.lock)G.lockOn(f)};
 for(let b=0;b<2;b++){near();G.player.press('atk');for(let i=0;i<40;i++){G.update(1/60);G.player.hp=9999;const n=out.length;const s=performance.now();R.render(G.player.pos);const e=performance.now()-s;if(out.length>n)out.push('frame '+(b*40+i)+' '+e.toFixed(1))}out.push('--- next')}
 return out});
console.log(r.join('\n'));await g.close();
