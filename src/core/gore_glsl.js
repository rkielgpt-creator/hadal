// ───────────────────────── how a wound looks. These pieces are set into the main shader, inside #ifdef WND (shaders.js) ─────────────────────────
// A wound is a bowl let into the surface of the bind pose: L along the blade's path, W across it, D deep, its rim torn by noise seeded by the blow.
// The eye's ray is followed down into the bowl exactly (one quadratic), so walls, floor and layers sit where they would really be.
// Table (R.gore): one line per body, 8 texels per wound; the lines after GORE_LINES describe materials (see Wounds.table).
const GORE = {
  // vertex: a_wd = push along the normal, change of normal. a_wp = paint: fresh fluid, dried, ruin, scorch
  vd: `
#ifdef WND
layout(location=10) in vec4 a_wd;layout(location=11) in vec4 a_wp;uniform highp sampler2D uGT;uniform int uGR;uniform int uGN;uniform vec4 uGS;uniform vec4 uGJ;out vec4 vWb;out vec4 vWp;flat out uint vWm;
#endif`,
  v: `
#ifdef WND
 vWb=vec4(b,a_wd.x*.16);vWp=a_wp;uint wm=0u;for(int i=0;i<uGN;i++){vec4 c=texelFetch(uGT,ivec2(i*8,uGR),0);vec3 d=b-c.xyz;if(dot(d,d)<c.w*c.w)wm|=1u<<uint(i);}vWm=wm;
 b+=n*vWb.w;n=normalize(n+a_wd.yzw*2.);
 // a blow runs out through soft matter as a wave (uGS: where, how long ago; uGJ: which way, how far). Metal and bone do not follow
 if(uGJ.w>0.){float l=distance(b,uGS.xyz),q=uGS.w*3.4-l;if(q>0.)b+=(uGJ.xyz+n*.6)*uGJ.w*(1.-a_mat.g)*exp(-l*4.5-uGS.w*7.5)*sin(q*21.)*min(1.,q*14.);}
#endif`,
  fd: `
#ifdef WND
in vec4 vWb;in vec4 vWp;flat in uint vWm;uniform highp sampler2D uGT;uniform int uGR;uniform vec4 uGB;uniform vec4 uGC;
vec4 gt(int r,int i){return texelFetch(uGT,ivec2(i,r),0);}
// coarse and fine noise about zero, softened where the picture is too small to hold it
vec2 gn(vec2 p,float fp){float l=log2(max(fp*512.,.001));return vec2(textureLod(uCau,p,l).b,textureLod(uCau,p*2.7+.37,l+1.43).a)-.5;}
float sat01(float x){return clamp(x,0.,1.);}
// what runs in it at a place: threads of its second colour drawn out through the first
vec3 gblood(vec2 p,float fp){vec4 c2=gt(int(uGC.w),7);vec2 z=gn(p*2.3,fp*2.3);float k=smoothstep(-.20,.02,z.x+z.y*.55+(c2.w-1.)*.25)*(.72+.5*z.y);return mix(uGB.rgb,c2.rgb,sat01(k)*step(.01,c2.w));}
float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
uniform int uGN;uniform float uGE;
// what glows with heat t: dull red, orange, straw
vec3 ghot(float t){t=sat01(t);float q=t*t;return vec3(3.4*q,1.5*q*q,.42*q*q*q*t);}
// a body that is dissolving goes from its wounds outward
float geat(){float k=0.;for(int i=0;i<uGN;i++){vec4 c=texelFetch(uGT,ivec2(i*8,uGR),0);if(c.w<=0.)continue;float L=texelFetch(uGT,ivec2(i*8+1,uGR),0).w;vec3 d=vWb.xyz-c.xyz;k=max(k,exp(-dot(d,d)/(L*L*2.2+.012)));}return k;}
#endif`,
  f: `
#ifdef WND
 vec3 wEm=vec3(0.),wPx=dFdx(vWb.xyz),wPy=dFdy(vWb.xyz);float wCoat=-1.,wLay=0.,wfp=max(length(wPx),length(wPy));
 if(vWm!=0u||dot(vWp,vec4(1.))>.004){
  vec3 Vb=normalize(V*vR),nb=n0,Nb=normalize(N*vR);vec2 pu=w.x>.5?vWb.zy:w.y>.5?vWb.xz:vWb.xy;vec2 pn=gn(pu*3.1,wfp*3.1);
  // what was done long ago, and what has run over the skin
  float fl=vWp.x*1.5+(.5-dt.b)*.35+pn.y*.7+pn.x*.4;fl=smoothstep(.42,.56,fl)*step(.02,vWp.x);
  float dr=smoothstep(.40,.62,vWp.y*1.4+(.5-dt.b)*.4+pn.y*.8+pn.x*.3)*step(.02,vWp.y);
  float ru=vWp.z*1.5+pn.x*.9+pn.y*.35;float ruk=smoothstep(.50,.60,ru)*step(.02,vWp.z);
  float sc=smoothstep(.25,.85,vWp.w*1.5+pn.x*.7+pn.y*.4)*step(.02,vWp.w);
  vec3 rc=alb*vec3(.5,.42,.45);
  if(ruk>0.){int ri=int(uGC.w);vec4 a0=gt(ri,0),a1=gt(ri,1),a2=gt(ri,2);float z=smoothstep(.55,1.25,ru);rc=mix(a0.rgb,mix(a1.rgb,a2.rgb,smoothstep(.45,1.,z)),smoothstep(.0,.35,z))*(.55+.6*dt.b)*.6;alb=mix(alb,rc,ruk);rough=mix(rough,.34,ruk);metal*=1.-ruk;ao*=mix(1.,.72,ruk);
   Nb=normalize(Nb+ruk*vec3(pn.x,pn.y,-pn.x)*.55);}
  float hotk=uGB.w>1.?gt(int(uGC.w),9).z:0.;
  if(dr>0.&&hotk==0.){alb=mix(alb,gblood(pu,wfp)*.42+vec3(.003),dr*.8);rough=mix(rough,.55,dr*.7);}
  // the wounds themselves: find the one this ray goes deepest into, and gather lips, bruises and runs from all of them
  float bt=0.,lip=0.,br=0.,run=0.,rT=0.,edg=0.,crk=0.;int bi=-1;vec4 hp=vec4(0.);vec3 ln=vec3(0.);vec3 lipc=vec3(0.);uint m=vWm;
  for(int i=0;i<16;i++){if(m==0u)break;bool on=(m&1u)==1u;m>>=1u;if(!on)continue;int k=i*8;
   vec4 c=gt(uGR,k),t=gt(uGR,k+1),n=gt(uGR,k+2),d=gt(uGR,k+3),e=gt(uGR,k+4),g=gt(uGR,k+5),f=gt(uGR,k+6);
   vec3 q=vWb.xyz-c.xyz,s=cross(n.xyz,t.xyz);float L=t.w,W=max(n.w,wfp*2.6*step(.004,n.w)),D=d.x,y=dot(q,t.xyz),x=dot(q,s),h=min(dot(q,n.xyz)+vWb.w,0.);
   float x0=x;x-=d.y*(y*y-L*L*.33);vec2 z=gn(vec2(y*3.2+e.z*7.3,e.z*3.1+x*1.3),wfp*3.2);x+=(z.x*1.7+z.y*.8)*W*d.z;
   float u=y/L,v=x/W,r2=u*u+v*v,r=sqrt(r2)+1e-4,C=D*(1.-r2)+h;
   if(C>0.){vec3 vv=vec3(dot(Vb,s),dot(Vb,t.xyz),max(dot(Vb,n.xyz),.08));float iL=1./(L*L),iW=1./(W*W),A=-D*(vv.y*vv.y*iL+vv.x*vv.x*iW),B=-vv.z+2.*D*(y*vv.y*iL+x*vv.x*iW);
    float ta=2.*C/max(-B+sqrt(max(B*B-4.*A*C,0.)),1e-5);if(ta>bt){bt=ta;bi=i;hp=vec4(x-vv.x*ta,y-vv.y*ta,ta*vv.z,C);}}
   vec3 go=s*v/W+t.xyz*u/L;float gm_=length(go)+1e-5;float de=C>0.?0.:(r-1.)*r/gm_;if(h<-D)de=max(de,-h-D);go/=gm_;
   vec4 o1=gt(int(e.x),1);float lw=W*.45+.007,cr=(de-.38*lw)/(.62*lw),bp=d.w*exp(-cr*cr);lip=max(lip,bp/max(d.w,1e-4)*step(1e-4,d.w));ln+=go*(2.*cr/(.62*lw))*bp;
   br=max(br,f.w*exp(-de*de/(W*W*3.5+.0016))*(.7+pn.x));float ew=.0026+wfp*.6;float ed=smoothstep(ew*2.4,ew*.3,de)*step(C,0.)*sat01(.55+z.y*1.6);if(ed>edg){edg=ed;lipc=gt(int(e.x),0).rgb;}
   if(o1.w>0.){ // brittle things craze: jagged lines running out from the blow
    float an=atan(x0,y+L*.3*sign(y))/TAU*9.+e.z*13.,rd=length(vec2(x0,y*.6));vec2 zz=gn(vec2(rd*5.+floor(an)*3.7,e.z*9.),wfp*5.);an+=zz.x*.9+zz.y*.35;float j=floor(an),l=W*1.5+o1.w*(.35+.9*gh(vec2(j,e.z*17.)));float fw=abs(fract(an)-.5)*TAU/9.*rd;
    float ck=smoothstep(.0012+wfp*.8,.0,fw-.0016*smoothstep(l,.0,rd))*smoothstep(l,l*.8,rd);float ring=smoothstep(.0011+wfp*.8,.0,abs(rd-l*(.45+.12*gh(vec2(j,3.))))-.0005)*step(.45,gh(vec2(j,7.)));crk=max(crk,max(ck,ring*step(rd,l))*step(C,0.));}
   // what runs out goes downhill: streaks that start all along the cut and give out at different lengths
   if(g.w>.004){vec3 lt=normalize(cross(g.xyz,n.xyz)+1e-5);float a=dot(q,g.xyz),bq=dot(q,lt),tl=dot(t.xyz,lt),tg=dot(t.xyz,g.xyz);float ys=clamp(bq/(abs(tl)<.15?(tl<0.?-.15:.15):tl),-L*.92,L*.92),da=a-ys*tg,ov=abs(bq-ys*tl);
    float mw=(textureLod(uCau,vec2(da*2.3+e.z*5.,e.z*9.+floor(bq*30.)*.13),2.).b-.5)*.022*smoothstep(0.,.08,da);float cx=(bq+mw)*(hotk>0.?38.:21.)+e.z*31.;float id=floor(cx),hh=gh(vec2(id,e.z*7.)),h2=gh(vec2(id+.5,e.z*3.));float len=g.w*(.22+.78*hh*hh);
    float cw=.24+.30*h2;float bead=smoothstep(len,len*.75,da)*(1.+.5*smoothstep(len*.7,len*.97,da));float st=smoothstep(cw*bead+.10,cw*bead-.06,abs(fract(cx)-.5))*step(da,len)*step(0.,da)*smoothstep(.022,.004,ov)*step(.12,hh);
    float dn_=dot(go,g.xyz),ds=de*(1.6-1.15*dn_)*(1.-.35*dot(go,t.xyz)),mr=.010+.42*W;float sm=smoothstep(.40,.50,exp(-ds/mr)*(.35+.6*f.y)+(hotk>0.?pn.x*.5+pn.y*.2:z.y*.55+z.x*.35)-.02);
    vec2 sq=vec2(y,x0)*42.+e.z*19.,si=floor(sq);float sh=gh(si);float sp=smoothstep(.34*sh,.34*sh-.10,length(fract(sq)-.5-vec2(gh(si+3.)-.5,sh-.5)*.4))*step(gh(si+7.),exp(-ds/(mr*3.2))*.75*f.y);
    float rv=max(st,max(sm,sp)*step(.05,f.y))*smoothstep(-D*2.5,-D*.6,h);if(rv>run){run=rv;rT=1.-f.z;}}
  }
  alb*=mix(vec3(1.),uGC.rgb,sat01(br));
  if(crk>0.){alb*=1.-.85*crk;ao*=1.-.6*crk;rough=mix(rough,.8,crk);}
  float wetk=max(fl,run);
  if(sc>0.){alb=mix(alb,vec3(.007,.006,.006),sc*.93);rough=mix(rough,.86,sc);float cg=smoothstep(.10,.0,abs(pn.x+.05))*sc;if(uGE>0.)wEm+=ghot(uGE*(.16+.62*cg*cg+.45*(dt.b-.5)))*sc*sc*(1.-.7*metal);metal*=1.-sc;}
  Nb=normalize(Nb+ln*(1.-.5*wetk));
  if(edg>0.){alb=mix(alb,lipc,edg*.6);rough=mix(rough,.35,edg);}
  // wet: levels the small relief under it and takes a hard little light
  // what is molten lies on the skin as metal does: bright where it has just come out, then a skin forms on it in islands, and then it is what it will be (its second colour)
  if(hotk>0.){float lay=max(wetk,dr);if(lay>0.){vec3 c2=gt(int(uGC.w),7).rgb;float mt=smoothstep(.1,.3,c2.r),hn=pn.x*.9+pn.y*.7,T=max(fl*smoothstep(.1,.9,vWp.x),run*rT)*(1.+.5*hn),bare=smoothstep(.42,.75,T*.9+hn*.8),q=T*lay*mix(smoothstep(.62,.16,dt.b)*.4+smoothstep(.10,.0,abs(hn))*.6,1.,bare);
   wLay=lay;alb=mix(alb,c2*(1.+mt)*(.85+hn),lay);metal=mix(metal,mt,lay);rough=mix(rough,mix(.85,.34+.5*pn.y,mt),lay);Nb=normalize(mix(Nb,nb+vec3(pn.x,pn.y,pn.x)*.4,lay*.92));wEm+=vec3(1.5,.10,.008)*q+vec3(2.,.6,.065)*q*q*q;wCoat=lay*.2;}}
  else if(wetk>0.){vec2 op=gt(int(uGC.w),5).yz;float th=mix(op.x*.7,op.x,sat01(wetk*.6+vWp.x*.6-pn.x*.8));vec3 tint=mix(vec3(1.),uGB.rgb/max(max(uGB.r,uGB.g),max(uGB.b,1e-4)),.8)*.62;
   vec3 bl=gblood(pu+pn*.02,wfp);float rd_=sat01((bl.r-bl.b)*9.);th=mix(th,max(th,.88),rd_);alb=mix(alb,mix(alb*tint,bl*(.7+.6*dt.b),th),wetk);rough=mix(rough,op.y,wetk);metal*=1.-wetk*th;Nb=normalize(mix(Nb,nb+vec3(pn.x,pn.y,pn.x)*.12,wetk*.6));wCoat=wetk;wEm+=bl*wetk*(uGB.w*th*(1.-rd_)+.22*rd_);}
  if(bi>=0){ // down inside
   int k=bi*8;vec4 c=gt(uGR,k),t=gt(uGR,k+1),n=gt(uGR,k+2),d=gt(uGR,k+3),e=gt(uGR,k+4),f=gt(uGR,k+6);n.w=max(n.w,wfp*2.6*step(.004,n.w));vec3 s=cross(n.xyz,t.xyz);int ro=int(e.x),ri=int(e.y);
   vec4 o0=gt(ro,0),o1=gt(ro,1),o2=gt(ro,2),o3=gt(ro,3),i0=gt(ri,0),i1=gt(ri,1),i2=gt(ri,2),i3=gt(ri,3),i4=gt(ri,4);
   float D=d.x,z=hp.z,df=sat01(z/D);vec3 Nw=normalize(vec3(-2.*D*hp.x/(n.w*n.w),-2.*D*hp.y/(t.w*t.w),1.));
   vec2 P=vec2((hp.x<0.?-1.:1.)*length(vec2(hp.x,D*hp.x*hp.x/(n.w*n.w))),hp.y);float dl=wfp*512.;float jl=pn.y*.011+pn.x*.007;bool out_=z+jl*.6<o0.w;vec4 ly=out_?vec4(o2.w,o3.w,0.,0.):vec4(i3.w,i4.w,0.,0.);
   vec4 dd=textureLod(uDet,vec3(P*ly.y+e.z,ly.x),log2(max(dl*ly.y,.001)));vec2 dnw=dd.xy*2.-1.;float zz=z+(dd.b-.5)*.009+jl;
   vec3 ca;float cr,cm=0.,cs=.4,cc=0.;
   if(out_){ca=o0.rgb*(.55+.9*dd.b);cr=clamp(o2.z+(dd.a-.5)*.4,.08,1.);cm=o2.y;cs=0.;Nw=normalize(Nw+vec3(dnw*o2.x,0.));}
   else{float dz=zz-o0.w;ca=mix(i0.rgb,i1.rgb,smoothstep(i0.w*.7,i0.w*1.15,dz));ca=mix(ca,i2.rgb,smoothstep(i2.w*.75,i2.w*1.1,dz));ca*=.45+1.05*dd.b;cr=clamp(i4.x+(dd.a-.5)*.35,.07,1.);cs=i4.y;cc=i4.z;
    float fi=gt(ri,5).w;if(fi>0.){vec2 fq=vec2(P.x*2.2+e.z*3.,P.y*15.+pn.x*.5);float st=gn(fq,wfp*15.).x+.5*gn(fq*vec2(1.7,2.9)+.31,wfp*40.).y,sk=smoothstep(-.17,.17,st);ca*=mix(1.,.38+1.05*sk,fi);dnw.y+=(sk-.5)*1.5*fi;ca=mix(ca,i0.rgb*.75,fi*.55*smoothstep(.20,.31,st)*(1.-df*.5));}
    vec4 bo=gt(ri,8);if(bo.w>0.){float bk=smoothstep(bo.w,bo.w+.007,z+pn.x*.010+pn.y*.006);if(bk>0.){float gr=smoothstep(.10,.0,abs(gn(P*vec2(9.,3.)+e.z*9.,wfp*9.).x));vec3 bc=bo.rgb*(.62+.6*dd.b)*(1.-.5*gr);bc=mix(bc,uGB.rgb*.8,.55*smoothstep(.02,.22,pn.y+.12*f.y));ca=mix(ca,bc,bk);cr=mix(cr,.34,bk);cs=mix(cs,.25,bk);dnw*=1.-.75*bk;}}
    Nw=normalize(Nw+vec3(dnw*i1.w,0.));
    if(i3.w==23.)wEm+=(vec3(1.7,.16,.012)+vec3(3.4,1.4,.2)*df)*smoothstep(.75,.15,dd.b)*(1.-.85*f.z);
    // light down there is never even: it drifts, and gathers in the deepest of it
    if(i3.r+i3.b>.001)wEm+=i3.rgb*df*df*(.35+.9*dd.b)*(1.-.6*f.z)*(.12+2.6*smoothstep(-.16,.24,gn(P*5.+uT*vec2(.011,-.017)+e.z*7.,wfp*5.).x+(df-.6)*.25));
    if(i2.w<9.&&i4.w<0.){} }
   // roe: packed in the depth of it, each with a dark eye
   float rd=gt(ri,5).x;if(rd>0.&&!out_&&df>.30){vec2 q=P/.0125+e.z*40.+pn*.7,id=floor(q),fr=fract(q)-.5;float h=gh(id),h2=gh(id+9.7);vec2 of=vec2(h-.5,h2-.5)*.34;float rr=.36+.16*h2,ds=length(fr-of)/rr;
    if(ds<1.&&h<rd*smoothstep(.30,.62,df+pn.x*.4)){vec2 w2=(fr-of)/rr;vec3 sn=vec3(w2,sqrt(1.-ds*ds));float eye=smoothstep(.36,.24,length(w2-vec2(h2-.5,h-.4)*.7));vec4 rc=gt(ri,6);ca=mix(rc.rgb*(.55+.6*sn.z),vec3(.006,.008,.010),eye*.92);cr=.16;cs=1.;cc=1.;Nw=normalize(mix(Nw,sn,.85));wEm+=rc.rgb*rc.w*(1.-eye)*(.3+.7*sn.z);}}
   // some of it stands in the bottom
   float lev=f.y*.30*(1.-f.z);float pool=smoothstep(1.-lev,1.-lev+.10,df+pn.y*.22)*step(.05,lev);ca*=mix(1.,.30,smoothstep(.15,1.,df));ca=mix(ca,gblood(P,wfp)*.35,pool*.8);cr=mix(cr,.05,pool);Nw=normalize(mix(Nw,vec3(pn.x*.25,pn.y*.25,1.),pool*.7));cc=max(cc*(1.-.5*f.z),pool);wEm+=uGB.rgb*uGB.w*pool*.8;
   ca*=mix(1.,.42,f.z);cr=mix(cr,.62,f.z*.6);
   {float cr_=gt(uGR,k+4).w;if(cr_>0.&&cm<.5){ca=mix(ca,vec3(.013,.010,.009)*(.5+1.4*dd.b),cr_*.9);cr=mix(cr,.88,cr_);cs*=1.-cr_;cc*=1.-cr_;}}
   if(f.x>0.){float hv=cm>.5?.55+dd.b*.35:.30+.75*smoothstep(.20,.02,abs(gn(P*7.+e.z*5.,wfp*7.).x+(dd.b-.5)*.22));wEm+=ghot(f.x*1.25*hv+(df-.7)*.35*f.x);}
   float in_=smoothstep(0.,1.5,hp.w/(D*2.2*wfp/n.w+1e-5));
   alb=mix(alb,ca,in_);rough=mix(rough,cr,in_);metal=mix(metal,cm,in_);sss=mix(sss,cs,in_);em*=1.-in_;ao=mix(ao,min(ao,1.)*mix(.95,.22,df*df*(1.-.5*pool)),in_);wCoat=mix(max(wCoat,0.),cc,in_);
   Nb=normalize(mix(Nb,s*Nw.x+t.xyz*Nw.y+n.xyz*Nw.z,in_));
  }
  N=normalize(vR*Nb);
 }
 // it has thickness: the edge of it is round
 {float lx=dFdx(wLay),ly=dFdy(wLay);if(wLay>0.){vec3 r1=cross(wPy,n0),r2=cross(n0,wPx);float dt_=dot(wPx,r1);N=normalize(N-vR*(sign(dt_)*(lx*r1+ly*r2)*.0045/max(abs(dt_),1e-9)));}}
#endif`,
  // after the shader has decided how glossy its own skin is; then with the glowing things
  fc: `
#ifdef WND
 if(wCoat>=0.){coat=mix(coat*.4,1.,wCoat);fuzz*=1.-wCoat;}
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
#endif`,
  g: `
#if (defined(TERRAIN)||defined(RINGS))&&!defined(REFL)
 vec3 stE=vec3(0.);
 {vec2 gd=abs(vP.xz-uStR.xy);float gf=max(length(dFdx(vP.xz)),length(dFdy(vP.xz)))/uStR.z*float(textureSize(uStC,0).x);if(uStR.w>0.&&max(gd.x,gd.y)<uStR.z*.47&&Ng.y>.3){vec2 su=vP.xz/uStR.z;float deep=smoothstep(.0,-.06,vP.y);vec4 sc=textureLod(uStC,su,max(log2(max(gf,.01))-.6,deep*2.5));if(sc.a>.008){vec4 st=textureLod(uStW,su,0.);float hh=st.g*2.-1.,gs=st.r/max(st.a,.02);
  float k=smoothstep(.16,.40,sc.a+(.45-dt.b)*.6*(1.-sc.a))*mix(1.,.45,deep);vec3 c=sc.rgb/max(sc.a,.02);c*=c;float op=smoothstep(.05,.75,sc.a);alb=mix(alb*mix(1.,.55,k),c*(.65+.6*dt.b),k*op);metal*=1.-k*op;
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
