// ───────────────────────── tissue: how it is drawn ─────────────────────────
// What stands out of a wound (tissue.js) is soft and must look it, so none of it is sent to the card as finished triangles. The script keeps only a few
// knots of each piece (a net of seven by six for a flap, a line of fourteen for a strand) and writes them each frame into one small picture of numbers,
// uTis. The vertices never change after the piece is made: each says where on its piece it lies, and the vertex shader lays a smooth surface through the
// knots (cubic splines, with their true slopes for the normal), gives it its thickness and its rounded edge, and stands it in the world.
// The fragment shader is the body's own (FS_MAIN) with a few lines let in before it: what a torn edge is made of, layer by layer, is decided per pixel.
const TIS_CW = 16; // the picture of knots is this many wide: a row holds a row of a flap's net, or a strand, or the frame of something stiff
const VS_TISSUE =
  GLSL_COMMON +
  `layout(location=0) in vec4 t_p;layout(location=1) in vec4 t_n;layout(location=2) in vec2 t_u;layout(location=3) in vec4 t_c;layout(location=4) in vec4 t_m;layout(location=5) in vec4 t_s;layout(location=6) in vec4 t_k;layout(location=7) in vec4 t_x;layout(location=8) in vec2 t_q;
uniform mat4 uVP;uniform vec3 uMT[48];uniform sampler2D uTis;uniform float uPx;
out vec3 vP;out vec3 vB;out vec3 vN;out vec4 vC;out vec4 vK;flat out vec3 vL;flat out vec4 vF;flat out vec3 vG;out mat3 vR;out vec4 vT;flat out vec4 vTk;out vec2 vPc;
// how much of each of the four knots round knot i a place t of the way to the next takes (w), and how fast that changes (d). Past the ends lo and hi
// the knot that is not there is the last one mirrored in the one before, so the curve runs through its end knots and leaves them straight
void tw(float t,int i,int lo,int hi,out vec4 w,out vec4 d,out ivec4 k){float s=1.-t,t2=t*t,t3=t2*t;w=vec4(s*s*s,3.*t3-6.*t2+4.,-3.*t3+3.*t2+3.*t+1.,t3)/6.;d=vec4(-s*s,3.*t2-4.*t,-3.*t2+2.*t+1.,t2)*.5;k=ivec4(i-1,i,i+1,i+2);
 if(k.x<lo){w.y+=2.*w.x;w.z-=w.x;w.x=0.;d.y+=2.*d.x;d.z-=d.x;d.x=0.;k.x=lo;}
 if(k.w>hi){w.z+=2.*w.w;w.y-=w.w;w.w=0.;d.z+=2.*d.w;d.y-=d.w;d.w=0.;k.w=hi;}}
void main(){int md=int(t_k.x+.5),row=int(t_k.z+t_k.w*256.+.5);vec3 P,n,t;float pull;vec4 q2;
 if(md==0){
  // a sheet: t_p is the place in its net of knots (across, from the root out), then how far off the middle of its thickness
  vec4 q=texelFetch(uTis,ivec2(8,row),0);q2=texelFetch(uTis,ivec2(9,row),0);int nu=int(q.x+.5),nv=int(q.y+.5);float u=t_p.x,v=t_p.y*q.z;
  int i=int(clamp(floor(u),0.,float(nu-2))),j=int(clamp(floor(v),0.,float(nv-2)));vec4 wu,du,wv,dv;ivec4 ku,kv;tw(u-float(i),i,0,nu-1,wu,du,ku);tw(v-float(j),j,0,nv-1,wv,dv,kv);
  vec4 S=vec4(0.),Su=vec4(0.),Sv=vec4(0.);
  for(int b=0;b<4;b++){vec4 r=vec4(0.),ru=vec4(0.);for(int a=0;a<4;a++){vec4 K=texelFetch(uTis,ivec2(ku[a],row+kv[b]),0);r+=wu[a]*K;ru+=du[a]*K;}S+=wv[b]*r;Su+=wv[b]*ru;Sv+=dv[b]*r;}
  vec3 c=cross(Su.xyz,Sv.xyz);float cl=length(c);vec3 N=cl>1e-12?c/cl*q.w:vec3(0.,1.,0.);
  float ul=length(Su.xyz);t=ul>1e-9?Su.xyz/ul:vec3(1.,0.,0.);vec3 bt=cross(N,t);if(dot(bt,Sv.xyz)<0.)bt=-bt;
  n=normalize(t*t_n.x+bt*t_n.y+N*t_n.z);
  // soft fat shivers when the body under it moves (q2.w, from the script), most where it hangs free
  float jg=q2.w*sin(uT*27.+t_x.x*70.+t_x.y*45.)*smoothstep(1.,3.5,v);
  P=S.xyz+N*(t_p.z*q.z+jg);pull=S.w;
 }else if(md==1){
  // a strand: t_p is how far along its knots, the angle round it, how much of its thickness (ends close to a point), and how far along it the end is drawn out
  vec4 q=texelFetch(uTis,ivec2(14,row),0);q2=texelFetch(uTis,ivec2(15,row),0);int lo=0,hi=int(q.x+.5)-1;float s=t_p.x,cut=q.y,dc=9.;
  // where it has parted each half ends at the break, in a point
  if(cut>=0.){if(s<cut+.5){hi=int(cut+.5);s=min(s,cut);dc=cut-s;}else{lo=int(cut+.5)+1;s=max(s,cut+1.);dc=s-cut-1.;}}
  vec4 C=vec4(0.),D=vec4(0.),F=vec4(0.);
  if(hi>lo){int i=int(clamp(floor(s),float(lo),float(hi-1)));vec4 w,d;ivec4 k;tw(s-float(i),i,lo,hi,w,d,k);
   for(int a=0;a<4;a++){vec4 K=texelFetch(uTis,ivec2(k[a],row),0);C+=w[a]*K;D+=d[a]*K;F+=w[a]*texelFetch(uTis,ivec2(k[a],row+1),0);}}
  else{C=texelFetch(uTis,ivec2(lo,row),0);D=vec4(0.,-1.,0.,0.);F=texelFetch(uTis,ivec2(lo,row+1),0);}
  float dl=length(D.xyz);vec3 T=dl>1e-9?D.xyz/dl:vec3(0.,-1.,0.),f=F.xyz-T*dot(F.xyz,T);float fl=length(f);f=fl>1e-5?f/fl:normalize(cross(T,vec3(.31,.2,.93)));vec3 b=cross(T,f);
  // far off a thread is drawn as wide as it must be to be seen at all (q.z)
  float r=max(C.w,distance(uEye,C.xyz)*uPx*q.z),rr=r*t_p.z*q.w*mix(.1,1.,smoothstep(0.,1.3,dc));
  vec3 rad=f*cos(t_p.y)+b*sin(t_p.y);P=C.xyz+rad*rr+T*(t_p.w*r*q.w);n=normalize(rad*t_n.x+T*t_n.y+vec3(0.,1e-6,0.));t=T;pull=F.w;
 }else{
  // something stiff: t_p is the place in its own frame, t_n the facing there; the picture holds the frame as three rows of four
  vec4 A=texelFetch(uTis,ivec2(0,row),0),B=texelFetch(uTis,ivec2(1,row),0),C=texelFetch(uTis,ivec2(2,row),0),q=texelFetch(uTis,ivec2(3,row),0);q2=texelFetch(uTis,ivec2(4,row),0);
  vec4 l=vec4(t_p.xyz*q.x,1.);P=vec3(dot(A,l),dot(B,l),dot(C,l));vec3 ln=t_n.xyz;n=normalize(vec3(dot(A.xyz,ln),dot(B.xyz,ln),dot(C.xyz,ln))+vec3(0.,1e-6,0.));t=vec3(A.x,B.x,C.x);pull=mix(q.y,q.z,t_p.w);
 }
 vec3 tt=t-n*dot(t,n);float tl=length(tt);t=tl>1e-4?tt/tl:normalize(cross(abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),n));
 vR=mat3(t,cross(n,t),n);vN=vec3(0.,0.,1.);vP=P;vB=vec3(t_u,0.);float la=floor(t_s.w*255.+.5);vL=vec3(la,1.,0.);vF=vec4(t_s.x,t_s.y*3.,t_s.z,floor(t_n.w*127.+.5));vG=uMT[int(la)];vC=t_c;vK=t_m;
 vT=t_x;vTk=vec4(t_k.y,q2.xyz);vPc=t_q;
 vec3 e=uEye-P;gl_Position=uVP*vec4(P+e*(pull/max(length(e),.3)),1.);}`;
