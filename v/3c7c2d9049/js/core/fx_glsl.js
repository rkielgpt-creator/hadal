// ───────────────────────── what the effects look like: flecks, standing lights, the wake of a blade, effect surfaces ─────────────────────────
// Everything here is laid over the finished picture, colours already multiplied by how solid they are. uScn is that picture before anything was laid over it:
// water, shocks and wakes look through themselves at it, a little to one side. uBend is 0 where there is no such copy (the lightest quality).
const GLSL_FX =
  GLSL_COMMON +
  `uniform sampler2D uZ;uniform vec2 uNF;uniform vec2 uRes;uniform sampler2D uScn;uniform float uBend;uniform float uPx; // metres a pixel covers one metre away
float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
vec3 behind(vec2 px){return min(texture(uScn,(gl_FragCoord.xy+px)/uRes).rgb,vec3(30.));}
// light in murky water: where it is it is too bright to look at, round that lies a glow with the silt showing in it, and a few broad shafts wander through.
// The angle is asked for at a fixed mip, or a seam shows where it starts again
float glare(vec2 q,float sd,float t){float r=length(q),an=atan(q.y,q.x)/TAU;vec2 p=q*(.21-.06*t)+vec2(sd*7.3,sd*3.1);
 float n=texture(uCau,p).b*.6+texture(uCau,p*2.7+.3).a*.4,s=textureLod(uCau,vec2(an+sd*3.7,r*.05-t*.05+sd*9.1),2.).b;
 return (.8*exp(-r*r*80.)+.026/(r*r+.026)*(.30+1.4*n*n)*mix(1.,.55+1.1*smoothstep(.34,.70,s),smoothstep(.04,.40,r)))*smoothstep(1.,.25,r);}
// a flame on a wick (q: from -1 to 1): blue and thin where it feeds, white where it burns, and a tip that wavers and lets go of licks. x how much of it is there, y how hot
vec2 candle(vec2 q,float sd){float y=q.y*.5+.5,t=uT*1.7+sd*31.;q.x+=((texture(uCau,vec2(sd*7.+q.x*.04,y*.15-t*.17)).b-.5)*1.7*y+sin(t*2.9+y*4.5)*.055)*y;
 float n=texture(uCau,vec2(q.x*.22+sd*3.,y*.26-t*.31)).a,k=clamp((y-.045)/.93,0.,1.),d=abs(q.x)/(.80*sqrt(k)*pow(1.-k,1.05)+.004);
 float a=smoothstep(1.15,.35,d)*smoothstep(-.05,.30,n+1.02-1.30*k)*smoothstep(0.,.05,k);float w=max(1.-d,0.);return vec2(a*mix(.35,1.,smoothstep(.03,.26,k)),w*w*smoothstep(.98,.40,k)*smoothstep(.04,.34,k));}
`;
// ─── what stands: flames, glows, the smoke of chimneys. Written anew for every picture. Also the air's own drift (VS_AMB in shaders.js)
const VS_SPR = `layout(location=0) in vec4 s_p;layout(location=1) in vec4 s_c;layout(location=2) in vec4 s_v;layout(location=3) in vec4 s_k;uniform mat4 uVP;uniform vec3 uEye;uniform vec3 uR;uniform vec3 uU;out vec2 vQ;out vec4 vC;flat out vec4 vK;out vec3 vW;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;vC=s_c;vK=s_k;vec3 r=uR,u=uU;float sx=s_p.w,sy=s_p.w;if(s_v.w>0.){vec3 f=normalize(uEye-s_p.xyz);vec3 d=s_v.xyz;float L=length(d);d/=max(L,1e-4);u=normalize(d-f*dot(d,f)+1e-5);r=cross(u,f);sy*=1.+s_v.w*L;}else{float a=s_k.y;r=uR*cos(a)+uU*sin(a);u=uU*cos(a)-uR*sin(a);}if(s_k.x==4.){u=vec3(0,1,0);r=normalize(cross(u,uEye-s_p.xyz));sy*=1.9;}
 if(s_k.x==5.||s_k.x==10.){r=vec3(1,0,0);u=vec3(0,0,1);}
 vW=s_p.xyz+r*q.x*sx+u*q.y*sy;gl_Position=uVP*vec4(vW,1.);}`;
