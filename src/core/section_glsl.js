// ───────────────────────── how the face of a cut is painted ─────────────────────────
// What lay inside a limb or a trunk is painted once, when the cut is made, into a small picture of its own (Section.paint): then no pixel has to work it
// out again, and the painter can afford to look at every bone, bundle and vessel. It is given the outline of the cut, the bones Skeleton laid there, the
// muscles, vessels and organs Section.plan set round them, and what the creature is made of (INSIDE), all as numbers in a little table:
//   line 0 what holds for the whole face   1 the outline, edge by edge   2 the skin's own colour along it, and how thick it is there
//   3 bones, two texels each   4 bundles, two each   5 vessels, nerves and sinews   6 organs, two each
// First pass: colour with where blood wells up, and height (two bytes) with roughness and heat. Second pass: relief, hollows, and where the blood stands.
const SEC_W = 256, // texels in a line of that table
  SEC_H = 7,
  SEC_LOW = 0.72, // heights are kept as a number from 0 to 1: this one is the plane of the cut
  SEC_TALL = 0.07; // and this many metres is the whole of it
const GLSL_SECTION = `
uniform highp sampler2D uSD;float SEED;
vec4 sd(int r,int i){return texelFetch(uSD,ivec2(i,r),0);}
uvec2 pcg(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v;}
vec2 h2(vec2 c,float s){uvec2 q=pcg(uvec2(ivec2(floor(c))+ivec2(40000))+uvec2(uint(s*131.+SEED*4099.),uint(s*17.)));return vec2(q&65535u)*(1./65535.);}
// noise from -1 to 1, one feature to the unit
float vn(vec2 p,float s){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i,s).x,h2(i+vec2(1.,0.),s).x,f.x),mix(h2(i+vec2(0.,1.),s).x,h2(i+1.,s).x,f.x),f.y)*2.-1.;}
float fbm(vec2 p,float s){return vn(p,s)*.55+vn(p*2.03+7.3,s+1.)*.28+vn(p*4.1+3.1,s+2.)*.17;}
float sat01(float x){return clamp(x,0.,1.);}
// a floor of irregular cells: how far to the nearest border, how far to the middle, and two numbers of the cell's own
vec4 cel(vec2 p,float s){vec2 i=floor(p),f=p-i,mr=vec2(0.),mg=vec2(0.);float m=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+.1+.8*h2(i+g,s)-f;float d=dot(r,r);if(d<m){m=d;mr=r;mg=g;}}
 float b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=mg+vec2(x,y),r=g+.1+.8*h2(i+g,s)-f,q=r-mr;float l=dot(q,q);if(l>1e-5)b=min(b,dot(.5*(mr+r),q)/sqrt(l));}
 return vec4(b,sqrt(m),h2(i+mg,s+9.));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`;
