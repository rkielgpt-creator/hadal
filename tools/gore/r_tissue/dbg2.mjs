import {boot,HELP} from './boot.mjs';const g=await boot({w:320,h:180,q:2});await g.page.evaluate(HELP);
console.log(JSON.stringify(await g.page.evaluate(async()=>{const f=await stage('chorister');stepFrame(30);const o={};const p=G.player;
 GoreHero.hit(p,{foe:f,p:vadd(p.pos,[0,1.2,.2]),dir:[0,0,-1],dmg:30,heavy:true,kind:'cut'});stepFrame(20);
 const w=GoreHero.f.hides[0].w.find(w=>w.on);const s=new TisSite();o.w=[w.kind,w.matter,w.L,w.W,w.D,w.lean];o.open=s.open(w);o.ntri=TisSkin.n;o.h0=s.h0;
 o.hw=[...s.hw].map(x=>+x.toFixed(3));o.xc=[...s.xc].map(x=>+x.toFixed(3));
 o.drops=[-.8,-.4,0,.4,.8].map(u=>[s.drop(s.mid(u)+s.half(u),u*s.L,s.h0),s.drop(s.mid(u)-s.half(u),u*s.L,s.h0)]);
 o.sites=Tissue.sites.filter(t=>t.on).length;return o})));await g.close();