const FS_SPR =
  GLSL_FX +
  `in vec2 vQ;in vec4 vC;flat in vec4 vK;in vec3 vW;out vec4 o;
void main(){float ty=vK.x,sd=vK.w,life=vK.z;float r=length(vQ);float z=lz(gl_FragCoord.z),sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);float soft=clamp((sz-z)*(ty==2.||ty==3.||ty==11.?12.:ty==10.?7.:3.),0.,1.);if(soft<=0.)discard;float a=0.;vec3 c=vC.rgb;float al=vC.a;
 if(ty==0.){a=pow(max(1.-r,0.),2.2);}
 else if(ty==1.){vec2 u=vQ*.28+vec2(sd*7.3,sd*3.1);float n=texture(uCau,u+uT*.012).b*.6+texture(uCau,u*2.3-uT*.02).a*.4;a=smoothstep(1.,.15,r+(.5-n)*.9)*n*1.3;}
 else if(ty==2.){a=pow(max(1.-abs(vQ.x),0.),3.)*pow(max(1.-abs(vQ.y),0.),1.2)*2.;}
 else if(ty==3.){float e=smoothstep(1.,.72,r);a=e*(.35+.65*smoothstep(.45,.95,r));c+=vC.rgb*2.5*smoothstep(.35,.0,length(vQ-vec2(-.3,.35)));}
 else if(ty==4.){vec2 f=candle(vQ,sd);a=f.x;float w=dot(c,vec3(.45)),y=vQ.y*.5+.5;c=mix(c*mix(vec3(.30,.55,1.15),vec3(1.),smoothstep(.05,.30,y)),vec3(w),min(f.y*1.2,.72))*(.80+2.1*f.y);}
 else if(ty==5.){float q=r-life;a=(exp(-q*q*260.)+.35*exp(-abs(q)*9.)*step(q,0.))*step(r,1.);}
 else if(ty==6.){a=glare(vQ,sd,uT*.6)*1.15;}
 else if(ty==7.){float n=texture(uCau,vQ*.22+sd*5.).b;a=smoothstep(.85,.55,r+(.5-n)*.95);}
 // what lies on the ground (src/game/finds.js): a reed of gold that stands over gear, the colours of mother of pearl lying on the ground, a glint
 else if(ty==9.){float y=vQ.y*.5+.5,t=uT*1.3+sd*17.,w=(texture(uCau,vec2(sd*5.+vQ.x*.05,y*.35-t*.16)).b-.5)*1.4*y,x=abs(vQ.x+w)/(.14+.66*pow(1.-y,1.3)*smoothstep(0.,.06,y));a=exp(-x*x*2.2)*smoothstep(0.,.04,y)*pow(1.-y,.6)*(.6+.7*texture(uCau,vec2(vQ.x*.2+sd,y*.8-t*.42)).a);c=mix(c,vec3(dot(c,vec3(.5))),exp(-x*x*9.)*.5*(1.-y));}
 else if(ty==10.){float n=texture(uCau,vQ*.16+sd*3.+uT*.008).b,m=texture(uCau,vQ*.34-uT*.014+sd).a,e=smoothstep(1.,.05,r);vec3 h=.55+.45*cos(TAU*(n*1.6+r*.7+uT*.05+vec3(0.,.33,.67)));a=e*e*(.16+1.5*smoothstep(.42,.75,n*.6+m*.5));c*=mix(vec3(1.),h*1.7,.6);}
 else if(ty==11.){vec2 q=abs(vQ);a=exp(-dot(q,q)*26.)*1.6+.7*(exp(-q.x*34.)*pow(max(1.-q.y,0.),3.)+exp(-q.y*34.)*pow(max(1.-q.x,0.),3.));}
 else{float e=smoothstep(1.,.86,r)*smoothstep(.55,.95,r);a=e*.8+.9*smoothstep(.22,.05,length(vQ-vec2(-.38,.42)));}
 float dist=length(vW-uEye);float fg=exp(-pow(dist*uFogD*.45,1.2));a*=soft*smoothstep(.15,.7,dist);o=vec4(c*a*fg*(al>0.?al:1.),al*a*fg);}`;
