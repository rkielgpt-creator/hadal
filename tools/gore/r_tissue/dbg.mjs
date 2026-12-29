import {boot,HELP} from './boot.mjs';const g=await boot({w:320,h:180,q:2});await g.page.evaluate(HELP);
console.log(JSON.stringify(await g.page.evaluate(async()=>{const f=await stage('chorister',0,30,{seed:5});G.cine=null;for(let i=0;i<300&&!(f.hides&&f.hides.length);i++){stepFrame(2);await new Promise(r=>setTimeout(r,3))}stepFrame(30);f.hp=f.maxHp=6000;
for(let k=0;k<6;k++){G.player.hp=9999;const a=F.hp;G.put({p:vadd(F.pos,[0,0,-1.5]),yaw:0});G.player.press(k%3==2?'heavy':'atk');for(let i=0;i<70&&F.hp===a;i++)G.update(1/60);stepFrame(55)}
R.render(G.player.pos);const m=new Map();for(const x of Tissue.items)if(x.on){const k=Wounds.hides.indexOf(x.site.h)+':'+(x.site.h.act.hide?'hid':'vis')+':'+x.kind+':'+x.site.matter+':fade'+x.fade.toFixed(1);m.set(k,(m.get(k)||0)+1)}
return {items:[...m],nv:TisBuf.nv,ni:TisBuf.ni,groups:Tissue.groups.length/3,hides:Wounds.hides.length,foeHides:f.hides.length,hero:Wounds.hides.indexOf(G.player.hides&&G.player.hides[0])}})));await g.close();
