const O=window.OPT||{};const f=await stage(O.id||'hermit',0,30,{seed:5});stepFrame(30);const base=O.at||[-0.75,0,28.6];G.put({p:[base[0]+6,0,base[2]-6],yaw:0});stepFrame(2);
const g=(x,z)=>World.height(x,z);const H=Wounds.ready(f)[0];
for(let k=0;k<12;k++){const x=base[0]+(k%4)*.09,z=base[2]+Math.floor(k/4)*.08;Debris.gobs(H,()=>[x,g(x,z)+.2,z],[0,-.2,0],1,.05+.03*(k%3))}
STUDIO=1;const m=[base[0]+.13,g(base[0],base[2])+.02,base[2]+.08];stepFrame(3);camAt([m[0],m[1]+.3,m[2]-.45],vadd(m,[0,.12,0]),.6);await shot('air');stepFrame(80);camAt([m[0],m[1]+.32,m[2]-.34],m,.6);await shot('lie');camAt([m[0]-.1,m[1]+.12,m[2]-.2],m,.6);await shot('near');say('err',App.err||'none');
