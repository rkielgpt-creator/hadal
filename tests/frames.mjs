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
    const unbatched=(list,i,planes,mirror,lod)=>{
      const s=list[i];s.mesh.draw(lod?s.vao2:s.vao,s.n,lod);return i;
    };
    const blocks = typeof FrameBlock !== 'undefined';
    if (control) {
      if (blocks) {
        Mesh.narrow=()=>null;
        R.visibleRows=()=>-1;
        const init=FrameBlock.init;
        FrameBlock.init=function(){init.call(this);this.enabled=false;return '';};
        ShadowGrid.begin=function(){this.fallback();};
      }
      // Keep the same pose and shaders, submit every instance and use the
      // single-target resolve with a separate history copy for comparison.
      PoseBounds.visible=()=>true;
      Batches.draw=unbatched;
      R.resolveTargets=()=>false;
    }
    // Audio schedules random variations when its files finish decoding.
    // Its async startup would shift the seed for flames and cloth.
    Snd.init=()=>{};
    // The idle phase is sampled when the player is constructed, before
    // UI.start. Async pack completion can consume randomness before then.
    const create=G.init;
    G.init=function(...args){resetSeed();return create.apply(this,args);};
    await App.boot();
    if (settings && !App.meter) throw Error('rate hidden after restart');
    if (R.q!==tier || R.Q.hq!==(tier===2)) throw Error('wrong shader tier');
    for (const p of R.allPrograms()) {
      if (Object.values(p.tex).some(x=>x>=32)) throw Error('sampler exceeds WebGL 2 minimum');
    }
    if (gl.getError()) throw Error('WebGL error at boot');
    if (blocks && !control) {
      if (!FrameBlock.enabled) throw Error('frame block disabled');
      const shader=R.P.inst.p, index=gl.getUniformBlockIndex(shader,'FrameLight');
      if (gl.getActiveUniformBlockParameter(shader,index,gl.UNIFORM_BLOCK_DATA_SIZE)!==FrameBlock.data.byteLength)
        throw Error('frame block layout mismatch '+gl.getActiveUniformBlockParameter(shader,index,gl.UNIFORM_BLOCK_DATA_SIZE));
    }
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
      // Replay both height and velocity channels at the water solver's
      // actual size. The old solver also ticked twice on every dry frame.
      if (blocks) {
        const {ripA,ripB,rr,drops,rippleLive}=R;
        const probe=(ifmt,reference)=>{
          const make=()=>new Target(R.Q.rip,R.Q.rip,{color:{ifmt}});
          R.ripA=make(); R.ripB=make(); R.rr=[0,0,26,0];
          R.drops=[]; R.rippleLive=reference;
          gl.clearColor(0,0,0,1);
          for(const t of [R.ripA,R.ripB]) { t.bind(); gl.clear(gl.COLOR_BUFFER_BIT); }
          const samples=[];
          for(let i=0;i<28;i++) {
            if(i===2||i===9) for(let k=0;k<13;k++) R.splash(k-6,i-7,.3+.13*k,.04*(k-5));
            R.ripples(i*.28,Math.sin(i*.75)*2);
            if([0,1,2,3,9,10,27].includes(i)) {
              R.ripA.bind(); samples.push(read(R.ripA));
            }
          }
          R.ripA.free(); R.ripB.free();
          return samples;
        };
        const old=probe(gl.RGBA16F,true), fresh=probe(gl.RG16F,false);
        Object.assign(R,{ripA,ripB,rr,drops,rippleLive});
        if (!old[2].some((v,i)=>i%4===0 && v!==0)) throw Error('missing impulse');
        for(let t=0;t<old.length;t++) for(let i=0;i<old[t].length;i++)
          if(i%4<2 && old[t][i]!==fresh[t][i]) throw Error('ripple mismatch');
      }
      const compare=(name,a,b)=>{
        let peak=0,changed=0,owner=0,sq=0;
        for (let i=0;i<a.length;i++) if (a[i]!==b[i]) {
          const e=Math.abs(a[i]-b[i]);
          peak=Math.max(peak,e);sq+=e*e;changed++;
          if (i%4===3) owner++;
        }
        checks[name]={peak,changed,owner,rms:Math.sqrt(sq/a.length)};
      };
      // Reconstruct the unsplit index buffer only on the reference draw.
      // Real wounds use custom vertex streams, covered by index_pages.js.
      const wide=new WeakMap(), drawMesh=Mesh.prototype.draw;
      function originalIndices(vao,n,lod) {
        if (vao || !this.parts?.[lod?1:0]) return drawMesh.call(this,vao,n,lod);
        let pair=wide.get(this);
        if (!pair) { pair=[]; wide.set(this,pair); }
        const l=lod?1:0;
        if (!pair[l]) {
          pair[l]=this.mkvao(null,null,l);
          gl.bindVertexArray(pair[l]);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,l?this.cpu.ix2:this.cpu.ix,gl.STATIC_DRAW);
        }
        return drawMesh.call(this,pair[l],n,lod);
      }
      const scene=R.drawScene, draw=Batches.draw, visible=PoseBounds.visible,
        follow=R.follow, resolve=R.addUp;
      R.drawScene=function(pre,...args){
        if (pre==='d') {
          scene.call(this,pre,...args);
          if (blocks) {
            this.shadowMaps[32].bind();
            gl.clear(gl.DEPTH_BUFFER_BIT);
            Mesh.prototype.draw=originalIndices;
            try { scene.call(this,pre,...args); } finally { Mesh.prototype.draw=drawMesh; }
          }
          return;
        }
        const target=pre==='r'?this.refl:this.main;
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        scene.call(this,pre,...args);
        const actual=read(target);
        const grid=blocks && ShadowGrid.rows.slice(), page=blocks && ShadowGrid.page.slice(),
          full=blocks && ShadowGrid.full, shadow=this.shD;
        if (grid) {this.shD=this.shadowMaps[32];ShadowGrid.fallback();FrameBlock.upload(this);}
        Mesh.prototype.draw=originalIndices; Batches.draw=unbatched; PoseBounds.visible=()=>true;
        this.follow=a=>a._id||0; // TAA motion history advances only once
        try {
          gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
          gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
          scene.call(this,pre,...args);
          compare(pre==='r'?'reflection':'main',actual,read(target));
        } finally {
          Mesh.prototype.draw=drawMesh; Batches.draw=draw;PoseBounds.visible=visible;this.follow=follow;
          if (grid) {
            this.shD=shadow; ShadowGrid.full=full;
            ShadowGrid.page.set(page); ShadowGrid.rows.set(grid); FrameBlock.upload(this);
          }
        }
      };
      R.addUp=function(...args){
        const result=resolve.apply(this,args), display=read(this.main);
        gl.readBuffer(gl.COLOR_ATTACHMENT1);
        compare('taa',display,read(this.main));
        gl.readBuffer(gl.COLOR_ATTACHMENT0);
        return result;
      };
    }
    window.stats={};
    if (blocks) {
      const upload=FrameBlock.upload;
      FrameBlock.upload=function(r) {
        if (!verify) {
          stats.shadowPixels=r.shD.w*r.shD.h;
          stats.casterCells=this.enabled ? ShadowGrid.rows.reduce((n,b)=>n+b.toString(2).split('1').length-1,0) : 1024;
          stats.sceneBytes=this.enabled ? this.data.byteLength : 0;
        }
        return upload.call(this,r);
      };
    }
    for (const k of ['uniform1i','uniform1f','uniform2f','uniform3f','uniform4f','uniform1fv','uniform2fv','uniform3fv','uniform4fv','uniform4uiv','uniformMatrix4fv',
                     'activeTexture','bindTexture','useProgram','blitFramebuffer','bindVertexArray','bindFramebuffer','drawElements','drawElementsInstanced',
                     'drawArrays','drawArraysInstanced','texSubImage2D','bufferSubData','bufferData']) {
      const fn=gl[k].bind(gl);
      gl[k]=(...args)=>{
        const key = k.startsWith('uniform')?'uniform':k;
        stats[key]=(stats[key]||0)+1;
        if (k==='drawElements' || k==='drawElementsInstanced') {
          stats.indexBytes=(stats.indexBytes||0)+args[1]*(args[2]===gl.UNSIGNED_INT?4:args[2]===gl.UNSIGNED_SHORT?2:1)*(args[4]??1);
        }
        if (k==='texSubImage2D' && args[8]===R.bones) stats.boneBytes=(stats.boneBytes||0)+args[4]*args[5]*16;
        return fn(...args);
      };
    }
    // Make any scripted camera trauma reproducible too. Leave loading,
    // streaming and all work outside these synchronous steps on real time.
    let gameClock=0;
    window.stepFrame=n=>{
      const own=Object.getOwnPropertyDescriptor(performance,'now');
      Object.defineProperty(performance,'now',{configurable:true,value:()=>gameClock});
      try { for(let i=0;i<n;i++) { gameClock+=1000/60; G.update(1/60); } }
      finally { if(own)Object.defineProperty(performance,'now',own);else delete performance.now; }
    };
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
      // Fingerprint the hero row to distinguish a changed pose from a
      // shading difference when comparing independent browser launches.
      let pose=0;
      const words=new Uint32Array(R.bones.buffer,0,MAXB*12);
      for(const word of words) pose=(Math.imul(pose,31)+word)|0;
      return {url, stats:{...stats}, pose, cost:R.cost, tri:Math.round(Mesh.tris), error, diff, checks};
    },img);
    const {url,...report}=result;
    console.log(name,JSON.stringify(report));
    assert.equal(result.error,0);
    assert(result.tri>500);
    if (process.env.VERIFY) {
      const {main,reflection,taa}=report.checks;
      assert.equal(taa.changed,0,'history and display differ at '+name);
      for (const pass of [main,reflection]) {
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
