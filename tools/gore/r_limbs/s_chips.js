// every kind of chip, laid out on the floor and in the air
const f=await stage('hermit',0,30,{seed:5});stepFrame(30);const P=G.player.pos;const base=[f.pos[0]+3,0,f.pos[2]-4];G.put({p:[base[0]+6,0,base[2]-6],yaw:0});
const g=(x,z)=>World.height(x,z);const L=['skin','wood','stone','slag','shell','bone','glass','iron','bronze','wax','chalk'];const H=Wounds.ready(f)[0];
let i=0;for(const m of L){const x=base[0]+(i%6)*.16,z=base[2]+Math.floor(i/6)*.2;i++;for(let k=0;k<4;k++){const M=MATTER[m],p=[x+rnd(-.05,.05),g(x,z)+.16,z+rnd(-.05,.05)];if(m==='skin')Debris.gobs(H,()=>p,[0,0,0],1,.06);else Debris.chip(M.chips||'shard',p,[0,0,0],M.c,M.metal,M.rough,rnd(1.2,1.9),60,m)}}
STUDIO=1;const m=[base[0]+.4,g(base[0],base[2])+.05,base[2]+.1];
stepFrame(2);camAt([m[0]-.15,m[1]+.35,m[2]-.75],vadd(m,[0,.08,0]),.75);await shot('air');stepFrame(90);camAt([m[0]-.1,m[1]+.55,m[2]-.5],m,.75);await shot('lie');camAt([m[0]-.45,m[1]+.2,m[2]-.28],[m[0]-.32,m[1]-.03,m[2]-.05],.6);await shot('lie_a');camAt([m[0]+.1,m[1]+.22,m[2]-.3],[m[0]+.18,m[1]-.03,m[2]+.02],.6);await shot('lie_b');say('err',App.err||'none');
