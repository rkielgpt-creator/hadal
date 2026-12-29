// how far the height texture lies from the ground's mesh, in windows like the pools have
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';
const g=await boot({w:320,h:200,q:1});await g.page.evaluate(LIB);
const r=await g.page.evaluate(async()=>{const f=await stage('hermit',0,30,{seed:5});G.cine=null;stepFrame(20);const out=[];
 const N=128,t=new Target(N,N,{color:false,depth:'tex'}),q={h:t,M:3,up:.6,x:0,z:0,y:0,skip:/./};out.push('hgt '+World.hd.slice(0,6).join(' '));
 const rd=()=>{const c=new Target(N,N,{color:{ifmt:gl.RGBA8},filter:gl.NEAREST});c.bind();gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);R.P.lying.use().set('uH',t.d);fsTri();const px=new Uint8Array(N*N*4);gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,px);c.free();return px};
 for(const [x,z] of [[0,30],[2,34],[-3,26],[6,30],[0,12],[-9,40],[9,54]]){q.x=x;q.z=z;q.y=World.height(x,z);
  const keep=R.statics;q.skip=/^(?!terrain|ground)/;Stains.floor(q);const px=rd();let n=0,s=0,s2=0,mx=0;for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2){const k=(j*N+i)*4,d=(px[k]+px[k+1]/255)/255;if(d>=.999||d<=0)continue;const y=q.y+q.up-d*1.6,wx=x+((i+.5)/N-.5)*q.M,wz=z+((j+.5)/N-.5)*q.M,e=y-World.height(wx,wz);n++;s+=e;s2+=e*e;mx=Math.max(mx,Math.abs(e))}
  out.push([x,z,'points',n,'mean',(s/n*1000).toFixed(1),'rms',(Math.sqrt(s2/n)*1000).toFixed(1),'most',(mx*1000).toFixed(1),'mm'].join(' '))}
 return out});console.log(r.join('\n'));await g.close();
