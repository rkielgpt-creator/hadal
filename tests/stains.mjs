// CHROME=/path/to/chromium node tests/stains.mjs
// Compare real WebGL 2 stamp colour (all five mip levels) and wetness
// against release 0.6 across wraps, turns, respawns and distant revisits.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const {chromium} = createRequire(import.meta.url)('playwright');
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const release = 'v/3483cb1d46/js/core/';
const browser = await chromium.launch({executablePath:process.env.CHROME,
  args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try {
  const page = await browser.newPage();
  const result = await page.evaluate(({math,driver,both})=>{
    const {gl,Program,texture} = new Function(math+driver+`
      if (!initGL(document.createElement('canvas'))) throw Error('WebGL 2 required');
      return {gl,Program,texture};
    `)();
    const TEX = {cau:texture({w:64,h:64,ifmt:gl.RGBA8,fmt:gl.RGBA,type:gl.UNSIGNED_BYTE,
      data:Uint8Array.from({length:64*64*4},(_,i)=>i*571+i%13*11),wrap:gl.REPEAT})};
    const mipmaps = gl.generateMipmap.bind(gl);
    let calls = 0;
    gl.generateMipmap = target => {calls++;mipmaps(target)};
    const f = gl.createFramebuffer();
    const stats = [];
    for (const q of [0,2]) {
      const pair = both.map(code=>{
        let seed = 411;
        const M = Object.create(Math);
        M.random = ()=>(seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
        return new Function('Math','Program','texture','gl','TEX','R',math+
          "const GLSL_COMMON='', GLSL_SEA='', GLSL_LIGHT='';\n"+code+`
          R.P.stamp = new Program('stamp',VS_STAMP,FS_STAMP);
          Stains.init();
          return Stains;
        `)(M,Program,texture,gl,TEX,{q,P:{}});
      });
      const N = pair[0].N, images = pair.map(()=>new Uint8Array(N*N*4));
      const mipCount = [0,0];
      let stage = 0, checked = 0;
      function update(x,z,add) {
        pair.forEach((s,i)=>{
          calls = 0;
          if (add) add(s);
          s.flush(x,z);
          mipCount[i] += calls;
        });
        stage++;
      }
      function compare() {
        for (let level=-1;level<5;level++) {
          const size = N >> Math.max(0,level);
          gl.bindFramebuffer(gl.FRAMEBUFFER,f);
          pair.forEach((s,i)=>{
            gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,
              (level<0?s.wet:s.col).t,Math.max(0,level));
            gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,images[i]);
          });
          for(let i=0;i<size*size*4;i++) {
            if (images[0][i]!==images[1][i]) throw Error('Changed pixel at '+[N,stage,level,i]);
            if (level===0 && i%4===3 && images[1][i] && !pair[1].marked)
              throw Error('Shader could skip a visible mark at '+[N,stage,i]);
          }
          if (gl.getError()) throw Error('WebGL failure at '+[N,stage,level]);
          checked += size*size;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      }
      // Empty ground followed by a short-lived drop outside the ring.
      for(let i=1;i<=12;i++) update(-i,i);
      if (mipCount[1]!==0) throw Error('Generated mipmaps on empty ground');
      compare();
      update(0,0,s=>s.add(-0.02,0.01,0.046,{blood:'oil',long:3.5,dir:0.9}));
      compare();
      for(let i=1;i<=15;i++) update(i,i%2);
      compare();
      // Cross both axes and the wrapping seam. Include a stamp outside
      // the moving window and an elongated rotated groove at its edge.
      update(0,0,s=>{
        for(const [j,kind] of ['drop','boot','pool','groove','crack','drag','scorch'].entries())
          s.add(j%2?0.2:-0.1,j*3.8-11.4,0.21,{kind,long:3.2,blood:'brine',dir:j*0.56});
        s.add(-23,0,1,{kind:'crack'});
        s.pool(0,0,1,'blood');
      });
      compare();
      for (let i=1;i<=30;i++) {
        update(-i,-i*0.47,s=>{if(i<6) s.step(0.19)});
        if (i%6===0) compare();
      }
      update(0,0);
      compare();
      // Overflow the history ring and force several upload batches.
      update(0,0,s=>{
        for(let i=0;i<530;i++) s.add(10*Math.sin(i),10*Math.cos(i*1.37),0.06,{kind:'boot'});
      });
      compare();
      update(35,41);
      compare();
      update(0,0);
      compare();
      update(0,0,s=>s.wipe());
      compare();
      if (mipCount[1]>=mipCount[0]) throw Error('No reduction in mipmap work');
      stats.push({N,updates:stage,texelsCompared:checked,mipCount});
    }
    return stats;
  },{math:read(release+'math.js'),driver:read(release+'gl.js'),both:[read(release+'spill.js'),read('src/core/spill.js')]});
  console.log(result);
} finally { await browser.close(); }
