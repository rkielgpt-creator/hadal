// ───────────────────────── how a wound looks. These pieces are set into the main shader, inside #ifdef WND (shaders.js) ─────────────────────────
// A wound is a hole carved into the body in its bind pose. Its shape is the one a Wound describes (wounds.js): a line through eight places, a depth at
// each, a lean, and lips drawn apart to both sides. The eye's ray is walked down into that hole in steps (wIn says how far a point is from the wall), so
// walls, floor, overhang and layers lie where they really would, and two holes that meet are one hole. Bones are the pieces the Skeleton laid under it:
// the ray meets each as a rounded rod, and where the hole runs into one the cut face shows what it is made of.
// Table (GoreTable): one line per body, WOUND_T texels per wound (Wound.write says which is which); the lines after GORE_LINES describe materials.
const WOUND_T = 44, // texels of a body's line that one wound takes: 20 for itself, then three for each bone under it
  WOUND_BONES = 8;
const GORE_LINES = 64; // lines of the table that belong to bodies and pieces. The next says what each detail layer is made of; under it the materials
const GORE_L = n => LAYERS.indexOf(n) + '.'; // a detail layer by name, as the shader writes it
const GORE_WHITE = `// Red has nothing to live on in the light of the deep: it would lie on a body and on the stones as black. So blood and open flesh take a part of the sea's light as white, as the
// cut faces (scW), what hangs from them (tnt) and the marks on walls (nt) do. wW: how large a part, here
float wW=0.;
vec3 wLt(vec3 c){return mix(c,dot(c,vec3(.30,.50,.20))*vec3(1.18,.98,.92),wW);}
`;
const GORE = {
  // vertex: a_wd = push along the normal, change of normal. a_wp = paint: fresh fluid, dried, ruin, scorch
  vd: `
#ifdef WND
#define WT ${WOUND_T}
layout(location=10) in vec4 a_wd;layout(location=11) in vec4 a_wp;uniform highp sampler2D uGT;uniform int uGR;uniform int uGN;uniform vec4 uGS;uniform vec4 uGJ;
out vec4 vWb;out vec4 vWp;out vec3 vWn;flat out uint vWm;
#endif`,
  v: `
#ifdef WND
 vWb=vec4(b,a_wd.x*.16);vWp=a_wp;vWn=n;uint wm=0u;for(int i=0;i<uGN;i++){vec4 c=texelFetch(uGT,ivec2(i*WT,uGR),0);vec3 d=b-c.xyz;if(dot(d,d)<c.w*c.w)wm|=1u<<uint(i);}vWm=wm;
 b+=n*vWb.w;n=normalize(n+a_wd.yzw*2.);
 // a blow runs out through soft matter as a wave (uGS: where, how long ago; uGJ: which way, how far). Metal and bone do not follow
 if(uGJ.w>0.){float l=distance(b,uGS.xyz),q=uGS.w*3.4-l;if(q>0.)b+=(uGJ.xyz+n*.6)*uGJ.w*(1.-a_mat.g)*exp(-l*4.5-uGS.w*7.5)*sin(q*21.)*min(1.,q*14.);}
#endif`,
  fd: `
#ifdef WND
#define WT ${WOUND_T}
// WRUNS: how many runs of blood come out of one. How many steps the ray takes down into a hole, how often the place it stopped is halved, and how many steps look back towards the light
#if defined(HQ)
#define WSTEP 22
#define WRUNS 6
#define WREF 4
#define WSHAD 6
#elif defined(GLOW)
#define WSTEP 14
#define WRUNS 5
#define WREF 3
#define WSHAD 4
#else
#define WSTEP 9
#define WRUNS 3
#define WREF 3
#define WSHAD 0
#endif
in vec4 vWb;in vec4 vWp;in vec3 vWn;flat in uint vWm;uniform highp sampler2D uGT;uniform int uGR;uniform vec4 uGB;uniform vec4 uGC;uniform int uGN;uniform float uGE;uniform int uGV;
vec4 gt(int r,int i){return texelFetch(uGT,ivec2(i,r),0);}
${GORE_WHITE}#define LT(c) wLt(c)
// coarse and fine noise about zero, softened where the picture is too small to hold it
vec2 gn(vec2 p,float fp){float l=log2(max(fp*512.,.001));return vec2(textureLod(uCau,p,l).b,textureLod(uCau,p*2.7+.37,l+1.43).a)-.5;}
float sat01(float x){return clamp(x,0.,1.);}
// what runs in it at a place: threads of its second colour drawn out through the first
vec3 gblood(vec2 p,float fp){vec4 c2=gt(int(uGC.w),7);vec2 z=gn(p*2.3,fp*2.3);float k=smoothstep(-.20,.02,z.x+z.y*.55+(c2.w-1.)*.25)*(.72+.5*z.y);return mix(uGB.rgb,c2.rgb,sat01(k)*step(.01,c2.w));}
float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// what glows with heat t: dull red, orange, straw
vec3 ghot(float t){t=sat01(t);float q=t*t;return vec3(3.4*q,1.5*q*q,.42*q*q*q*t);}
// a body that is dissolving goes from its wounds outward
float geat(){float k=0.;for(int i=0;i<uGN;i++){vec4 c=texelFetch(uGT,ivec2(i*WT,uGR),0);if(c.w<=0.)continue;float L=texelFetch(uGT,ivec2(i*WT+1,uGR),0).w;vec3 d=vWb.xyz-c.xyz;k=max(k,exp(-dot(d,d)/(L*L*2.2+.012)));}return k;}
// a detail layer laid on a wall: p in metres, sc times in a metre, fp how much of a metre one pixel covers
vec4 gdt(float l,vec2 p,float sc,float fp){return textureLod(uDet,vec3(p*sc,l),log2(max(fp*sc*float(textureSize(uDet,0).x),.001)));}
// What runs out of a cut finds its own way down: each run wanders, thins as it goes, is highest along its two sides where it has passed, and pushes a drop before it.
// p: across the way down and down from the cut, w: how far along the cut they start, l: how far the longest has come (metres). x: how much is there, y: which side of it, -1 to 1
vec2 wRun(vec2 p,float w,float l,float s,float fp){vec2 r=vec2(0.);for(int i=0;i<WRUNS;i++){float fi=float(i),a=gh(vec2(s*9.+fi*3.7,2.)),b=gh(vec2(s*7.+fi*5.1,7.)),L=l*(i==0?1.:.08+.80*b*b);if(p.y<-.006||p.y>L+.008)continue;
 float y=max(p.y,0.),wa=smoothstep(0.,.05,y),x=p.x-(a*2.-1.)*w*(i==0?.4:.95)-(textureLod(uCau,vec2(y*1.3+a*7.,b*3.+s),1.).b-.5)*.050*wa-(textureLod(uCau,vec2(y*4.1-b*5.,a+s),0.).a-.5)*.014*wa;
 float w0=(.0013+.0030*b)*(1.-.45*y/L)*(1.+1.3*exp(-y*140.)),ww=max(w0,fp*.7),q=x/ww,e=abs(q),k=min(1.,w0/ww),bd=smoothstep(1.,.62,e)*smoothstep(L+w0,L-w0*2.,y)*k*(.52+.30*smoothstep(.35,.85,e)*smoothstep(1.,.8,e)+.25*smoothstep(.5,1.,y/L));
 vec2 h=vec2(x,(y-L)*(y>L?1.:.42))/max(w0*1.75,fp*.7);float hd=1.-dot(h,h);if(hd>0.){float t=sqrt(hd)*k;if(t>bd){bd=t;q=h.x;}}if(bd>r.x)r=vec2(bd,q);}return r;}
// ───── the shape of a wound. Wound.at, line, depth and half (wounds.js) say the same in their own words: change one, change the other
// T, fat: how thick the outer layer and the fat under it are. rel: how much the layers stand in and out of the wall. fine: where exactly each lip parted
// ar, ad: the arms of a burst wound (where each starts and which way it runs; how long, how deep, how wide)
struct WS{float L,W,D,lean,tilt,rag,end,wall,teeth,ties,ck,hole,pool,kind,T,fat,rel;vec2 fine;vec4 rim,o0,o1,d0,d1;vec4 ar[3];vec4 ad[3];};
WS wLoad(int k,float fp){WS w;vec4 a=gt(uGR,k+1),b=gt(uGR,k+2),d=gt(uGR,k+3),m=gt(uGR,k+4),e=gt(uGR,k+7),q=gt(uGR,k+16);
 w.L=a.w;w.W=max(b.w,fp*1.6*step(.004,b.w));w.D=d.x;w.lean=d.y;w.rag=d.z;w.kind=e.x;w.hole=e.y>0.?e.y:1e3;w.pool=e.w;w.rim=gt(uGR,k+15);w.end=q.x;w.wall=q.y;w.teeth=q.z;w.ties=q.w;w.tilt=gt(uGR,k+17).y;
 w.o0=gt(uGR,k+8);w.o1=gt(uGR,k+9);w.d0=gt(uGR,k+10);w.d1=gt(uGR,k+11);w.ck=1./sqrt(1.+pow(w.W/max(w.D,.001)+abs(w.lean),2.));w.T=gt(int(m.x),0).w;w.fat=gt(int(m.y),0).w;w.rel=0.;w.fine=vec2(0.);return w;}
// a smooth line through the eight places
float wAt(vec4 a,vec4 b,float u){float v[8]=float[8](a.x,a.y,a.z,a.w,b.x,b.y,b.z,b.w);float f=clamp(u*.5+.5,0.,1.)*7.,i=min(floor(f),6.),x=f-i;int k=int(i);
 float p0=v[max(k-1,0)],p1=v[k],p2=v[k+1],p3=v[min(k+2,7)];return p1+.5*x*(p2-p0+x*(2.*p0-5.*p1+4.*p2-p3+x*(3.*(p1-p2)+p3-p0)));}
// at u along it: how far to the side the cut runs, how deep it is, half the width of the opening at the skin before the lips are made uneven
vec3 wLine(in WS w,float u){float dk=clamp(wAt(w.d0,w.d1,u),0.,1.25),dp=dk;if(w.teeth>0.){float q=.5+.5*cos(u*w.teeth*PI+w.rim.y);dp*=.3+.7*q*q;}
 return vec3(wAt(w.o0,w.o1,u),dp*w.D,w.W*pow(max(1.-u*u,0.),w.end)*(.3+.7*smoothstep(0.,.45,dk)));}
// no two lips are alike: two waves along each, different on either side
float wLip(in WS w,float u,float sd){return w.rag*(.55*sin(w.rim.x*u+w.rim.y+sd*1.7)+.3*sin(w.rim.z*u+w.rim.w-sd*2.3));}
// a blunt blow bursts the skin in a star: three short arms leave the main split
void wArms(inout WS w){for(int j=0;j<3;j++){float h=fract(w.rim.y*.37+float(j)*.618),uj=(float(j)-1.)*.5+(h-.5)*.3,sd=(j==1?-1.:1.)*(w.rim.x>6.5?1.:-1.);vec3 l=wLine(w,uj);
 w.ar[j]=vec4(l.x+sd*l.z*.5,uj*w.L,normalize(vec2(sd,(h-.5)*1.7)));w.ad[j]=vec4(w.W*(1.5+2.*h),l.y*.75,l.z*.45,0.);}}
// how far inside the hole a point is, in metres or a little less (under 0 it is in the flesh). p: across, along, down under the skin
float wIn(in WS w,vec3 p){float e=max(p.z,0.),u=(p.y-w.tilt*e)/w.L;vec3 l=wLine(w,u);float x=p.x-l.x-w.lean*e,top=exp(-e*160.),sd=x<0.?-1.:1.,q=clamp(e/max(l.y,1e-4),0.,1.);
 float hw=l.z*(1.+top*wLip(w,u,sd))+top*(sd<0.?w.fine.x:w.fine.y)*min(1.,l.z*250.);
 // cords that the blow did not part cross the gap some way down
 if(w.ties>0.){float a=u*w.ties*.5+w.rim.w*.13,tz=l.y*(.22+.4*fract(floor(a)*.37+w.rim.y));hw*=1.-smoothstep(.11,.03,abs(fract(a)-.5))*smoothstep(tz*.55,tz,e);}
 float wl=hw*(1.-pow(q,w.wall))*(1.+.09*sin(u*w.rim.z*2.3+w.rim.w+q*3.)*sin(e*210.+w.rim.y));
 #if WSHAD>0
 // the skin's cut edge stands over a hollow, the fat under it swells into the gap in lobes, and the muscle below has drawn back
 if(w.rel>0.){float fz=(e-w.T)/max(w.fat,1e-4);wl+=min(hw*.3,.0012)*w.rel*(.5*smoothstep(.25,1.,e/max(w.T,1e-4))*smoothstep(.4,0.,fz)-smoothstep(0.,.3,fz)*smoothstep(1.1,.8,fz)*(.7+.6*sin(p.y*510.+3.*sin(p.y*197.+w.rim.w+sd)+e*380.+w.rim.y)*sin(p.y*139.+w.rim.z+sd*2.))+smoothstep(1.,1.25,fz)*(1.-q));}
 #endif
 float d=min((wl-abs(x))*w.ck,min(l.y,w.hole)-p.z);
 if(w.kind==2.)for(int j=0;j<3;j++){vec4 a=w.ar[j],b=w.ad[j];vec2 r=p.xy-a.xy-vec2(w.lean,w.tilt)*e;float al=dot(r,a.zw),s=clamp(al/b.x,0.,1.),dp=b.y*(1.-s);
  d=max(d,min((b.z*(1.-s)*(1.-pow(clamp(e/max(dp,1e-4),0.,1.),w.wall))-abs(dot(r,vec2(-a.w,a.z)))-max(-al,0.))*w.ck,dp-p.z));}
 return d;}
// how much of a light reaches a place in the hole: look back along the light (l, in the wound's own directions) until the skin
float wShade(in WS w,vec3 p,vec3 l){if(l.z>-.02)return 0.;float te=max(p.z,0.)/-l.z,r=1.;
 #if WSHAD>0
 for(int i=0;i<WSHAD;i++){float t=te*(float(i)+.6)/float(WSHAD);r=min(r,smoothstep(-.25,.55,wIn(w,p+l*t)/(.3*t+.0004)));}
 #else
 r=smoothstep(-.25,.55,wIn(w,p+l*te*.96)/(.3*te+.0004));
 #endif
 return r;}
// where a ray first meets a rounded rod, or -1
float wCap(vec3 ro,vec3 rd,vec3 pa,vec3 pb,float r){vec3 ba=pb-pa,oa=ro-pa;float baba=dot(ba,ba),bard=dot(ba,rd),baoa=dot(ba,oa),rdoa=dot(rd,oa),oaoa=dot(oa,oa),a=baba-bard*bard,b=baba*rdoa-baoa*bard,c=baba*oaoa-baoa*baoa-r*r*baba,h=b*b-a*c;
 if(h>=0.&&a>1e-9){float t=(-b-sqrt(h))/a,y=baoa+t*bard;if(y>0.&&y<baba)return t;vec3 oc=y<=0.?oa:ro-pb;b=dot(rd,oc);c=dot(oc,oc)-r*r;h=b*b-c;if(h>0.)return -b-sqrt(h);}return -1.;}
// dry stuff where it is cut, by the look of its matter (MATTER.look): x how much paler the new face is, y how strongly it is layered, z how many layers in a metre, w how stringy
const vec4 WSA[15]=vec4[15](vec4(1.,0.,0.,0.),vec4(1.5,0.,0.,.7),vec4(1.6,.15,1500.,.3),vec4(1.5,0.,0.,.9),vec4(1.9,0.,0.,.8),vec4(1.15,0.,0.,.25),vec4(1.,0.,0.,0.),vec4(1.25,.5,2500.,0.),vec4(1.2,0.,0.,.2),vec4(1.5,.15,700.,0.),vec4(1.3,.35,5000.,0.),vec4(1.3,0.,0.,.6),vec4(.9,0.,0.,0.),vec4(.8,.4,900.,0.),vec4(1.05,.55,5200.,0.));
// x rough, y wet shine, z how far light goes in, w how strong its grain stands
const vec4 WSB[15]=vec4[15](vec4(.4,.3,.5,1.),vec4(.95,0.,.2,1.2),vec4(.8,0.,.1,.8),vec4(.9,0.,0.,1.8),vec4(.75,0.,.1,1.7),vec4(.3,.4,1.,.7),vec4(.1,1.,0.,.8),vec4(.3,.3,.1,1.3),vec4(.5,.1,.2,1.6),vec4(.9,0.,0.,2.),vec4(.05,1.,.3,.6),vec4(.5,0.,0.,.35),vec4(.5,0.,0.,2.),vec4(1.,0.,0.,1.),vec4(.95,0.,.15,1.5));
#endif`,
  f: `
#ifdef WND
 vec3 wEm=vec3(0.),wSh=vec3(1.),wPx=dFdx(vWb.xyz),wPy=dFdy(vWb.xyz);float wCoat=-1.,wCn=0.,wLay=0.,wfp=max(length(wPx),length(wPy)),wFar=smoothstep(.0007,.0032,wfp),wRaw=0.; // wFar: how far off it is, 0 from close by, 1 where a point of the picture covers three millimetres of it. wRaw: how raw and wet it is
 if(vWm!=0u||dot(vWp,vec4(1.))>.004){
  vec3 Vb=normalize(V*vR),nb=n0,Nb=normalize(N*vR),nO=normalize(vWn);vec2 pu=w.x>.5?vWb.zy:w.y>.5?vWb.xz:vWb.xy;vec2 pn=gn(pu*3.1,wfp*3.1);int ri=int(uGC.w);
  // i9: how the inside is built. mk: what this very place is made of (the look of its matter, alive or not, metal or not)
  vec4 i9=gt(ri,9),mk=gt(${GORE_LINES},int(layer));
  // what was done long ago
  float ru=vWp.z*1.5+pn.x*.9+pn.y*.35;float ruk=smoothstep(.50,.60,ru)*step(.02,vWp.z);
  if(ruk>0.){vec4 a0=gt(ri,0),a1=gt(ri,1),a2=gt(ri,2);float z=smoothstep(.55,1.25,ru);vec3 rc=mix(a0.rgb,mix(a1.rgb,a2.rgb,smoothstep(.45,1.,z)),smoothstep(.0,.35,z))*(.55+.6*dt.b)*.6;alb=mix(alb,rc,ruk);rough=mix(rough,.34,ruk);metal*=1.-ruk;ao*=mix(1.,.72,ruk);
   Nb=normalize(Nb+ruk*vec3(pn.x,pn.y,-pn.x)*.55);}
  // the wounds themselves: find the two this place lies deepest in, and gather lips, bruises and runs from all of them
  // a light of its own (INSIDE.own): it shines out of the open wound, through the thin skin round it and out of the cracks in what is hard. ov: how unsteady, how fast, how far it reaches
  vec4 ow=gt(ri,11),ov=gt(ri,12);float wBt=1.,wGl=0.;if(ow.w>0.)wBt=max(.1,1.+ov.x*2.*(textureLod(uCau,vec2(uT*ov.y,float(uGR)*.37),0.).b-.5));
  float hotk=i9.z,rT=0.,e0=-vWb.w,vz=max(dot(Vb,nO),.06),b1=-1.,b2=-1.,lip=0.,br=0.,hf=0.,dkf=0.,edg=0.,crk=0.,col_=0.,red=0.;int k1=-1,k2=-1;WS S1,S2;vec3 p1=vec3(0.),p2=vec3(0.),r1=vec3(0.),r2=vec3(0.),ln=vec3(0.),lipc=vec3(0.),fN=vec3(0.);uint m=vWm;
  for(int i=0;i<16;i++){if(m==0u)break;bool on=(m&1u)==1u;m>>=1u;if(!on)continue;int k=i*WT;
   vec4 c=gt(uGR,k),t=gt(uGR,k+1),n=gt(uGR,k+2),d=gt(uGR,k+3),e=gt(uGR,k+4),g=gt(uGR,k+5),f=gt(uGR,k+6);WS S=wLoad(k,wfp);vec4 o1=gt(int(e.x),1);if(o1.z==0.&&mk.z>.5)continue; // (a cut in flesh is none in the plate beside it)
   vec3 q=vWb.xyz-c.xyz,s=cross(n.xyz,t.xyz);float x=dot(q,s),y=dot(q,t.xyz),u=y/S.L,fc=dot(nO,n.xyz);vec2 z=gn(vec2(y*3.2+e.z*7.3,e.z*3.1+x*1.3),wfp*3.2);
   // where exactly it parted: skin along its own small relief; cloth and rope thread by thread, each a different length
   float fi=o1.z==0.?(dt.b-.5)*.0006+z.y*.0016+z.x*.0011:(dt.b-.5)*.0022+z.y*.0012;if(o1.z==1.||o1.z==3.){float th=floor(y*(o1.z==1.?700.:190.));S.fine=-(o1.z==1.?.004:.007)*vec2(gh(vec2(th,e.z)),gh(vec2(th,e.z+3.)))+fi;}else S.fine=vec2(fi);
   S.rel=i9.x<2.5?1.:i9.x==13.?.5:0.;if(o1.z==0.)S.T=.0024;
   vec3 l=wLine(S,u);float xr=x-l.x,sd=xr<0.?-1.:1.,hw=l.z*(1.+wLip(S,u,sd))+(sd<0.?S.fine.x:S.fine.y)*min(1.,l.z*250.),ox=max(abs(xr)-hw,0.),oy=max(abs(u)-1.,0.)*S.L;
   float sI=min(hw-abs(xr),(fc-.15)*.04),de=length(vec2(ox,oy))+max(.15-fc,0.);vec3 go=normalize(s*sd*(ox+1e-5)+t.xyz*sign(u)*oy);
   if(S.kind==2.){wArms(S);float a=wIn(S,vec3(x,y,0.));sI=max(sI,a);de=min(de,max(-a/S.ck,0.));}
   if(sI>b1){b2=b1;k2=k1;S2=S1;p2=p1;r2=r1;b1=sI;k1=k;S1=S;p1=vec3(x,y,e0);r1=vec3(-dot(Vb,s),-dot(Vb,t.xyz),vz);}
   else if(sI>b2){b2=sI;k2=k;S2=S;p2=vec3(x,y,e0);r2=vec3(-dot(Vb,s),-dot(Vb,t.xyz),vz);}
   // the lips stand up, and are red and sore close to the edge
   float lw=S.W*.45+.007,cl=(de-.38*lw)/(.62*lw),bp=d.w*exp(-cl*cl);lip=max(lip,bp/max(d.w,1e-4)*step(1e-4,d.w));ln+=go*(2.*cl/(.62*lw))*bp;red=max(red,exp(-de/(.004+S.W*.3))*sat01(fc*3.));if(ow.w>0.&&S.D>S.T)wGl=max(wGl,exp(-de/(ov.z+S.W*.6))*sat01(fc*2.5+.3)*(1.-.7*f.z));
   // the bruise comes up in patches, and spreads as the minutes pass
   float sp=gt(uGR,k+14).w;br=max(br,f.w*exp(-de*de/((S.W*S.W*3.5+.0016)*(1.+3.*sp)))*(.5+1.2*smoothstep(-.25,.3,pn.x+z.x*.5)));
   float ew=.0026+wfp*.6,ed=smoothstep(ew*2.4,ew*.3,de)*step(sI,0.)*sat01(.55+z.y*1.6);if(ed>edg){edg=ed;lipc=gt(int(e.x),0).rgb;}
   // a collar where the thing that made it scraped the skin going in: wide round a blunt blow, a stab or a bite, thin round a clean cut
   col_=max(col_,exp(-de/(.0018+.0016*S.kind))*step(sI,0.)*(S.kind>.5?1.:.4)*sat01(.6+z.y*1.5+z.x));
   if(o1.w>0.){ // brittle things craze: jagged lines running out from the blow
    float an=atan(x,y+S.L*.3*sign(y))/TAU*9.+e.z*13.,rd=length(vec2(x,y*.6));vec2 zz=gn(vec2(rd*5.+floor(an)*3.7,e.z*9.),wfp*5.);an+=zz.x*.9+zz.y*.35;float j=floor(an),ll=S.W*1.5+o1.w*(.35+.9*gh(vec2(j,e.z*17.)));float fw=abs(fract(an)-.5)*TAU/9.*rd;
    float ck=smoothstep(.0012+wfp*.8,.0,fw-.0016*smoothstep(ll,.0,rd))*smoothstep(ll,ll*.8,rd);float ring=smoothstep(.0011+wfp*.8,.0,abs(rd-ll*(.45+.12*gh(vec2(j,3.))))-.0005)*step(.45,gh(vec2(j,7.)));crk=max(crk,max(ck,ring*step(rd,ll))*step(sI,0.));}
   // what runs out goes downhill: round trickles that start all along the cut and give out at different lengths, each with a drop at its end
   if(g.w>.004){vec3 lt=normalize(cross(g.xyz,n.xyz)+1e-5);float a=dot(q,g.xyz),bq=dot(q,lt),tl=dot(t.xyz,lt),tg=dot(t.xyz,g.xyz);float ys=clamp(bq/(abs(tl)<.15?(tl<0.?-.15:.15):tl),-S.L*.92,S.L*.92),da=a-ys*tg,ov=abs(bq-ys*tl);
    vec2 rn=wRun(vec2(bq,da),S.L*.9*abs(tl)+.002,g.w,e.z,wfp);float st=rn.x*smoothstep(.03,.006,ov);fN+=lt*rn.y*st*.9;
    float dn_=dot(go,g.xyz),ds_=de*(1.6-1.15*dn_)*(1.-.35*dot(go,t.xyz)),mr=.010+.42*S.W;float sm=sat01((exp(-ds_/mr)*(.35+.6*f.y)+z.y*.55+z.x*.35-.42)*3.5);
    // what the edge flung as it went: many small drops and few large ones, drawn out the way it went
    float sp_=0.;for(int j=0;j<2;j++){float m=j==0?62.:135.;vec2 sq=vec2(y*(j==0?.5:.75),x)*m+vec2(z.y,z.x)*.7+e.z*19.+float(j)*7.3,si=floor(sq);float h1=gh(si),R=.06+.40*h1*h1*h1*h1;vec2 o_=(vec2(gh(si+3.),gh(si+7.))-.5)*(1.-2.*R);
     sp_=max(sp_,smoothstep(R+wfp*m*.5+.02,R-wfp*m*.5-.04,length(fract(sq)-.5-o_))*step(gh(si+11.),exp(-ds_/(mr*(j==0?2.4:3.6)))*.9*f.y));}
    float hq=max(st,max(sm,sp_*.7)*step(.05,f.y))*smoothstep(-.1,.25,fc);if(hq>hf){hf=hq;dkf=f.z;rT=1.-f.z;}}
  }
  // between the lips of one that has been built (wounds_gash.js) there is no skin: one looks into it
  if(uGV!=0){if(b1>0.&&((uGV>>(k1/WT))&1)==1||b2>0.&&((uGV>>(k2/WT))&1)==1)discard;if(k1>=0&&((uGV>>(k1/WT))&1)==1)b1=-1.;}
  // a bruise is livid in the middle and yellow-green at its margin
  alb*=mix(vec3(1.),mix(vec3(.88,.9,.6),uGC.rgb,smoothstep(.15,.5,br)),sat01(br*1.3));
  if(mk.y>.5)alb=mix(alb,alb*vec3(1.12,.62,.58),red*.5);
  if(col_>0.){vec3 raw=mk.y>.5?mix(alb*vec3(.5,.28,.26),uGB.rgb*.5,.3*gt(ri,5).y):alb*WSA[int(clamp(mk.x,0.,14.))].x;alb=mix(alb,raw,sat01(col_)*.75);rough=mix(rough,mk.z>.5?rough*.6:.72,sat01(col_));}
  if(crk>0.){alb*=1.-.85*crk;ao*=1.-.6*crk;rough=mix(rough,.8,crk);}
  Nb=normalize(Nb+ln);
  if(edg>0.){alb=mix(alb,lipc,edg*.6);rough=mix(rough,.35,edg);}
  // what lies on the skin: th, how thick (near 1 it hides what is under it); dk, how far it has dried. Thin dries first, so it sets from its edges in
  float tf=sat01((vWp.x*1.5+(.5-dt.b)*.35+pn.y*.7+pn.x*.4-.40)*2.4)*step(.02,vWp.x),td=sat01((vWp.y*1.4+(.5-dt.b)*.4+pn.y*.8+pn.x*.3-.38)*2.4)*step(.02,vWp.y);
  float th=max(max(tf,hf),td*.7),dk=th>0.?sat01(max(td*.7,hf*dkf)/th*1.9-th*.8*(1.-td)):0.;
  // what is molten lies on the skin as metal does: bright where it has just come out, then a skin forms on it in islands, and then it is what it will be (its second colour)
  if(hotk>0.){float lay=th;if(lay>0.){vec3 c2=gt(ri,7).rgb;float mt=smoothstep(.1,.3,c2.r),hn=pn.x*.9+pn.y*.7,T=max(tf*smoothstep(.1,.9,vWp.x),hf*rT)*(1.+.5*hn),bare=smoothstep(.42,.75,T*.9+hn*.8),q=T*lay*mix(smoothstep(.62,.16,dt.b)*.4+smoothstep(.10,.0,abs(hn))*.6,1.,bare);
   wLay=lay;alb=mix(alb,c2*(1.+mt)*(.85+hn),lay);metal=mix(metal,mt,lay);rough=mix(rough,mix(.85,.34+.5*pn.y,mt),lay);Nb=normalize(mix(Nb,nb+vec3(pn.x,pn.y,pn.x)*.4,lay*.92));wEm+=vec3(1.5,.10,.008)*q+vec3(2.,.6,.065)*q*q*q;wCoat=lay*.2;}}
  else if(th>0.){vec2 op=gt(ri,5).yz;vec3 bl=mix(gblood(pu+pn*.02,wfp),uGB.rgb*1.15,.3+.6*wFar);float body=smoothstep(.2,.5,th)*op.x,film=smoothstep(0.,.2,th)*(1.-body)*op.x,wv=smoothstep(.05,.35,th),wn=1.-dk,rd_=step(.01,bl.r-bl.b);
   // thin, it only stains; thicker, it is itself, and darker the thicker; a darker line where it ends
   alb=mix(alb,alb*mix(vec3(1.),uGB.rgb/max(max(uGB.r,uGB.g),max(uGB.b,1e-4)),.85)*.72,film);
   alb=mix(alb,mix(bl*mix(1.9,1.05,smoothstep(.45,1.,th)),bl*.5+vec3(.012,.004,.003)*rd_,dk)*(.85+.3*dt.b*(1.-th)),body);alb*=1.-.4*op.x*exp(-pow((th-.27)/.07,2.))*(.2+.8*dk);
   // wet, it levels the small relief under it and takes a hard little light; a trickle is round across
   rough=mix(rough,mix(op.y,.66,dk),wv);metal*=1.-body;Nb=normalize(mix(Nb,nb+vec3(pn.x,pn.y,pn.x)*.1,smoothstep(.3,.8,th)*wn*.8)+fN*wn*(1.-wFar));wCoat=wv*(1.-.85*dk);wEm+=bl*body*wn*uGB.w;wW=.72*rd_*max(body,film*.6);}
  // fire: each stuff burns its own way. bn: how badly here
  float bn=vWp.w>.02?sat01(vWp.w*1.5+pn.x*.7+pn.y*.4-.1):0.;
  if(bn>0.){
   if(mk.z>.5){ // metal only tempers: straw, brown, purple, blue, and at last grey scale
    vec3 tc=bn<.3?mix(vec3(1.),vec3(1.,.8,.4),bn/.3):bn<.5?mix(vec3(1.,.8,.4),vec3(.6,.3,.5),(bn-.3)/.2):bn<.75?mix(vec3(.6,.3,.5),vec3(.3,.45,.9),(bn-.5)/.25):mix(vec3(.3,.45,.9),vec3(.45),(bn-.75)/.25);alb*=tc;rough=mix(rough,min(rough+.3,1.),smoothstep(.7,1.,bn));}
   else if(mk.x==5.){ // wax melts: it runs smooth and bright
    alb*=mix(1.,.7,bn);rough=mix(rough,.08,bn);Nb=normalize(mix(Nb,nb,bn*.9));wCoat=max(wCoat,bn);}
   else{float ch=smoothstep(.45,.8,bn);
    if(mk.y>.5){ // living skin goes red, blisters, splits and peels, and only then turns to leather
     alb=mix(alb,alb*vec3(1.2,.6,.55),smoothstep(.02,.3,bn)*(1.-ch));
     vec4 bb=gdt(${GORE_L('REEF')},pu,45.,wfp);float bz=smoothstep(.25,.45,bn)*smoothstep(.7,.5,bn)*smoothstep(.45,.75,bb.b);alb=mix(alb,vec3(.8,.7,.6),bz*.5);rough=mix(rough,.12,bz);wCoat=max(wCoat,bz);Nb=normalize(Nb+vec3(bb.xy*2.-1.,0.)*bz);
     vec4 pe=gdt(${GORE_L('OILSKIN')},pu,30.,wfp);float pz=smoothstep(.4,.6,bn)*smoothstep(.85,.65,bn)*smoothstep(.5,.62,pe.b);alb=mix(alb,mix(vec3(.5,.1,.08),vec3(.75,.68,.6),smoothstep(.62,.7,pe.b)),pz*.8);}
    // cloth and rope singe brown before they go black
    else if(mk.x==1.||mk.x==3.)alb=mix(alb,alb*vec3(.45,.3,.2),smoothstep(.05,.45,bn));
    // char: black, cracked fine, or in blocks if it is wood; ash greys its ridges, and for a few seconds a few thin cracks glow
    float cz=mk.x==4.?gdt(${GORE_L('STONE')},pu,22.,wfp).b:gdt(${GORE_L('SLAG')},pu,34.,wfp).b;vec3 cb=vec3(.012,.010,.009)*(.5+1.2*cz);cb=mix(cb,vec3(.2,.19,.18),smoothstep(.6,.9,cz+pn.y*.5)*smoothstep(.7,1.,bn)*.6);
    alb=mix(alb,cb,ch*.95);rough=mix(rough,.9,ch);metal*=1.-ch;wCoat*=1.-ch;
    if(uGE>0.)wEm+=ghot(uGE*1.1)*smoothstep(.3,.12,cz)*step(.2,pn.x+pn.y)*ch;}}
  if(ow.w>0.)wEm+=ow.rgb*ow.w*wBt*(wGl*wGl*(mk.z>.5?.0:.15+.85*smoothstep(.7,.2,dt.b))*.6+crk);
  if(b1>-wfp*.6){ // down inside: walk the eye's ray into the hole until it meets a wall
   bool two=k2>=0&&b2>-.02;float tau=0.,tq=0.,dq=0.,in_=smoothstep(-wfp*.6,wfp*.6,b1);wEm*=1.-in_;
   for(int i=0;i<WSTEP;i++){dq=wIn(S1,p1+r1*tau);if(two)dq=max(dq,wIn(S2,p2+r2*tau));if(dq<wfp*.12)break;tq=tau;tau+=max(dq*.9,wfp*.25);}
   for(int i=0;i<WREF;i++){float tm=.5*(tq+tau),dm=wIn(S1,p1+r1*tm);if(two)dm=max(dm,wIn(S2,p2+r2*tm));if(dm>0.)tq=tm;else tau=tm;}
   if(two&&wIn(S2,p2+r2*tau)>wIn(S1,p1+r1*tau)){S1=S2;p1=p2;r1=r2;k1=k2;}
   int k=k1;vec4 c=gt(uGR,k),t=gt(uGR,k+1),n=gt(uGR,k+2),e=gt(uGR,k+4),g=gt(uGR,k+5),f=gt(uGR,k+6);vec3 s=cross(n.xyz,t.xyz),p=p1+r1*tau;
   // which way the wall faces there
   float hh=max(wfp*.6,.0004),d0=wIn(S1,p);vec3 gr=vec3(wIn(S1,p+vec3(hh,0.,0.)),wIn(S1,p+vec3(0.,hh,0.)),wIn(S1,p+vec3(0.,0.,hh)))-d0;vec3 Nw=normalize(s*gr.x+t.xyz*gr.y-nO*gr.z+nO*1e-7);
   // the bones under it: does the ray meet one before the wall, or does the wall run through one?
   int nB=int(gt(uGR,k+17).x),bj=-1;float tb=1e3,rho=1.,brr=.01;bool bs=false;vec3 X0=vWb.xyz+nO*vWb.w,Xh=X0-Vb*tau,bax=vec3(0.,1.,0.);
   for(int j=0;j<nB;j++){vec4 A=gt(uGR,k+20+j*3),B=gt(uGR,k+21+j*3);vec3 ba=B.xyz-A.xyz;float bb=dot(ba,ba),hx=clamp(dot(Xh-A.xyz,ba)/bb,0.,1.),r=mix(A.w,B.w,hx),tc=wCap(X0,-Vb,A.xyz,B.xyz,r);
    if(tc>0.&&tc<tau+.003&&tc<tb){tb=tc;bj=j;bs=true;vec3 X=X0-Vb*tc;Nw=normalize(X-A.xyz-ba*clamp(dot(X-A.xyz,ba)/bb,0.,1.));rho=1.;bax=ba;brr=r;}
    else if(!bs){float ds_=length(Xh-A.xyz-ba*hx)/r;if(ds_<rho){rho=ds_;bj=j;bax=ba;brr=r;}}}
   if(bs){tau=tb;p=p1+r1*tau;Xh=X0-Vb*tau;}
   // what has run into it stands level in the low part: the ray may meet that surface first
   vec3 gw=vec3(dot(g.xyz,s),dot(g.xyz,t.xyz),-dot(g.xyz,n.xyz)),pv=p;float pth=0.;bool pl=false;
   if(S1.pool<1e2){float h0=dot(gw,p1),h1=dot(gw,p);if(h1>S1.pool){float tw=h0>=S1.pool?0.:tau*(S1.pool-h0)/(h1-h0);pth=tau-tw;pl=true;pv=p1+r1*tw;}}
   int ro=int(e.x);vec4 o0=gt(ro,0),o1=gt(ro,1),o2=gt(ro,2),o3=gt(ro,3),i0=gt(ri,0),i1=gt(ri,1),i2=gt(ri,2),i3=gt(ri,3),i4=gt(ri,4),i5=gt(ri,5);
   float pz=max(p.z,0.),u=(p.y-S1.tilt*pz)/S1.L;vec3 l=wLine(S1,u);float xr=p.x-l.x-S1.lean*pz,sd=xr<0.?-1.:1.,df=sat01(pz/max(min(l.y,S1.hole),1e-4)),il=i9.x;
   vec2 P=vec2(sd*(abs(xr)+pz),p.y)+e.z*3.;vec3 Xr=Xh-c.xyz,gv=normalize(gt(uGR,k+14).xyz+1e-5),T1=normalize(cross(Nw,t.xyz)+1e-4*s),T2=cross(Nw,T1);
   float zz=pz*(1.+.3*pn.y)+pn.x*.0012,cr=.5,cm=0.,cs=.4,cc=0.,sub=-1.,tl=0.,ts=8.,sec=0.,hb=.5;vec3 ca=vec3(0.),base=vec3(0.),bum=vec3(0.);bool gone=!bs&&p.z>S1.hole-.0006;float To=o1.z==0.?.0024:o0.w;
   if(bj>=0&&(bs||rho<1.)){ // a bone: its own skin where the ray meets it from outside, its cut face where the hole runs through it
    int rb=int(gt(uGR,k+22+bj*3).y);vec4 q0=gt(rb,0),q1=gt(rb,1),q2=gt(rb,2),q3=gt(rb,3);sub=max(q1.z,1.);base=q0.rgb;tl=q2.w;ts=q3.w;sec=bs?0.:1.;gv=normalize(bax);gone=false;}
   else if(gone||il==4.&&zz>=To){gone=true;}
   else if(zz<To){
    if(o1.z==0.){ // living skin, cut through: the thin dark outside of it, then the pale hide, clean, bleeding from many small points
     float q=zz/To;vec4 dd=gdt(o2.w,P,o3.w*2.,wfp);hb=dd.b;ca=mix(alb*.8,mix(vec3(.84,.66,.58),o0.rgb*1.25,.35),smoothstep(.1,.32,q))*(.75+.5*dd.b);cr=.40;cs=.7;cc=.35;
     vec2 sb=gn(vec2(p.y*17.+e.z,zz*40.),wfp*17.);ca=mix(ca,ca*vec3(.86,.34,.28),i5.y*sat01(.55+sb.x*2.));ca=mix(ca,uGB.rgb*1.5,f.y*(1.-f.z)*smoothstep(-.05,.18,sb.y+sb.x*.6)*.85*i5.y);}
    else{sub=o1.z;base=o0.rgb;tl=o2.w;ts=o3.w;}}
   else if(il>=5.&&il<=11.){float dz=zz-To;sub=il==5.?4.:il==6.?3.:il==7.?5.:il==8.?8.:il==9.?9.:il==10.?12.:13.;sec=1.;base=mix(i0.rgb,mix(i1.rgb,i2.rgb,smoothstep(i2.w*.75,i2.w*1.1,dz)),smoothstep(i0.w*.7,i0.w*1.15,dz));tl=i3.w;ts=i4.w;}
   else{ // flesh, layer under layer
    float dz=zz-To,fz=dz/max(i0.w,1e-4),fi=i5.w;
    // fat stands in lobes, each in its own thin skin
    vec4 dg=gdt(${GORE_L('FLESH')},P,38.,wfp);vec2 g1=gn(P*70.,wfp*70.),g2=gn(P*16.+e.z*5.,wfp*16.);float lb=smoothstep(-.16,.12,g1.x+.5*g1.y);vec3 cf=i0.rgb*mix(vec3(.60,.33,.26),vec3(1.05,.93,.82),lb)*(.8+.35*dg.b);cf=mix(cf,cf*vec3(.90,.36,.29),i5.y*sat01(.40+g2.x*2.4));
    // muscle lies in bundles along the limb: cut along them it shows their length, cut across them their ends
    float ac=smoothstep(.45,.8,abs(dot(Nw,gv)));vec3 fa=normalize(cross(gv,Nw)+1e-4*s),a1=normalize(cross(gv,n.xyz)+1e-4*s);float fu=dot(Xr,gv),fv=dot(Xr,fa);
    vec2 st=gn(vec2(fu*2.2+e.z*3.,fv*30.),wfp*30.);float sk=smoothstep(-.17,.17,st.x+.5*st.y);vec4 dm=gdt(${GORE_L('FLESH')},vec2(fv,fu*.5)+e.z,i4.w*1.6,wfp);float sl=smoothstep(.6,.8,dm.b);
    // a mantle is wound in fine rings round the animal instead
    if(il==13.){sk=.5+.5*sin(fu*2600.+st.x*7.);sl=0.;ac=0.;}
    vec4 dc=gdt(${GORE_L('LEATHER')},vec2(dot(Xr,a1),dot(Xr,cross(gv,a1))),24.,wfp);
    vec3 cu=i1.rgb*mix(1.,mix((.45+.95*sk)*(.8+.4*dm.b),.5+.9*dc.b,ac),fi);cu=mix(cu,i0.rgb*.75,fi*.55*mix(sl,smoothstep(.3,.15,dc.b),ac)*(1.-df*.5));{float fg=gn(vec2(fu*5.+e.z*7.,fv*120.),wfp*120.).x;cu*=1.+fg*1.1*fi*(1.-ac);cu=mix(cu,cu*vec3(1.35,1.9,1.8)+.02,smoothstep(.10,.24,st.y+fg*.6)*.35*fi*(1.-ac));}cu=mix(cu,i2.rgb*(.8+.9*dc.b),max(smoothstep(i2.w*.75,i2.w*1.1,dz),smoothstep(.72,1.,df)*.55));
    float mu=smoothstep(.85,1.05,fz),fs=exp(-pow((fz-1.02)/.12,2.))*step(.4,fi);
    ca=mix(cf,cu,mu);ca=mix(ca,vec3(.8,.82,.86)*(.75+.5*dg.a),fs*.8);cr=mix(clamp(i4.x+(dg.a-.5)*.3*(1.-mu),.07,1.),.16,fs);cs=i4.y;cc=max(i4.z,fs);hb=mix(dg.b,dc.b,mu);
    bum=(T1*(dg.x*2.-1.)+T2*(dg.y*2.-1.))*(1.-mu)*.9+fa*(sk-.5)*1.1*fi*(1.-ac)*mu;}
   if(sub>0.){ // dry stuff: paler where it is new, layered or stringy as its kind is
    int si=int(sub);vec4 A=WSA[si],B=WSB[si];if(sub==8.&&sec<.5)tl=${GORE_L('IVORY')};vec4 dd=gdt(tl,P,ts,wfp);hb=dd.b;bool wy=sub==11.||sub==5.;
    float fb=1.,la=0.;vec3 ax=wy?t.xyz:gv,fa=normalize(cross(ax,Nw)+1e-4*s);
    if(A.w>0.){vec2 st=gn(vec2(dot(Xr,ax)*2.+e.z*3.,dot(Xr,fa)*(sub==11.?150.:45.)),wfp*45.);float sk=smoothstep(-.17,.17,st.x+.5*st.y);fb=1.-A.w*.6*(1.-sk);bum+=fa*(sk-.5)*A.w;}
    if(A.y>0.)la=A.y*(.5+.5*sin(zz*A.z+dd.b*2.5));
    ca=base*mix(1.,A.x,sec>.5||bj<0?1.:0.)*(.5+dd.b)*fb*(1.-la);cr=clamp(B.x+(dd.a-.5)*.3,.04,1.);cc=B.y;cs=B.z;bum+=(T1*(dd.x*2.-1.)+T2*(dd.y*2.-1.))*B.w*.5;
    if(sub==11.){cm=1.;cr=clamp(o2.z*.6+(1.-fb)*.3,.05,1.);}
    if(sub==8.&&bj>=0){
     // a bone cut through: the hard rind, then the sponge with the marrow in it. Whole, it wears a thin wet sheet
     if(sec>.5){float sp=smoothstep(.8,.64,rho);vec4 dm=gdt(${GORE_L('MARROW')},P,26.,wfp);ca=mix(base*1.15*(.8+.3*dd.b),mix(base*.8,vec3(.3,.03,.025),smoothstep(.6,.35,dm.b)),sp);cr=mix(.35,.6,sp);cc=.3;hb=mix(dd.b,dm.b,sp);}
     else{float pe=smoothstep(-.1,.25,gn(P*40.,wfp*40.).x+.2);ca=mix(ca,mix(base,i1.rgb,.35)*.9,pe*.6);cc=.6;cr=.3;}}
    // a branch cut through shows its rings, and the dark pith in the middle
    if(sub==4.&&bj>=0&&sec>.5)ca*=(.75+.25*sin(rho*brr*1500.+dd.b*3.))*smoothstep(.04,.16,rho);}
   Nw=normalize(Nw+bum);
   if(gone){ // through into the hollow behind: dark, and what lies in there a little way off
    vec4 og=gt(ri,10);vec2 zq=gn((p.xy+r1.xy*(.02/max(r1.z,.2)))*1.9+e.z*9.,wfp*2.);float lump=smoothstep(-.25,.3,zq.x+zq.y*.6);
    ca=il==4.?vec3(.004):og.rgb*(.25+.75*lump)*.5;if(ow.w>0.)wEm+=ow.rgb*wBt*(.35+1.5*lump);cr=il==4.?.9:.22;cs=il==4.?0.:.6;cc=il==4.?0.:.8;cm=0.;Nw=normalize(mix(nO,Nw,.2)+s*zq.x*1.2+t.xyz*zq.y*1.2);df=1.;}
   // roe: packed in the depth of it, each with a dark eye
   float rd=i5.x;if(rd>0.&&sub<0.&&!gone&&zz>To+i0.w&&df>.25){vec2 q=P/.0042+e.z*40.,id=floor(q),fr=fract(q)-.5;float h=gh(id),h2=gh(id+9.7);vec2 of=vec2(h-.5,h2-.5)*.3;float rr=.3+.1*h2,ds_=length(fr-of)/rr;
    if(ds_<1.&&h<rd*3.*smoothstep(.05,.3,gn(P*4.+e.z*3.,wfp*4.).x+df*.25)){vec2 w2=(fr-of)/rr;vec3 sn=vec3(w2,sqrt(1.-ds_*ds_));float eye=smoothstep(.42,.28,length(w2-vec2(h2-.5,h-.4)*.6));vec4 rq=gt(ri,6);ca=mix(rq.rgb*(.45+.7*sn.z),vec3(.006,.008,.010),eye*.92);cr=.14;cs=1.;cc=1.;Nw=normalize(mix(Nw,T1*sn.x+T2*sn.y+Nw*sn.z,.9));wEm+=rq.rgb*rq.w*(1.-eye)*(.3+.7*sn.z);}}
   if(i3.w==23.)wEm+=(vec3(1.7,.16,.012)+vec3(3.4,1.4,.2)*df)*smoothstep(.75,.15,hb)*(1.-.85*f.z);
   // light down there is never even: it drifts, and gathers in the deepest of it
   if(ow.w>0.&&!gone)wEm+=ow.rgb*wBt*.42*smoothstep(.3,1.,df)*(.3+.7*hb)*(1.-.6*f.z);
   if(i3.r+i3.b>.001)wEm+=i3.rgb*df*df*(.35+.9*hb)*(1.-.6*f.z)*(.12+2.6*smoothstep(-.16,.24,gn(P*5.+uT*vec2(.011,-.017)+e.z*7.,wfp*5.).x+(df-.6)*.25));
   // what runs out films the walls, most where it gathers, and sets dark as it dries. In the low part it stands
   vec3 bl=gblood(P,wfp);float wt=f.y*(1.-.6*f.z),tr=smoothstep(-.1,.2,gn(vec2(P.y*14.+e.z,P.x*1.6),wfp*14.).x),fm=sat01(wt*(.06+.3*tr*smoothstep(.0,.5,df)+1.1*df*df*df+.75*smoothstep(.45,.9,dot(Nw,nO))))*i5.y;
   ca=mix(ca,mix(ca*mix(vec3(1.),uGB.rgb/max(max(uGB.r,uGB.g),max(uGB.b,1e-4)),.62),bl*(1.1+.8*hb),.30+.55*fm),fm*(1.-cm*.5));cr=mix(cr,i5.z,fm);cc=max(cc,fm);
   float clot=f.z*smoothstep(.05,.3,gn(P*9.+e.z*5.,wfp*9.).y+df*.4-.1)*i5.y;ca=mix(ca,bl*.22,clot*.8);cr=mix(cr,.6,clot);cc*=1.-.6*clot;
   if(pl){float op=1.-exp(-pth*520.);ca=mix(ca*.6,bl*mix(1.,.5,sat01(pth*90.)),op*i5.y);cr=mix(cr,.04,op);cc=1.;cs=mix(cs,.3,op);Nw=normalize(mix(Nw,-g.xyz,.35+.6*op));wEm+=uGB.rgb*uGB.w*op*.8;cm*=1.-op;}
   // light goes down a hole only so far, and what comes back from the walls has their colour
   float hwm=max(l.z,1e-4),open=hwm/sqrt(hwm*hwm+pz*pz*1.5),ai=mix(il<2.5?.36:.14,1.,open)*(gone?.3:1.);ca=pow(ca,vec3(1.+(il<2.5?.18:.45)*(1.-open)));
   {float ch=e.w;if(ch>0.&&cm<.5){ca=mix(ca,vec3(.013,.010,.009)*(.5+1.4*hb),ch*.9);cr=mix(cr,.88,ch);cs*=1.-ch;cc*=1.-ch;}}
   if(f.x>0.){float hv=cm>.5?.55+hb*.35:.08+.9*smoothstep(.06,.0,abs(gn(P*7.+e.z*5.,wfp*7.).x+(hb-.5)*.22));wEm+=ghot(f.x*1.25*hv+(df-.7)*.35*f.x*step(.5,cm));}
   wEm+=ca*(1.-cm)*(gone?0.:mix(.05,.30,smoothstep(1.4,4.2,dist)))*(1.-.45*f.z)*(1.-e.w);
   vec3 nc=vec3(dot(Nw,s),dot(Nw,t.xyz),-dot(Nw,nO)),ps=pv+nc*.0007,Lb=uL*vR;
   wSh.x=mix(1.,wShade(S1,ps,vec3(dot(Lb,s),dot(Lb,t.xyz),-dot(Lb,nO))),in_);
   if(uPN>0){vec3 l2=normalize(uPL[0].xyz-vP)*vR;wSh.y=mix(1.,wShade(S1,ps,vec3(dot(l2,s),dot(l2,t.xyz),-dot(l2,nO))),in_);}
   wSh.z=mix(1.,ai,in_);
   alb=mix(alb,ca,in_);rough=mix(rough,cr,in_);metal=mix(metal,cm,in_);sss=mix(sss,cs,in_);em*=1.-in_;ao=mix(ao,min(ao,1.)*ai,in_);wCoat=mix(max(wCoat,0.),cc,in_);wCn=in_;wW=mix(wW,.72,in_);
   Nb=normalize(mix(Nb,Nw,in_));
  }
  N=normalize(vR*Nb);
  wRaw=max(wCn,max(wCoat,0.));
 }
 // it has thickness: the edge of it is round
 {float lx=dFdx(wLay),ly=dFdy(wLay);if(wLay>0.){vec3 r1=cross(wPy,n0),r2=cross(n0,wPx);float dt_=dot(wPx,r1);N=normalize(N-vR*(sign(dt_)*(lx*r1+ly*r2)*.0045/max(abs(dt_),1e-9)));}}
#endif`,
  // after the shader has decided how glossy its own skin is; then with the glowing things
  fc: `
#ifdef WND
 if(wCoat>=0.){coat=mix(coat*.4,1.-.35*wFar,wCoat);fuzz*=1.-wCoat;}
#endif`,
  fe: `
#ifdef WND
 col+=wEm*(uGE<0.?1.+uGE:1.); // below nothing: the fire in it is going out
#endif
#if (defined(TERRAIN)||defined(RINGS))&&!defined(REFL)
 col+=stE;
#endif`,
  // the ground: whatever Stains has stamped into its window. Lies in the joints first, then over the stones
  gd: `
#if defined(TERRAIN)||defined(RINGS)
uniform sampler2D uStC;uniform sampler2D uStW;uniform vec4 uStR;
#ifndef REFL
${GORE_WHITE}#define LT(c) wLt(c)
#endif
#endif`,
  g: `
#if (defined(TERRAIN)||defined(RINGS))&&!defined(REFL)
 vec3 stE=vec3(0.);
 {vec2 gd=abs(vP.xz-uStR.xy);float gf=max(length(dFdx(vP.xz)),length(dFdy(vP.xz)))/uStR.z*float(textureSize(uStC,0).x);if(uStR.w>0.&&max(gd.x,gd.y)<uStR.z*.47&&Ng.y>.3){vec2 su=vP.xz/uStR.z;float deep=smoothstep(.0,-.06,vP.y);vec4 sc=textureLod(uStC,su,max(log2(max(gf,.01))-.6,deep*2.5));if(sc.a>.008){vec4 st=textureLod(uStW,su,0.);float hh=st.g*2.-1.,gs=st.r/max(st.a,.02);
  float k=smoothstep(.16,.40,sc.a+(.45-dt.b)*.6*(1.-sc.a))*mix(1.,.45,deep);vec3 c=sc.rgb/max(sc.a,.02);c*=c;float op=smoothstep(.05,.75,sc.a);alb=mix(alb*mix(1.,.55,k),c*(.65+.6*dt.b),k*op);metal*=1.-k*op;wW=.7*k*op;
  float wt=k*gs*op;rough=mix(rough,.07,wt);if(gs<.3)rough=mix(rough,.95,k*op*.8);N=normalize(mix(N,Ng,wt*.75));
  if(abs(hh)>.03){float e=1./float(textureSize(uStW,0).x);vec2 gr=vec2(textureLod(uStW,su+vec2(e,0.),0.).g-textureLod(uStW,su-vec2(e,0.),0.).g,textureLod(uStW,su+vec2(0.,e),0.).g-textureLod(uStW,su-vec2(0.,e),0.).g);N=normalize(N-vec3(gr.x,0.,gr.y)*1.7);if(hh<0.){ao*=1.+hh*.75;alb*=1.+hh*.55;}}
  // still hot: a skin forms on it, first in islands, and what is left shows between them and then only down in the cracks
  float ht=st.b/max(st.a,.02);if(ht>.01){vec2 hw=vec2(uT*.004,-uT*.003);float hn=texture(uCau,vP.xz*.9+hw).b*.65+texture(uCau,vP.xz*2.7-hw).a*.45-.55;float bare=smoothstep(.62,.80,ht+hn*.9);float hq=ht*mix(smoothstep(.62,.16,dt.b)*.55+smoothstep(.10,.0,abs(hn))*.45,1.,bare)*op;
   stE=vec3(1.5,.10,.008)*hq+vec3(3.0,.85,.09)*hq*hq*hq*(.55+hn*1.6);alb*=mix(1.,.5,bare);rough=mix(rough,.55,k*op);}}}}
#endif`,
  // what has been spilt into the water hangs in it as smoke does in air
  wd: `
uniform vec4 uBC[14];uniform vec4 uBK[14];uniform int uBN;`,
  w: `
 if(uBN>0){float bk=0.;vec3 bc=vec3(0.);float ln=texture(uCau,p*.42+uT*.006).b*1.3+texture(uCau,p*1.1-uT*.009).a*.7;for(int i=0;i<uBN;i++){vec2 q=(p-uBC[i].xy)/uBC[i].z;float r2=dot(q,q);if(r2>1.)continue;float a=clamp((1.-r2)*(1.25-r2)*ln-.18*(1.-uBC[i].w),0.,1.)*uBC[i].w;bc=mix(bc,uBK[i].rgb,a/max(bk+a,1e-3));bk+=a*(1.-bk);}
  c=mix(c,bc*(uAmbU*1.5*vis+sc3*.5+pl*3.+.015),bk*(1.-F)*.9);al=1.-(1.-al)*(1.-bk*.82);}`,
};
