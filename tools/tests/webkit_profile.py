for i in range(300):
    if js("return typeof App!=='undefined'&&!!App.ready"):break
    time.sleep(.5)
ajs('await Assets.idle()')
js("App.loop=()=>{};window.step=(n,dt=1/60)=>{for(let i=0;i<n;i++)G.update(dt);};Input.device('touch');UI.start();step(520);")
P="""const T={},wrap=(o,k,n)=>{const f=o[k];if(!f||f.__w)return;o[k]=function(...a){const t=performance.now();const r=f.apply(this,a);T[n]=(T[n]||0)+performance.now()-t;return r;};o[k].__w=1;window.UN=window.UN||[];UN.push(()=>o[k]=f);};
const N=240;let t0=performance.now();step(N);const plain=(performance.now()-t0)/N;
wrap(Cloth.prototype,'step','cloth.step');wrap(Cloth.prototype,'upload','cloth.upload');wrap(Strand.prototype,'step','strand');wrap(FX,'step','fx');wrap(G,'camera','camera');wrap(G,'flow','flow');wrap(G,'lights','lights');wrap(G,'atmos','atmos');wrap(G.player,'update','player');wrap(UI,'update','ui');for(const f of G.foes)if(!f.dead&&!f.dormant)wrap(f,'update',f.kindName);if(G.player.body)for(const k of ['finish','update','step'])wrap(G.player.body,k,'body.'+k);
t0=performance.now();step(N);const all=(performance.now()-t0)/N;UN.forEach(f=>f());UN.length=0;const o={plain:+plain.toFixed(2),wrapped:+all.toFixed(2)};for(const k in T)o[k]=+(T[k]/N).toFixed(2);return JSON.stringify(o);"""
print('walk ',js(P));js("G.player.reset([1.1,0,15.4],.1);step(200);");print('chor ',js(P));js("for(const s of [Shoal.c1,Shoal.c2,Shoal.c3,Shoal.hermit]){s.dead=true;G.clearFoe(s.foe);}Shoal.silent=Shoal.met=true;G.player.reset([0,0,91],0);Shoal.arena=true;Shoal.begin(Shoal.ondrel.foe,true);Shoal.ondrel.foe.ct=7.4;G.player.inv=1e9;step(130);");print('boss ',js(P))
