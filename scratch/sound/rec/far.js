// WHERE: he stands; every far event that is new, one at a time, then what happens in the rooms. SET=near for the latter
const W=ENV.WHERE||'shoal';await setup(async()=>{UI.start(true,0,112);step(510)});
const p=G.player;Input.read=()=>({mag:0,yaw:0,run:false,heavyHeld:false,cx:0,cy:0,cxr:0});Input.take=()=>[];
if(W!=='shoal'){G.kindle(G.beacons.find(b=>b.id==='shoal.first'));await G.followCurrent();await App.follow;step(16);await setup(async()=>{await G.travel(W,{seed:5,quiet:true})})}
Snd.vol('voices',0);Snd.vol('music',0);Opt.v.hints=0;const NEW=/^(shoal(Hull|Herd|Curtain)|parish(Litany|Shutter|Cart)|kelp(Run|Drop|Pair|Wave)|vents(Cart|Tremor|Great))$/;
let l=PLACES[W].events.filter(e=>NEW.test(e.n)).map(e=>[e.n,()=>Snd.afar(e,0.4)]);
if(ENV.SET==='near'){const seen=new Set();l=[];for(const k in HAPPENS)for(const e of HAPPENS[k])if(!seen.has(e[0])&&Snd.has(e[0])){seen.add(e[0]);l.push([e[0],()=>{Snd.stirs=[{e,t:0}];Snd.shy=0;Snd.stirring(.02);Snd.stirs=[]}])}}
await setup(async()=>{for(const n in Snd.where)if(NEW.test(n.replace(/\d+$/,''))||/^near/.test(n)){if(Snd.packs[Snd.where[n]])await Snd.packs[Snd.where[n]];if(Snd.folded[n])await Snd.folded[n]()}});
const SP=+ENV.SP||12;let i=0;
return roll(async t=>{for(const f of G.foes){f.dormant=true;f.update=()=>{}}Snd.evs=[];Snd.stirs=i&&ENV.SET==='near'?[]:[];if(!ENV.FISH)for(const s of Fish.swarms)for(const g of s.schools){g.lost=true;g.t=99}
 if(t>9+i*SP){if(!l[i])return false;mark(l[i][0]);l[i][1]();i++}});