const FS_SECTION =
  GLSL_SECTION +
  `
in vec2 uv;layout(location=0) out vec4 oA;layout(location=1) out vec4 oH;
float SEAM=0.;vec3 C;float H,Q,F,G; // colour, height in metres, roughness, how much blood wells up here, heat
vec3 FAT,FLESH,DEEP,BONE,ORGAN,EGGS;float HS,TEAR,R,PX,TS,TF,WALL,FIB,ROE,HOT;vec2 BACK;float Z=1.;int LOOK; // Z: how much coarser everything is laid on a great body, so that nothing is finer than the picture can hold
// a cut bone: its hard rind, its sponge, the marrow. e: how far inside it, r: how thick it is, k: 0 shaft, 1 end of a long bone, 2 rib, 3 vertebra
void bone(vec2 p,float e,float r,float k,float s){
 float tc=r*(k<.5?.34:k<1.5?.13:k<2.5?.25:k<3.5?.075:.15)*(1.+.24*vn(p*110.,s+3.)+.08*vn(p*330.,s+4.)),hard=smoothstep(tc+.0005,tc-.0003,e);
 // the rind: ivory, close grained, a little pink towards its skin, with a few fine pores that bleed
 vec4 po=cel(p*900.,s+5.);vec3 iv=mix(BONE*1.28,vec3(.90,.85,.76),.55)*(.95+.06*vn(p*260.,s+6.));iv=mix(iv,vec3(.42,.08,.05),.55*smoothstep(.24,.08,po.y)*step(.72,po.z));iv=mix(iv,iv*vec3(1.02,.74,.64),.45*smoothstep(.0016,0.,e));
 // the marrow of a shaft: soft yellow fat with red in it, filling it to the brim; it has shrunk a hair from the wall, and blood stands there
 float gr=k<.5?1.:0.,mo=vn(p*170.,s+11.)*.6+vn(p*420.,s+12.)*.4;vec3 mar=mix(vec3(.74,.48,.31),vec3(.50,.11,.07),smoothstep(-.28,.34,mo));mar=mix(mar,vec3(.20,.014,.012),smoothstep(.30,.62,vn(p*95.,s+14.)+.35*mo));mar*=.9+.2*vn(p*800.,s+15.);
 // the sponge of the other kinds: thin struts, and red marrow between them
 vec4 sp=cel(p*(k>2.5?700.:900.)+vec2(vn(p*400.,s),vn(p*400.,s+1.))*.35,s+8.);float strut=smoothstep(.15,.03,sp.x);vec3 sg=mix(vec3(.20,.022,.017),vec3(.42,.105,.062),sat01(sp.z*.6+.4+.5*vn(p*70.,s+16.)))*(.8+.35*sp.y);sg=mix(sg,mix(BONE,vec3(.80,.56,.45),.6),strut*(.42+.25*vn(p*120.,s+17.)));
 C=mix(mix(sg,mar,gr),iv,hard);float ed=smoothstep(.0011,.0002,abs(e-tc-.0006));C=mix(C,vec3(.11,.008,.007),ed*gr*(1.-hard)*.8);
 H=mix(mix(-.0011-.0008*(1.-strut),-.0009+.0007*smoothstep(tc,tc*2.2,e)+.00022*mo,gr)+.0002*vn(p*330.,s+2.),.00012*vn(p*420.,s+13.),hard);Q=mix(mix(.22,.16,gr),.36,hard);F=(1.-hard)*mix(.34,.5*ed,gr);
}
void flesh(vec2 p,float d,vec2 on,vec3 skin,float T){
 vec2 w=vec2(vn(p*42.,21.),vn(p*42.,22.)),w2=vec2(vn(p*130.,23.),vn(p*130.,24.));vec2 pw=p+w*.0021+w2*.0006;vec3 fa=mix(FAT,vec3(.93,.74,.58)*max(FAT.r,.5)*1.1,.5);
 float ds=d+w2.x*.0003+vn(p*420.,25.)*.00016,Ts=T*(.72+.32*vn(on*75.,26.)),fk=mix(.62+.95*vn(on*15.,27.)+.45*vn(on*48.,28.),1.+.22*vn(on*15.,27.)+.1*vn(on*48.,28.),smoothstep(.22,.42,TF/max(R,.01))),Tf=TF*clamp(fk,.04,2.1),dm=ds-Ts-Tf;
 Q=.3;F=0.;G=0.;H=0.;
 if(dm<0.){
  if(ds<Ts){ // the skin: a thin dark line outside, then the pale hide, sore towards its foot
   float q=ds/Ts;vec3 de=mix(vec3(.84,.66,.58),min(skin*1.5,vec3(.9)),.4)*(.92+.16*vn(p*700.,29.));C=mix(skin*.72,de,smoothstep(.1,.3,q));C=mix(C,C*vec3(1.,.62,.55),.6*smoothstep(.45,1.,q));H=.0005*sin(q*3.14)-.0002;Q=.42;F=.1*step(.93,h2(p*900.,30.).x);}
  else{ // fat, in soft lobes of many sizes that lean on each other, with threads of vessels between them
   vec2 fp=p+w*.0024+w2*.0016+vec2(vn(p*310.,48.),vn(p*310.,49.))*.0007;vec4 c=cel(fp*290.,31.);float b=c.x/290.,dome=smoothstep(0.,.0024,b),soft=vn(p*115.,47.)*.6+vn(p*260.,51.)*.4,part=smoothstep(-.1,.5,vn(p*44.,52.));
   C=fa*(.93+.10*soft)*(.95+.08*c.z);C=mix(C,mix(fa*1.12,vec3(.80,.62,.55),.45),part*.42*exp(-b/.00016)*(.3+.7*c.w));C=mix(C,C*vec3(1.,.66,.54),.72*smoothstep(-.05,.5,vn(p*52.,45.)+.4*vn(p*140.,46.)));
   float ve=abs(vn(p*150.,36.)+.45*vn(p*360.,37.));C=mix(C,vec3(.36,.03,.025),.55*smoothstep(.07,.015,ve)*smoothstep(.0,.35,vn(p*45.,38.)));
   H=-.0009+.00026*dome*(.4+.6*part)+.0008*soft;Q=.17+.1*c.z;F=.10*step(.96,h2(p*700.,33.).x)+.22*smoothstep(.25,.6,vn(p*38.,53.));}
  // where fat gives way to the sheet that wraps the muscles
  float ln=smoothstep(-.0006,-.0001,dm);C=mix(C,vec3(.60,.40,.36),ln*(.30+.3*vn(on*60.,50.)));H-=ln*.0005;
  return;}
 // muscles. Each bundle has its own measure of what is near, so that their borders bend
 float f1=1e3,f2=1e3;vec2 g1=vec2(0.),g2=vec2(0.);int id=0;int nB=int(sd(0,1).z);
 for(int i=0;i<nB;i++){vec4 a=sd(4,i*2),b=sd(4,i*2+1);mat2 M=rot(a.w);vec2 r=M*(pw-a.xy/Z);r.y*=b.x;float l=max(length(r),1e-6),f=l/a.z;vec2 g=vec2(r.x,r.y*b.x)*M/(l*a.z);if(f<f1){f2=f1;g2=g1;f1=f;g1=g;id=i;}else if(f<f2){f2=f;g2=g;}}
 vec4 a=sd(4,id*2),b=sd(4,id*2+1);float sb=float(id)*3.+40.,be=nB>1?(f2-f1)/max(length(g2-g1),1e-3):1.,bb=min(be*.9,dm+.0004);
 // the ends of its strands: strings of flesh in finer strings, packed close. They show as a grain, not as stones: wet meat is nearly smooth
 vec2 q=rot(a.w+b.w)*(p-a.xy/Z);q.y*=1.2+.7*fract(b.w*7.);float fs=1./(.0021*b.z);vec2 qw=q*fs+vec2(vn(q*260.,sb),vn(q*260.,sb+1.))*.5;vec4 c1=cel(qw,sb+2.),c2=cel(qw*2.7+3.,sb+3.);float l1=c1.x/fs,l2=c2.x/(fs*2.7),mo=vn(q*62.,sb+6.)*.6+vn(q*165.,sb+7.)*.4;
 vec3 fl=mix(FLESH*(.62+.72*b.y),DEEP*1.3,.40*smoothstep(.5,.95,dm/max(R,.01)));fl*=1.+.42*mo;fl=mix(fl,fl*vec3(1.25,1.7,1.6)+vec3(.02,.006,.005),.55*smoothstep(.0,.6,vn(q*38.,sb+9.)+b.y-.5));fl*=(.84+.3*c1.z)*(.93+.14*c2.z);
 vec3 pale=mix(fa*.75,FLESH*2.2,.55);C=mix(fl,pale,FIB*(.30*smoothstep(.00030,.00004,l1)*(.4+.6*c1.w)+.10*smoothstep(.00013,.00002,l2)));
 // fat runs through some of them in fine threads
 float mb=abs(vn(q*vec2(52.,150.)+w*.5,sb+4.)+.4*vn(q*vec2(150.,380.),sb+5.)),mg=smoothstep(.085,.02,mb)*smoothstep(.05,.45,vn(q*31.,sb+8.)+(b.y-.5)*.8);C=mix(C,mix(fa,pale,.35)*.92,FIB*.62*mg);
 H=.00009*smoothstep(0.,.0009,l1)+.00003*smoothstep(0.,.0003,l2)+.0004*mo+.00012*mg;
 if(TEAR>.4)H+=(c1.z-.5)*.0032*TEAR+(c2.z-.5)*.001*TEAR;
 // each bulges a little and dips at its rim, in a pale sheath. Mostly the sheaths lie against each other; here and there they gape, or fat fills the seam
 float sn=vn(p*31.,39.)+.3*vn(p*95.,40.),ws=.00042*(1.+.7*vn(p*140.,34.)),op=smoothstep(.05,.40,sn),fs_=smoothstep(-.12,-.42,sn),gap=smoothstep(ws*1.15,ws*.3,bb)*op,sh=smoothstep(ws*(2.2+1.4*op),ws*(1.+op),bb)*(1.-gap),sm=fs_*smoothstep(ws*4.4,ws*2.6,bb+.0004*vn(p*300.,42.));
 C=mix(C,mix(vec3(.62,.42,.38),pale,.3),sh*.52*(.55+.45*vn(p*60.,35.)));vec4 fc=cel(pw*520.,43.);C=mix(C,fa*(.8+.25*fc.z)*(.8+.3*smoothstep(0.,.3,fc.x)),sm*.85);C=mix(C,vec3(.05,.004,.004)+FLESH*.10,gap*.9);
 SEAM=smoothstep(.0022,.0004,bb+.0008*vn(p*120.,54.));H+=.0016*(1.-exp(-bb/.0042))-.0013*exp(-bb/.0010)*(.35+.65*op)+.0006*sm;Q=mix(.24,.32,c1.z);F=.34*gap+.16*smoothstep(.35,.7,vn(p*26.,44.))+.08*step(.95,c1.w);
}
// slag: a crust of clinker full of blown holes, and in it the melt, under a skin that keeps cracking
void slag(vec2 p,float d,vec2 on){
 vec2 pz=p/Z,pw=pz+vec2(vn(pz*60.,152.),vn(pz*60.,153.))*.004;float T=.010*(1.+.5*vn(on*40.,51.)),in_=sat01((d-T)/max(R*.75,.01)),lo=vn(pz*21.,156.)+.4*vn(pz*52.,157.);
 float c1=abs(vn(pw*70.,154.)+.38*vn(pw*180.,155.)),c2=abs(vn(pw*205.,158.)+.4*vn(pw*470.,160.)),wd=.030+.13*sat01(in_*.7+lo*.8),sm=max(smoothstep(wd,wd*.2,c1),.55*smoothstep(wd*.8,wd*.15,c2)*smoothstep(-.3,.3,lo+in_-.4)),open_=smoothstep(.50,1.0,in_*.85+lo*.8);
 vec4 v=cel(pz*260.+vec2(vn(pz*90.,52.),vn(pz*90.,53.)),54.),v2=cel(pz*620.,55.);float cr=smoothstep(T*1.15,T*.8,d+.0014*vn(pz*200.,56.)),bub=smoothstep(.40,.24,v2.y)*step(.5,v2.z),big=smoothstep(.36,.26,v.y)*step(.72,v.z);
 C=mix(mix(vec3(.030,.022,.018),vec3(.095,.075,.062),sat01(.4+.7*vn(pw*240.,161.)))*(.7+.5*vn(pw*600.,162.)),DEEP*.5+vec3(.05,.015,.006),open_);G=mix(sm*(.40+.75*in_+.3*lo),.74+.26*vn(pw*130.,159.),open_*.9);
 H=Z*(-.002-.003*in_-.0016*sm*(1.-open_)-.0012*open_+.0011*vn(pw*150.,163.)*(1.-open_));Q=mix(.7,.3,open_);F=0.;
 C=mix(C,vec3(.055,.046,.040)*(.45+.9*v.z)*(1.-.75*max(bub,big)),cr);G=mix(G,.55*smoothstep(.05,.0,v.x)*smoothstep(T*.2,T*.9,d)*step(.6,v.w),cr);H=mix(H,Z*(.0016*v.z-.0016*bub-.0040*big),cr);Q=mix(Q,.88,cr);
}
// wood: a pith that is seldom in the middle, rings of good years and bad, rays, and splits that ran before the axe came
void wood(vec2 p,float d,vec3 skin){
 vec2 o=(h2(vec2(3.,7.),62.)-.5)*R*1.1,q=p-o;float a=atan(q.y,q.x),r=length(q)*(1.+.07*sin(a*2.+SEED*40.)+.05*sin(a*3.-SEED*70.))+.0022*fbm(p*45.,63.);
 float y=r/.0031+1.6*vn(vec2(r*160.,3.),64.),yr=floor(y),fy=fract(y),gd=.55+.9*h2(vec2(yr,1.),65.).x;float late=smoothstep(.35,.98,fy)*smoothstep(1.,.985,fy);
 vec3 sap=FAT*1.15,heart=FLESH*1.15;vec3 c=mix(sap,heart,smoothstep(.75,.45,r/max(R,.01)+.1*vn(p*30.,66.)))*(.8+.35*h2(vec2(yr,2.),67.).x);
 C=c*mix(1.25,.5,late*gd);float ra=abs(fract(a*8.28+.3*vn(p*70.,68.))-.5);C=mix(C,C*1.35,smoothstep(.05,.01,ra)*.45);
 vec4 po=cel(p*1500.,69.);C*=1.-.35*smoothstep(.3,.1,po.y);
 float ck=0.;for(int i=0;i<5;i++){vec2 h=h2(vec2(float(i),5.),70.);float ca=h.x*6.283,da=abs(atan(sin(a-ca-.12*vn(vec2(r*90.,float(i)),71.)),cos(a-ca)))*r;ck=max(ck,smoothstep(.0011*(1.+h.y),.0002,da)*smoothstep(R*(.2+.5*h.y),R*(.3+.6*h.y),r));}
 C*=1.-.85*ck;C*=smoothstep(.0,.0015,r)*.7+.3;
 // it does not part along one plane: it lifts in slivers
 vec4 sl=cel(p*vec2(210.,210.),72.),s2=cel(p*640.,73.);H=(sl.z*sl.z*.011+s2.z*.0022)*mix(.25,1.,TEAR)-.004*ck-.0006*late;C*=.72+.5*sl.z;C=mix(C,skin,smoothstep(.0035,.002,d));Q=.72;F=0.;
}
// stone parts along planes that lie all ways: no seams between them, only edges. Grains of three minerals, here and there a crystal that takes the light
void stone(vec2 p,float d){
 vec2 w=vec2(vn(p*60.,74.),vn(p*60.,75.));float h=0.,ed=1.;vec3 t=vec3(0.);for(int i=0;i<3;i++){float f=i==0?42.:i==1?120.:330.;vec4 c=cel(p*f+w*.35,76.+float(i));vec2 g=h2(vec2(c.z*911.,c.w*733.),79.)-.5;vec2 r=fract(p*f)-.5;float a=i==0?.0085:i==1?.0030:.0009;h+=a*((c.z-.5)*.9+dot(g,p*f-floor(p*f))*1.2);t[i]=c.w;ed=min(ed,1.-(i==0?.30:.16)*smoothstep(.06,0.,c.x));}
 vec4 g=cel(p*720.,80.),g2=cel(p*1500.,81.);vec3 m=g.z<.46?FAT*1.15:g.z<.82?FLESH*.95:DEEP*.8;C=mix(m,mix(FAT,FLESH,.5+.5*vn(p*24.,78.)),.45)*(.82+.30*t.x)*(.88+.22*t.y)*(.85+.3*g2.z)*ed;float ve=smoothstep(.05,.015,abs(vn(p*17.+w*.4,82.)))*smoothstep(-.1,.4,vn(p*11.,83.));C=mix(C,FAT*1.9,ve*.7);C=mix(C,vec3(.75),step(.965,g.w)*.45);
 H=h+.00025*g.z;Q=mix(.86,.35,step(.965,g.w));F=0.;
}
// silt: laid down in the dark, one year darker than the next, with grit, shells and the odd bone in it. It slumps where it is cut
void silt(vec2 p,float d){
 vec2 w=vec2(fbm(p*22.,79.),fbm(p*22.,80.));float l=dot(p,vec2(.35,1.))*150.+3.4*w.x,yr=floor(l),fy=fract(l);vec2 hy=h2(vec2(yr,4.),81.);vec3 k=mix(FAT*1.1,FLESH*.8,hy.x)*(.75+.5*smoothstep(0.,.8,fy));C=mix(k,mix(FAT,FLESH,.5),.35+.3*w.y)*(.86+.22*vn(p*520.,82.))*(.9+.2*vn(p*1400.,83.));H=.0016*vn(p*46.,84.)+.0008*vn(p*140.,85.)+.0012*hy.y*smoothstep(0.,.25,fy)*smoothstep(1.,.8,fy);Q=.96;F=0.;
 for(int i=0;i<3;i++){float f=i==0?48.:i==1?120.:300.;vec4 c=cel(p*f+w*.3,86.+float(i));float r=(.12+.30*c.w)*(1.+.12*sin(c.z*50.+8.*c.y)),x=1.-c.y/r;if(c.z>(i==0?.80:.74)&&x>0.){float sh=step(.55,fract(c.z*37.));vec3 g=mix(vec3(.30,.27,.22),vec3(.60,.55,.47),sh)*(.6+.7*c.w);g*=.8+.2*sin(x*(8.+20.*sh)+c.w*9.);float in_=smoothstep(0.,.12,x);C=mix(C*(1.-.5*smoothstep(-.3,0.,x)),g,in_);H=mix(H,.5*r/f*sqrt(sat01(x)),in_);Q=mix(Q,.55-.25*sh,in_);}}
}
// wax: poured or dipped, a coat a year; clear at the edges, clouded within, and it breaks in shells like glass gone soft
void wax(vec2 p,float d){
 vec2 w=vec2(fbm(p*20.,83.),fbm(p*20.,84.));float l=d/.0052+1.9*w.x,f=fract(l),n_=floor(l);vec2 hl=h2(vec2(n_,2.),86.);float ln=smoothstep(.12,.0,min(f,1.-f))*step(.55,hl.y)*smoothstep(-.35,.35,vn(p*26.,87.));vec4 c=cel(p*(150.),88.);float bu=smoothstep(.16*c.w+.05,.11*c.w+.03,c.y)*step(.86,c.z);
 float cl=sat01(.5+.6*w.y+.35*vn(p*85.,89.));C=mix(FAT*1.05,FLESH*1.15,.18+.45*cl)*(.95+.08*hl.x);C=mix(C,DEEP*1.4,.35*smoothstep(R*.2,R*.95,d)*cl);C*=1.-.16*ln;C*=1.-.5*bu;
 // the ripples a blade or a break leaves in it, wide apart, round one point of its rim
 vec2 o=(h2(vec2(5.,5.),90.)-.5)*R*3.;float r=length(p-o),rp=sin(r*(210.+90.*vn(p*9.,91.))+3.*w.x);H=.0016*fbm(p*38.,92.)+.00055*rp*smoothstep(-.2,.5,vn(p*14.,93.))-.0016*bu-.00025*ln;Q=.27+.1*cl;F=0.;
}
// rope: three strands laid round each other, each of many yarns, and every yarn ended somewhere else. The bundles are the ropes; between them is loose twine
void rope(vec2 p,float d,vec3 skin){
 int nB=int(sd(0,1).z);float bf=9.;vec4 A=vec4(0.,0.,.02,0.),B=vec4(0.);for(int i=0;i<nB;i++){vec4 a=sd(4,i*2);float f=length(p-a.xy)/a.z;if(f<bf){bf=f;A=a;B=sd(4,i*2+1);}}
 float s=floor(B.y*50.)+90.;vec2 q=rot(A.w)*(p-A.xy)/A.z;q+=vec2(vn(q*1.3,s+2.),vn(q*1.3,s+3.))*.10;float l=length(q),an=atan(q.y,q.x)+.5*l,si=floor(an/2.0944+.5),da=an-si*2.0944,sm=l*sin(1.0472-abs(da)),rim=1.03-.15*pow(abs(da)/1.0472,3.)-l,e=min(sm,rim)*A.z;
 vec2 y=(p-A.xy)+vec2(vn(p*150.,s+4.),vn(p*150.,s+5.))*.0022+vec2(vn(p*420.,s+10.),vn(p*420.,s+11.))*.0008;vec4 c=cel(y*(200.+70.*B.x)+si*5.,s);float in_=smoothstep(-.0004,.0009,e),gr=smoothstep(0.,.20,c.x),old=smoothstep(.0052,.0014,rim*A.z);vec2 sc=vec2(cos(si*2.0944),sin(si*2.0944))*.52;float dm=length(rot(-.5*l)*q-sc)/.5;
 // the broken fibres of a yarn lie over to one side, like a wet brush
 float fq=1./(2.4*PX);vec2 z=rot(c.w*6.283+an)*(y+vec2(vn(y*330.,s+12.),vn(y*330.,s+13.))*.0012);float fb=vn(z*vec2(fq*.13,fq),s+8.)*.65+vn(z*vec2(fq*.3,fq*.6)+5.,s+9.)*.45,tip=smoothstep(-.45,.60,fb+.40*(c.z-.5)-.55*c.y);
 // new fibre is straw, the tar and the weed went in only so far
 vec3 k=mix(FLESH*.75,mix(FAT*2.0,FLESH*2.1,c.w*.6),tip)*(.86+.28*c.z);k=mix(k,skin*1.15*(.45+.8*tip),old*.7);k*=.45+.55*gr;k=mix(k,vec3(dot(k,vec3(.3,.5,.2)))*vec3(1.06,1.,.88),.45);
 vec4 t=cel(p*300.+vec2(vn(p*90.,s+6.),vn(p*90.,s+7.))*1.4,97.);float t2=vn(rot(t.w*6.283)*p*vec2(fq*.15,fq),98.);vec3 tw=mix(FLESH,skin,.5)*(.26+.45*t.z+.3*t2)*(.4+.6*smoothstep(0.,.2,t.x));
 C=mix(tw,k,in_);H=mix(-.0085+.004*(t.z-.5)+.0004*t2,(c.z-.45)*.0042+.00035*fb+.0006*tip-.0007*(1.-gr)-.0032*dm*dm-.0050*exp(-max(e,0.)/.0016)+.003*(h2(vec2(si,B.y*31.),92.).x-.5),in_);Q=.96;F=0.;G=mix(.75,1.,in_);
}
// the arm or the wall of a squid: no bundles, but fine rings round it and thin sheets from the outside in, white and a little clear
void mantle(vec2 p,float d,vec2 on,vec3 skin,float T){
 vec2 w=vec2(vn(p*42.,21.),vn(p*42.,22.));float ds=d+.0003*vn(p*420.,25.),x=ds-T,rg=ds*1150.+1.6*vn(on*70.,111.)+1.2*vn(p*90.,112.),sh=vn(on*330.,113.)*.6+vn(on*900.,114.)*.4,cl=sat01(.5+.5*vn(p*34.,115.)+.25*vn(p*130.,116.)),dp=smoothstep(0.,R*.7,ds);
 C=mix(FLESH*1.06,DEEP*1.15,.20*cl+.30*dp)*(1.+.035*sin(rg)+.05*sh);C=mix(C,FAT*1.12,.5*smoothstep(.35,.9,sh)*(1.-dp));C=mix(C,C*vec3(.86,.93,1.04),.6*cl);
 // under the skin a clearer band, then a thin sheet; the skin itself is specks of colour in a clear film
 C=mix(C,C*vec3(.70,.76,.80),smoothstep(.0032,.0008,abs(x-.0030))*.55);C=mix(C,vec3(.86,.84,.80),.5*smoothstep(.0007,.0001,abs(x-.0056-.0006*w.x)));
 if(x<0.){vec4 c=cel(p*1300.,117.);C=mix(mix(skin*.9,vec3(.80,.74,.70),.35),skin*.45,smoothstep(.42,.2,c.y));}
 H=.00016*sin(rg)*.5+.0002*sh+.0010*vn(p*30.,118.)+.0004*w.y;Q=.16;F=.05*step(.93,h2(p*300.,30.).x);G=0.;
}
void jelly(vec2 p,float d){
 float l=d*330.+2.2*fbm(p*46.,93.);vec4 c=cel(p*120.+vec2(vn(p*60.,94.),vn(p*60.,95.)),96.);float in_=smoothstep(0.,R*.7,d);C=mix(FAT,mix(FLESH,DEEP,in_),smoothstep(TF*.6,TF*1.3,d));C*=.8+.3*sin(l);C=mix(C,FAT*1.15,.55*smoothstep(.08,.01,c.x));
 H=.0011*sin(l)*.4+.003*smoothstep(0.,.3,c.x)-.004*in_;Q=.08;F=0.;G=in_*(.25+.75*smoothstep(.2,.45,c.x))*(.5+.5*c.z);
}
void main(){
 vec4 a0=sd(0,0),a1=sd(0,1),a2=sd(0,2),a3=sd(0,3),a4=sd(0,4),a5=sd(0,5),a6=sd(0,6),a7=sd(0,7),a8=sd(0,8),a10=sd(0,10),a12=sd(0,12),a13=sd(0,13);
 HS=a0.x;SEED=a0.y;TEAR=a0.z;LOOK=int(a0.w);TF=a2.z;WALL=a2.w;R=a3.z;PX=a3.w;Z=clamp(PX/.00072,1.,2.6);FAT=a4.rgb;FIB=a4.w;FLESH=a5.rgb;DEEP=a6.rgb;BONE=a7.rgb;ORGAN=a8.rgb;ROE=a8.w;EGGS=a10.rgb;BACK=a13.xy;
 vec2 p=(uv*2.-1.)*HS;int nE=int(a1.x),nO=int(a1.y),nV=int(a1.w),nG=int(a2.x);C=FLESH;H=0.;Q=.4;F=0.;G=0.;
 // how far in from the outline
 float d=1e6;vec2 on=vec2(0.);int ei=0;float et=0.;for(int i=0;i<nE;i++){vec4 e=sd(1,i);vec2 ba=e.zw-e.xy,pa=p-e.xy;float t=clamp(dot(pa,ba)/max(dot(ba,ba),1e-10),0.,1.);vec2 q=pa-ba*t;float l=dot(q,q);if(l<d){d=l;on=e.xy+ba*t;ei=i;et=t;}}d=sqrt(d);
 vec4 sk=mix(sd(2,ei),sd(2,ei+1<nE?ei+1:ei),et*.5);vec3 skin=sk.rgb;float T=sk.a;
 bool fleshy=LOOK<=2||LOOK==13||LOOK==10&&FIB>.3;
 if(fleshy){TF/=Z;R/=Z;if(LOOK==13)mantle(p/Z,d/Z,on/Z,skin,T/Z);else flesh(p/Z,d/Z,on/Z,skin,T/Z);TF*=Z;R*=Z;H*=Z;}
 else if(LOOK==8){bone(p/Z,(d+.0012)/Z,R/Z,1.,131.);C=mix(C,skin,smoothstep(.0007,.0002,d)*.8);H*=Z*1.6;} // a thing that is bone all through
 else if(LOOK==10)slag(p,d,on);else if(LOOK==5)wood(p,d,skin);else if(LOOK==6)rope(p,d,skin);else if(LOOK==7)wax(p,d);else if(LOOK==9)stone(p,d);else if(LOOK==11)silt(p,d);else if(LOOK==3||LOOK==12)jelly(p,d);
 else if(LOOK==4){ // a shell with nothing in it: the wall, then the dark
  if(a12.w>.5)rope(p,d,skin);else{float q=d/T;vec4 c=cel(p*700.,97.);C=skin*mix(1.5,1.1,q)*(.75+.4*c.z);H=.0004*vn(p*600.,98.);Q=.5;}
  float v=smoothstep(T*.92,T*1.05,d+.0008*vn(p*200.,99.));G*=1.-v;C=mix(C,vec3(.0025),v);H=mix(H,-.05,v);Q=mix(Q,.9,v);}
 // the cavity of a trunk, and what lies in it
 if(WALL>0.&&fleshy&&d>WALL-.0012){
  float dc=d-WALL+.0012*vn(p*120.,100.);vec2 pw=p+vec2(vn(p*30.,101.),vn(p*30.,102.))*.0035;float f1=9.,f2=9.;int oi=-1;vec2 ol=vec2(0.);vec4 A=vec4(1.),B=vec4(0.);
  for(int i=0;i<nG;i++){vec4 a=sd(6,i*2),b=sd(6,i*2+1);vec2 q=rot(b.x)*(pw-a.xy);float f=(length(q/a.zw)-1.)*min(a.z,a.w);if(f<f1){f2=f1;f1=f;oi=i;ol=q;A=a;B=b;}else f2=min(f2,f);}
  float be=min(-f1,(f2-f1)*.55),s=B.w*60.+110.;int ty=int(B.y);
  // between them: thin wet sheets with fat in their folds
  float fo_=vn(pw*42./Z,103.)+.5*vn(pw*105./Z,105.);C=mix(ORGAN*.45+vec3(.03,.004,.004),FAT*.5,.45*smoothstep(.2,.6,fo_));H=-.014+.0012*Z*fo_;Q=.14;F=.5;G=0.;
  if(be>-.0008){float r0=min(A.z,A.w),rr=length(ol/A.zw),dome=sqrt(sat01(be/(r0*.6)));vec2 oz=ol/Z;vec4 c=cel(oz*420.+7.,s),c2=cel(oz*1300.,s+1.);vec3 o=ORGAN*(.8+.5*B.z);float h=-.011+.008*dome;
   if(ty==0){ // lung: a sponge, with pale pipes in it
    float mt=sat01(.5+.9*vn(oz*34.,s+3.)+.35*vn(oz*110.,s+4.));C=mix(mix(vec3(.50,.17,.16),vec3(.17,.028,.035),mt),o*2.,.22)*(.70+.5*c2.y)*(.88+.24*c.z);C*=1.-.5*smoothstep(.3,.12,c2.y)*step(.3,c2.z);H=h+Z*(-.0010*smoothstep(.3,.1,c2.y)+.0008*vn(oz*60.,s+5.));Q=.24;F=.10+.35*mt*mt;
    vec4 pi=cel(oz*58.+3.+vec2(vn(oz*70.,s+8.),vn(oz*70.,s+9.))*.16,s+2.);float pr=.05+.20*pi.w*pi.w,pd=pi.y-pr;if(pi.z>.56){float wl=smoothstep(.045,.02,abs(pd));C=mix(C,vec3(.58,.40,.36),wl*.75);if(pd<-.03){C=vec3(.02,.003,.003);H-=.006;}H+=wl*.0008*Z;}}
   else if(ty==1){ // heart: a thick wall round clotted chambers
    float wl=.42+.12*vn(ol*60.,s+2.);vec2 q2=ol/A.zw;float ch=min(length(q2-vec2(.22,.1))-.33,length(q2-vec2(-.36,-.12))-.24);C=o*vec3(2.2,.8,.7)+vec3(.05,0.,0.);C*=(.72+.4*vn(rot(rr*3.)*oz*vec2(130.,420.),s+3.));H=h+.001*c.y;Q=.2;C=mix(C,FAT*.8,smoothstep(.86,.95,rr)*.7);
    if(ch<0.){float dl=smoothstep(0.,-.12,ch);C=mix(vec3(.4,.12,.1),vec3(.055,.004,.005)*(1.+.8*c.z),dl);H=h-.012*dl;F=.9;Q=.08;}}
   else if(ty==2){ // liver: close, smooth and dark, with a few open veins
    C=mix(o*vec3(1.5,.75,.6),vec3(.12,.022,.014),.6)*(.86+.2*c.z)*(.95+.1*c2.z);H=h+.0002*c.x;Q=.12;F=.1;vec4 ve=cel(oz*55.,s+4.);float vd=ve.y-(.08+.09*ve.w);if(ve.z>.4){C=mix(C,vec3(.5,.3,.25),smoothstep(.05,.02,abs(vd))*.8);if(vd<-.03){C=vec3(.02,.002,.002);H-=.004;F=1.;}}}
   else if(ty==3||ty==4){ // gut: a pale wall in folds round what it was carrying
    float tw=r0*(ty==3?.3:.17),fo=.25*sin(atan(ol.y,ol.x)*(ty==3?7.:11.)+vn(ol*90.,s)*2.),in_=be-tw*(1.+fo);C=mix(o*vec3(2.4,1.7,1.7)+vec3(.12,.05,.05),vec3(.62,.38,.34),.5)*(.85+.25*c.z);C=mix(C,C*vec3(1.15,.62,.58),smoothstep(-.0014,0.,in_));H=h+.0022*sin(sat01(be/tw)*3.14);Q=.12;
    if(in_>0.){float k=smoothstep(0.,.002,in_);C=mix(C,mix(vec3(.10,.075,.03),vec3(.05,.02,.012),B.z)*(.7+.6*c.z),k);H=mix(H,h-.007,k);Q=.2;F=.25;}
    // threads of vessels on its outside
    float vs=smoothstep(.10,.02,abs(vn(ol*110.,s+6.)))*smoothstep(tw,.0,be);C=mix(C,vec3(.22,.012,.02),vs*.5);}
   else if(ty==5){ // roe, packed in its skin
    vec4 e=cel(ol*190.,s+7.);float r=sat01(1.-e.y/.52);C=EGGS*(.35+.75*r)*(.85+.3*e.z);C=mix(C,vec3(.012,.012,.014),smoothstep(.2,.12,length(vec2(e.y,0.)))*.9);C=mix(ORGAN*.5,C,smoothstep(0.,.12,r));H=h+.003*sqrt(r);Q=.1;F=.1;G=0.;}
   else{ // kidney: a red rind, darker cones inside, a pale hollow in the middle
    float cn=.5+.5*sin(atan(ol.y,ol.x)*7.);C=mix(o*vec3(2.1,.8,.7),o*vec3(1.2,.45,.5),smoothstep(.75,.6,rr)*(.4+.6*cn));C=mix(C,FAT*.9,smoothstep(.32,.2,rr));H=h;Q=.16;F=.15;}
   C*=.45+.55*smoothstep(0.,.0035,be);}
  // the lining of the wall: a thin shining sheet
  float li=smoothstep(.0016,.0004,abs(dc-.0004));C=mix(C,vec3(.55,.40,.38),li*(.30+.35*vn(p*40.,104.))*step(dc,.0016));H=mix(H,-.004,smoothstep(.004,0.,dc));
 }
 // bones, whatever they went through
 float inb=0.;{float e=-1.,r=.01,k=0.,s=0.;vec2 cc=vec2(0.);for(int i=0;i<nO;i++){vec4 a=sd(3,i*2),b=sd(3,i*2+1);vec3 q=vec3(p-a.xy,0.);q-=b.xyz*dot(q,b.xyz);float an=atan(q.y,q.x),l=length(q),rw=a.z*(1.+.08*sin(an*2.+b.w*40.)+.08*sin(an*3.+b.w*90.)+.02*vn(vec2(an*3.,b.w*7.),130.));float x=rw-l;
   float kd=a.w;if(a.w==3.&&LOOK<=13){ // a vertebra: its body, hollowed where the cord runs behind it; the arch round that, a blade to the back, a wing with a knob to each side. In shares of its body's radius
    vec2 z=(p-a.xy)/a.z,sv=vec2(-BACK.y,BACK.x);z+=vec2(vn(z*2.3,b.w*50.+3.),vn(z*2.3,b.w*50.+4.))*.09+vec2(vn(z*7.,b.w*50.+5.),vn(z*7.,b.w*50.+6.))*.02;float v=dot(z,BACK),u=abs(dot(z,sv));vec2 w=vec2(u,v-1.26);
    float bd=x/a.z-.20*exp(-dot(w,w)*5.),cn=.41-length(w*vec2(.9,1.06)),t=sat01((v-1.72)/1.1),t2=sat01(((u-.45)*.94+(v-1.30)*.34)/1.1);
    float th=max(.15-abs(length(w)-.57),max(mix(.14,.22,t*t)-length(vec2(u,v-mix(1.72,2.82,t))),mix(.16,.24,t2*t2)-length(vec2(u,v)-vec2(.45,1.30)-vec2(.94,.34)*1.1*t2)));
    if(th>bd)kd=4.;x=min(max(bd,th),-cn)*a.z;
    if(cn>-.03){float in_=smoothstep(-.01,.02,cn);vec2 q2=w/.41;float cd=smoothstep(.74,.66,length(q2*vec2(.92,1.18))),gm=smoothstep(.09,.0,abs(q2.x-.20-.22*q2.y*q2.y)-.05)*smoothstep(.42,.3,abs(q2.y))+smoothstep(.07,.0,abs(q2.y))*step(q2.x,.2);vec3 cv=mix(mix(FAT*.5,vec3(.30,.06,.05),.5),vec3(.80,.74,.62)*(.9+.12*vn(p*400.,133.)),cd);cv=mix(cv,vec3(.56,.42,.38),cd*sat01(gm)*.75);C=mix(C,cv,in_);H=mix(H,-.0035+.0032*cd,in_);Q=mix(Q,.14,in_);if(in_>.5)F=.3*(1.-cd);}}
   if(x>e){e=x;r=a.z;k=kd;s=b.w*70.+131.;cc=a.xy;}}
  float eg=e+.0003*vn(p*380.,132.);inb=smoothstep(-.004,-.001,eg);
  if(e>-.0045&&nO>0){ // round it the flesh has let go: a dark gap, and the thin skin of the bone standing in it
   float gp=smoothstep(-.0030,-.0012,eg)*step(eg,0.),pe=smoothstep(.0005,.0001,abs(eg+.0006));C=mix(C,vec3(.045,.004,.004),gp*.8);H-=.003*gp;F=max(F,.45*gp);C=mix(C,vec3(.58,.40,.36),pe*.5);H+=pe*.0010;}
  if(eg>0.&&nO>0){float h0=H;bone((p-cc)/Z,eg/Z,r/Z,k,s);H*=Z;if(LOOK==10){float hd=smoothstep(r*.38,r*.24,eg);C=mix(vec3(.05,.03,.025),vec3(.36,.33,.30)*(.55+.5*vn(p*120.,134.)),hd)*(.8+.3*vn(p*420.,135.));G=(1.-hd)*(.45+.4*vn(p*90.,136.));Q=.8;}}}
 // vessels, nerves, sinews
 for(int i=0;i<nV;i++){vec4 a=sd(5,i);float ty=floor(a.w),sq=fract(a.w),an=sq*6.283;vec2 q=rot(an)*(p-a.xy);q.y*=ty==1.?1.75:ty==3.?1.5:ty==5.?1.5:1.08;float l=length(q)*(1.+.07*sin(atan(q.y,q.x)*3.+an*5.)),x=a.z-l;if(x<-.0022)continue;float s=float(i)*5.+140.;
  float ha=smoothstep(-.0022,-.0004,x)*step(x,0.);C=mix(C,mix(FAT*.8,vec3(.5,.24,.22),.5)*(.8+.4*vn(p*500.,s)),ha*.65);
  if(x>0.){if(ty<1.5){float wl=ty<.5?a.z*.34:a.z*.12+.00012;if(x<wl){C=mix(vec3(.80,.56,.50),vec3(.56,.26,.24),x/wl)*(.9+.2*vn(vec2(atan(q.y,q.x)*4.,x*3000.),s));H+=.0010;Q=.24;F=0.;}else{C=vec3(.030,.0025,.003);H-=.0050;Q=.12;F=ty<.5?1.:.8;}}
   else if(ty<2.5){float nr=max(.0009,a.z*.42);vec4 c=cel(q/nr,s+1.);float rd=smoothstep(.02,.22,c.x);C=mix(vec3(.50,.27,.21),vec3(.80,.66,.48)*(.88+.2*c.z),rd);C=mix(C,vec3(.66,.46,.40),smoothstep(.0004,.0001,x));H+=.0005+.0004*rd;Q=.24;F=0.;}
   else if(ty<3.5){vec4 c=cel(q*vec2(900.,900.),s+2.);C=vec3(.86,.82,.77)*(.84+.18*smoothstep(0.,.15,c.x));H+=.0011;Q=.18;F=0.;}
   else if(ty<4.5){ // the windpipe: a hoop of gristle, blue-white, lined with thin pink skin, and nothing in it
    float wl=a.z*.24,an2=atan(q.y,q.x);if(x<wl*1.35){float u=x/wl;C=u<1.?mix(vec3(.62,.50,.46),vec3(.72,.78,.76),smoothstep(0.,.25,u)*smoothstep(1.,.8,u))*(.94+.1*vn(p*420.,s)):vec3(.56,.22,.20);H+=u<1.?.0022:.0012;Q=.2;F=0.;}else{C=vec3(.02,.006,.006);H-=.012;Q=.3;F=0.;}}
   else{ // the gullet: a collapsed tube, its lining thrown in folds
    float an2=atan(q.y,q.x),rr=length(q)/a.z,st=.30+.16*cos(an2*5.+an*3.)+.07*cos(an2*9.);C=mix(vec3(.62,.30,.27),FLESH*1.3,smoothstep(.55,.9,rr))*(.9+.2*vn(q*700.,s));H+=.0016*smoothstep(1.,.7,rr);if(rr<st){C=vec3(.10,.016,.014);H-=.0036;}else C=mix(C,vec3(.74,.46,.42),smoothstep(.16,.02,rr-st)*.8);Q=.16;F=0.;}
   if(LOOK==10)C*=.25;}}
 // eggs in the meat of what has carried them too long: a clutch here and there in a pocket of its own, clear amber beads with a drop of oil in each
 if(ROE>0.&&fleshy&&d>TS*1.5+.004&&H>-.008&&inb<=0.){vec2 pz=p/Z;float g=vn(pz*17.,150.)+.25*vn(pz*47.,152.),in_=smoothstep(.80,.94,g+ROE*.8);if(in_>0.){vec4 e=cel(pz*165.,151.);float rr=e.y/(.40+.09*e.w),z=sqrt(max(1.-rr*rr,0.));C=mix(C,vec3(.10,.012,.010),in_*.6);H-=.0022*Z*in_;
  if(e.z<.25+.75*in_&&rr<1.){vec2 of=(e.zw-.5)*.7;float oil=smoothstep(.34,.16,length(vec2(rr*cos(e.z*50.),rr*sin(e.z*50.))-of));vec3 c=mix(EGGS*vec3(.62,.24,.10),EGGS*vec3(1.05,.62,.34),rr*rr*.8)*(.75+.3*e.z);c=mix(c,EGGS*vec3(1.25,.95,.55),oil*.5);C=mix(C,c,smoothstep(1.,.88,rr));H+=.0026*Z*z;Q=.05;F=0.;}}}
 // the meat of a burning thing: charred, and lit from the seams
 if(LOOK==10&&fleshy){vec2 pz=p/Z,pw=pz+vec2(vn(pz*60.,152.),vn(pz*60.,153.))*.004;float in_=sat01((d-.012)/max(R*.75,.01)),lo=vn(pz*21.,156.)+.4*vn(pz*52.,157.),c1=abs(vn(pw*78.,154.)+.38*vn(pw*190.,155.)),c2=abs(vn(pw*205.,158.)+.4*vn(pw*470.,160.)),wd=.035+.16*sat01(in_*.7+lo*.8);
  // the seams of the meat are the widest cracks; where it is hottest the crust has sunk and the melt stands open
  float sm=max(smoothstep(wd,wd*.25,c1),max(SEAM*(.5+.5*in_),.55*smoothstep(wd*.9,wd*.2,c2)*smoothstep(-.3,.3,lo+in_-.4))),open_=smoothstep(.55,1.05,in_*.8+lo*.9),ht=mix(sm*(.34+.75*in_+.3*lo),.72+.28*vn(pw*130.,159.),open_*.85);
  float nb=1.-inb;C=mix(C,mix(vec3(.022,.017,.015),vec3(.085,.07,.06),sat01(.4+.7*vn(pw*240.,161.)))*(.7+.5*vn(pw*600.,162.)),nb*.9);G=mix(G,sat01(ht)*smoothstep(.003,.018,d),nb);H+=nb*Z*(-.0016*sm*(1.-open_)-.0016*open_+.0010*vn(pw*150.,163.)*(1.-open_));Q=mix(Q,mix(.62,.3,open_),nb);F=0.;
  float cr=smoothstep(.009,.005,d+.0015*vn(p*170.,158.))*nb;vec4 v=cel(pz*520.,159.);C=mix(C,vec3(.05,.04,.034)*(.5+.9*v.z)*(1.-.5*smoothstep(.3,.18,v.y)),cr);G*=1.-cr*.85;H+=cr*(.0016*v.z-.0008);Q=mix(Q,.88,cr);}
 // what the edge left: faint long waves across everything it went through, and here and there a scratch
 {vec2 tv=a12.xy;float al=dot(p,vec2(-tv.y,tv.x)),ac=dot(p,tv)+al*al*.5/max(R,.02)+.0016*vn(p*24.,164.);float k=(1.-TEAR)*smoothstep(.0,.6,vn(p*17.,160.)+.15);H+=k*(.00007*sin(ac*1500.+2.4*vn(p*45.,161.))+.00003*sin(ac*4100.+3.*vn(p*30.,162.)));float sc=vn(vec2(ac*900.,al*9.),163.);H-=(1.-TEAR)*.00016*smoothstep(.74,.92,sc);}
 float h=clamp(H/${SEC_TALL}+${SEC_LOW},0.,1.)*65535.,hi=floor(h/256.);
 oA=vec4(sqrt(clamp(C,0.,1.)),sat01(F));oH=vec4(hi/255.,(h-hi*256.)/255.,Q,sat01(G));
}`;
// second pass. The liquid finds the hollows, runs down from where it wells up, and levels the relief it covers
const FS_SECTION2 =
  GLSL_SECTION +
  `
in vec2 uv;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;uniform sampler2D uA;uniform sampler2D uH;uniform float uN;
float ht(vec2 q){vec4 h=texelFetch(uH,ivec2(clamp(q,vec2(0.),vec2(uN-1.))),0);return ((h.r*65280.+h.g*255.)/65535.-${SEC_LOW})*${SEC_TALL};}
void main(){vec4 a0=sd(0,0),a1=sd(0,1),a3=sd(0,3),a4=sd(0,4);SEED=a0.y;int LOOK=int(a0.w);float HS=a0.x,R=a3.z,px=2.*HS/uN,Z=clamp(px/.00072,1.,2.6);vec2 q=gl_FragCoord.xy,p=(uv*2.-1.)*HS,gv=a3.xy;vec4 A=texelFetch(uA,ivec2(q),0),B=texelFetch(uH,ivec2(q),0);float h=ht(q);
 float a=ht(q+vec2(-1.,-1.)),b=ht(q+vec2(0.,-1.)),c=ht(q+vec2(1.,-1.)),d=ht(q+vec2(-1.,0.)),e=ht(q+vec2(1.,0.)),f=ht(q+vec2(-1.,1.)),g=ht(q+vec2(0.,1.)),i=ht(q+vec2(1.,1.));
 vec2 s1=vec2((c+2.*e+i)-(a+2.*d+f),(f+2.*g+i)-(a+2.*b+c))/(8.*px),s2=vec2(0.);
 // how much stands round it, near and further off
 float oc=0.,hb=0.;for(int k=0;k<12;k++){float an=float(k)*.5236+.2;vec2 v=vec2(cos(an),sin(an));for(int j=0;j<4;j++){float r=(j==0?.0007:j==1?.0018:j==2?.0042:.0095)*Z,l=max(r/px,1.);float x=ht(q+v*l);oc+=clamp((x-h)/(l*px)-.10,0.,1.6)*(j==3?.7:1.);if(j<3)hb+=x*(j==0?.2:.4);if(j==2)s2+=v*(x-h)/(l*px);}}
 hb/=12.;s2*=.1667;float ao=exp(-oc*.046);
 // what the vessels let go runs down from each of them: a thin wash that widens, and in it a crooked thread that thins, stops, and ends in a drop
 float fl=0.,fu=0.,ws=0.;vec2 fn=vec2(0.);float gl=length(gv);int nV=int(a1.w);if(gl>.05){vec2 gd=gv/gl,sdv=vec2(-gd.y,gd.x);for(int k=0;k<nV;k++){vec4 v=sd(5,k);float ty=floor(v.w),sq=fract(v.w);if(ty>1.5||v.z<.0009&&sq>.5)continue;vec2 z=p-v.xy;float y=dot(z,gd),len=(.016+.07*sq*sq)*(ty<.5?1.5:1.)*(.4+.6*gl)*max(1.,R/.05),lw=len*1.7;if(y<-v.z||y>lw)continue;
   float wv=(.0048*vn(vec2(y*62.,sq*37.),201.)+.0016*vn(vec2(y*190.,sq*91.),202.))*smoothstep(0.,.012,y),x=dot(z,sdv)+wv,u=max(y,0.)/len,xw=abs(dot(z,sdv)+wv*.5)/(v.z*1.5+.30*max(y,0.)*(.6+.8*sq));
   if(xw<1.)ws=max(ws,smoothstep(1.,.35,xw+.55*vn(vec2(dot(z,sdv)*190.,y*26.+sq*50.),204.)+.2*vn(z*330.,205.))*smoothstep(lw,lw*.25,y)*(ty<.5?1.:.75));
   if(y<0.||y>len*1.05)continue;float wd=v.z*(ty<.5?.75:.9)*mix(1.,.45,smoothstep(0.,.35,u))*(1.+.35*vn(vec2(y*150.,sq*53.),203.))+.0011*exp(-pow((u-.97)*len/.0022,2.));float c0=1.-abs(x)/max(wd,.0002);if(c0>0.&&c0>fl){fl=c0;fu=u;fn=sdv*-sign(x)*(1.-c0);}}}
 bool dryst=LOOK>=3&&LOOK<=7||LOOK==9||LOOK>=11&&LOOK<=12;
 // it stands level in the hollows: how deep, in metres. More of it low down, and near where it wells up. The number that is kept is also the order in which
 // places are covered: a face is laid bare first, and the blood comes over it
 float low=dot(p,gv)/max(R,.01),dp=(hb-h)*1.2/Z+.00095*(fbm(p*30./Z,4.)*1.5+.35*fbm(p*125./Z,6.))+.00065*low+.0011*A.a+.00016+.0006*ws,bl=dryst?0.:sat01(smoothstep(-.00008,.00016,dp)*.42+smoothstep(.0001,.0015,dp)*.58);if(!dryst){bl=max(bl,ws*(.34+.12*vn(p*70.,206.)));bl=max(bl,smoothstep(0.,.45,fl)*(.92-.30*fu));}
 float lv=smoothstep(.40,.75,bl);vec2 sl=mix(s1,s2*.8,lv*.86);vec3 n=normalize(vec3(-sl,1.));n=normalize(n+vec3(fn*smoothstep(0.,.3,fl)*.8,0.));
 if(LOOK==10||dryst)bl=B.a;
 oA=vec4(A.rgb,bl);oB=vec4(n.xy*.5+.5,B.b,ao);}`;
