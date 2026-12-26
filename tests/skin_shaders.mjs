// CHROME=/path/to/chromium node tests/skin_shaders.mjs
// Compare actual GPU vertex output. Exercise every nonempty influence mask,
// the first and last bones in a row, every grain axis, layer and scale.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
function bundle(dir) {
  const source = ['gl','gore_glsl','shaders'].map(n => readFileSync(new URL('../'+dir+'/core/'+n+'.js',import.meta.url),'utf8')).join('\n');
  return vm.runInNewContext(source+'\n;({GLSL_HEAD,VS_MAIN,FS_DEPTH})');
}
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage();
  const report = await page.evaluate(pair => {
    const gl=document.createElement('canvas').getContext('webgl2',{antialias:false});
    const n=48*4*256;
    let seed=0x8712;
    const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const ab=new ArrayBuffer(n*28), b=new Uint8Array(ab), h=new Uint16Array(ab);
    for(let i=0;i<n;i++){
      for(let j=0;j<20;j++)b[i*28+j]=rnd()*256;
      h[i*14+3]=((i%48)<<8)|((i/48&3)<<14)|((i/48>>2)&255);
      const mask=i%15+1;
      for(let j=0;j<4;j++){
        b[i*28+20+j]=i%19?rnd()*197:(j%2?0:196);
        b[i*28+24+j]=(mask>>j)&1?1+Math.floor(rnd()*255):0;
      }
    }
    const bones=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,bones);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,600,2,0,gl.RGBA,gl.FLOAT,
      Float32Array.from({length:600*2*4},()=>rnd()*2-1));
    const v=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,v);
    gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);
    function read({GLSL_HEAD,VS_MAIN,FS_DEPTH},packed,depth){
      const p=gl.createProgram(), head=GLSL_HEAD+'#define SKIN 1\n'+(depth?'#define DEPTH 1\n':'');
      for(const [kind,code] of [[gl.VERTEX_SHADER,VS_MAIN],[gl.FRAGMENT_SHADER,FS_DEPTH]]){
        const shader=gl.createShader(kind);
        gl.shaderSource(shader,head+code);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(p,shader);gl.deleteShader(shader);
      }
      const names=['a_pos','a_nrm','a_col','a_mat','a_bi','a_bw'];
      names.forEach((name,i)=>gl.bindAttribLocation(p,i,name));
      const outputs=depth?['gl_Position']:['gl_Position','vP','vB','vN','vC','vK','vR',packed?'vMat':'vL'];
      gl.transformFeedbackVaryings(p,outputs,gl.INTERLEAVED_ATTRIBS);
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
      gl.useProgram(p);
      for(const [i,size,t,off] of [[0,4,gl.UNSIGNED_SHORT,0],[1,2,gl.SHORT,8],[2,4,gl.UNSIGNED_BYTE,12],[3,4,gl.UNSIGNED_BYTE,16],[4,4,gl.UNSIGNED_BYTE,20],[5,4,gl.UNSIGNED_BYTE,24]]){
        gl.enableVertexAttribArray(i);
        if(i===4)gl.vertexAttribIPointer(i,size,t,28,off);
        else gl.vertexAttribPointer(i,size,t,i!==0,28,off);
      }
      const loc=name=>gl.getUniformLocation(p,name);
      gl.uniform1i(loc('uRow'),1);gl.uniform1i(loc('uOff'),depth?0:3);gl.uniform1i(loc('uBones'),0);
      gl.uniform3f(loc('uLo'),-1.2,-.2,-.6);gl.uniform1f(loc('uExt'),3.6);
      gl.uniformMatrix4fv(loc('uVP'),false,[1.2,0,0,0,0,.8,0,0,0,0,-1,-1,0,0,-.2,0]);
      const out=gl.createBuffer(),stride=depth?4:(packed?31:33);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,out);
      const r=new Float32Array(n*stride);
      gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,r.byteLength,gl.STREAM_READ);
      gl.enable(gl.RASTERIZER_DISCARD);
      gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,n);gl.endTransformFeedback();
      gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,r);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,null);
      gl.deleteBuffer(out);gl.deleteProgram(p);
      const error=gl.getError();if(error)throw Error('transform feedback GL '+error);
      return r;
    }
    const a=read(pair[0],false,false), b2=read(pair[1],true,false), word=new Uint32Array(b2.buffer);
    const d=read(pair[0],false,true), e=read(pair[1],true,true);
    for(let i=0;i<n;i++){
      for(let j=0;j<30;j++)if(a[i*33+j]!==b2[i*31+j])throw Error('changed vertex '+i+' field '+j);
      for(let j=0;j<4;j++)if(d[i*4+j]!==e[i*4+j])throw Error('changed depth '+i+' field '+j);
      const u=word[i*31+30];
      if(u!==h[i*14+3]||a[i*33+30]!==((u>>8)&63)||a[i*33+31]!==((u&255)/16)||a[i*33+32]!==u>>14)
        throw Error('changed material '+i);
    }
    return {vertices:n, masks:15, nonzero:a.some(x=>Math.abs(x)>.1)};
  },[bundle('v/3483cb1d46/js'),bundle('src')]);
  assert(report.nonzero);console.log(report);
} finally {
  await browser.close();
}
