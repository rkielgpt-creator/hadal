step(400); UI.device && Input.device('touch');
const p=G.player,yaw=p.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw);
const F=[];for(const [id,x,z] of [['hollow',-1.6,4],['chorister',1.8,4.5],['mourner',0,6]]){const sp=G.spawnFoe(id,{x:p.pos[0]+x*c+z*s,z:p.pos[2]-x*s+z*c,yaw:yaw+Math.PI,trait:false});await sp.ready;if(sp.foe){F.push(sp.foe);}}
step(30);
F.forEach((f,i)=>{f.dormant=false;f.hp=f.maxHp*[.55,.8,1][i];f.ghost=f.maxHp*[.75,.8,1][i];f.stance=f.stanceMax*[.3,.8,.5][i];f.seen=9;});
p.maxHp=130;p.hp=80;p.ghost=100;p.st=62;
const W=innerWidth,H=innerHeight;
const id=await press(W*.17,H*.72);await move(id,W*.17+28,H*.72-24);
run(3,1);await snap('fight');
UI.boss(F[2]);p.st=8;p.hp=30;run(2,1);await real(900);run(60,30);await snap('boss, low breath');
await lift(id);UI.boss(null);
run(3,1);UI.pause(true);await real(700);await snap('pause');
return 'ok '+(App.err||'');
