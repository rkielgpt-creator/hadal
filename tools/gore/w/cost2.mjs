import {boot,HELP} from './boot.mjs';const t=+(process.argv[2]||0);const g=await boot({w:852,h:393,q:t});await g.page.evaluate(HELP);
console.log(process.env.BASE?'main':'new ','tier',t,JSON.stringify(await g.page.evaluate(async()=>{const f=await stage('chorister',0,30,{seed:5});for(let i=0;i<300&&!(f.hides&&f.hides.length);i++){stepFrame(2);await new Promise(r=>setTimeout(r,3))}
resetSeed();const c=F.core();cam(vadd(c,[-1.6,.5,-1.8]),c,.8);f.dormant=false;f.burn=1;Wounds.burn(f,c,.3,1);f.hp=0;f.die();const px=new Uint8Array(4),out=[],js=[];
for(let k=0;k<5;k++){const a=performance.now();stepFrame(40);js.push(performance.now()-a);const m=[];for(let i=0;i<5;i++){const s=performance.now();R.render(G.player.pos);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);m.push(performance.now()-s)}out.push(Math.round(m.sort((x,y)=>x-y)[2]))}
return{frame_ms:out,js_ms_per_step:(js.reduce((x,y)=>x+y)/200).toFixed(2)}})));await g.close();
