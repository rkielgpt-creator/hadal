// node tools/tests/ring.mjs script.js   a fight in an empty ring: tools/dry.mjs (the whole game in node, no browser, no queue) with the floor cleared and a few words
// added. For errors, habits, balance and timing of creatures. In the script: ring(radius) clears the floor; foe(id, {x, z, …}) stands one up; hero(x, z, yaw);
// step(n, dt); press('atk'); stick({mag, yaw, run}); bot({skill, flare, greed}) lets an ordinary player play the hero; say(…) prints. Packs are loaded by need(id).
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
const HOME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'),
  file = process.argv[2],
  code = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : file;
const ring = `await boot();const say=(...a)=>console.log(a.map(x=>typeof x==='number'?String(+x.toFixed(2)):typeof x==='string'?x:JSON.stringify(x)).join(' '));
let RAD=11,BOT=null,PAD=null;for(const c of [Cloth,typeof HeroCloth==='undefined'?Cloth:HeroCloth])c.prototype.step=c.prototype.upload=()=>{}; // nobody is looking
UI.title(false);G.clearStage();G.script={};G.mode='play';World.height=()=>0;World.walk=()=>-1;World.solids=[];World.collide=(x,z,r=0)=>{const d=Math.hypot(x,z),m=RAD-r;return d>m?[x/d*m,z/d*m]:[x,z];};
{const r=Input.read.bind(Input);Input.read=(dt,y)=>({...r(dt,y),...(PAD||{})});}
const need=async(...ids)=>{for(const id of ids)for(const p of Bestiary.get(id).packs||[])await Assets.load(p);},
 ring=(r=11)=>{RAD=r;G.clearFoes();G.later.length=0;G.stop=G.slowT=0;G.token=null;G.time=0;},hero=(x,z,yaw=0)=>{G.player.reset([x,0,z],yaw);G.player.hp=G.player.maxHp;G.cam.yaw=yaw;return G.player;},
 foe=(id,o={})=>{const s=G.spawnFoe(id,{x:0,z:3,yaw:Math.PI,...o});if(!s.foe)throw new Error('no '+id+' (await need(id) first)');return s.foe;},press=a=>Input.push(a),stick=o=>{PAD=o;};
{const up=G.update.bind(G);G.update=dt=>{if(BOT)BOT(dt);if(G.player.lock)G.cam.yaw=yawOf(G.player.pos,G.player.lock.pos);up(dt);};}
// an ordinary player: walks in, swings, sees a blow late and answers it as often as skill allows. flare: share of answers that are a flare
const bot=(o={})=>{const B={skill:.6,flare:.4,greed:.5,wild:.02,...o,n:{hit:0,flare:0,roll:0,atk:0}};let seen=null,rest=0;BOT=dt=>{const p=G.player,f=G.foes.find(f=>!f.dead&&!f.dormant&&!f.gone);stick(null);if(!f||p.dead)return;p.lock=f;rest-=dt;const d=dist2(f.pos,p.pos)-f.r-p.r,y=yawOf(p.pos,f.pos),h=f.state==='attack'&&f.clip&&f.clip.hit;
 if(h){const k=h.findIndex(w=>w[0]>f.ct-.02);if(k>=0){const left=h[k][0]-f.ct,id=f.ev+f.clip.name+k;if(left<.2+rnd(-.03,.05)&&seen!==id&&!f.clip.fake&&d<4){seen=id;if(random()<B.skill){const fl=random()<B.flare&&f.clip.parry!==false;press(fl?'flare':'roll');B.n[fl?'flare':'roll']++;if(!fl)stick({mag:1,yaw:y+pick([1.7,-1.7,Math.PI])});return;}}}}else seen=null;
 if(random()<B.wild*dt*10){press('flare');}
 if(p.hp<35&&d>2.6&&p.flask>0&&p.state==='move'){press('heal');return;}
 if(d>1.15)stick({mag:1,yaw:y,run:d>5});else if(d<.5)stick({mag:.6,yaw:y+Math.PI});
 if(rest<0&&d<1.6&&p.st>18&&(p.state==='move'||p.can('atk'))&&!(h&&f.ct<h[0][0]&&random()<.7)){press(f.open>0?'atk':random()<.14?'heavy':'atk');B.n.atk++;if(random()>B.greed)rest=rnd(.4,1.1);}};return B;};
`;
process.exit(spawnSync(process.execPath, [HOME + '/tools/dry.mjs', ring + code], { stdio: 'inherit', cwd: HOME }).status);
