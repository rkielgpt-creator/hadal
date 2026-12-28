// ───────────────────────── tissue: the pictures its raw sides are painted from ─────────────────────────
// What hangs out of a wound is looked at from close by, and noise worked out for each pixel never looks like meat. So the few stuffs it can be made of are
// painted once, when the game starts, into small pictures that repeat (TisPic.t, a pile of them, two for each stuff): the lobes of fat under a hide, muscle
// along its bundles, a film as it tears, the net of vessels on a gut, the flesh of an organ, woven cloth, yarn, broken wood. They hold no colour, only where
// things lie, which stands above which, and in what order they give way; the colours are the creature's own (INSIDE) and are laid on by the shader.
//   first of the two:  four numbers the shader knows the meaning of, stuff by stuff (tisPre in tissue_glsl.js)
//   second:            relief as a slope across and along, height, one number more
const TIS_STUFF = { hide: 0, meat: 1, film: 2, gut: 3, organ: 4, weave: 5, yarn: 6, grain: 7 };
const FS_TISPIC = `
in vec2 uv;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;uniform int uK;uniform float uN;
uvec2 pcg(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v;}
// everything here repeats after n cells, so that the picture has no seam
vec2 h2(vec2 c,vec2 n,float s){c=mod(c,n);uvec2 q=pcg(uvec2(c)+uvec2(uint(s*131.)+7u,uint(s*17.)+3u));return vec2(q&65535u)*(1./65535.);}
float gr(vec2 c,vec2 f,vec2 n,float s){float a=h2(c,n,s).x*TAU;return dot(vec2(cos(a),sin(a)),f);}
float vn(vec2 p,vec2 n,float s){p*=n;vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);return 1.45*mix(mix(gr(i,f,n,s),gr(i+vec2(1.,0.),f-vec2(1.,0.),n,s),u.x),mix(gr(i+vec2(0.,1.),f-vec2(0.,1.),n,s),gr(i+1.,f-1.,n,s),u.x),u.y);}
float vn(vec2 p,float n,float s){return vn(p,vec2(n),s);}
float sat01(float x){return clamp(x,0.,1.);}
// irregular cells: how far to the border, how far to the middle, two numbers of its own; ce: where its middle lies
vec4 cel(vec2 p,vec2 n,float s,out vec2 ce){p*=n;vec2 i=floor(p),f=p-i,mr=vec2(0.),mg=vec2(0.);float m=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+.1+.8*h2(i+g,n,s)-f;float d=dot(r,r);if(d<m){m=d;mr=r;mg=g;}}
 float b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=mg+vec2(x,y),r=g+.1+.8*h2(i+g,n,s)-f,q=r-mr;float l=dot(q,q);if(l>1e-5)b=min(b,dot(.5*(mr+r),q)/sqrt(l));}
 ce=(p+mr)/n;return vec4(b,sqrt(m),h2(i+mg,n,s+9.));}
float dome(float x){x=sat01(x);return sqrt(x*(2.-x));}
// a thread of even width wherever a slow noise crosses nothing: n how many such noises go into the picture, w how wide it is, as a share of the picture
float vein(vec2 p,float n,float s,float w){float e=.0015,a=vn(p,n,s)+.3*vn(p,n*2.,s+.5),b=vn(p+vec2(e,0.),n,s)+.3*vn(p+vec2(e,0.),n*2.,s+.5),c=vn(p+vec2(0.,e),n,s)+.3*vn(p+vec2(0.,e),n*2.,s+.5);return smoothstep(w,w*.35,abs(a)/max(length(vec2(b-a,c-a))/e,n*.5));}
// soft round lumps that lean on one another: 1 on top of one, 0 in the crease between them
float lump(vec2 p,vec2 n,float s,float k){p*=n;vec2 i=floor(p),f=p-i;float a=0.,m=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+.1+.8*h2(i+g,n,s)-f;float d=length(r);m=min(m,d);a+=exp(-k*d);}return sat01(1.-1.55*max(-log(a)/k,0.)*max(-log(a)/k,0.)-.55*sat01((log(a)/k+m)*k*.35));}
vec4 A;float H,X;// H in metres
void hide(vec2 p){ // the raw side of a hide: a wet red sheet drawn out in fibres, and soft lobes of fat, each of which is there or not as a whole (A.r: in what order)
 vec2 q=p+vec2(vn(p,5.,1.),vn(p,5.,2.))*.030+vec2(vn(p,16.,3.),vn(p,16.,4.))*.006,ce;vec4 c=cel(q,vec2(10.),5.,ce);
 float big=lump(q,vec2(10.),5.,9.),lil=lump(q+.13,vec2(25.),6.,8.),cr=smoothstep(.0,.13,c.x);A.r=sat01(.5+.50*vn(ce,3.,7.)+.26*vn(ce,8.,8.)+.26*(c.z-.5));A.g=sat01((.30+.70*big)*(.72+.28*lil)*(.35+.65*cr));
 float fi=vn(p,vec2(44.,4.),9.)*.55+vn(p,vec2(120.,8.),10.)*.45;A.b=sat01(.5+.55*fi+.30*vn(p,vec2(9.,5.),11.));A.a=sat01(.5+.50*vn(p,5.,12.)+.30*vn(p,13.,13.)+.14*vn(p,40.,14.));
 H=.0024*big+.0006*lil+.0004*cr+.0004*vn(p,26.,15.);X=max(vein(p+.013*vec2(vn(p,9.,16.),vn(p,9.,17.)),3.,18.,.008),.6*vein(p,7.,19.,.005));}
void meat(vec2 p){ // muscle: strings of flesh side by side, thicker and thinner, that swallow one another as they run
 float x=p.x*15.+.95*vn(p,vec2(5.,2.),21.)+.45*vn(p,vec2(11.,5.),22.),k=floor(x),f=abs(x-k-.5)*2.;float h=h2(vec2(mod(k,15.),2.),vec2(15.,4.),23.).x;
 float x2=p.x*41.+.9*vn(p,vec2(9.,3.),24.),f2=abs(fract(x2)-.5)*2.,bulge=dome((1.-f)*1.5),b2=dome((1.-f2)*1.6);
 float fi=vn(p,vec2(105.,5.),25.)*.55+vn(p,vec2(128.,11.),26.)*.45;
 A.r=sat01(smoothstep(.80,.99,f)*(.55+.45*vn(p,vec2(12.,5.),27.))+.55*smoothstep(.55,.9,vn(p,vec2(26.,3.),28.)));A.g=bulge*(.78+.22*b2);A.b=sat01(.5+.42*fi+.38*(h-.5));A.a=sat01(.5+.38*vn(p,vec2(7.,4.),29.)+.24*vn(p,vec2(18.,7.),30.));
 H=.0011*bulge+.00022*b2+.00009*fi;X=vein(p,5.,31.,.006);}
void film(vec2 p){ // the thin sheet between hide and meat. It gives way in slits along the pull, and what is left between them are strings
 vec2 q=p+vec2(vn(p,vec2(6.,3.),41.),vn(p,vec2(6.,3.),42.))*vec2(.030,.022),ce,c2;vec4 c=cel(q,vec2(9.,3.),43.,ce),d=cel(q,vec2(23.,8.),44.,c2);
 float s1=smoothstep(.17,.01,c.x),s2=smoothstep(.16,.02,d.x);A.r=sat01(.16+.62*s1+.26*s2+.16*vn(p,vec2(40.,5.),45.));A.g=sat01(.10+.45*c.z+.62*s1+.10*(d.z-.5));A.b=sat01(.5+.5*vn(p,vec2(70.,5.),46.));A.a=sat01(.5+.5*vn(p,8.,47.));
 H=.00055*s1+.0002*s2;X=vein(p,4.,48.,.006);}
void gut(vec2 p){ // the outside of a gut: smooth and tight, a net of vessels that come round it from one side and divide
 vec2 w=vec2(vn(p,6.,51.),vn(p,6.,52.)),q=p+w*.022+vec2(vn(p,17.,65.),vn(p,17.,66.))*.006;float a=vein(q,2.,53.,.013),b=vein(q+.3,4.,54.,.0075)*smoothstep(-.45,.15,vn(p,3.,55.)),c=vein(q+.7,10.,56.,.0045)*smoothstep(-.35,.3,vn(p,5.,57.));
 A.r=sat01(max(a,max(b*.8,c*.5)));A.g=sat01(.5+.55*vn(p,vec2(3.,8.),58.)+.16*vn(p,vec2(7.,22.),59.));A.b=sat01(.5+.5*vn(p,4.,60.)+.25*vn(p,12.,61.));A.a=sat01(.5+.6*vn(p,15.,62.));
 H=.00042*vn(p,vec2(4.,17.),63.)+.00016*vn(p,30.,64.)+.00025*max(a,b*.7);X=c;}
void organ(vec2 p){ // liver, lung: close flesh in small fields, clouded
 vec2 q=p+vec2(vn(p,8.,71.),vn(p,8.,72.))*.018,ce,c2;vec4 c=cel(q,vec2(13.),73.,ce),d=cel(q,vec2(42.),74.,c2);
 A.r=sat01(.5+.50*vn(p,4.,75.)+.32*vn(p,10.,76.)+.16*vn(p,27.,77.));A.g=smoothstep(.12,.015,c.x)*(.5+.5*c.w);A.b=smoothstep(.36,.10,d.y)*step(.80,d.z);A.a=sat01(.5+.4*vn(p,6.,78.)+.25*vn(p,16.,79.));
 H=.00012*lump(q,vec2(42.),74.,7.)+.00030*vn(p,16.,80.)-.00012*A.g;X=d.z;}
void weave(vec2 p){ // cloth: thirty-two threads each way, over and under
 vec2 g=p*32.+vec2(vn(p,vec2(4.,7.),81.),vn(p,vec2(7.,4.),82.))*.45,i=floor(g),f=g-i-.5;float up=mod(i.x+i.y,2.)<.5?1.:-1.;
 float ha=h2(vec2(i.x,1.),vec2(32.,4.),83.).x,hb=h2(vec2(i.y,2.),vec2(32.,4.),84.).x,wa=.40+.10*ha,wb=.40+.10*hb;
 float a=sqrt(sat01(1.-f.x*f.x/(wa*wa)))*(.5+.5*up*cos(f.y*PI))+.02,b=sqrt(sat01(1.-f.y*f.y/(wb*wb)))*(.5-.5*up*cos(f.x*PI));bool wp=a>b;float h=max(a,b),tw=wp?sin((g.y*2.6+f.x*5.)*TAU*.5):sin((g.x*2.6+f.y*5.)*TAU*.5);
 A.r=sat01(h*(.86+.14*tw));A.g=wp?ha:hb;A.b=sat01(.5+.40*vn(p,4.,85.)+.28*vn(p,11.,86.)+.10*vn(p,32.,87.));A.a=wp?1.:0.;H=.00055*h+.00006*tw;X=wp?hb:ha;}
void yarn(vec2 p){ // fibre laid in a twist: every hair runs aslant
 float s=p.x*3.+p.y*2.,a=vn(vec2(p.x+p.y*.5,p.y),vec2(64.,4.),91.)*.55+vn(vec2(p.x+p.y*.5,p.y),vec2(126.,9.),92.)*.45,b=vn(vec2(p.x+p.y*.5,p.y),vec2(22.,3.),93.);
 A.r=sat01(.5+.38*a+.25*b);A.g=sat01(.62+.45*b+.2*a);A.b=h2(vec2(floor((p.x+p.y*.5)*64.),3.),vec2(64.,4.),94.).x;A.a=sat01(.5+.5*vn(p,vec2(9.,6.),95.));H=.00016*a+.0003*b;X=fract(s);}
void grain(vec2 p){ // wood broken along its length: slivers that end where they end, hard dark lines of summer in them
 float x=p.x*13.+.7*vn(p,vec2(4.,1.),101.)+.25*vn(p,vec2(9.,2.),102.),k=floor(x),f=x-k;vec2 h=h2(vec2(mod(k,13.),1.),vec2(13.,4.),103.);
 float y=p.x*46.+1.6*vn(p,vec2(5.,1.),104.),l=smoothstep(.5,.96,fract(y))*smoothstep(1.,.97,fract(y)),fi=vn(p,vec2(120.,3.),105.)*.6+vn(p,vec2(128.,8.),106.)*.4;
 A.r=sat01(.58+.26*fi-.42*l*(.5+.5*h.y)+.22*(h.x-.5));A.g=sat01(smoothstep(0.,.16,f)*smoothstep(1.,.90,f)*.7+.3);A.b=sat01(h.x*.75+.25*h2(vec2(floor(p.x*52.),2.),vec2(52.,4.),107.).x);A.a=sat01(.5+.5*vn(p,vec2(14.,3.),108.));
 H=.0009*(h.y-.5)*smoothstep(0.,.1,f)*smoothstep(1.,.92,f)+.0011*(f-.5)*(h.x-.5)+.00014*fi-.0002*l;X=l;}
void go(vec2 p){H=0.;X=0.;A=vec4(.5);if(uK==0)hide(p);else if(uK==1)meat(p);else if(uK==2)film(p);else if(uK==3)gut(p);else if(uK==4)organ(p);else if(uK==5)weave(p);else if(uK==6)yarn(p);else grain(p);}
void main(){float e=1./uN;go(uv+vec2(e,0.));float hx=H;go(uv-vec2(e,0.));hx-=H;go(uv+vec2(0.,e));float hy=H;go(uv-vec2(0.,e));hy-=H;go(uv);vec2 s=vec2(hx,hy)/(2.*e*${TIS_TILE});
 oA=A;oB=vec4(sat01(.5-s.x*.4),sat01(.5-s.y*.4),sat01(.5+H*160.),X);}`;