// ───── the lines let into the body's fragment shader. vT is the place on the piece: across and along it in metres, which face (1 outside, -1 raw), and how
// far from its torn edge. vTk says what kind of thing it is and carries three numbers of its own. uTI is what the body is made of inside
const TIS_FS = `
in vec4 vT;flat in vec4 vTk;in vec2 vPc;uniform sampler2DArray uPic;uniform float uPicOn;uniform vec4 uTI[4];
vec4 tC,tK,tF;vec3 tN;
// part of every light is taken as white by what is raw and wet, as the wound and the blood take it (nt in spill.js): red stays red in green water
vec3 tisNt(vec3 c,float k){vec3 l=uLC+uAmbU+.004;return c*mix(vec3(1.),clamp(dot(l,vec3(.3,.5,.2))*vec3(1.18,.98,.92)/l,0.,3.5),k);}
void tisPre(){tC=vC;tK=vK;tF=vF;tN=vec3(0.,0.,1.);
 vec2 gx=dFdx(vT.xy),gy=dFdy(vT.xy),qx=dFdx(vPc),qy=dFdy(vPc);int kd=int(vTk.x+.5);if(kd==0)return;
 float a=vT.x,b=vT.y,sd=vT.z,e=vT.w,z=vTk.y*37.;
 float n1=textureGrad(uCau,vT.xy*19.+z,gx*19.,gy*19.).b,n2=textureGrad(uCau,vT.xy*67.+z*1.7,gx*67.,gy*67.).a;
 // the same drawn out along the piece: the grain of what was torn
 float st=textureGrad(uCau,vec2(a*43.,b*13.)+z,vec2(gx.x*43.,gx.y*13.),vec2(gy.x*43.,gy.y*13.)).b;
 vec3 fat=uTI[0].rgb,fl=uTI[1].rgb,bl=uTI[2].rgb,dp=uTI[3].rgb;float fw=uTI[0].w,gel=uTI[1].w,sw=uTI[3].w;
 if(kd==1){
  // a flap of hide
  vec3 sk=tC.rgb*tC.rgb;float rg=tC.a;
  if(uPicOn>0.){vec4 pa=textureGrad(uPic,vec3(vPc,0.),qx,qy),pb=textureGrad(uPic,vec3(vPc,1.),qx,qy);sk=pb.rgb*pb.rgb;rg=pa.w;tK.g=pb.w;}
  if(e<0.){
   // past its edge: tags of wet membrane, cut out of a fine strip
   float k=-e/.003;if(n2+n1*.5<.62+k*.5)discard;
   tC=vec4(sqrt(tisNt(mix(fl,bl,.45)*.8,.55)),.2);tK=vec4(1.,0.,0.,.6);tF=vec4(1.,0.,.55,0.);return;}
  if(sd>0.){
   // outside: the body's own skin, sore where it tore, wet with what ran over it
   float so=smoothstep(.008,0.,e)*(.35+.4*n1),wt=smoothstep(.52,.70,n1*.8+n2*.25+smoothstep(.012,0.,e)*.22);
   vec3 c=mix(sk,sk*vec3(1.12,.62,.58),so);c=mix(c,bl*.55,wt*.8);
   tC=vec4(sqrt(c),mix(rg,.16,wt));tF.x=max(tF.x,wt);tF.z=max(tF.z,gel*.6*smoothstep(.006,0.,e));tK.g*=1.-wt;
  }else{
   // underneath, and round the torn edge: a thin pale edge of skin, a thin broken line of fat, then wet red
   float w1=sw*(.5+.7*n2),w2=fw*smoothstep(.35,.65,n1)*(.4+1.2*n2),f1=smoothstep(w1*.7,w1*1.2,e),f2=smoothstep(w1+w2*.6,w1+w2*1.25+.0003,e);
   vec3 pale=mix(sk*.8,mix(vec3(.86,.78,.72),sk*1.3,.4),.6),fc=fat*mix(vec3(.8,.5,.42),vec3(1.),smoothstep(.2,.5,n2))*(.72+.4*n2);
   // the flesh: darker where its bundles lie deeper, scraps of fat still clinging to it, blood lying in its hollows
   float n3=textureGrad(uCau,vT.yx*7.3+z*2.3,gx.yx*7.3,gy.yx*7.3).a;
   vec3 mc=mix(fl,dp,.45+.55*smoothstep(.3,.7,n1*.6+n3*.5))*(.42+.4*n2);
   mc=mix(mc,fat*vec3(.9,.55,.45),smoothstep(.66,.82,n2*.7+n1*.45)*.5);mc=mix(mc,bl*.3,smoothstep(.45,.7,n1)*.5);
   vec3 c=mix(mix(pale,fc,f1),mc,f2);
   tC=vec4(sqrt(tisNt(c,.6*f1)),mix(.45,.17,f2));tK=vec4(mix(1.,.75+.25*n1,f2),0.,0.,mix(.5,.85,f1));tF=vec4(mix(.5,1.,f1),0.,gel*.6*smoothstep(.006,0.,e),0.);tN=normalize(vec3((n2-.5)*.6*f2,(n1-.5)*.5*f2,1.));
  }
  return;}
 vec3 c=tC.rgb*tC.rgb;
 if(kd==2){
  // a wet string or film of what the body is made of
  c*=.8+.4*n1;tC=vec4(sqrt(tisNt(c,.5)),.16);tF=vec4(1.,0.,.45,0.);tK.a=.7;return;}
 if(kd==3){
  // a rag: its edge frays into threads of unequal length, darker where they are worn
  float th=textureGrad(uCau,vec2(a*310.,b*7.)+z,vec2(gx.x*310.,gx.y*7.),vec2(gy.x*310.,gy.y*7.)).a;
  if(e<.004*(th*1.3-.25)+.0015*(n2-.5))discard;
  c*=mix(.62,1.,smoothstep(0.,.006,e))*(.85+.3*th);tC=vec4(sqrt(c),tC.a);tF.y=max(tF.y,1.5*smoothstep(.006,0.,e));return;}
 if(kd==4){
  // a bundle of fibres: muscle while it is wet (vTk.w), rope or wood when it is dry
  float fb=textureGrad(uCau,vec2(a*240.,b*5.)+z,vec2(gx.x*240.,gx.y*5.),vec2(gy.x*240.,gy.y*5.)).a,wt=vTk.w;
  c*=.55+.8*fb;c=mix(c,mix(c,bl*.5,.5),wt*smoothstep(.45,.7,n1));
  tC=vec4(sqrt(tisNt(c,.55*wt)),mix(tC.a,.2,wt));tF=vec4(wt,tF.y*(1.-wt),tF.z,0.);tN=normalize(vec3((fb-.5)*1.4,0.,1.));return;}
 if(kd==5){
  // molten stuff: a bright core, and a crust that closes over it from outside and from its end as it cools (vTk.z: 1 fresh … 0 cold)
  float h=vTk.z,cr=smoothstep(h*1.25-.2,h*1.25+.1,n1*.6+n2*.25+.35*smoothstep(.02,0.,e));
  vec3 hot=mix(vec3(1.,.16,.02),vec3(1.,.62,.2),h*h);
  tC=vec4(sqrt(mix(hot,vec3(.035,.03,.028),cr)),mix(.3,.85,cr));tK=vec4(1.,0.,(1.-cr)*(.6+9.*h*h),0.);tF=vec4(0.);return;}
 if(kd==6){
  // gut: wet and pale, with a net of fine vessels
  float v1=abs(n1*2.-1.),v2=abs(n2*2.-1.),ve=smoothstep(.07,.02,v1)+.6*smoothstep(.09,.02,v2);
  c=mix(c*(.85+.3*st),bl*.45,clamp(ve,0.,1.)*.8);tC=vec4(sqrt(tisNt(c,.5)),.14);tF=vec4(1.,0.,.3,0.);tK.a=.9;return;}
 if(kd==7){
  // roe held in its film: the eggs crowd under it
  vec2 g=vT.xy*vec2(1.,1.15)/max(vTk.w,.001),h=vec2(g.x+.5*floor(g.y),g.y),ce=fract(h)-.5;float d=length(ce*vec2(1.,.87)),eg=smoothstep(.5,.3,d);
  vec3 film=mix(fl,bl,.3)*.5;c=mix(film,c*(1.3-1.1*d),eg);
  tC=vec4(sqrt(tisNt(c,.5)),.1);tF=vec4(1.,0.,.6,0.);tK.a=1.;tN=normalize(vec3(ce*eg*1.6,1.));return;}
}
#define vC tC
#define vK tK
#define vF tF
#define vN tN
void main(){tisPre();`;
// the body's shader with those lines in front of its own. If it ever changes its shape so that they cannot be let in, tissue is drawn plain rather than not at all
const FS_TISSUE = (() => {
  const a = 'void main(){',
    i = FS_MAIN.indexOf(a);
  if (i < 0 || FS_MAIN.indexOf(a, i + 1) >= 0) {
    console.warn('tissue: the main fragment shader has changed its shape; tissue is drawn plain');
    return FS_MAIN;
  }
  return FS_MAIN.slice(0, i) + TIS_FS + FS_MAIN.slice(i + a.length);
})();
