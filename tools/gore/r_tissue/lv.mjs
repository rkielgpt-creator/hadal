import {boot,HELP} from './boot.mjs';const id=process.argv[2]||'chorister';const g=await boot({w:320,h:180,q:+(process.argv[3]??2)});await g.page.evaluate(HELP);
console.log(JSON.stringify(await g.page.evaluate(async(id)=>{
 window.hitAt=(h,side,heavy,kind='cut',tilt=-.25)=>{const f=F,c=f.core(),p=[c[0],c[1]+h,c[2]-.1];const d=[side,tilt*side,.2];const a=vadd(c,[0,h,-1.4]);
  const e={who:G.player,a0:vmad(a,d,-.5),b0:vadd(vmad(a,d,-.5),[0,0,1.6]),a1:vmad(a,d,.5),b1:vadd(vmad(a,d,.5),[0,0,1.6]),kind,power:heavy?1.7:1,ed:[0,1,0],dt:.05,blade:u=>vlerp(a,vadd(a,[0,0,1.6]),u)};
  Wounds.swing(e);const r=f.hurt(1,1,{p,dir:[0,0,1],swing:vnorm(d),by:G.player,heavy});Wounds.still(1/60);Wounds.finish();G.stop=0;return r};
 const cnt=()=>{let a=0,fl=0;for(const x of Tissue.items)if(x.on){a++;if(x.flesh)fl++}return a+'('+fl+' flesh) ch'+Tissue.chunks.filter(c=>c.on).length+' sites'+Tissue.sites.filter(s=>s.on).length};
 const three=()=>{hitAt(.15,1,true);stepFrame(5);hitAt(-.05,-1,true,'cut',.5);stepFrame(5);hitAt(.3,1,true,'cut',.1);stepFrame(20)};
 const o={};const f=await stage(id);G.player.pos[2]-=3;stepFrame(60);f.hp=9999;f.stanceMax=1e9;
 three();o.full=cnt();Wounds.setLevel('less');stepFrame(3);o.toLess=cnt();three();o.less=cnt();
 Wounds.setLevel('none');stepFrame(3);o.toNone=cnt();three();o.none=cnt();Wounds.setLevel('full');three();o.fullAgain=cnt();
 Wounds.mend(f,1);stepFrame(2);o.mended=cnt();three();o.again=cnt();
 f.hp=1;hitAt(.1,1,true);for(let i=0;i<8;i++){stepFrame(60);o['dead'+i]=cnt()+(G.foes.includes(f)?'':' gone')+' dis'+(f.act&&f.act.dis?f.act.dis[0].toFixed(2):'-');}
 o.err=gl.getError();return o},id)));await g.close();