const TisPic = {
  t: null,
  // painted once. On the lighter tiers at half the size: nobody sees them from nearer than the camera goes
  paint() {
    if (this.t) return this.t;
    const N = [96, 128, 256][R.q],
      n = Object.keys(TIS_STUFF).length,
      T = (this.t = texture({ w: N, h: N, d: n * 2, target: gl.TEXTURE_2D_ARRAY, ifmt: gl.RGBA8, levels: floor(Math.log2(N)) + 1, wrap: gl.REPEAT, aniso: R.q ? 4 : 2 })),
      f = gl.createFramebuffer(),
      F = gl.FRAMEBUFFER,
      C = [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1],
      on = [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE].filter(k => gl.isEnabled(k)),
      p = new Program('tispic', FSV, '#define PI 3.14159265\n#define TAU 6.2831853\n' + FS_TISPIC);
    for (const k of on) gl.disable(k);
    gl.bindFramebuffer(F, f);
    gl.viewport(0, 0, N, N);
    p.use().set('uN', N);
    for (let k = 0; k < n; k++) {
      gl.framebufferTextureLayer(F, C[0], T.t, 0, k * 2);
      gl.framebufferTextureLayer(F, C[1], T.t, 0, k * 2 + 1);
      gl.drawBuffers(C);
      p.set('uK', k);
      fsTri();
    }
    gl.bindFramebuffer(F, null);
    gl.deleteFramebuffer(f);
    for (const k of on) gl.enable(k);
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, T.t);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.deleteProgram(p.p);
    Program.cur = null;
    return T;
  },
};
