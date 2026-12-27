const fs=require('fs'); const out=[];
for(const f of fs.readdirSync('/home/user/hadal/build').filter(x=>/json$/.test(x)&&!x.startsWith('_'))){ let j; try{j=JSON.parse(fs.readFileSync('/home/user/hadal/build/'+f))}catch(e){continue} for(const k in j){const m=j[k]; if(m&&m.sk&&m.i) out.push([f.replace('.json',''),k,Math.round(m.i/3),m.i2?Math.round(m.i2/3):0,m.v]);} }
out.sort((a,b)=>b[2]-a[2]); for(const r of out.slice(0,50)) console.log(r[0].padEnd(20),r[1].padEnd(20),'near',String(r[2]).padStart(6),' far',String(r[3]).padStart(6),' verts',r[4]);
