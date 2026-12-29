import {boot,HELP} from './boot.mjs';import fs from 'fs';const g=await boot({w:320,h:180,q:0});await g.page.evaluate(HELP);
for(const id of (process.argv[2]||'chorister,hermit,widow,mourner,ebb,abbess,sisters,hollow').split(',')){
const u=await g.page.evaluate(async id=>{const f=await stage(id,0,30,{seed:5});for(let i=0;i<300&&!(f.hides&&f.hides.length);i++){stepFrame(2);await new Promise(r=>setTimeout(r,3))}
const c=document.createElement('canvas');c.width=1100;c.height=560;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1100,560);
const h=f.hides[0],P=h.an.pos,B=Skeleton.of(h);let lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<h.an.n;i++)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],P[i*3+k]);hi[k]=Math.max(hi[k],P[i*3+k])}
const s=Math.min(540/Math.max(hi[0]-lo[0],hi[2]-lo[2]),540/(hi[1]-lo[1]));const X=(p,v)=>[275+v*550+(p[v*2]-(lo[v*2]+hi[v*2])/2)*s,550-(p[1]-lo[1])*s];
x.fillStyle='rgba(60,90,140,.25)';for(let v=0;v<2;v++)for(let i=0;i<h.an.n;i+=2){const q=X([P[i*3],P[i*3+1],P[i*3+2]],v);x.fillRect(q[0],q[1],1.3,1.3)}
for(let v=0;v<2;v++)for(const b of B){x.strokeStyle=b.rib?'rgba(210,40,20,.8)':b.spine?'#080':'#111';x.lineWidth=Math.max(1,(b.ra+b.rb)*s);x.beginPath();x.moveTo(...X(b.a,v));x.lineTo(...X(b.b,v));x.stroke()}
return [B.length,c.toDataURL('image/jpeg',.9)]},id);console.log(id,u[0]);fs.writeFileSync('/tmp/w_tissue/sk_'+id+'.jpg',Buffer.from(u[1].split(',')[1],'base64'))}
await g.close();
