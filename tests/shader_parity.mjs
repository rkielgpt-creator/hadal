// CHROME=/path/to/chromium node tests/shader_parity.mjs [--time]
// Compare floating-point output from the shipped and current fragment
// programs, including sample points at the edges of the clamp-to-edge targets.
// Timings include a readback fence. Only the image comparisons are assertions.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
function bundle(dir) {
  const read = n => readFileSync(new URL('../'+dir+'/core/'+n+'.js',import.meta.url),'utf8');
  // wounds ask for the detail layers by name
  const source = (read('textures').match(/const LAYERS = \[[^]*?\];/)||[''])[0]+['gl','gore_glsl','shaders'].map(read).join('\n');
  return vm.runInNewContext(source+'\n;({GLSL_HEAD,FSV,GLSL_COMMON,GLSL_SEA,GLSL_LIGHT,FS_DOWN,FS_UP,FS_MAIN,FS_WATER,FS_VOL,FS_TAA})');
}
const old = bundle('v/9e6aa27d13/js'), current = bundle('src');
// The lace at the water's edge was redrawn on purpose after 0.6: a flat pool no longer froths all over.
// The shipped water is given the new lines, so that everything else in it is still held to the old picture.
{
  const slope = / *vec4 px=.*?;float climb=.*?;(?=if\(dep)/, lace = / \/\/ foam:[^]*?(?=c\+=foam)/, now = current.FS_WATER;
  for (const re of [slope, lace]) assert(re.test(now), 'the water has lost its shore');
  old.FS_WATER = old.FS_WATER.replace(/(?=if\(dep)/, () => now.match(slope)[0]).replace(lace, () => now.match(lace)[0]);
}
// So was the net of light that the sea throws on everything: it is traced now (FS_RAYS in textures.js), and three lines read it in another way.
{
  const web = /(?:\/\/ two sheets of light.*\n.*twine.*\n)?float web\(vec2 s\).*\n/, roof = /float wb=.*?;(?=\n)/, now = current.GLSL_COMMON;
  // Leaves overhead are asked for by mip in the shafts, and the web on the sea overhead takes a mip that knows how flat the look is.
  const leaves = /float roof\(vec2 s\).*\n(?:\/\/ .*\nfloat roof\(vec2 s,.*\n)?/, shafts = /float cookieSoft\(.*\n/, lod = /float lod=clamp\(.*?;/;
  for (const re of [web, roof, leaves, shafts, lod]) {
    assert(re.test(now) && re.test(old.GLSL_COMMON), 'the light under the sea has moved');
    for (const k in old) old[k] = old[k].replace(re, () => now.match(re)[0]);
  }
}
// The faint light round the edge of whatever is alive was the same blue in every place. It is the colour of the bright water there now.
{
  const edge = /mix\(vec3\(\.25,\.75,\.8\),alb,\.2\)/g, now = current.FS_MAIN.match(/iv3\*(mix\(uFogB.*?,alb,\.2\))/);
  assert(now && edge.test(old.FS_MAIN), 'the edge of things has moved');
  old.FS_MAIN = old.FS_MAIN.replace(edge, () => now[1]);
}
// The march through the water changed too: it follows the farthest corner of each small pixel, takes its clouds by mip, counts what is left
// behind the last step, thins the shafts right before the eye, and leaves the clear water overhead to FS_COMP. The glow round the lamps, and
// the shade that each step stands in, are held to the old picture.
{
  const now = current.FS_VOL, parts = [
    /void main\(\)\{[^]*?(?=vec3 acc=vec3\(0\))/, // where a ray ends
    /vec3 fc=fogCol\(d\).*\n/, // what is carried from step to step
    /for\(int i=0;i<N;i\+\+\).*\n/, // how thick the water is
    /(?:float lo=[^;]*;)?(?:vec3 )?S=f[cu]\*\(/, // the light of each step, less what the smoke on the ground keeps out
    /\*ph\*uGod\*\.21.*?;/, // how much of a shaft is seen
    /  float ex=exp\(-den\*dt\);[^]*?(?= for\(int i=0;i<uPN)/, // the way it adds up
  ];
  for (const re of parts) {
    assert(re.test(now) && re.test(old.FS_VOL), 'the march has moved');
    old.FS_VOL = old.FS_VOL.replace(re, () => now.match(re)[0]);
  }
  // The smoke itself is left at nothing here, where it must not change a thing.
  old.FS_VOL = old.FS_VOL.replace(/(?=uniform mat4 uIVP;uniform vec4 uPL)/, 'uniform vec2 uNF;').replace(/(?=void main)/, 'vec2 way;uniform vec4 uLow;vec3 fogUp(vec3 d){return fogCol(d);}');
}
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage();
  const results = await page.evaluate(({ pair, time }) => {
    const W = 256, H = 144;
    const gl = document.createElement('canvas').getContext('webgl2',{antialias:false});
    if (!gl?.getExtension('EXT_color_buffer_float')) throw Error('WebGL 2 with floating-point targets is required');
    let seed = 712384;
    const rand = () => (seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
    function image(w,h,depth=false,hdr=false,owners=false) {
      const t=gl.createTexture(), T=gl.TEXTURE_2D;
      gl.bindTexture(T,t);
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
      if (depth) {
        const data=new Uint16Array(w*h);
        for (let i=0;i<data.length;i++)data[i]=((i%w>>6)^(i/w>>6))&1 ? 55555 : 11555;
        gl.texImage2D(T,0,gl.DEPTH_COMPONENT16,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_SHORT,data);
        gl.texParameteri(T,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
      } else if(hdr) {
        const data=Float32Array.from({length:w*h*4},(_,i)=>i%4===3?1:rand()**8*6);
        // Mixed ownership exercises no history, moving bodies, retired IDs and the world.
        if(owners)for(let i=0;i<w*h;i++)data[4*i+3]=[0,.125,13/32,1][(i%w>>5)%4];
        gl.texImage2D(T,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.FLOAT,data);
      } else {
        const data=Uint8Array.from({length:w*h*4},()=>rand()*256);
        gl.texImage2D(T,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
      }
      return t;
    }
    const fbo=gl.createFramebuffer(), result=gl.createTexture();
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
    gl.bindTexture(gl.TEXTURE_2D,result);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,W,H);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,result,0);
    gl.viewport(0,0,W,H);
    gl.disable(gl.DITHER);
    const shadow=image(2048,2048,true), atlas=image(256,128), hdr=image(128,72,false,true), odd=image(127,71,false,true);
    const source=image(512,288,false,true);
    const floor=gl.createTexture(), lake=new Float32Array(256*128);
    gl.bindTexture(gl.TEXTURE_2D,floor);
    for(let i=0;i<lake.length;i++)lake[i]=-(i%256<52?.04:1);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,256,128,0,gl.RED,gl.FLOAT,lake);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    const tex3=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_3D,tex3);
    gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,1,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([144]));
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    const detail=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY,detail);
    gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,64,64,1,0,gl.RGBA,gl.UNSIGNED_BYTE,Uint8Array.from({length:64*64*4},()=>rand()*256));
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    const cube=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP,cube);
    for(let i=0;i<6;i++)gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([84,96,113,255]));
    gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    const history=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,history);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,W,H);
    const owners=image(W,H,false,true,true), ldr=image(128,72);
    const shadeVS=`
      out vec3 vP;out vec3 vB;out vec3 vN;out vec4 vC;out vec4 vK;
      flat out vec3 vL;flat out vec4 vF;flat out vec3 vG;out mat3 vR;
      uniform vec4 testK;
      void main(){
        vec2 u=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
        gl_Position=vec4(u*2.-1.,0.,1.);
        vP=vec3(u.x-.5,0.,u.y-.5)*32.;vB=vP*.13;
        vN=vec3(u.x-.5,.6,u.y-.5);vC=vec4(.4,.5,.8,.57);
        vK=vec4(.9,.3,.1,testK.w);vL=vec3(0.,1.,0.);
        vF=vec4(testK.xyz,0.);vG=vec3(.88);vR=mat3(1.);
      }`;
    const testShadow=`
      in vec2 uv;out vec4 o;
      void main(){vec3 p=vec3(uv.x-.5,0.,uv.y-.5)*36.;
        float s=shadowAt(p,vec3(0,1,0),1.,gl_FragCoord.xy);
        o=vec4(s,s,s,1.);}`;
    const sh=[1/16,0,0,0,0,0,1/18,0,0,1/16,0,0,0,0,0,1], sh2=sh.slice(), dyn=sh.slice();
    sh2[12]=.073;dyn[13]=-.17;
    const identity=[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
    const taa={uIVP:identity,uRe:identity,uPVP:identity,uMv:Array(12).fill(identity).flat(),uJit:[.25/W,-.16/H]};
    taa.uMv[3*16+12]=.023;
    const values = {
      // the moving things' map is whole here and every cell of it may hold a caster: the shipped lookup is that case of the new one
      uPage:[0,0,1],uShK:.4,uMS:sh,uMS2:sh2,uMD:dyn,uShT:[1/2048,1/2048],uFrm:.382,uT:19.5,uCur:[1,0,1,0],
      uLev:[23,10,.7,.75],uEye:[0,3.5,5],uL:[.3,.8,.52],uFogD:.019,uFogA:[.1,.2,.3],
      uHR:[-28,-28,56,56],uRR:[0,0,13,0],uRefOn:1,uRain:1,uRes:[W,H],uFogB:[.3,.5,.7],uLC:[1.9,3.5,3.6],uAmbU:[.2,.3,.4],uAmbD:[.15,.18,.22],
      uNF:[.12,400],uIVP:[22,0,0,0,0,18,0,0,0,0,15,0,0,0,-4,1],uShaft:[.5,.9,.8],uGod:1,
      uGLo:[-16,-16,-16],uGSz:[32,32,32],uStR:[0,0,16,0],
      uVLo:[-25,-25,-25],uVSz:[50,50,50],uMist:[.4,.8,.45],uK:.95,uTint:[1,1,1],uFx:[1,1,.05,0],
      uPN:8,uBn:16,uBall:Array.from({length:16},()=>[rand()*6-3,rand()*3,rand()*6-3,.6]).flat(),
      uPL:Array.from({length:8},(_,i)=>[rand()*15-7,(i%2?1:-1)*4,rand()*15-7,22]).flat(),
      uPC:Array.from({length:8},()=>[3,4,6,.7]).flat(),
    };
    // The same balls as the game hands them over now (R.bodies): measured from the flame, with the square of the way and the two numbers that every pixel used to work out.
    const balls={uBall:[],uBallR:[]};
    for(let i=0;i<16;i++){
      const [x,y,z,r]=values.uBall.slice(4*i), [X,Y,Z]=values.uPL, d=[x-X,y-Y,z-Z];
      balls.uBall.push(...d,d[0]**2+d[1]**2+d[2]**2);balls.uBallR.push(r*.72-.02,r*.28+.04);
    }
    function setup(S,name,defines,opts) {
      const prog=gl.createProgram(), head=S.GLSL_HEAD+defines;
      function shader(kind,code) {
        const sh=gl.createShader(kind);
        gl.shaderSource(sh,head+code);gl.compileShader(sh);
        if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
        gl.attachShader(prog,sh);gl.deleteShader(sh);
      }
      shader(gl.VERTEX_SHADER,name==='FS_MAIN'?shadeVS:name==='FS_WATER'?`
        out vec3 vP;
        void main(){
          vec2 u=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
          gl_Position=vec4(u*2.-1.,0.,1.);vP=vec3(u.x-.5,0.,u.y-.5)*56.;
        }`:S.FSV);
      shader(gl.FRAGMENT_SHADER,name==='shadow'?S.GLSL_COMMON+S.GLSL_SEA+S.GLSL_LIGHT+testShadow:S[name]);
      gl.linkProgram(prog);
      if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const v={...values,...(gl.getUniformLocation(prog,'uBallR[0]')?balls:{}),...opts};
      const units=new Map();
      for(let i=0;i<gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);i++){
        const a=gl.getActiveUniform(prog,i), k=a.name.replace('[0]',''), loc=gl.getUniformLocation(prog,a.name);
        const bind=(t,T=gl.TEXTURE_2D)=>{
          if (!units.has(t)) units.set(t,units.size);
          const u=units.get(t);
          gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(T,t);gl.uniform1i(loc,u);
        };
        switch(a.type){
          case gl.SAMPLER_2D_SHADOW:bind(shadow);break;
          case gl.SAMPLER_2D:
            if(k==='uC'){
              const bloom=opts.odd?odd:opts.ldr?ldr:hdr;
              bind(name==='FS_TAA'?owners:name==='FS_DOWN'?source:bloom);
            }
            else bind(k.startsWith('uHgt')?floor:k==='uH'?hdr:atlas);
            break;
          case gl.SAMPLER_2D_ARRAY:bind(detail,gl.TEXTURE_2D_ARRAY);break;
          case gl.SAMPLER_CUBE:bind(cube,gl.TEXTURE_CUBE_MAP);break;
          case gl.SAMPLER_3D:bind(tex3,gl.TEXTURE_3D);break;
          case gl.UNSIGNED_INT_VEC4:gl.uniform4uiv(loc,new Uint32Array(32).fill(0xffffffff));break;
          default:
            if(!(k in v))break;
            if(a.type===gl.FLOAT_MAT4)gl.uniformMatrix4fv(loc,false,v[k]);
            else if(a.type===gl.INT)gl.uniform1i(loc,v[k]);
            else if(a.type===gl.FLOAT)gl.uniform1f(loc,v[k]);
            else gl['uniform'+(a.type-gl.FLOAT_VEC2+2)+'fv'](loc,v[k]);
        }
      }
      return prog;
    }
    const reports=[];
    function compare(label,name,defs='',opts={}) {
      const p=pair.map(S=>setup(S,name,defs,opts));
      const draw=(k,rounds=1)=>{
        const both=name==='FS_TAA' && !opts.single && !!k;
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,both?history:null,0);
        gl.drawBuffers(both?[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]:[gl.COLOR_ATTACHMENT0]);
        gl.useProgram(p[k]);
        const data=new Float32Array(W*H*4);
        for(let i=0;i<rounds;++i)gl.drawArrays(gl.TRIANGLES,0,3);
        gl.readPixels(0,0,W,H,gl.RGBA,gl.FLOAT,data);
        if (both) {
          const hist=new Float32Array(data.length);
          gl.readBuffer(gl.COLOR_ATTACHMENT1);
          gl.readPixels(0,0,W,H,gl.RGBA,gl.FLOAT,hist);
          gl.readBuffer(gl.COLOR_ATTACHMENT0);
          for(let i=0;i<data.length;i++)if(data[i]!==hist[i])throw Error(label+' history and display differ');
        }
        const e=gl.getError();if(e) throw Error(label+' GL '+e);
        return data;
      };
      const a=draw(0),b=draw(1);
      let peak=0,sum=0,energy=0;
      for(let i=0;i<a.length;i++){
        const d=Math.abs(a[i]-b[i]);
        if(i%4!==3)energy+=a[i];
        peak=Math.max(peak,d);sum+=d*d;
      }
      const report = {label, peak, rms:Math.sqrt(sum/a.length),mean:energy/(W*H*3)};
      if(time && name!=='FS_TAA') {
        const runs=[[],[]];
        for(let i=0;i<7;i++)for(const k of i%2?[0,1]:[1,0]){
          const t=performance.now();draw(k,6);
          runs[k].push((performance.now()-t)/6);
        }
        report.ms=runs.map(t=>+t.sort((x,y)=>x-y)[3].toFixed(3));
      }
      p.forEach(prog=>gl.deleteProgram(prog));
      reports.push(report);
    }
    const hq='#define HQ 1\n';
    compare('bloom first','FS_DOWN','',{uFirst:1});
    compare('bloom down','FS_DOWN');
    compare('bloom up','FS_UP');
    compare('bloom odd','FS_UP','',{odd:true});
    compare('bloom RGBA8','FS_UP','',{ldr:true});
    compare('shadow medium','shadow');
    compare('shadow high','shadow',hq);
    const high=hq+'#define BALLS 16\n#define GLOW 1\n#define WETREF 4\n';
    compare('lit stone','FS_MAIN',high+'#define TERRAIN 1\n',{uWet:.75});
    compare('wet leaves','FS_MAIN',high,{testK:[.6,.25,.8,.4],uCur:[1,0,1,1]});
    compare('water','FS_WATER',hq);
    compare('fog','FS_VOL','#define STEPS 22\n#define GLOW 1\n');
    compare('canopy','FS_VOL','#define STEPS 22\n#define GLOW 1\n',{uCur:[1,0,1,1]});
    compare('TAA cut','FS_TAA',hq,{...taa,uK:0});
    compare('TAA medium','FS_TAA','',taa);
    compare('TAA fallback','FS_TAA',hq,{...taa,single:true});
    compare('TAA high','FS_TAA',hq,taa);
    return reports;
  },{pair:[old,current],time:process.argv.includes('--time')});
  console.table(results);
  for(const r of results){
    assert(r.mean>0 && Number.isFinite(r.mean),r.label+' empty or invalid');
    if(r.label.startsWith('TAA'))assert.equal(r.peak,0,r.label+' changed');
    else assert(r.peak<.003 && r.rms<.0001,r.label+' changed');
  }
} finally {
  await browser.close();
}
