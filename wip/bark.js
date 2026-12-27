(async()=>{R.warm&&R.warm();const L=[43,10],C=2,S=760;const W=C*S,H=Math.ceil(L.length/C)*S;
const cv=App.cv;cv.width=W;cv.height=H;
const P=new Program('sheet',FSV,`in vec2 uv;out vec4 o;uniform sampler2DArray uD;uniform float uLay;uniform float uRep;uniform vec3 uCol;uniform float uMet;
void main(){vec2 p=uv*uRep;vec4 t=texture(uD,vec3(p,uLay));vec2 n=t.xy*2.-1.;vec3 N=normalize(vec3(n,sqrt(max(1.-dot(n,n),.05))));vec3 L=normalize(vec3(-.55,.6,.55));vec3 V=vec3(0,0,1);vec3 H=normalize(L+V);float r=clamp(.6+(t.a-.5)*.42,.06,1.);float a=r*r;float nh=max(dot(N,H),0.);float d=a*a/(3.14159*pow((nh*a*a-nh)*nh+1.,2.));float c=t.b;vec3 alb=uCol*mix(1.,.42+1.16*c,.85);vec3 col=alb*(max(dot(N,L),0.)*1.5+.25*smoothstep(-.1,.55,c))+mix(vec3(.04),alb,uMet)*d*.35*max(dot(N,L),0.);o=vec4(pow(col/(col+.6)*1.3,vec3(1./2.2)),1.);}`);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);
gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
L.forEach((l,i)=>{const x=(i%C)*S,y=H-S-Math.floor(i/C)*S;gl.viewport(x,y,S,S);P.use().set('uD',TEX.det).set('uLay',l).set('uRep',1).set('uCol',.34,.33,.31).set('uMet',0);fsTri();});
gl.finish();await save('SHEET',cv.toDataURL('image/png').replace('image/png','image/jpeg'));})()
