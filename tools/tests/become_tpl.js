// films ground becoming on the first level: what is behind the hero stands, what is ahead is silt; two statues wait as half-shapes, then it all decides
window.MANUAL=1;window.FORCE_Q=window.FQ;await App.boot();App.qmode=App.q;R.lodK=1.1;R.Q.px=4e6;App.resize(true);document.querySelector('#fade').style.transition='none';
const step=(n,dt=1/60)=>{for(let i=0;i<n;i++)G.update(dt);};const draw=()=>{R.render(G.focus||G.player.pos);gl.finish();};const snap=()=>{draw();return App.cv.toDataURL('image/jpeg',.92);};
UI.start();step(420);document.querySelector('#fade').style.opacity=0;G.player.reset([0,0,PZ],0);step(40);
const st=R.statics,Z=PZ+4.5;R.statics=[];const f=G.player.pos;FX.flames.length=0;for(const x of G.foes)x.gone=true;
// a strip of ground made from the level's own heights; und(z) says how undecided it is
const strip=(x0,x1,z0,z1,und)=>{const s=.4,nx=Math.round((x1-x0)/s)+1,nz=Math.round((z1-z0)/s)+1,n=nx*nz,ab=new ArrayBuffer(n*20),u16=new Uint16Array(ab),i16=new Int16Array(ab),u8=new Uint8Array(ab),lo=[x0,-3,z0],ext=Math.max(x1-x0,z1-z0,8);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,x=x0+i*s,z=z0+j*s,h=World.height(x,z),e=.25,N=vnorm([World.height(x-e,z)-World.height(x+e,z),2*e,World.height(x,z-e)-World.height(x,z+e)]),q=65535/ext;u16[k*10]=(x-lo[0])*q;u16[k*10+1]=(h-lo[1])*q;u16[k*10+2]=(z-lo[2])*q;u16[k*10+3]=(1<<8)|7;const l=abs(N[0])+abs(N[1])+abs(N[2]);let a=N[0]/l,b=N[1]/l;if(N[2]<0){const t=(1-abs(b))*(a<0?-1:1);b=(1-abs(a))*(b<0?-1:1);a=t;}i16[k*10+4]=a*32767;i16[k*10+5]=b*32767;const v=.42+.05*sin(x*3+z*2);u8.set([v*255,v*262,v*245,220,255,40,255*sat(und(x,z)),0],k*20+12);}
 const ix=new Uint32Array((nx-1)*(nz-1)*6);let o=0;for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;ix.set([a,a+nx,a+1,a+1,a+nx,a+nx+1],o);o+=6;}
 const m=new Mesh({ab,ix,ix2:null,st:20,big:true,n,k:ix.length,k2:0,lo,ext,hi:[x1,ext,z1],sk:0});return {name:'strip',kind:'terr',mesh:m,m:m4(),shadow:true};};
const S=st.filter(s=>s.c),pair=S.filter(s=>s.name==='saint'&&s.c[2]>Z&&s.c[2]<Z+14);
R.addTile({key:'near',statics:S.filter(s=>s.c[2]<Z&&s.c[2]>-20).concat([strip(-14,14,-10,Z,()=>0)]),born:false});
R.addTile({key:'edge',statics:[Object.assign(strip(-14,14,Z,Z+7,(x,z)=>(z-Z)/6+.12*sin(x*1.7)),{fringe:true})],born:false,silt:[0,Z+13,14]});
const L=pair[0]&&S.find(s=>s.name==='spire');R.addTile({key:'half',statics:pair.slice(0,1),born:'new',hold:.27,from:[f[0],f[2]]});
const out=[];const run=n=>{for(let i=0;i<n;i++){step(1);R.stepGround(G.player.pos);}};run(150);out.push(snap());run(70);out.push(snap());
R.dropTile('half');R.dropTile('edge');R.addTile({key:'t',statics:S.filter(s=>s.c[2]>=Z&&!pair.slice(0,1).includes(s)||s===pair[0]).concat([strip(-16,16,Z,Z+42,()=>0)]),born:'new',from:[f[0],f[2]-1]});R.tiles.get('t').b.r=3;
for(const n of TIMES){run(n);out.push(snap());}
return {frames:out,err:App.err};
