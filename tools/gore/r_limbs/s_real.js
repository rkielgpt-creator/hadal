// real blows of the hero until something comes off; seen from the side and from the game's own camera height
const O=window.OPT||{};
for(const q of (O.runs||[{id:'chorister'}])){
 const id=q.id;const f=await stage(id,0,30,{seed:q.seed||5});G.cine=null;stepFrame(20);f.hp=f.maxHp=q.hp||400;f.stanceMax=1e9;STUDIO=q.studio===undefined?.35:q.studio;
 let ev=null;const offs=['sever','halve'].map(n=>Bus.on(n,e=>{if(e.foe===f&&!ev)ev=n+' '+((e.part||{}).id||'')}));
 let ms=0;const u0=BodyParts.part;BodyParts.part=function(...a){const t=performance.now();const r=u0.apply(this,a);ms=Math.max(ms,performance.now()-t);return r};
 const cam=(d,h,a)=>{const c=f.core(),P=G.player.pos,y=yawOf(f.pos,P)+a;camAt([c[0]+Math.sin(y)*d,World.height(f.pos[0],f.pos[2])+h,c[2]+Math.cos(y)*d],[c[0],c[1]*.75,c[2]],.75)};
 let n=0;const L=q.moves||['heavy'];
 for(let k=0;k<(q.max||14)&&!ev;k++){G.player.hp=9999;const d=dist2(f.pos,G.player.pos),want=(f.r||.5)+1.15;if(d>want+.4||d<want-.5)G.put({p:vadd(f.pos,vmul(vnorm([G.player.pos[0]-f.pos[0],0,G.player.pos[2]-f.pos[2]]),want)),yaw:yawOf(G.player.pos,f.pos)});G.player.yaw=yawOf(G.player.pos,f.pos);if(q.die&&k===q.die)f.hp=1;G.player.press(L[k%L.length]);for(let i=0;i<85&&!ev;i++){G.update(1/60)}n++}
 for(const o of offs)o&&o();BodyParts.part=u0;
 say(id,'after',n,'blows',ev||'NOTHING','ms',ms.toFixed(1),'hp',f.hp|0,'pieces',Debris.pieces.length,App.err||'');
 const nm=q.name||id.slice(0,4)+(q.die?'D':'');
 G.player.press=()=>{};
 for(const [i,s] of (q.steps||[3,14,30,110]).entries()){stepFrame(i?s-(q.steps||[3,14,30,110])[i-1]:s);cam(q.d||3,1.5,q.a===undefined?1.2:q.a);await shot(nm+'_'+i)}
 const r=Debris.pieces[Debris.pieces.length-1];if(r){STUDIO=.4;const D=Math.max(.8,r.r*3.4);camAt([r.x[0]-D*.6,r.x[1]+D*.6,r.x[2]-D*.6],r.x,.6);await shot(nm+'_p')}
 STUDIO=0;cam(4.2,1.9,q.a===undefined?1.2:q.a);await shot(nm+'_z');
 delete G.player.press;for(const o of Debris.pieces.splice(0))o.free();const acts=f.acts||[f.act];for(let i=R.actors.length-1;i>=0;i--)if(acts.includes(R.actors[i]))R.actors.splice(i,1);G.clearFoes();stepFrame(2);
}
