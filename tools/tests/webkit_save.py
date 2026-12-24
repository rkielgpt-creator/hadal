# saving and carrying in the real WebKit engine, from the single file on disk (after tools/build.py):
# LIBGL_ALWAYS_SOFTWARE=1 WEBKIT_DISABLE_DMABUF_RENDERER=1 tools/slot.sh gpu xvfb-run -a -s "-screen 0 1280x900x24" python3 tools/webkit.py file://$PWD/single/Hadal.html 700x420 tools/tests/webkit_save.py
import tempfile
T=tempfile.mkdtemp()
def up():
    for i in range(400):
        if js("return typeof App!=='undefined'&&!!App.ready"):break
        time.sleep(.5)
    js("App.loop=()=>{};window.step=(n,dt=1/60)=>{for(let i=0;i<n;i++)G.update(dt);}")
W="const p=G.player;return JSON.stringify({pos:p.pos.map(v=>+v.toFixed(2)),hp:Math.ceil(p.hp),flask:p.flask,on:G.beacons.map(b=>b.on),dead:G.foes.map(f=>+f.dead)})"
def ok(c,t):print(('ok      ' if c else 'FAILED  ')+t)
up();ajs("await Save.ready");print('        cupboards',js("return Save.cups.map(c=>c.name).join()"),'at',js("return location.protocol"));ok(js("return Save.best()")==-1,'empty at first')
js("UI.start(true);step(520);G.player.reset([-.5,0,3.0],0);step(20);G.use();step(260);G.c1.dead=G.c1.gone=true;G.player.reset([1.1,0,24.5],.7);step(30);G.player.hp=61;G.player.flask=2;step(2)");was=js(W)
ok(ajs("return String(await Save.now('test'))")=='true','kept');d.refresh();up();ajs("await Save.ready");ok(js("return Save.best()")==0,'found after a reload');js("UI.start();step(2)");ok(js(W)==was,'resumes exactly there '+was)
js("G.player.reset([0,0,30],0);step(3)");far=js(W);js("window.dispatchEvent(new Event('pagehide'))");d.refresh();up();ajs("await Save.ready");js("UI.start();step(2)");ok(js(W)==far,'leaving the page keeps the last step')
text=ajs("return await Carry.file(0).text()");ok(text.startswith('HADAL 1 '),'a .hadal copy of %d signs'%len(text));page=ajs("return await (await Carry.whole(0)).text()");open(T+'/game.html','w').write(page);ok(len(page)>1e7 and 'hadal-save' in page,'the whole game, %.1f MB'%(len(page)/1e6))
ajs("Save.live=-1;for(const i of [0,1,2])await Save.forget(i);localStorage.clear();await new Promise(r=>{const q=indexedDB.deleteDatabase('hadal');q.onsuccess=q.onerror=q.onblocked=r;})");d.get('file://'+T+'/game.html');up();ajs("await Save.ready");ok(js("return Save.best()")==0,'the carried game opens with Continue ready');js("UI.start();step(2)");ok(js(W)==far,'and resumes exactly there')
r=ajs("const f=new File([%s],'x.hadal');const r=await Carry.read(f);await Save.put(2,r.body);Save.resume(2);G.resume();step(2);return r.why||'read'"%json.dumps(text));ok(r=='read' and js(W)==far,'the .hadal copy opens')
print('        share sheet:',js("return !!(navigator.canShare&&navigator.canShare({files:[new File(['x'],'x.hadal',{type:'application/octet-stream'})]}))"),'errors',js("return App.err||null"))
import shutil;shutil.rmtree(T)