// ─── what flies. One fleck is six vectors, written once when it is born (FX.put in fx.js, which also says what each number means). From its age alone this works
// out where it is: thrown, pulled, held back by the water, turned round once (it bounces, or remembers which way is down), stirred
const VS_FLECK =
  GLSL_COMMON +
  GLSL_SEA +
  `layout(location=0) in vec4 f_p;layout(location=1) in vec4 f_v;layout(location=2) in vec4 f_s;layout(location=3) in vec4 f_c;layout(location=4) in vec4 f_k;layout(location=5) in vec4 f_r;
uniform mat4 uVP;uniform vec3 uR;uniform vec3 uU;uniform float uNow;uniform float uPx;uniform float uShock;uniform vec4 uPL[8];uniform vec4 uPC[8];uniform int uPN;uniform vec3 uAmbU;uniform vec3 uAmbD;
out vec2 vQ;flat out vec4 vC;flat out vec4 vK;flat out vec3 vL;flat out vec3 vD;flat out vec2 vH;
void fly(vec3 p,vec3 v,float g,float d,float t,out vec3 P,out vec3 V){float e=exp(-d*t),k=(1.-e)/d;P=p+v*k;P.y+=g*(t-k)/d;V=v*e;V.y+=g*k;}
void at(float t,out vec3 P,out vec3 V){float g=f_s.z,d=max(f_s.w,.03),w=abs(f_k.z);fly(f_p.xyz,f_v.xyz,g,d,min(t,w),P,V);
 if(t>w){vec3 p=P,v=V;if(f_k.z<0.){fly(p,v,-g*.55,d,t-w,P,V);}else{v*=vec3(.6,-.35,.6);fly(p,v,g,d,t-w,P,V);if(P.y<p.y){P.y=p.y;V.y=0.;}}}
 if(f_r.z>0.&&f_k.x!=12.){vec2 h=f_k.y*vec2(40.,70.),o=vec2(5.,4.3);P.xz+=f_r.z*(t*vec2(cos(h.x),-sin(h.y))/o+vec2(sin(h.x)-sin(o.x*t+h.x),cos(h.y)-cos(o.y*t+h.y))/(o*o))/(1.+.5*d);}}
void main(){vQ=vec2(0.);vC=vK=vec4(0.);vL=vD=vec3(0.);vH=vec2(0.);float t=uNow-f_p.w,life=f_v.w;if(t<0.||t>=life||(f_k.x==15.)!=(uShock>.5)){gl_Position=vec4(2.,2.,2.,1.);return;}
 float u=t/life,ty=f_k.x,sd=f_k.y,st=f_k.w;vec3 P,V;at(t,P,V);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
 // a shock is all edge: a band laid round it, not a square with nothing in it
 if(ty==15.){float a=float(gl_VertexID>>1)/40.*TAU,w=.055+2.6*mix(.085,.034,u);q=vec2(cos(a),sin(a))*(.9+(gl_VertexID%2==0?w:-w));}
 vQ=q;float s=mix(f_s.x,ty==17.?f_s.x:f_s.y,ty==1.||ty==9.||ty==12.?u*(2.-u):ty==5.?1.:u);if(ty==15.){float k=1.-u;s=mix(f_s.y,f_s.x,k*k*k);}
 float hold=step(1.5,f_r.w),fi=f_r.w-2.*hold;float f=(fi>0.?min(1.,u/fi):1.)*(ty==5.?pow(1.-u,1.4):ty==9.||ty==10.||ty==11.||ty==12.?1.:ty==6.||ty==14.?(1.-u)*(1.-u):hold>0.?min(1.,(1.-u)*4.):1.-u*u);
 vec3 c=f_c.rgb;float dist=distance(P,uEye),px=dist*uPx,m=s;
 // small things never get thinner than the picture can show. They grow fainter instead
 float least=ty==10.?.85:ty==11.?2.1:ty==2.||ty==3.||ty==7.||ty==8.||ty==13.||ty==16.?1.1:ty==0.?1.6:0.;if(s<px*least){m=px*least;f*=max(s/m,.35);}
 if(ty==10.){ // the heat of a spark, and with it its colour: white, yellow, a red that is almost out
  float h=1.-u;h*=.72+.28*sin(t*(95.+60.*sd)+sd*50.);float b=max(c.r,max(c.g,c.b));c=pow(c/b+1e-4,vec3(mix(2.3,.42,h*h)))*b*(.12+1.9*h*sqrt(h));}
 else if(ty==11.){float h=(1.-u)*(.62+.38*sin(t*(9.+8.*sd)+sd*60.)*sin(t*(23.+7.*sd)+sd*17.));float b=max(c.r,max(c.g,c.b));c=pow(c/b+1e-4,vec3(mix(1.9,.8,h)))*b*(.06+1.5*h);}
 float far=exp(-pow(dist*uFogD*.45,1.2))*smoothstep(.15,.7,dist);
 vec3 r=uR,w=uU,T=P,H=P;float sx=m,sy=m;
 if(ty==10.){vec3 a;at(max(t-.024-.014*sd,0.),T,a);} // as long as the way it came while the shutter was open
 if(ty==10.||st>0.){vec3 F=normalize(uEye-P),d=ty==10.?H-T:V;float l=length(d);d/=max(l,1e-4);w=normalize(d-F*dot(d,F)+1e-5);r=cross(w,F);if(ty==10.){float along=.5*length(H-T);P=.5*(H+T);sy=along+m*1.2;w=mix(w,d,step(1e-3,l));}else sy*=1.+st*l;}
 else if(ty==5.){r=vec3(1,0,0);w=vec3(0,0,1);}
 else if(ty==12.){vec3 F=normalize(uEye-P),d=f_r.xyz;float l=length(d);P+=d*.42;d/=max(l,1e-4);w=normalize(d-F*dot(d,F)+1e-5);r=cross(w,F);sy=max(.5*l*s/f_s.y,m);} // it stands on its foot
 else{float a=f_r.x+f_r.y*t;r=uR*cos(a)+uU*sin(a);w=uU*cos(a)-uR*sin(a);if(ty==16.)sy*=.35+.65*abs(cos(t*(9.+14.*sd)+sd*9.));}
 // what is loose and has no light of its own is lit where it is: by the sea if the sun reaches it, by the lantern and by whatever burns near by.
 // Its colour is given as it looks in the common light of the place, so only what differs from that counts
 if(ty==1.||ty==7.||ty==13.||ty==16.||ty==17.){vec3 k=vec3(.3,.5,.2),A=mix(uAmbD,uAmbU,.6);float a=dot(A,k),S=dot(uLC,k)*.16,v=visAt(P),all=a+S*v;vec3 D=uL*S*v+vec3(0.,a*.5,0.),lamp=vec3(0.);
  for(int i=0;i<uPN;i++){vec3 l=uPL[i].xyz-P;float d2=dot(l,l),R=uPL[i].w;if(d2>R*R)continue;float b=d2/(R*R);b=(1.-b*b);vec3 x=uPC[i].rgb*b*b*.17/(d2+.25);lamp+=x;D+=l*inversesqrt(d2)*dot(x,k);}
  vec3 L=A+uLC*.16*v;if(ty==13.)vL=L+lamp;else vL=(mix(vec3(all),L,.6)+lamp)/(a+S*.6);D=normalize(D+1e-5);vD=vec3(dot(D,r),dot(D,w),dot(D,normalize(uEye-P)));}
 vec3 X=P+r*q.x*sx+w*q.y*sy;vC=vec4(c,f_c.a);vK=vec4(ty,sd,u,m/px);vH=vec2(f*far,ty==17.?f_s.y:s);gl_Position=uVP*vec4(X,1.);}`;