// ───── set into the main shader, beside the wounds (GORE): what a pixel of such a face does with its picture, and the parts of a cut that are true
// geometry. vSc.z says which (in sixteenths): 1 the picture, 2 threads of parted cloth or rope, 3 the lip of cut skin, 4 a hard thing cut through,
// 5 the side of a bone, 6 the wall of a hollow. The picture of the body's own surface stays off all of these.
GORE.vd += `
#ifdef WND
layout(location=13) in vec4 a_sc;out vec4 vSc;
#endif`;
GORE.v += `
#ifdef WND
 vSc=a_sc;if(a_sc.z>.03){vWm=0u;vWp=vec4(0.);}
#endif`;
GORE.fd += `
#ifdef WND
in vec4 vSc;uniform sampler2DArray uSec;
// red has nothing to live on in the light of the deep, so part of it is taken as white
vec3 scW(vec3 c){return dot(c,vec3(.30,.50,.20))*vec3(1.18,.98,.92)-c;}
#endif`;
GORE.f += `
#ifdef WND
 if(vSc.z>.03){int sc_=int(vSc.z*65535.+.5),sk=sc_>>12,no_=(sc_&4095)>>5;vec4 I_=no_>0?gt(${GORE_LINES+1},no_):vec4(0.);float t_=max(0.,uT-I_.x),lay_=I_.w*2.;
  // how the wet on it has aged, how hot it is still, how much of its light is taken as white
  vec4 uSw=no_>0?vec4(.25+.8*smoothstep(-.3,2.6,t_),smoothstep(14.,80.,t_),I_.y*(.42+.58*exp(-t_/26.)),I_.z):vec4(0.);if(sk==1&&lay_<0.)sk=6;vec3 nf=normalize(vWn),Nf=nf,X=vWb.xyz,dx=dFdx(X),dy=dFdy(X);if(!gl_FrontFacing&&sk!=1)nf=-nf;float pf=max(length(dx),length(dy)),wet=uSw.x,old=uSw.y;vec3 own=alb;wEm=vec3(0.);wSh=vec3(1.);wCoat=0.;wCn=1.;em=0.;metal=0.;ao=1.;
  if(sk==1){float hs=vSc.w*2.;vec2 P=(vSc.xy-.5)*2.*hs,ux=dFdx(vSc.xy),uy=dFdy(vSc.xy);vec4 A=texture(uSec,vec3(vSc.xy,lay_)),B=texture(uSec,vec3(vSc.xy,lay_+1.));vec2 Bs=texture(uSec,vec3(vSc.xy,lay_+1.),2.6).xy*2.-1.;
   vec3 r1=cross(dy,nf),r2=cross(nf,dx),T1=normalize(r1*ux.x+r2*uy.x+nf*1e-9),T2=normalize(r1*ux.y+r2*uy.y+nf*1e-9);
   // finer than the picture holds: the grain of wet flesh
   vec4 g=gdt(${GORE_L('FLESH')},P,30.,pf);vec2 z=gn(P*26.,pf*26.),z2=gn(P*7.,pf*7.);vec2 m=(B.xy*2.-1.)+(g.xy*2.-1.)*.10+z*.05,ms=Bs+z2*.10;
   float lk=gt(int(uGC.w),9).x,ct=lk<2.5||lk==8.||lk==13.?.55:lk==3.||lk==12.?.8:lk==7.?.3:0.;
   alb=A.rgb*A.rgb*(.84+.32*g.b);rough=clamp(B.z+(g.a-.5)*.2,.06,1.);ao=B.w;sss=ct;
   if(lk==4.){float hl=smoothstep(.13,.07,max(A.r,max(A.g,A.b)));ao*=1.-hl;wSh*=1.-hl;alb*=1.-hl;} // into a hollow no light comes
   if(lk>3.5&&lk<7.5&&lk!=7.&&A.a>.02){ // broken fibres, laid over in tufts as they came
    float a=gn(P*2.3,pf*2.3).x*13.+gn(P*8.,pf*8.).y*4.;vec2 dr=vec2(cos(a),sin(a)),u=vec2(dot(P,dr),dot(P,vec2(-dr.y,dr.x)));vec2 f1=gn(u*vec2(3.,46.),pf*30.),f2=gn(u*vec2(7.,120.)+.3,pf*80.);float f=(f1.x+f1.y*.6)*1.7+(f2.x+f2.y*.6)*1.5;
    alb*=mix(1.,clamp(1.+1.7*f,.2,2.4),A.a);m+=vec2(-dr.y,dr.x)*(f1.y+f2.y)*.8*A.a;ao*=mix(1.,.72+.28*sat01(.5+f),A.a);}
   if(uSw.z>0.){ // it burns
    float h=A.a*uSw.z*(.85+.3*g.b);wEm+=ghot(h*1.12)+vec3(.55,.05,.004)*h*h;alb*=1.-.5*h;sss=0.;wCoat=.1;}
   else{float k=ct>.5?sat01(A.a+(wet-1.)*.75)*(1.-.25*old):0.,th=smoothstep(.42,.80,k),fi=smoothstep(.0,.42,k);vec3 b=gblood(P*1.7,pf),bt=b/max(max(b.r,max(b.g,b.b)),1e-4);float op=mix(gt(int(uGC.w),5).y,1.,.55);
    // thin, it only colours what is under it; where it stands it is itself, dark and level, with a darker line where it ends
    alb*=mix(vec3(1.),mix(vec3(1.),bt,.62)*.80,fi*op);vec3 bs=b*mix(1.6,.62,smoothstep(.60,1.,k))*(1.-.45*old);alb=mix(alb,bs,th*op*.93);alb*=1.-.35*op*exp(-pow((k-.45)/.05,2.));
    rough=mix(rough,mix(.09,.45,old),th);wCoat=mix(mix(ct,max(ct,.85),fi),1.,th)*(1.-.75*old);wEm+=b*uGB.w*th*.8;sss=mix(sss,.35,th);m=mix(m,ms,th*.85);}
   Nf=normalize(T1*m.x+T2*m.y+nf*sqrt(max(1.-dot(m,m),.04)));
   // the wet over it is smoother than what it covers: its shine runs in broad soft lights
   Ng=normalize(vR*(T1*ms.x+T2*ms.y+nf*sqrt(max(1.-dot(ms,ms),.04))));wCn=.15;}
  else if(sk==2){ // threads: each its own length, thinner to the end, bent its own way; they lean together in tufts, and cross
   int lk=int(vSc.w*16.+.5);float s=vSc.x*4.,v=vSc.y,dn=lk==3?430.:lk==2?300.:900.,vv=v*(.35+.65*v),b=1.,q=0.,ns=0.,vl=0.;
   float x=s*dn+(textureLod(uCau,vec2(s*5.1,.31),2.).b-.5)*(lk==3?.050:.026)*dn*vv+(textureLod(uCau,vec2(s*23.,v*.21),1.).a-.5)*.012*dn*vv;
   for(int i=-2;i<=2;i++){float id=floor(x)+float(i);vec2 h=vec2(gh(vec2(id,3.7)),gh(vec2(id,5.3)));float hc=gh(vec2(floor(id*.19),9.1)),ln=lk==2?.25+.3*hc:(.12+.70*h.x*h.x)*(.3+1.*hc);if(v>ln)continue;
    float u=v/ln,o=x-id-.5-((h.y-.5)*3.*v*(.3+.7*v)+(hc-.5)*1.4*v+.42*sin(v*(7.+9.*h.y)+h.x*40.)*u),w=max((lk==3?.27*(1.-.45*u*u)*(.45+1.1*h.y*h.y):.50*(1.-.62*u)*(.6+.7*h.y)),min(pf*dn*.4,.6)),e=abs(o)/w;if(e<b){b=e;q=h.x;ns=o/w;vl=v;}}
   if(b>=1.)discard;
   alb=own*mix(.6,1.35,q);if(lk==3)alb=mix(alb,vec3(.34,.27,.18)*(.4+.9*q),.5);alb*=(.45+.6*smoothstep(0.,.35,v))*(1.-.4*b*b);rough=.95;sss=.1;vec3 sd=normalize(cross(vec3(.13,1.,.31),nf)+1e-5);Nf=normalize(nf+sd*ns*1.1);ao=.65+.35*v;}
  else if(sk==3){ // the lip of the skin: its own colour outside, a thin pale line where it was cut, sore below, and the fat under it. Blood lies on most of it
   float q=vSc.w,s=vSc.x*2.;vec2 P=vec2(s,q*.004);vec4 g=gdt(${GORE_L('SKIN')},P*1.3,40.,pf);vec2 z=gn(vec2(s*4.,q*.05+3.),pf*4.),z2=gn(vec2(s*17.,q*.12+7.),pf*17.);float e0=.16+.10*z.y+.08*z2.x,e1=e0+.38+.45*z.x+.22*z2.y;
   vec3 hd=mix(vec3(.78,.67,.55),min(own*1.6,vec3(.9)),.35)*(.72+.34*g.b)*(1.+.5*z.y),sr=mix(gt(int(uGC.w),1).rgb*1.3,vec3(.34,.10,.085),.55)*(.65+.5*g.b);
   alb=mix(own*vec3(.85,.72,.68),hd,smoothstep(e0-.06,e0+.05,q));alb=mix(alb,sr,smoothstep(e1-.05,e1+.12,q));alb=mix(alb,gt(int(uGC.w),0).rgb*vec3(1.,.8,.7)*(.7+.5*g.b),smoothstep(.80,.92,q+z2.y*.25)*.7);
   float lv=min(wet,1.),k=sat01(.30+vSc.y*.45+z.x*3.4+z2.x*2.0+z2.y*1.2+smoothstep(.45,1.,q)*.36-.45*old+(lv-1.)*.5),op=gt(int(uGC.w),5).y;vec3 b=gblood(P*3.+3.,pf);alb*=mix(vec3(1.),mix(vec3(1.),b/max(b.r,1e-3),.6)*.85,smoothstep(.1,.5,k)*op);alb=mix(alb,b*1.1,smoothstep(.42,.70,k)*op*.9);rough=mix(.38,.1,k);sss=.6;wCoat=.45+.5*k;Nf=normalize(nf+vec3(g.x-.5,g.y-.5,.5-g.x)*.35*(1.-k));wCn=.3;
   if(uSw.z>0.){alb=own*.6;sss=0.;wCoat=0.;rough=.8;wEm+=ghot(uSw.z*.55*smoothstep(.55,1.,q));}}
  else if(sk==4){ // something hard, cut through: paler or brighter where it is new
   int lk=int(vSc.w*16.+.5);vec4 Wa=WSA[lk],Wb=WSB[lk];vec3 an_=abs(Nf);vec2 P=an_.x>an_.y&&an_.x>an_.z?X.zy:an_.y>an_.z?X.xz:X.xy;vec4 g=gdt(vL.x,P,14.,pf);alb=vC.rgb*vC.rgb*Wa.x*(.55+.8*g.b);if(Wa.y>0.)alb*=1.-Wa.y*(.5+.5*sin(P.x*Wa.z*.6+P.y*Wa.z*.4));rough=clamp(Wb.x+(g.a-.5)*.3,.05,1.);wCoat=Wb.y;sss=Wb.z*.6;
   Nf=normalize(nf+vec3(g.x-.5,g.y-.5,.5-g.y)*Wb.w*.7);if(lk==11){metal=1.;rough=.2+.25*g.b;float l=sin(P.x*2600.+P.y*900.+g.b*5.);Nf=normalize(nf+vec3(.13,.08,-.1)*l);}}
  else if(sk==5){ // the side of a bone: a wet sheet still clings to its foot
   float t=vSc.w,l=vSc.x;vec4 g=gdt(${GORE_L('BONE')},vec2(l,t*.03)*4.,12.,pf);vec2 z=gn(vec2(l*22.,t*.6),pf*22.);alb=vC.rgb*vC.rgb*(.75+.4*g.b);float k=sat01(smoothstep(.75,.05,t+z.x*1.3)+z.y*.4-.1)*min(wet,1.);vec3 b=gblood(vec2(l,t*.05)*4.,pf);alb=mix(alb,alb*vec3(1.,.62,.52),.35);alb=mix(alb,b*.8,k*.8*gt(int(uGC.w),5).y);rough=mix(.35,.1,k);wCoat=.35+.6*k;sss=.45;Nf=normalize(nf+vec3(g.x-.5,g.y-.5,.5-g.x)*.5);ao=mix(.45,1.,smoothstep(0.,.45,t));
   if(uSw.z>0.){alb*=.18;wEm+=ghot(uSw.z*.7*smoothstep(.5,0.,t));}}
  else if(sk==7){ // the wall of a cut that stands open: hide, fat, meat and the dark at the bottom, each as deep as it lies. x: along it (.25 m), y: how deep (.128 m), w: share of the depth
   int ri=int(uGC.w);float d=vSc.y*.128,q=vSc.w,l=vSc.x*.25,lk=gt(ri,9).x;vec2 P=vec2(l,d);vec4 i0=gt(ri,0),i1=gt(ri,1),i2=gt(ri,2),i3=gt(ri,3),i4=gt(ri,4),i5=gt(ri,5),ow=gt(ri,11),ov=gt(ri,12);
   vec4 g=gdt(${GORE_L('FLESH')},P,24.,pf);vec2 z=gn(P*6.+3.,pf*6.),z2=gn(vec2(l*9.,d*46.)+7.,pf*46.);float th=.0046+.0022*z.x,tf=th+i0.w*1.25+.0045+.004*z.y,dry=1.;
   if(lk<3.||lk==8.||lk==13.){ // flesh
    vec3 mt=i1.rgb,dp=i2.rgb;if(lk<3.){float m=dot(mt,vec3(.25,.68,.07));mt=mix(mt,vec3(m*2.1,m*.36,m*.34),.62);m=dot(dp,vec3(.25,.68,.07));dp=mix(dp,vec3(m*2.,m*.4,m*.4),.6);}
    vec3 hd=mix(vec3(.86,.72,.60),min(own*1.5,vec3(.9)),.3)*(.78+.4*g.b),ft=i0.rgb*mix(vec3(.74,.46,.36),vec3(1.1,1.,.9),smoothstep(-.14,.12,z.x+z.y*.6))*(.82+.4*g.b);float st=smoothstep(-.16,.16,z2.x+.6*z2.y);
    vec3 me=mt*(.55+1.05*st)*(.8+.45*g.b)+i0.rgb*.10*smoothstep(.12,.24,z2.y);alb=mix(hd,ft,smoothstep(th*.7,th*1.25,d));alb=mix(alb,me,smoothstep(tf*.86,tf*1.12,d));alb=mix(alb,dp*(.7+.6*g.b),smoothstep(.5,1.,q)*.75);
    rough=.3;sss=.5;wCoat=.7;dry=0.;Nf=normalize(nf+vec3(g.x-.5,g.y-.5,.5-g.x)*.55+vec3(z2.x,z2.y,-z2.x)*.5);
    vec3 b=gblood(P*2.,pf);float k=sat01(.18+z.x*1.5+z2.y*.6+.75*q-.45*old+(min(wet,1.)-1.)*.4)*i5.y;alb*=mix(vec3(1.),b/max(b.r,1e-3),.5*smoothstep(.1,.5,k));alb=mix(alb,b*1.25,smoothstep(.5,.85,k)*.88);rough=mix(rough,.09,smoothstep(.3,.8,k));}
   else if(lk==4.){ // a hollow: how thick its wall is, and then nothing
    float in_=smoothstep(.006,.012,d+.003*z.x);alb=mix(own*1.5*(.6+.6*g.b),vec3(.004),in_);rough=.85;sss=0.;wSh*=1.-.9*in_;ao*=1.-.9*in_;}
   else{ // dry stuff, and what is clear: paler where it is new, in the lay of its kind
    int si=lk==5.?4:lk==6.?3:lk==7.?5:lk==9.?9:lk==10.?12:lk==11.?13:5;vec4 Wa=WSA[si],Wb=WSB[si],e=gdt(i3.w,lk==5.||lk==6.?P.yx:P,i4.w,pf);vec2 f1=gn(vec2(l*(lk==6.?60.:9.),d*(lk==6.?6.:60.)),pf*60.);float f=smoothstep(-.18,.18,f1.x+.5*f1.y);
    alb=mix(i0.rgb,mix(i1.rgb,i2.rgb,smoothstep(.4,1.,q)),smoothstep(i0.w*.6,i0.w*1.3+.004,d))*(.5+e.b)*(1.-Wa.w*.6*(1.-f));rough=clamp(Wb.x+(e.a-.5)*.3,.05,1.);wCoat=Wb.y;sss=Wb.z;Nf=normalize(nf+vec3(e.x-.5,e.y-.5,.5-e.x)*Wb.w*.6+vec3(f1.x,f1.y,-f1.x)*Wa.w*.7);}
   // light goes down a hole only so far
   ao*=mix(1.,.34,q);wSh*=mix(1.,.55,q*q);
   if(i3.r+i3.b>.001&&uSw.z<=0.)wEm+=i3.rgb*(1.-.6*old)*mix(q*q*(.35+.9*g.b)*(.12+2.6*smoothstep(-.16,.24,z.x+(q-.6)*.25)),.45,wFar);
   if(ow.w>0.){float bt=max(.1,1.+ov.x*2.*(textureLod(uCau,vec2(uT*ov.y,float(uGR)*.37),0.).b-.5));wEm+=ow.rgb*bt*(lk==4.?.9:.42)*mix(smoothstep(.35,1.,q+.3*z.x)*(.3+.7*g.b),.34,wFar)*(1.-.6*old);}
   if(uSw.z>0.){float h=uSw.z*sat01(.2+q)*(.35+.9*smoothstep(.14,.0,abs(z2.x+.3*z.y)));alb=mix(vec3(.05,.04,.034)*(.5+g.b),vec3(.02,.012,.01),q);wEm+=ghot(h*1.1)+vec3(.5,.05,.004)*h*h;sss=0.;rough=.8;wCoat=0.;}}
  else{ // the raw end of a small bit of the body: too small for a picture of its own. w: 0 at its rim, more towards its middle
   float q=vSc.w,lk=gt(int(uGC.w),9).x;vec3 an_=abs(Nf);vec2 P=an_.x>an_.y&&an_.x>an_.z?X.zy:an_.y>an_.z?X.xz:X.xy;vec4 fa=gt(int(uGC.w),0),fl=gt(int(uGC.w),1),dp=gt(int(uGC.w),2),g=gdt(${GORE_L('FLESH')},P,24.,pf);vec2 z=gn(P*5.,pf*5.),z2=gn(P*19.,pf*19.);
   float seam=smoothstep(.055,.0,abs(z.x+.35*z2.x)),k=sat01(.35+z.x*1.8+z2.y*1.1-.4*old)*min(wet,1.),op=gt(int(uGC.w),5).y;bool wetst=lk<3.||lk==8.||lk==13.||lk==10.;
   alb=mix(fl.rgb*(.7+.6*g.b),dp.rgb,.35*sat01(q+z.y));alb=mix(alb,mix(fa.rgb,fl.rgb*2.,.4)*(.8+.4*g.b),(wetst?.55:.3)*seam);alb=mix(alb,fa.rgb*(.75+.4*g.b),smoothstep(.22,.04,q+z2.y*.25)*.8);rough=mix(gt(int(uGC.w),4).x,.6,.3*g.a);sss=wetst?.5:.1;Nf=normalize(nf+vec3(g.x-.5,g.y-.5,.5-g.x)*.5+vec3(z2.x,z2.y,-z2.x)*.5);ao=.7+.3*smoothstep(0.,.2,q);
   if(lk==4.){alb*=.25+.75*smoothstep(.12,.0,q);}
   if(uSw.z>0.){float h=uSw.z*sat01(.25+q*.9+z.y)*(.35+.9*smoothstep(.14,.0,abs(z2.x+.3*z.y)));alb=mix(vec3(.05,.04,.034)*(.5+g.b),vec3(.02,.012,.01),q);wEm+=ghot(h*1.1)+vec3(.5,.05,.004)*h*h;sss=0.;rough=.8;}
   else if(wetst){vec3 b=gblood(P*1.7,pf);alb*=mix(vec3(1.),b/max(b.r,1e-3),.55*smoothstep(.1,.5,k)*op);alb=mix(alb,b*1.3,smoothstep(.45,.75,k)*op*.9);rough=mix(rough,.1,k);wCoat=.5+.5*k;wCn=.3;}}
  // What is finer than a point of the picture is not drawn there but meant, as with a broad brush: from afar the lip is one dark line, the wall one even tone, and the relief is gone.
  // Drawn as it is, each point would show another bit of it in every picture, and all of it would twinkle (tests/flicker.mjs, grain)
  if(wFar>0.&&uSw.z<=0.){
   if(sk==3){alb=mix(alb,uGB.rgb*.3+own*.22,.94*wFar);wCoat*=1.-.85*wFar;rough=mix(rough,.6,wFar);sss*=1.-wFar;}
   else if(sk==7){vec3 me=mix(gt(int(uGC.w),0).rgb,gt(int(uGC.w),1).rgb,.6);alb=mix(alb,me*.75,.9*wFar);wCoat*=1.-.85*wFar;ao=mix(ao,.7,.8*wFar);wSh=mix(wSh,vec3(.8),.8*wFar);}
   else if(sk==1)wCoat*=1.-.6*wFar;
   Nf=normalize(mix(Nf,nf,.85*wFar));}
  N=normalize(vR*Nf);
  // From where the player stands a cut is a few pixels in a dark room. So what is newly laid open gives a little light back by itself, more of it the further off one is, and less
  // as it dries; from near by it is only lit
  if(sk!=2&&uSw.z<=0.){float far=smoothstep(1.4,4.2,dist);wEm+=alb*(1.-metal)*mix(.05,.34,far)*(1.-.45*old)*(sk==3?1.-wFar:1.);
   // and whoever has a light of his own in him (INSIDE.own) shows it there
   if(sk==1||sk==3){vec4 ow=gt(int(uGC.w),11),ov=gt(int(uGC.w),12);if(ow.w>0.)wEm+=alb*ow.rgb*(sk==1?mix(.5,1.5,far):.4-.4*wFar)*max(.1,1.+ov.x*2.*(textureLod(uCau,vec2(uT*ov.y,float(uGR)*.37),0.).b-.5))*(1.-.6*old);}}
  // the light that is taken as white
  if(uSw.w>0.){vec3 df=alb*(1.-metal)*uSw.w,am=mix(uAmbD,uAmbU,N.y*.5+.5);float vs=visAt(vP+Ng*.25),nl=dot(N,uL),lw=dot(uLC,vec3(.333));wEm+=df*(max(scW(am),-am*.9)*(.18+.82*vs)*ao);
   if(nl>-.2){float s0=shadowAt(vP,Ng,max(dot(Ng,uL),0.),gl_FragCoord.xy);if(s0>0.)wEm+=df*max(scW(uLC),-uLC*.9)*s0*cookie(vP)*sat01(nl*.8+.2)*.32;}}
  wRaw=1.;
 }
 // What is raw is rough in the small. From where one point of the picture covers some millimetres of it, all that relief is within the point, and its shine is that of all of it
 // together: broad and even. Taken from the one spot in the middle it would flash up and go out with every part of a point the body moves (tests/flicker.mjs, grain)
 wCn*=1.-wFar;if(wRaw>0.)N=normalize(mix(N,Ng,wFar*wRaw*.55));
#endif`;
