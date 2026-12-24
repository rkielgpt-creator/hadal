const O=/*OPTS*/;window.MANUAL=1;window.FORCE_Q=O.q;await App.boot();App.qmode=O.q;const [W,H]=O.size;
/*SCENES*/
if(O.scene==='list')return Object.keys(Scenes).map(k=>k+': '+Scenes[k].is).join(' | ');
Audit.wrap();App.cv.width=W;App.cv.height=H;Stage.w=W;Stage.h=H;R.resize(W,H);R.lodK=1;
const dt=1/60;const step=n=>{for(let i=0;i<n;i++)G.update(dt);};const fast=s=>step(Math.round(s*60));
/*SCRIPT*/
const sheets=[];
for(const name of O.scene.split(',')){const S=Scenes[name];if(!S)throw 'no scene '+name;for(const k in Input.keys)Input.keys[k]=0;Input.hv=false;Input.q.length=0;S.tick=S.tick0||S.tick;S.tick0=S.tick;await S.go({step,fast,dt});
 Audit.real=0;Audit.log.length=0;Audit.mem.clear();if(S.fire)S.fire();const span=O.t||[0,S.len||4];
 const N=O.at.length||O.n,ts=O.at.length?O.at:Array.from({length:N},(_,i)=>span[0]+(span[1]-span[0])*i/Math.max(1,N-1)),cols=Math.min(O.cols,N),rows=Math.ceil(N/cols);
 const sh=document.createElement('canvas');sh.width=W*cols;sh.height=H*rows;const g=sh.getContext('2d');let k=0,T=0;const end=Math.max(span[1],ts[N-1]);
 for(let i=0;T<=end+1e-6&&i<20000;i++){if(S.tick)S.tick(T);if(window.TICK)TICK(T);
  while(O.out!=='-'&&k<N&&T>=ts[k]-1e-4){if(O.cam.length)R.setCamera(O.cam.slice(0,3),O.cam.slice(3,6),[0,1,0],O.cam[6]||.8,W/H);R.render(G.focus||G.player.pos);gl.finish();const x=(k%cols)*W,y=Math.floor(k/cols)*H;g.drawImage(App.cv,x,y,W,H);g.fillStyle='#fff';g.font='13px sans-serif';g.fillText(T.toFixed(2),x+6,y+15);k++;}
  G.update(dt);T+=dt;Audit.real=T;Audit.watch(dt);}
 if(O.log)console.log('=== '+name+': '+S.is+Audit.text(O.every));if(App.err)console.log('APP ERR in '+name);if(O.out!=='-')sheets.push(sh.toDataURL('image/jpeg',.9));}
if(O.out==='-')return 'done';return sheets.length>1?{frames:sheets}:sheets[0];