const FS_FLECK =
  GLSL_FX +
  `in vec2 vQ;flat in vec4 vC;flat in vec4 vK;flat in vec3 vL;flat in vec3 vD;flat in vec2 vH;out vec4 o;
void main(){float ty=vK.x,sd=vK.y,u=vK.z,px=vK.w,rr=dot(vQ,vQ),r=sqrt(rr),z=lz(gl_FragCoord.z),sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r),soft;
 // light and silt fill a ball: as much of it shows as lies in front of what is behind. The rest is solid, and is there or is not
 if(ty==0.||ty==1.||ty==6.||ty==9.||ty==14.){if(rr>=1.)discard;float h=vH.y*sqrt(1.-rr)*(ty==1.||ty==9.?.8:1.);soft=clamp((sz-z+h)/(2.*h+.01),0.,1.);}
 else if(ty==12.){float h=vH.y*sqrt(max(1.-vQ.x*vQ.x,0.));soft=clamp((sz-z+h*.5)/(1.5*h+.02),0.,1.);}
 else if(ty==15.)soft=smoothstep(-.15,.45,(sz-z)/vH.y);else soft=clamp((sz-z)*30.+.6,0.,1.);
 if(soft<=0.)discard;
 float a=0.;vec3 c=vC.rgb;float al=vC.a;
 if(ty==10.){float y=vQ.y*.5+.5;a=exp(-vQ.x*vQ.x*3.6)*(.12+.88*y*y)*smoothstep(0.,.25,y)*smoothstep(1.,.90,y);}
 else if(ty==1.){vec2 p=vQ*.17+vec2(sd*7.3,sd*3.1);vec4 n=texture(uCau,p-vec2(0.,.03)*u),k=texture(uCau,p-vec2(0.,.03)*u+vD.xy*.022);float f=n.b*.6+n.a*.4,g=k.b*.6+k.a*.4;
  a=smoothstep(0.,.75,(1.-rr)*1.15+(f-.5)*1.8-u*.75);c*=vL*clamp(.66+.42*dot(vQ,vD.xy)+(f-g)*2.6,.15,1.5);}
 else if(ty==0.){a=pow(1.-r,2.2)+1.4*exp(-rr*34.);}
 else if(ty==11.){a=1.5*exp(-rr*11.)+.16*(1.-rr);c=mix(c,vec3(dot(c,vec3(.45))),exp(-rr*20.)*.5);}
 else if(ty==2.){a=exp(-vQ.x*vQ.x*4.)*pow(max(1.-abs(vQ.y),0.),1.2)*(1.3+.5*vQ.y);}
 else if(ty==13.){if(rr>=1.)discard;float n=sqrt(1.-rr);vec3 N=vec3(vQ,n);float lens=smoothstep(1.4,4.,px),rim=(1.-n)*(1.-n);float sp=pow(max(dot(N,normalize(vD+vec3(0.,0.,1.))),0.),42.),gather=pow(max(dot(vQ,-vD.xy),0.),2.)*n;
  // a drop is a small lens. It holds the picture behind it upside down, bright on the side away from the light
  vec3 L=vL*c;c=L*(rim*.8+gather*2.6+sp*7.);if(uBend>0.){c+=behind(-vQ*px*2.2)*(.55+.45*n);al=1.;a=mix(.8*n,smoothstep(1.,.86,r),lens);}else a=1.-rr*.4;}
 else if(ty==3.){float n=sqrt(max(1.-rr,0.)),lens=smoothstep(1.6,4.,px);float e=smoothstep(1.,.80,r);a=mix(exp(-rr*3.)*.8,e*(.16+.7*(1.-n)*(1.-n)+.8*smoothstep(.0,1.,dot(vQ,vec2(.35,-.55)))*n),lens);c*=1.+3.5*lens*smoothstep(.30,.0,length(vQ-vec2(-.32,.38)));}
 else if(ty==6.){a=glare(vQ,sd,u)*1.2;}
 else if(ty==14.){float an=atan(vQ.y,vQ.x)/TAU;float n=textureLod(uCau,vec2(an*3.+sd*7.1,sd*13.7),0.).a,m=textureLod(uCau,vec2(an*7.+sd*3.3,sd*5.9),0.).b;
  // metal on metal: needles of every length out of a point too bright to look at
  float len=smoothstep(.50,.86,n*.62+m*.44);a=2.6*exp(-rr*90.)+.55*exp(-r*9.)+1.5*smoothstep(0.,.35,len-r*1.05)*exp(-r*2.2);c=mix(c,vec3(dot(c,vec3(.42))),exp(-r*7.)*.65);}
 else if(ty==15.){ // the edge of a shock: nothing of its own to see, but the picture jumps where it passes
  float th=mix(.085,.034,u),n=textureLod(uCau,vec2(atan(vQ.y,vQ.x)/TAU+sd,u*.2+sd*3.),2.5).b,x=(r-.90+(n-.5)*.10)/th,b=exp(-x*x);if(abs(x)>2.6)discard;
  c=c*b*b*(.03+.24*smoothstep(.35,.75,n)*(1.-u));if(uBend>0.){float k=smoothstep(.02,.4,b);c+=behind(-vQ/max(r,.01)*x*b*th*px*1.5)*k;o=vec4(c,k)*vH.x*soft;return;}a=1.;}
 else if(ty==7.){float n=texture(uCau,vQ*.22+sd*5.).b;a=smoothstep(.85,.55,r+(.5-n)*.95);c*=vL*(.75+.45*dot(vQ,vD.xy));}
 else if(ty==16.){float an=atan(vQ.y,vQ.x),e=.70+.17*cos(an*3.+sd*20.)+.10*cos(an*5.+sd*9.);a=smoothstep(e,e-1.2/max(px,1.2),r);float side=step(0.,dot(vQ,vec2(cos(sd*40.),sin(sd*40.)))+.15);c*=vL*(.55+.5*dot(vQ,vD.xy)+.45*side);}
 // a loose end out of cloth or rope: three threads that leave one place and part, each as long as it is. vH.y: how thick
 else if(ty==17.){float y=vQ.y*.5+.5,pw=max(fwidth(vQ.x),1./px)*1.1,w=.012+.075*vH.y,q=sd*40.;for(int i=0;i<3;i++){float f=float(i)-1.,x=(sin(y*2.4+q+f*.5)-sin(q+f*.5))*.30+f*(.10+.42*fract(q*3.7))*y*y+sin(y*7.+q*2.+uT*1.3+f*2.)*.035*y,wd=w*(1.-.75*y)*(i==1?1.:.7),e=.72+.28*fract(q*5.3+f*.37);a=max(a,smoothstep(wd+pw,wd*.5,abs(vQ.x-x))*min(1.,wd*2.2/pw)*smoothstep(e,e-.12,y));}a*=smoothstep(.0,.03,y);c*=vL*(.8+.4*step(0.,sin(y*46.+q)));}
 else if(ty==5.){float q=r-u;a=(exp(-q*q*260.)+.35*exp(-abs(q)*9.)*step(q,0.))*step(r,1.);}
 else if(ty==9.){vec2 p=vQ*.21+vec2(sd*7.3,sd*3.1);float n=texture(uCau,p+vec2(.031,-.047)*uT).b*.6+texture(uCau,p*2.9-vec2(.06,.021)*uT).a*.4;float h=(1.-rr)*1.2+(n-.5)*2.3-u*1.3;a=smoothstep(0.,.3,h);
  c=mix(mix(vec3(.30,.022,.002),vec3(1.35,.27,.022),smoothstep(.04,.5,h)),vec3(2.7,1.25,.30),smoothstep(.45,1.15,h))*vC.rgb;}
 // a sheet of flame torn into tongues: it sways the more the higher it is, and cools from the edge inward
 else if(ty==12.){float y=vQ.y*.5+.5,x=vQ.x+(texture(uCau,vec2(sd*5.1,y*.10-uT*.23+sd)).b-.5)*1.3*y;float n=texture(uCau,vec2(x*.26+sd*7.3,y*.12+sd*3.1-uT*.40)).b*.6+texture(uCau,vec2(x*.75+sd*2.9,y*.30-uT*.85)).a*.44;
  float k=(1.-pow(abs(x)/(mix(.95,.25,y)*smoothstep(-.10,.34,y)+.05),2.))*.62+(n-.55)*2.9*(.30+y)-y*.55-u*u*1.35+.20;k=clamp(k*smoothstep(0.,.2,y)*smoothstep(1.,.8,y),0.,1.25);a=smoothstep(0.,.42,k);c=vec3(2.7*k,.26*k+1.35*k*k*sqrt(k),.02*k+.45*k*k*k*k*k)*vC.rgb;}
 else{float e=smoothstep(1.,.86,r)*smoothstep(.62,.97,r);a=mix(exp(-rr*3.)*.5,e*.7+.12*smoothstep(1.,.7,r)*max(-vQ.y,0.)+1.1*smoothstep(.20,.04,length(vQ-vec2(-.38,.42)))+.4*smoothstep(.13,.03,length(vQ-vec2(.36,-.40))),smoothstep(1.6,4.,px));}
 a*=soft*vH.x;o=vec4(c*a*(al>0.?al:1.),al*a);}`;
