// CHROME=/path/to/chromium node tests/frames.mjs [build] [reference screenshots]
// Use real WebGL2 with repeatable simulation steps. Count graphics commands,
// not phone fps on a software GPU. No network outside the local test server.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = path.resolve(process.argv[2] || 'dist'), ref = process.argv[3], out = process.env.FRAMES;
if (out) fs.mkdirSync(out, {recursive:true});
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'};
const server = http.createServer((req,res)=>{
  const file = path.resolve(base, '.' + new URL(req.url,'http://localhost').pathname);
  if (!file.startsWith(base+path.sep) || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) {
    res.writeHead(404).end(); return;
  }
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
  if (file === path.join(base,'index.html')) {
    res.end(fs.readFileSync(file,'utf8').replace(/<script [^>]*id="hadal-version".*?<\/script>/,'')
      .replace(/<script [^>]*src="js\/web\/shell.js".*?<\/script>/,''));
  } else fs.createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const tier = +(process.env.TIER || 2), width = +(process.env.WIDTH || 512), height = +(process.env.HEIGHT || 288);
const errors = [];
let browser;
try {
  browser = await chromium.launch({executablePath:process.env.CHROME, args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const page = await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:+(process.env.DPR||1)});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{ if(m.type()==='error' || /GL_INVALID|WebGL: INVALID/.test(m.text())) console.error(m.text().slice(0,200)); });
  await page.addInitScript(()=>{
    let seed=351;
    window.resetSeed=()=>{seed=351};
    Math.random=()=>{
      let x=seed=seed+0x6D2B79F5|0;
      x=Math.imul(x^x>>>15,x|1); x^=x+Math.imul(x^x>>>7,x|61);
      return ((x^x>>>14)>>>0)/4294967296;
    };
  });
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?manual');
  const settings=!!process.env.SETTINGS;
  if (settings) {
    // Use the title's real touch controls. Simulate an initial Balanced
    // renderer without loading assets twice, then boot normally on reload.
    assert.equal(tier,2);
    await page.evaluate(async()=>{
      await Save.ready;
      Stage.el=$('#stage'); Stage.fit();
      Input.dev='touch'; UI.build();
      G.mode='title';
      UI.el.title.classList.remove('off');
      $('#load').remove(); UI.el.fade.remove();
      document.body.classList.add('touch');
      App.q=App.auto0=R.q=1; R.Q={...QUALITY[1]};
      App.resize=()=>{};
      UI.settings();
    });
    await page.locator('button[data-k="q"][data-v="2"]').tap();
    await page.locator('button[data-k="rate"]').tap();
    await Promise.all([page.waitForEvent('load'),page.locator('.relight button').tap()]);
    assert.deepEqual(await page.evaluate(()=>[Opt.get('q'),Opt.get('rate')]),[2,1]);
    console.log('Saved Rich and rate with touch, restarted at title');
  }
  console.log('boot',base, await page.evaluate(async ({tier,control,settings,verify})=>{
    window.FORCE_Q=settings?1:tier;
    if (!settings) Opt.v.q=tier;
    // The shake phase uses wall time. Keep the camera identical between runs.
    Opt.v.shake=0;
    // Every prop by itself and none left out, each in the level of detail that it took in the picture this is compared with (took),
    // or that its own distance and size ask for.
    const took=new Map(), unbatched=(list,i,planes,mirror,lk,E)=>{
      const s=list[i], I=Batches.lists.get(s.vao), m=s.mesh;
      if (!I || I.n!==s.n) { Batches.whole(s,mirror,lk);return i; }
      const lone=I.lone=I.lone||[0,1,2].map(l=>Batches.port(I,'lone'+l,l));
      for (let k=0;k<I.n;k++) if (!I.hidden?.[k]) {
        const b=I.boxes, away=[0,1,2].map(a=>Math.max(0,Math.abs(b[k*6+a]-E[a])-b[k*6+3+a])),
          d=Math.hypot(...away)/I.size[k], from=(s.lod||24)*lk, id=I.first+k,
          l=took.has(id)?took.get(id):!m.k2?0:mirror||(m.lacks?s.d:d)>from?1:m.k3 && !m.lacks && d>from*Batches.MIDDLE?2:0;
        gl.bindBuffer(gl.ARRAY_BUFFER,lone[l].buf);
        gl.bufferData(gl.ARRAY_BUFFER,I.source,gl.DYNAMIC_DRAW,k*16,16);
        m.draw(lone[l].vao,1,l);
      }
      return i;
    };
    if (control) {
      // Keep the same pose and shaders, submit every instance and use the
      // single-target resolve with a separate history copy for comparison.
      PoseBounds.visible=()=>true;
      Batches.draw=unbatched;
      R.resolveTargets=()=>false;
    }
    // Audio schedules random variations when its files finish decoding.
    // Its async startup would shift the seed for flames and cloth.
    Snd.init=()=>{};
    await App.boot();
    if (settings && !App.meter) throw Error('rate hidden after restart');
    if (R.q!==tier || R.Q.hq!==(tier===2)) throw Error('wrong shader tier');
    for (const p of R.allPrograms()) {
      if (Object.values(p.tex).some(x=>x>=32)) throw Error('sampler exceeds WebGL 2 minimum');
    }
    if (gl.getError()) throw Error('WebGL error at boot');
    window.checks={};
    if (verify) {
      // Capture both variants inside one animation frame. This isolates
      // coverage from differences in async streaming across browser runs.
      if (control || !caps.float || !R.dual) throw Error('VERIFY needs an HDR dual-output build');
      const read=({w,h})=>{
        const data=new Float32Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.FLOAT,data);
        if (gl.getError()) throw Error('failed to read HDR attachment');
        return data;
      };
      const compare=(name,a,b)=>{
        let peak=0,changed=0,owner=0,sq=0;
        for (let i=0;i<a.length;i++) if (a[i]!==b[i]) {
          const e=Math.abs(a[i]-b[i]);
          peak=Math.max(peak,e);sq+=e*e;changed++;
          if (i%4===3) owner++;
        }
        checks[name]={peak,changed,owner,rms:Math.sqrt(sq/a.length)};
      };
      const scene=R.drawScene, draw=Batches.draw, visible=PoseBounds.visible,
        follow=R.follow, resolve=R.addUp, send=Batches.send;
      Batches.send=function(list,start,end,first,key,ids,count,lod,one){
        for (let i=0;i<count;i++) took.set(ids[i],lod);
        return send.call(this,list,start,end,first,key,ids,count,lod,one);
      };
      // The mirror leaves out what it takes for unread (Mirror): texels outside its box, bodies and clusters whose mirrored
      // selves fall where no water and no wet ground looks. Comparing the mirror with itself cannot show a mistake there, so
      // each time a mirror is planned the whole of it is drawn as well, with nothing left out and unbatched, by the same eye at
      // the same moment, into a target of its own; and the finished picture (what stands, the sky, the water) is drawn a second
      // time reading that one. 'mirror' is the difference between the two pictures, held to the same limits as the others.
      let whole=null, quiet=false;
      const plan=Mirror.plan, mainPass=R.drawMain;
      Mirror.plan=function(VP,spare){
        const some=plan.call(this,VP,spare), on=this.on, planes=this.planes.splice(0), e=R.cam.pos, eye=[e[0],-e[1],e[2]];
        if (!whole || whole.w!==R.refl.w || whole.h!==R.refl.h) {
          whole && whole.free();
          whole=new Target(R.refl.w,R.refl.h,{depth:'rb'});
        }
        this.on=false; took.clear();
        Batches.draw=unbatched; PoseBounds.visible=()=>true;
        try {
          whole.bind(1);
          gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
          gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
          gl.frontFace(gl.CW);
          scene.call(R,'r',VP,eye,0);
          gl.frontFace(gl.CCW);
          gl.disable(gl.CULL_FACE);
          R.sky(m4inv(VP),eye);
        } finally {
          Batches.draw=draw;PoseBounds.visible=visible;
          this.on=on;this.planes.push(...planes);
        }
        return some;
      };
      R.drawMain=function(J,c){
        mainPass.call(this,J,c);
        const culled=read(this.main), keep=this.refl;
        this.refl=whole; quiet=true;
        Batches.draw=unbatched; PoseBounds.visible=()=>true; this.follow=a=>a._id||0;
        try {
          gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
          mainPass.call(this,J,c);
          compare('mirror',culled,read(this.main));
        } finally {
          this.refl=keep; quiet=false;
          Batches.draw=draw;PoseBounds.visible=visible;this.follow=follow;
        }
      };
      R.drawScene=function(pre,...args){
        if (pre==='d' || quiet) return scene.call(this,pre,...args);
        const target=pre==='r'?this.refl:this.main;
        took.clear();
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        scene.call(this,pre,...args);
        const actual=read(target);
        Batches.draw=unbatched; PoseBounds.visible=()=>true;
        this.follow=a=>a._id||0; // TAA motion history advances only once
        // The reference reads the moving things' shadow from the whole map, drawn again with nothing left out
        // and every cell marked. Whatever follows in this picture reads that one too.
        if (pre==='' && this.shD!==this.shDs[32]) {
          checks.cropped=(checks.cropped||0)+1;
          this.shD=this.shDs[32];
          ShadowGrid.whole();
          this.shD.bind();
          gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.2,2);
          scene.call(this,'d',this.MD,args[1]);
          gl.disable(gl.POLYGON_OFFSET_FILL);
          target.bind();
        }
        try {
          gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
          gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
          scene.call(this,pre,...args);
          compare(pre==='r'?'reflection':'main',actual,read(target));
        } finally {
          Batches.draw=draw;PoseBounds.visible=visible;this.follow=follow;
        }
      };
      R.addUp=function(...args){
        const result=resolve.apply(this,args), display=read(this.comp); // the shown picture, which may be larger than the drawn one
        gl.readBuffer(gl.COLOR_ATTACHMENT1);
        compare('taa',display,read(this.comp));
        gl.readBuffer(gl.COLOR_ATTACHMENT0);
        return result;
      };
    }
    window.stats={};
    for (const k of ['uniform1i','uniform1f','uniform2f','uniform3f','uniform4f','uniform1fv','uniform2fv','uniform3fv','uniform4fv','uniformMatrix4fv',
                     'activeTexture','bindTexture','useProgram','blitFramebuffer','bindVertexArray','bindFramebuffer','drawElements','drawElementsInstanced',
                     'drawArrays','drawArraysInstanced','texSubImage2D','bufferSubData','bufferData']) {
      const fn=gl[k].bind(gl);
      gl[k]=(...args)=>{
        const key = k.startsWith('uniform')?'uniform':k;
        stats[key]=(stats[key]||0)+1;
        if (k==='texSubImage2D' && args[8]===R.bones) stats.boneBytes=(stats.boneBytes||0)+args[4]*args[5]*16;
        return fn(...args);
      };
    }
    window.stepFrame=n=>{for(let i=0;i<n;i++) G.update(1/60)};
    G.pause=async()=>{};
    return {q:R.q, hq:R.Q.hq, w:R.main.w, h:R.main.h, shadow:R.Q.shS,half:caps.half};
  },{tier,control:!!process.env.CONTROL,verify:!!process.env.VERIFY,settings}));
  async function frame(name) {
    const img=ref && fs.readFileSync(path.join(ref,name+'.png')).toString('base64');
    const result=await page.evaluate(async img=>{
      stats={}; checks={}; Mesh.tris=0;
      R.render(G.focus || G.player.pos);
      const error=gl.getError();
      const url=App.cv.toDataURL();
      let diff;
      if (img) {
        const pixels=async src=>{
          const i=new Image();i.src=src;await i.decode();
          const cv=document.createElement('canvas');cv.width=i.width;cv.height=i.height;
          const ctx=cv.getContext('2d');ctx.drawImage(i,0,0);return ctx.getImageData(0,0,i.width,i.height).data;
        };
        const a=await pixels(url),b=await pixels('data:image/png;base64,'+img);
        if(a.length!==b.length) throw Error('size changed');
        let sum=0,sq=0,peak=0,above=0;
        for(let i=0;i<a.length;i++){
          const e=Math.abs(a[i]-b[i]); sum+=e; sq+=e*e; if(e>peak) peak=e; if(e>3) above++;
        }
        const n=a.length*.75;
        diff={peak,mae:sum/n,rms:Math.sqrt(sq/n),above:above/n};
      }
      return {url, stats:{...stats}, cost:R.cost, tri:Math.round(Mesh.tris), error, diff, checks,
        mirror:{any:Mirror.any, cells:Mirror.good.reduce((a,b)=>a+b,0), box:Mirror.box.join(' ')}};
    },img);
    const {url,...report}=result;
    console.log(name,JSON.stringify(report));
    assert.equal(result.error,0);
    assert(result.tri>500);
    if (process.env.VERIFY) {
      const {main,reflection,taa,mirror}=report.checks;
      assert.equal(taa.changed,0,'history and display differ at '+name);
      // no mirror is drawn for a picture that reads none of it; the picture is still held against the whole mirror
      assert(reflection || !report.mirror.any,'mirror not drawn at '+name);
      for (const pass of reflection?[main,reflection,mirror]:[main,mirror]) {
        assert.equal(pass.owner,0,'coverage changed at '+name);
        // Permit small shading differences near triangle edges. Fragment
        // derivatives can differ when primitives move between draw calls.
        assert(pass.rms<0.001 && pass.peak<0.1,'HDR mismatch at '+name);
      }
    }
    if (out) fs.writeFileSync(path.join(out,name+'.png'), Buffer.from(url.split(',')[1],'base64'));
    if (report.diff && process.env.MAX_RMS) assert(report.diff.rms<=+process.env.MAX_RMS,'image difference at '+name);
  }
  await frame('title');
  await page.evaluate(async()=>{resetSeed();UI.start(true,0,112);stepFrame(525);await App.follow;});
  await frame('shore');
  await page.evaluate(()=>stepFrame(1));
  await frame('motion');
  await page.evaluate(()=>{G.put({p:[0,0,52],yaw:0});stepFrame(55);});
  await frame('fight');
  await page.evaluate(()=>stepFrame(1));
  await frame('duel');
  if (!process.env.SHORT) {
    for(const id of ['parish','kelp']){
      await page.evaluate(async id=>{if(!await G.travel(id,{seed:351,quiet:true})) throw Error('travel');await App.follow;resetSeed();stepFrame(12);},id);
      await frame(id);
      await page.evaluate(()=>stepFrame(1));
      await frame(id+'2');
    }
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser?.close();server.close();
}
