await boot(); Work.ms=100; UI.start(true,0,112); step(510); G.pause=async()=>{};
const out={};
for(const R of ['shoal','parish','kelp','vents']){await G.travel(R,{land:true,seed:112});await App.follow;step(20);
 const r=World.realm;for(let i=0;r&&r.front&&r.front()&&i<14;i++)if(!r.decide(...r.front()))break;
 const N=World.nodes.filter(n=>n&&n.r&&n.tpl).slice(0,9);
 for(const n of N.slice(0,7)){try{await World.settle([n.x,n.y,n.z],false)}catch(e){continue}step(6);
  const S=World.solids,h=[],w=[];for(const a of [0,1.57,3.14,4.71])for(const d of [.7,1,1.3]){h.push(World.height(n.x+Math.sin(a)*n.r*d,n.z+Math.cos(a)*n.r*d).toFixed(1));w.push(World.walk(n.x+Math.sin(a)*n.r*d,n.z+Math.cos(a)*n.r*d).toFixed(1))}
  const near=S.filter(s=>Math.hypot(s[0]-n.x,s[1]-n.z)<n.r*1.4);
  console.log(n.tpl,'r',n.r.toFixed(0),'y',(n.y||0).toFixed(1),'solids',near.length,'tops',near.slice(0,8).map(s=>s[2].toFixed(1)+'/'+(s.top===undefined?'?':s.top.toFixed(1))).join(' '),'| h',h.join(' '),'| w',w.join(' '));}
}
