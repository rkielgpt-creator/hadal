// node boxof.mjs file NAME : builds one model and prints its box, or where it breaks
process.env.ONLY=process.argv[3];
const m=await import(process.argv[2]);
try{const o=m.default();for(const k in o){const p=o[k].pos,n=o[k].nrm;let a=[9e9,9e9,9e9],b=[-9e9,-9e9,-9e9];for(let i=0;i<p.length;i++){a[i%3]=Math.min(a[i%3],p[i]);b[i%3]=Math.max(b[i%3],p[i]);if(!isFinite(p[i])||!isFinite(n[i]))throw Error('nan '+i)}console.log(k,a.map(v=>v.toFixed(2)).join(' '),'|',b.map(v=>v.toFixed(2)).join(' '))}}catch(e){console.log(e.stack.split('\n').slice(0,7).join('\n'))}