// ─── the wake of a blade. What it goes through is thick, so the picture behind it is dragged along and shivers, threads of it catch the light, and the edge
// itself is bright only where it has just been. x how old (0 now, 1 gone), y from the hilt to the point
const VS_TRAIL = `layout(location=0) in vec4 t_p;layout(location=1) in vec2 t_u;uniform mat4 uVP;out vec3 vU;out vec3 vW;void main(){vU=vec3(t_u,t_p.w);vW=t_p.xyz;gl_Position=uVP*vec4(t_p.xyz,1.);}`;
const FS_TRAIL =
  GLSL_FX +
  `in vec3 vU;in vec3 vW;out vec4 o;uniform vec3 uCol;uniform vec3 uCol2;
void main(){float z=lz(gl_FragCoord.z),sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);if(sz<z)discard;float age=vU.x,v=vU.y,s=vU.z,left=max(1.-age,0.);vec2 g=vec2(dFdx(age),dFdy(age));vec2 way=-g/max(length(g),1e-5);
 float n=texture(uCau,vec2(v*1.3+s*3.,age*.16+s*7.)).b,m=texture(uCau,vec2(v*4.3+s,age*.42+s*5.)).a,k=texture(uCau,vec2(v*.8+age*.5+s,age*.9+s*2.)).a-.5,bite=texture(uCau,vec2(age*1.3+s*5.,s*3.+v*.2)).b;
 float body=smoothstep(.10,.80,v)*left*sqrt(left)*smoothstep(1.,.965,v),front=exp(-age*7.);
 float threads=smoothstep(.46,.74,n)*.55+smoothstep(.50,.78,m)*.75;
 float w=mix(.12,.030,smoothstep(0.,.5,age)),e=1.-w-v,edge=exp(-e*e/(w*w)*3.)*smoothstep(1.,.985,v)*(front*1.4+.95*left*left*(.25+.75*smoothstep(.36,.60,bite)));
 float glint=pow(texture(uCau,vec2(v*7.+s*9.,age*2.6+s)).a,9.)*9.*body*(1.-front);
 vec3 c=mix(uCol2,uCol,front)*body*(.10+.62*threads*(.5+.5*front))+uCol*(edge+glint*.4);float soft=clamp((sz-z)*8.,0.,1.),fg=exp(-pow(length(vW-uEye)*uFogD*.45,1.2));c*=soft*fg;
 if(uBend>0.){float q=soft*smoothstep(0.,.16,body)*.96,far=.052/(z*uPx);vec2 d=(way*(front*1.5+(n-.5)*1.6)+vec2(-way.y,way.x)*k*3.)*body*far;o=vec4(c+behind(d)*q,q);}else o=vec4(c,body*.05);}`;
