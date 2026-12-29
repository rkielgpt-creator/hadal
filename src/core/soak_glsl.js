// ───────────────────────── how a body looks that something has been poured over, and how it looks on fire (src/game/soak.js) ─────────────────────────
// Added to the pieces that draw a hurt body (gore_glsl.js), so nothing else in the game pays for it. It lies in the pose the body was made in, like wounds.
//   uSk  up to three places where it was met: xyz, how wide (metres); 0 wide: none
//   uSl  how much of it is there (0 to 1) · how far it has run down (metres) · how much of that burns (0 to 1) · how wide the runs are
//   uSt  what it does to the colour under it · how rough it is
GORE.fd += `
#ifdef WND
uniform vec4 uSk[3];uniform vec4 uSl;uniform vec4 uSt;float skK=0.,skF=0.,skE=0.;
#endif`;
GORE.f += `
#ifdef WND
 if(uSl.x+uSl.z>.002){
  vec2 su=w.x>.5?vWb.zy:w.y>.5?vWb.xz:vWb.xy;float sp=max(length(dFdx(vWb.xyz)),length(dFdy(vWb.xyz)));vec2 sn=gn(su*2.1,sp*2.1),sg=gn(su*7.,sp*7.);float sk=0.;
  for(int i=0;i<3;i++){vec4 c=uSk[i];if(c.w<=0.)continue;vec3 q=vWb.xyz-c.xyz;
   // round the place where it was met, and below that in runs that grow longer: thick ones, thin ones, and dry skin between them
   float dn=max(-q.y,0.),far=min(dn,uSl.y),sd=abs(n0.x)>abs(n0.z)?q.z:q.x,run=gn(vec2(sd*uSl.w+c.x*3.+float(i)*.37,vWb.y*.16),sp*uSl.w).x+.45*gn(vec2(sd*uSl.w*2.3+.7,vWb.y*.35),sp*uSl.w*2.3).y;
   float r=length(vec3(q.xz*(1.+.25*far),max(q.y,0.)+dn-far))/c.w,f=smoothstep(.0,.35,far);
   sk=max(sk,smoothstep(1.18,.70,r+sn.x*.75+sg.x*.22-run*f*1.5+.22*f));}
  // it goes off the high places first, and stays where it is thick
  sk=smoothstep(1.-uSl.x,1.35-uSl.x,sk*(.80+.55*sn.y+.35*(.5-dt.b)))*step(.01,uSl.x);
  if(sk>.003){float th=clamp(sk*(.75+.9*(.5-dt.b)+sg.y*.5),0.,1.);alb*=mix(vec3(1.),uSt.rgb*(.75+.5*sn.y),th);rough=mix(rough,uSt.a,sk*.96);metal*=1.-.35*sk;N=normalize(mix(N,Ng,sk*.62));ao=mix(ao,max(ao,.8),sk*.4);}
  skK=sk;
  if(uSl.z>0.){
   // fire goes up over it in tongues that tear off. What stands off the body are particles; this is what is seen of it from the front
   float b=max(sk,uSl.z*.4)*uSl.z;vec2 fu=vec2(su.x+.35*su.y*w.y,vP.y-uT*1.25);
   float n=texture(uCau,fu*vec2(1.25,.34)+vec2(sn.x*.05,0.)).b*.62+texture(uCau,fu*vec2(3.1,.95)-vec2(sg.x*.05,uT*.55)).a*.52+texture(uCau,fu*vec2(7.3,2.6)-vec2(0.,uT*1.1)).b*.22;
   skF=(n-.90+(b-.7)*.42+(1.-abs(dot(N,V)))*.16)*smoothstep(.05,.3,b);skE=b*smoothstep(.10,.0,abs(sg.x+.03))*smoothstep(.15,.7,vWp.w);
   alb*=1.-.6*b;}
 }
#endif`;
GORE.fc += `
#ifdef WND
 coat=max(coat,skK*step(uSt.a,.3));fuzz*=1.-skK;
#endif`;
GORE.fe += `
#ifdef WND
 // yellow where it is thick, dark red where it tears; and the skin under it glows in its creases
 col+=vec3(.55,.075,.006)*skE*(.6+.4*sin(uT*17.+vP.x*9.));
 float fk=clamp(skF*3.4,0.,1.1);col=mix(col,vec3(2.7*fk,.26*fk+1.35*fk*fk*sqrt(fk),.02*fk+.45*fk*fk*fk*fk*fk),smoothstep(-.015,.09,skF)*.9);
#endif`;