// ─── effect surfaces: curtain, column, beam, crown. A unit grid bent by parameters
const VS_FXM = GLSL_COMMON + `layout(location=0) in vec2 g;uniform mat4 uVP;uniform mat4 uM;uniform vec4 uS;uniform float uA;uniform vec4 uPL[8];uniform vec4 uPC[8];uniform int uPN;out vec2 vU;out vec3 vW;out vec3 vN;flat out float vSd;out vec3 vT;out vec3 vLd;out vec3 vLc;void main(){vec3 p,n;vSd=0.;vT=vLd=vLc=vec3(0.);if(uS.x<.5){p=vec3((g.x-.5)*uS.y,g.y*uS.w,0.);float a=(g.x-.5)*uS.y;p.z+=sin(g.y*3.+uT*1.3+a)*.05;n=vec3(0,0,1);}
 else if(uS.x<2.5){float a=g.x*6.2831853,r=mix(uS.y,uS.z,g.y);p=vec3(sin(a)*r,g.y*uS.w,cos(a)*r);n=vec3(sin(a),0.,cos(a));}
 // water thrown up in a ring. It leans out, more on one side than on another. The fingers it goes up in are cut out of it below
 else{float a=g.x*6.2831853,sd=fract(uM[3].x*.713+uM[3].z*.397),l=textureLod(uCau,vec2(g.x+sd,sd*3.7),3.5).b,m=textureLod(uCau,vec2(g.x+sd*5.,sd*7.1),3.5).a,y=g.y*(.66+.68*l),r=mix(uS.y,uS.z,y*sqrt(y)*.7+.3*y)*(1.+.5*(m-.5)*g.y);
  p=vec3(sin(a)*r,y*uS.w,cos(a)*r);n=normalize(vec3(sin(a),-.8*(uS.z-uS.y)/max(uS.w,.05),cos(a)));vT=mat3(uM)*vec3(cos(a),0.,-sin(a));vSd=sd;}
 vU=g;vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*n;
 if(uS.x>2.5)for(int i=0;i<uPN;i++){vec3 l=uPL[i].xyz-vW;float d2=dot(l,l),R=uPL[i].w;if(d2>R*R)continue;float b=1.-d2*d2/(R*R*R*R);vec3 x=uPC[i].rgb*b*b*.17/(d2+.25);vLc+=x;vLd+=l*inversesqrt(d2)*dot(x,vec3(.3,.5,.2));}
 gl_Position=uVP*w;}`;
const FS_FXM =
  GLSL_FX +
  `in vec2 vU;in vec3 vW;in vec3 vN;flat in float vSd;in vec3 vT;in vec3 vLd;in vec3 vLc;out vec4 o;uniform vec3 uCol;uniform vec4 uS;uniform float uA;uniform vec3 uR;uniform vec3 uU;
// two shapes flow together over a width of k. x how far to the edge, yz which way that is
vec3 meet(vec3 a,vec3 b,float k){float h=clamp(.5+.5*(b.x-a.x)/k,0.,1.);vec3 r=mix(b,a,h);r.x-=k*h*(1.-h);return r;}
vec3 closer(vec3 a,vec3 b){return a.x<b.x?a:b;}
void main(){float z=lz(gl_FragCoord.z),sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);if(sz<z)discard;float soft=clamp((sz-z)*2.5,0.,1.);vec3 V=normalize(uEye-vW);float fr=1.-abs(dot(normalize(vN),V));float a=0.;vec3 c=uCol;
 if(uS.x<.5){vec2 u=vec2(vU.x*uS.y*.22,vU.y*uS.w*.07);float n1=texture(uCau,vec2(u.x*1.6,u.y-uT*.16)).b,n2=texture(uCau,vec2(u.x*3.7+.3,u.y*2.-uT*.30)).a,s=texture(uCau,vec2(u.x*5.5,u.y*.5-uT*.22)).r;float edge=smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x);float big=texture(uCau,vec2(u.x*.55+.2,u.y*.35-uT*.07)).b,sheet=smoothstep(.34,.80,n1*.55+big*.55),thr=smoothstep(.55,.92,n2*.6+s*.5),near=smoothstep(2.,9.,length(vW-uEye));a=(.13+.55*sheet+mix(.16,.75,near)*thr+.35*pow(big,3.))*edge*smoothstep(1.,.55,vU.y)*(1.+2.2*exp(-vU.y*9.))*mix(.72,1.,near);c=mix(uCol,vec3(.75,1.,1.),thr*.55);}
 else if(uS.x<1.5){vec2 u=vec2(vU.x*2.,vU.y*.6);float n=texture(uCau,vec2(u.x,u.y+uT*.9)).b,n2=texture(uCau,vec2(u.x*2.,u.y*1.6+uT*1.5)).a;float n3=texture(uCau,vec2(vU.x*5.,vU.y*.35+uT*.55)).b;float ed=1.-smoothstep(.25,.95,fr);float core=pow(max(1.-fr,0.),3.);a=(core*(.16+.5*smoothstep(.42,.8,n3))+smoothstep(.50,.92,n*.62+n2*.55)*ed*.55)*smoothstep(.62,.06,vU.y+(n2-.5)*.22)*(1.+2.2*exp(-vU.y*26.));c=mix(uCol,vec3(dot(uCol,vec3(.5))),core*smoothstep(.55,.85,n3)*.6);}
 else if(uS.x<2.5){a=pow(1.-vU.y,1.6)*pow(max(1.-fr,0.),1.5)*(.65+.5*texture(uCau,vec2(vU.y*1.4-uT*.05,vU.x*2.)).b);}
 else{ // The sheet of a crown. D.x is how far it is to the edge of the water (less than nought inside, measured in widths of a finger), D.yz the way there. The rim
  // draws together into fingers with a bead at the tip, the beads come off, holes open where it is stretched thin, and the round edge of all that bends the light
  float N=floor((uS.x-4.)*32.+.5),age=1.-uA,v=vU.y,asp=uS.w*N/(TAU*uS.z),K=max(2.,floor(N*.36+.5)),px=z*uPx*N/(TAU*uS.z)/max(1.-fr,.25);
  vec2 p=vec2(vU.x*K+vSd*5.,v*asp*K/N-age*.10+vSd*9.);vec4 n=texture(uCau,p);const vec2 w2=vec2(.62,.38);float f=dot(n.ba,w2);
  vec2 G=(vec2(dot(texture(uCau,p+vec2(.006,0.)).ba,w2),dot(texture(uCau,p+vec2(0.,.006)).ba,w2))-f)*(K/N/.006);
  float x=vU.x*N+(n.a-.5)*1.1*v,e=.46+.34*(texture(uCau,vec2(vU.x+vSd,vSd*2.3)).b-.5);vec3 D=vec3(9.,0.,0.);
  for(int i=-1;i<2;i++){float q=floor(x)+float(i),id=mod(q,N);vec4 h=textureLod(uCau,vec2(id*.1373+vSd,id*.0791+vSd*3.),0.);h=fract(h*7.31+id*.6180);
   float tip=e+(1.-e)*(.12+.80*h.z*h.z)*smoothstep(-.1,.55,age),cx=x-q-.5-(h.x-.5)*.7-(h.y-.5)*.9*(v-e),up=(v-tip)*asp,w=mix(.27,.075,smoothstep(e-.15,tip,v));
   vec2 a1=vec2(cx,max(up,0.)),a2=vec2(cx,up),a3=vec2(cx+.1*(h.y-.5),up-(.16+.9*max(age-.25,0.)*(.5+h.y))*(.6+.8*h.x)*asp*.5);
   float l1=length(a1)+1e-4,l2=length(a2)+1e-4,l3=length(a3)+1e-4;
   D=closer(D,closer(vec3(l1-w,a1/l1),closer(vec3(l2-.10-.06*h.x,a2/l2),vec3(l3-(.05+.06*h.y)*smoothstep(.12,.4,age),a3/l3))));}
  D=meet(D,vec3((v-e)*asp,0.,1.),.34);D=-meet(-D,vec3((f-mix(.16,.60,age)-.24*(v-.35))*2.6,G*2.6),.12);
  float aa=clamp(px,.012,.5),al=smoothstep(aa,-aa,D.x);if(al<=0.)discard;
  float k=smoothstep(-.20,.02,D.x),foam=smoothstep(.34,.0,v+(f-.5)*.5)*(.45+.55*smoothstep(.35,.7,n.r)),dull=clamp(px*5.,0.,1.);vec2 g=D.yz/max(length(D.yz),.3)*k*1.5+G*.22;
  vec3 up=cross(normalize(vN),vT),t=vT*g.x+up*g.y,W=normalize(normalize(vN)*(dot(vN,V)<0.?-1.:1.)*(1.05-.75*k)+t);float F=.03+.97*pow(1.-max(dot(W,V),0.),4.);
  vec3 lamp=normalize(vLd+1e-4),E=mix(uFogA*.6,uCol*1.5,smoothstep(-.4,.9,reflect(-V,W).y));
  c=E*F+uLC*pow(max(dot(W,normalize(V+uL)),0.),mix(70.,16.,dull))*mix(.55,.16,dull)+vLc*(pow(max(dot(W,normalize(V+lamp)),0.),mix(46.,14.,dull))*mix(5.,1.6,dull)+.10*k)+(uCol*.55+vLc*.5)*foam*foam*.8+uCol*.05*(1.+2.*fr*fr);
  a=al*smoothstep(0.,.22,uA)*smoothstep(0.,.06,v)*clamp((sz-z)*9.,0.,1.)*exp(-pow(length(vW-uEye)*uFogD*.5,1.2));
  if(uBend>0.){a*=mix(.60,1.,max(k,foam));o=vec4((c+behind(-vec2(dot(t,uR),dot(t,uU))*.058/(z*uPx))*(1.-.75*foam*foam)*.97)*a,a);}else o=vec4(c,.25+.4*foam)*a;return;}
 float dist=length(vW-uEye);float fg=exp(-pow(dist*uFogD*.5,1.2));o=vec4(c*a*uA*soft*fg,a*uA*soft*(uS.x<1.5?.28:0.)*fg);}`;
