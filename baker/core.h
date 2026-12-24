// HADAL asset baker core: vector maths, noise, SDF library, meshing, AO, painting, export, preview.
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <string>
#include <functional>
#include <algorithm>
#include <array>
#include <unordered_map>
#include <omp.h>
#include "meshoptimizer.h"
using std::vector; using std::string; using std::function; using std::min; using std::max;
typedef float F;
static const F PI=3.14159265f, TAU=6.2831853f;
struct V2{F x,y; V2(F a=0):x(a),y(a){} V2(F a,F b):x(a),y(b){}};
struct V3{F x,y,z; V3(F a=0):x(a),y(a),z(a){} V3(F a,F b,F c):x(a),y(b),z(c){} F&operator[](int i){return (&x)[i];} F operator[](int i)const{return (&x)[i];}};
inline V2 operator+(V2 a,V2 b){return V2(a.x+b.x,a.y+b.y);} inline V2 operator-(V2 a,V2 b){return V2(a.x-b.x,a.y-b.y);} inline V2 operator*(V2 a,F s){return V2(a.x*s,a.y*s);}
inline F dot(V2 a,V2 b){return a.x*b.x+a.y*b.y;} inline F len(V2 a){return sqrtf(dot(a,a));}
inline V3 operator+(V3 a,V3 b){return V3(a.x+b.x,a.y+b.y,a.z+b.z);} inline V3 operator-(V3 a,V3 b){return V3(a.x-b.x,a.y-b.y,a.z-b.z);}
inline V3 operator*(V3 a,V3 b){return V3(a.x*b.x,a.y*b.y,a.z*b.z);} inline V3 operator*(V3 a,F s){return V3(a.x*s,a.y*s,a.z*s);} inline V3 operator*(F s,V3 a){return a*s;}
inline V3 operator/(V3 a,F s){return a*(1.f/s);} inline V3 operator-(V3 a){return V3(-a.x,-a.y,-a.z);} inline V3&operator+=(V3&a,V3 b){a=a+b;return a;}
inline F dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} inline V3 cross(V3 a,V3 b){return V3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
inline F len(V3 a){return sqrtf(dot(a,a));} inline V3 norm(V3 a){F l=len(a);return l>1e-12f?a*(1.f/l):V3(0,1,0);}
inline F clamp(F x,F a,F b){return x<a?a:(x>b?b:x);} inline F sat(F x){return clamp(x,0,1);} inline F mix(F a,F b,F t){return a+(b-a)*t;} inline V3 mix(V3 a,V3 b,F t){return a+(b-a)*t;}
inline F ss(F a,F b,F x){F t=sat((x-a)/(b-a));return t*t*(3-2*t);} inline F fract(F x){return x-floorf(x);} inline F sgn(F x){return x<0?-1.f:1.f;}
inline V3 vabs(V3 a){return V3(fabsf(a.x),fabsf(a.y),fabsf(a.z));} inline F maxc(V3 a){return max(a.x,max(a.y,a.z));} inline V3 vmax(V3 a,F b){return V3(max(a.x,b),max(a.y,b),max(a.z,b));}
inline V3 rx(V3 p,F a){F c=cosf(a),s=sinf(a);return V3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
inline V3 ry(V3 p,F a){F c=cosf(a),s=sinf(a);return V3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
inline V3 rz(V3 p,F a){F c=cosf(a),s=sinf(a);return V3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
inline V2 rot(V2 p,F a){F c=cosf(a),s=sinf(a);return V2(c*p.x-s*p.y,s*p.x+c*p.y);}
inline V3 mx(V3 p){return V3(-p.x,p.y,p.z);} // mirror
inline V3 hex(unsigned c){auto f=[](F v){v/=255.f;return v<=0.04045f?v/12.92f:powf((v+0.055f)/1.055f,2.4f);};return V3(f((c>>16)&255),f((c>>8)&255),f(c&255));} // sRGB hex -> linear
// local frame: y axis along (b-a), z as close as possible to hint
struct Frame{V3 o,x,y,z;F L; V3 to(V3 p)const{V3 q=p-o;return V3(dot(q,x),dot(q,y),dot(q,z));} V3 from(V3 q)const{return o+x*q.x+y*q.y+z*q.z;}};
inline Frame frame(V3 a,V3 b,V3 hint=V3(0,0,1)){Frame f;f.o=a;f.L=len(b-a);f.y=norm(b-a);f.x=norm(cross(f.y,hint));f.z=cross(f.x,f.y);return f;}
// ---------- noise
inline uint32_t hsh(int x,int y,int z){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*2147483647u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
inline F h1(int x,int y=0,int z=0){return (hsh(x,y,z)&0xffffff)/(F)0xffffff;}
inline V3 h3(int x,int y,int z){return V3(h1(x,y,z),h1(x+91,y+17,z+53),h1(x+31,y+113,z+7));}
inline F gradn(int x,int y,int z,F fx,F fy,F fz){uint32_t h=hsh(x,y,z)&15;F u=h<8?fx:fy,v=h<4?fy:(h==12||h==14?fx:fz);return ((h&1)?-u:u)+((h&2)?-v:v);}
inline F noise(V3 p){int xi=(int)floorf(p.x),yi=(int)floorf(p.y),zi=(int)floorf(p.z);F fx=p.x-xi,fy=p.y-yi,fz=p.z-zi;auto fd=[](F t){return t*t*t*(t*(t*6-15)+10);};F u=fd(fx),v=fd(fy),w=fd(fz);
 F a=mix(gradn(xi,yi,zi,fx,fy,fz),gradn(xi+1,yi,zi,fx-1,fy,fz),u),b=mix(gradn(xi,yi+1,zi,fx,fy-1,fz),gradn(xi+1,yi+1,zi,fx-1,fy-1,fz),u);
 F c=mix(gradn(xi,yi,zi+1,fx,fy,fz-1),gradn(xi+1,yi,zi+1,fx-1,fy,fz-1),u),d=mix(gradn(xi,yi+1,zi+1,fx,fy-1,fz-1),gradn(xi+1,yi+1,zi+1,fx-1,fy-1,fz-1),u);
 return mix(mix(a,b,v),mix(c,d,v),w)*0.97f;}
inline F fbm(V3 p,int o=4){F a=.5f,s=0;for(int i=0;i<o;i++){s+=a*noise(p);p=V3(p.y*1.7f+3.1f,p.z*1.7f+1.7f,p.x*1.7f+5.3f)*1.18f;a*=.5f;}return s;} // ~[-.6,.6]
inline F ridge(V3 p,int o=4){F a=.5f,s=0;for(int i=0;i<o;i++){F n=1-fabsf(noise(p))*2;s+=a*n*n;p=V3(p.y*2.01f+3.1f,p.z*2.01f+1.7f,p.x*2.01f+5.3f);a*=.5f;}return s;}
struct Vor{F f1,f2;int id;V3 c;};
inline Vor voro(V3 p,F jit=1){int xi=(int)floorf(p.x),yi=(int)floorf(p.y),zi=(int)floorf(p.z);Vor r{9,9,0,V3()};for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){V3 o=h3(xi+i,yi+j,zi+k);V3 c=V3(xi+i+.5f+(o.x-.5f)*jit,yi+j+.5f+(o.y-.5f)*jit,zi+k+.5f+(o.z-.5f)*jit);F d=len(p-c);if(d<r.f1){r.f2=r.f1;r.f1=d;r.id=hsh(xi+i,yi+j,zi+k);r.c=c;}else if(d<r.f2)r.f2=d;}return r;}
// ---------- SDF ops
inline F smin(F a,F b,F k){if(k<=0)return min(a,b);F h=max(k-fabsf(a-b),0.f)/k;return min(a,b)-h*h*h*k*(1/6.f);}
inline F smax(F a,F b,F k){return -smin(-a,-b,k);}
inline F sub(F a,F b,F k=0){return smax(a,-b,k);}
inline F sSphere(V3 p,F r){return len(p)-r;}
inline F sEll(V3 p,V3 r){V3 q(p.x/r.x,p.y/r.y,p.z/r.z);F k0=len(q);V3 q2(q.x/r.x,q.y/r.y,q.z/r.z);F k1=len(q2);return k1<1e-6f?-min(r.x,min(r.y,r.z)):k0*(k0-1)/k1;}
inline F sBox(V3 p,V3 b,F r=0){V3 q=vabs(p)-b+V3(r);return len(vmax(q,0))+min(maxc(q),0.f)-r;}
inline F sCap(V3 p,V3 a,V3 b,F r){V3 pa=p-a,ba=b-a;F h=sat(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h)-r;}
inline F segT(V3 p,V3 a,V3 b){V3 pa=p-a,ba=b-a;return sat(dot(pa,ba)/dot(ba,ba));}
inline F sCone(V3 p,V3 a,V3 b,F r1,F r2){ // round cone
 V3 ba=b-a;F l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1/l2;V3 pa=p-a;F y=dot(pa,ba),z=y-l2;V3 t=pa*l2-ba*y;F x2=dot(t,t),y2=y*y*l2,z2=z*z*l2,k=sgn(rr)*rr*rr*x2;
 if(sgn(z)*a2*z2>k)return sqrtf(x2+z2)*il2-r2;if(sgn(y)*a2*y2<k)return sqrtf(x2+y2)*il2-r1;return (sqrtf(x2*a2*il2)+y*rr)*il2-r1;}
inline F sCyl(V3 p,F h,F r,F rd=0){V2 d(len(V2(p.x,p.z))-r+rd,fabsf(p.y)-h+rd);return min(max(d.x,d.y),0.f)+len(V2(max(d.x,0.f),max(d.y,0.f)))-rd;}
inline F sTorus(V3 p,F R,F r){return len(V2(len(V2(p.x,p.z))-R,p.y))-r;} // around Y
inline F sLink(V3 p,F le,F r1,F r2){V3 q(p.x,max(fabsf(p.y)-le,0.f),p.z);return len(V2(len(V2(q.x,q.y))-r1,q.z))-r2;}
inline F box2(V2 p,V2 b,F r=0){V2 d(fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r);return len(V2(max(d.x,0.f),max(d.y,0.f)))+min(max(d.x,d.y),0.f)-r;}
inline F poly2(V2 p,const vector<V2>&v){int n=(int)v.size();F d=dot(p-v[0],p-v[0]);F s=1;for(int i=0,j=n-1;i<n;j=i,i++){V2 e=v[j]-v[i],w=p-v[i];V2 b=w-e*sat(dot(w,e)/max(dot(e,e),1e-12f));d=min(d,dot(b,b));bool c1=p.y>=v[i].y,c2=p.y<v[j].y,c3=e.x*w.y>e.y*w.x;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s;}return s*sqrtf(d);}
inline F extr(F d2,F z,F h,F r=0){V2 w(d2+r,fabsf(z)-h+r);return min(max(w.x,w.y),0.f)+len(V2(max(w.x,0.f),max(w.y,0.f)))-r;}
// polyline tube with varying radius, smooth
struct Tube{vector<V3> p;vector<F> r;V3 lo,hi;
 void bounds(){lo=V3(1e9);hi=V3(-1e9);for(size_t i=0;i<p.size();i++)for(int k=0;k<3;k++){lo[k]=min(lo[k],p[i][k]-r[i]);hi[k]=max(hi[k],p[i][k]+r[i]);}}
 F operator()(V3 q,F*tt=nullptr)const{V3 c=(lo+hi)*.5f,e=(hi-lo)*.5f;if(!tt){F bd=sBox(q-c,e);if(bd>0.12f)return bd+0.02f;}F best=1e9;F bt=0;int n=(int)p.size();for(int i=0;i+1<n;i++){V3 pa=q-p[i],ba=p[i+1]-p[i];F h=sat(dot(pa,ba)/max(dot(ba,ba),1e-12f));F d=len(pa-ba*h)-mix(r[i],r[i+1],h);if(d<best){best=d;bt=(i+h)/(n-1);}}if(tt)*tt=bt;return best;}};
inline V3 crom(V3 a,V3 b,V3 c,V3 d,F t){return (b*2+(c-a)*t+(a*2-b*5+c*4-d)*t*t+(b*3-a-c*3+d)*t*t*t)*.5f;}
inline Tube spline(const vector<V3>&k,const vector<F>&r,int sub=8){Tube t;int n=(int)k.size();for(int i=0;i+1<n;i++)for(int s=0;s<sub;s++){F u=s/(F)sub;t.p.push_back(crom(k[max(i-1,0)],k[i],k[i+1],k[min(i+2,n-1)],u));F ra=r[max(i-1,0)],rb=r[i],rc=r[i+1],rd=r[min(i+2,n-1)];t.r.push_back(max(0.0005f,crom(V3(ra),V3(rb),V3(rc),V3(rd),u).x));}t.p.push_back(k[n-1]);t.r.push_back(r[n-1]);t.bounds();return t;}
// ---------- Assets
struct Paint{V3 col=V3(.5f);F rough=.7f,metal=0,emis=0,sss=0;int layer=-1;F scale=0;/*set these to change the detail layer at this vertex*/};
struct Ctx{V3 p,n;F ao,cv,cv2,thick;};
struct Skin{int b[4]={0,0,0,0};F w[4]={1,0,0,0};};
struct Part{string name;function<F(V3)> f;function<Paint(const Ctx&)> paint;V3 lo,hi;F h=.005f;int tris=4000;int layer=0;F scale=1;function<Skin(V3)> skin;F lip=1.3f;bool sharp=true;F aoMul=1;F err=0.02f;bool keep=false;};
inline function<Skin(V3)> rigid(int b){return [b](V3){Skin s;s.b[0]=b;return s;};}
struct Seg{int b;V3 a,c;F r;};
inline Skin blendSkin(V3 p,const vector<Seg>&s,F k){vector<std::pair<F,int>> d;for(auto&g:s)d.push_back({len(p-(g.a+(g.c-g.a)*segT(p,g.a,g.c)))-g.r,g.b});
 std::sort(d.begin(),d.end());Skin o;F t=0;int n=0;for(int i=0;i<4;i++){o.w[i]=0;}for(size_t i=0;i<d.size()&&n<4;i++){bool dup=false;for(int j=0;j<n;j++)if(o.b[j]==d[i].second)dup=true;if(dup)continue;F w=expf(-(d[i].first-d[0].first)*k);if(w<.02f)break;o.b[n]=d[i].second;o.w[n]=w;t+=w;n++;}for(int i=0;i<4;i++)o.w[i]/=t;return o;}
struct Mesh{string name;vector<V3> p,n;vector<uint32_t> idx;vector<Paint> c;vector<F> ao,cv,cv2,th;vector<Skin> sk;vector<int> layer;vector<F> scale;bool skinned=true;vector<int> partOf;};
template<class Fn> inline V3 grad(const Fn&f,V3 p,F e){return norm(V3(f(p+V3(e,0,0))-f(p-V3(e,0,0)),f(p+V3(0,e,0))-f(p-V3(0,e,0)),f(p+V3(0,0,e))-f(p-V3(0,0,e))));}
// surface nets with QEF sharpening
inline void polygonise(const Part&P,vector<V3>&vo,vector<uint32_t>&io){
 F h=P.h;int nx=(int)ceilf((P.hi.x-P.lo.x)/h)+3,ny=(int)ceilf((P.hi.y-P.lo.y)/h)+3,nz=(int)ceilf((P.hi.z-P.lo.z)/h)+3;V3 o=P.lo-V3(h);
 size_t N=(size_t)nx*ny*nz;vector<F> g(N,1e3f);auto id=[&](int x,int y,int z){return (size_t)x+(size_t)nx*((size_t)y+(size_t)ny*z);};
 const int B=8;int bx=(nx+B-1)/B,by=(ny+B-1)/B,bz=(nz+B-1)/B;
 #pragma omp parallel for schedule(dynamic,4) collapse(2)
 for(int k=0;k<bz;k++)for(int j=0;j<by;j++)for(int i=0;i<bx;i++){V3 c=o+V3((i+.5f)*B-.5f,(j+.5f)*B-.5f,(k+.5f)*B-.5f)*h;F d=P.f(c);F rad=B*.5f*1.7321f*h*P.lip+h;bool skip=fabsf(d)>rad;
  for(int z=k*B;z<min(nz,(k+1)*B);z++)for(int y=j*B;y<min(ny,(j+1)*B);y++)for(int x=i*B;x<min(nx,(i+1)*B);x++)g[id(x,y,z)]=skip?(d>0?1e3f:-1e3f):P.f(o+V3(x,y,z)*h);}
 vector<int32_t> vi(N,-1);vector<std::array<int,3>> cells;
 for(int z=0;z<nz-1;z++)for(int y=0;y<ny-1;y++)for(int x=0;x<nx-1;x++){int m=0;for(int c=0;c<8;c++)if(g[id(x+(c&1),y+((c>>1)&1),z+(c>>2))]<0)m|=1<<c;if(m==0||m==255)continue;vi[id(x,y,z)]=(int)cells.size();cells.push_back({x,y,z});}
 vo.resize(cells.size());static const int E[12][2]={{0,1},{2,3},{4,5},{6,7},{0,2},{1,3},{4,6},{5,7},{0,4},{1,5},{2,6},{3,7}};
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<(int)cells.size();i++){auto&c=cells[i];F v[8];for(int k=0;k<8;k++)v[k]=g[id(c[0]+(k&1),c[1]+((k>>1)&1),c[2]+(k>>2))];V3 ps[12];int n=0;V3 m(0);for(auto&e:E){F a=v[e[0]],b=v[e[1]];if((a<0)==(b<0))continue;F t=clamp(a/(a-b),0,1);if(fabsf(a)>100||fabsf(b)>100)t=.5f;V3 pa(e[0]&1,(e[0]>>1)&1,e[0]>>2),pb(e[1]&1,(e[1]>>1)&1,e[1]>>2);ps[n]=mix(pa,pb,t);m+=ps[n];n++;}
  m=m/(F)n;V3 base=o+V3(c[0],c[1],c[2])*h;V3 r=m;
  if(P.sharp){F A[6]={0,0,0,0,0,0};V3 b(0);F lam=.08f;for(int k=0;k<n;k++){V3 w=base+ps[k]*h;V3 g3=grad(P.f,w,h*.15f);F dd=dot(g3,ps[k]-m);A[0]+=g3.x*g3.x;A[1]+=g3.x*g3.y;A[2]+=g3.x*g3.z;A[3]+=g3.y*g3.y;A[4]+=g3.y*g3.z;A[5]+=g3.z*g3.z;b+=g3*dd;}
   A[0]+=lam;A[3]+=lam;A[5]+=lam;F det=A[0]*(A[3]*A[5]-A[4]*A[4])-A[1]*(A[1]*A[5]-A[4]*A[2])+A[2]*(A[1]*A[4]-A[3]*A[2]);if(fabsf(det)>1e-9f){V3 x;x.x=(b.x*(A[3]*A[5]-A[4]*A[4])-A[1]*(b.y*A[5]-A[4]*b.z)+A[2]*(b.y*A[4]-A[3]*b.z))/det;x.y=(A[0]*(b.y*A[5]-b.z*A[4])-b.x*(A[1]*A[5]-A[4]*A[2])+A[2]*(A[1]*b.z-b.y*A[2]))/det;x.z=(A[0]*(A[3]*b.z-A[4]*b.y)-A[1]*(A[1]*b.z-b.y*A[2])+b.x*(A[1]*A[4]-A[3]*A[2]))/det;r=m+x;r=V3(clamp(r.x,-.2f,1.2f),clamp(r.y,-.2f,1.2f),clamp(r.z,-.2f,1.2f));}}
  V3 w=base+r*h;if(!P.sharp)for(int it=0;it<3;it++){F d=P.f(w);if(fabsf(d)>h*2)break;w=w-grad(P.f,w,h*.25f)*d;}vo[i]=w;}
 for(auto&c:cells){int x=c[0],y=c[1],z=c[2];bool s0=g[id(x,y,z)]<0;auto quad=[&](int a,int b,int cc,int d,bool f){if(a<0||b<0||cc<0||d<0)return;if(f)std::swap(b,d);F d1=len(vo[a]-vo[cc]),d2=len(vo[b]-vo[d]);if(d1<=d2){io.insert(io.end(),{(uint32_t)a,(uint32_t)b,(uint32_t)cc,(uint32_t)a,(uint32_t)cc,(uint32_t)d});}else{io.insert(io.end(),{(uint32_t)b,(uint32_t)cc,(uint32_t)d,(uint32_t)b,(uint32_t)d,(uint32_t)a});}};
  if(y>0&&z>0){bool s=g[id(x+1,y,z)]<0;if(s!=s0)quad(vi[id(x,y,z)],vi[id(x,y-1,z)],vi[id(x,y-1,z-1)],vi[id(x,y,z-1)],s0);}
  if(x>0&&z>0){bool s=g[id(x,y+1,z)]<0;if(s!=s0)quad(vi[id(x,y,z)],vi[id(x,y,z-1)],vi[id(x-1,y,z-1)],vi[id(x-1,y,z)],s0);}
  if(x>0&&y>0){bool s=g[id(x,y,z+1)]<0;if(s!=s0)quad(vi[id(x,y,z)],vi[id(x-1,y,z)],vi[id(x-1,y-1,z)],vi[id(x,y-1,z)],s0);}}
}
// BVH over triangles
struct BVH{struct Node{V3 lo,hi;int l,r,s,n;};vector<Node> nd;vector<int> tr;const vector<V3>*P;const vector<uint32_t>*I;vector<V3> cen;
 void build(const vector<V3>&p,const vector<uint32_t>&ix){P=&p;I=&ix;int nt=(int)ix.size()/3;tr.resize(nt);cen.resize(nt);for(int i=0;i<nt;i++){tr[i]=i;cen[i]=(p[ix[i*3]]+p[ix[i*3+1]]+p[ix[i*3+2]])/3.f;}nd.clear();nd.reserve(nt);rec(0,nt);}
 int rec(int s,int e){int me=(int)nd.size();nd.push_back({});Node q;q.lo=V3(1e9);q.hi=V3(-1e9);V3 cl(1e9),ch(-1e9);for(int i=s;i<e;i++){for(int k=0;k<3;k++){V3 v=(*P)[(*I)[tr[i]*3+k]];for(int a=0;a<3;a++){q.lo[a]=min(q.lo[a],v[a]);q.hi[a]=max(q.hi[a],v[a]);}}for(int a=0;a<3;a++){cl[a]=min(cl[a],cen[tr[i]][a]);ch[a]=max(ch[a],cen[tr[i]][a]);}}q.l=q.r=-1;q.s=s;q.n=e-s;if(e-s>4){V3 d=ch-cl;int ax=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);
   // binned SAH
   const int NB=12;F best=1e30f;int bs=-1;V3 blo[NB],bhi[NB];int bc[NB]={0};for(int i=0;i<NB;i++){blo[i]=V3(1e9);bhi[i]=V3(-1e9);}F sc=d[ax]>1e-9f?NB/d[ax]:0;for(int i=s;i<e;i++){int b=min(NB-1,(int)((cen[tr[i]][ax]-cl[ax])*sc));bc[b]++;for(int k=0;k<3;k++){V3 v=(*P)[(*I)[tr[i]*3+k]];for(int a=0;a<3;a++){blo[b][a]=min(blo[b][a],v[a]);bhi[b][a]=max(bhi[b][a],v[a]);}}}
   auto area=[](V3 l,V3 h){V3 e=h-l;return e.x<0?0.f:(e.x*e.y+e.y*e.z+e.z*e.x);};for(int c=1;c<NB;c++){V3 l1(1e9),h1(-1e9),l2(1e9),h2(-1e9);int n1=0,n2=0;for(int i=0;i<NB;i++){auto&l=i<c?l1:l2;auto&hh=i<c?h1:h2;(i<c?n1:n2)+=bc[i];for(int a=0;a<3;a++){l[a]=min(l[a],blo[i][a]);hh[a]=max(hh[a],bhi[i][a]);}}if(!n1||!n2)continue;F co=area(l1,h1)*n1+area(l2,h2)*n2;if(co<best){best=co;bs=c;}}
   int m;if(bs>0){F lim=cl[ax]+bs/sc;m=(int)(std::partition(tr.begin()+s,tr.begin()+e,[&](int t){return min(NB-1,(int)((cen[t][ax]-cl[ax])*sc))<bs;})-tr.begin());(void)lim;}else m=(s+e)/2;if(m==s||m==e)m=(s+e)/2;q.n=0;nd[me]=q;int l=rec(s,m);int r=rec(m,e);nd[me].l=l;nd[me].r=r;return me;}nd[me]=q;return me;}
 F hit(V3 o,V3 d,F tmax,int*ti=nullptr,F*bu=nullptr,F*bv=nullptr,bool any=false)const{V3 inv(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));int st[64],sp=0;st[sp++]=0;F t=tmax;while(sp){const Node&q=nd[st[--sp]];F t0=0,t1=t;for(int a=0;a<3;a++){F x=(q.lo[a]-o[a])*inv[a],y=(q.hi[a]-o[a])*inv[a];if(x>y)std::swap(x,y);t0=max(t0,x);t1=min(t1,y);}if(t0>t1)continue;if(q.l<0){for(int i=q.s;i<q.s+q.n;i++){int k=tr[i];V3 a=(*P)[(*I)[k*3]],e1=(*P)[(*I)[k*3+1]]-a,e2=(*P)[(*I)[k*3+2]]-a;V3 pv=cross(d,e2);F det=dot(e1,pv);if(fabsf(det)<1e-12f)continue;F id=1/det;V3 tv=o-a;F u=dot(tv,pv)*id;if(u<0||u>1)continue;V3 qv=cross(tv,e1);F v=dot(d,qv)*id;if(v<0||u+v>1)continue;F tt=dot(e2,qv)*id;if(tt>1e-5f&&tt<t){t=tt;if(ti)*ti=k;if(bu)*bu=u;if(bv)*bv=v;if(any)return t;}}}else{st[sp++]=q.l;st[sp++]=q.r;}}return t;}};
inline V3 cosDir(V3 n,int i,int N,uint32_t seed){F u=fract((i+.5f)/N),v=fract(i*0.61803399f+h1(seed,7,3));F r=sqrtf(u),a=TAU*v;V3 t=norm(fabsf(n.y)<.9f?cross(n,V3(0,1,0)):cross(n,V3(1,0,0))),b=cross(n,t);return t*(r*cosf(a))+b*(r*sinf(a))+n*sqrtf(max(0.f,1-u));}
extern bool gDraft;
inline Mesh buildParts(const string&name,vector<Part>&parts,F aoDist,int rays=96,bool groundPlane=false,int cullVis=1){
 Mesh M;M.name=name;double T0=omp_get_wtime();
 // pass 1: mesh every part and reduce to twice the budget, then drop faces nobody can ever see
 struct Tmp{vector<V3> v,n;vector<uint32_t> ix;int raw;};vector<Tmp> tm(parts.size());
 auto simp=[&](Tmp&t,size_t tgt,F err){if(t.ix.size()<=tgt)return;vector<uint32_t> out(t.ix.size());F aw[3]={.7f,.7f,.7f};F re=0;size_t c=meshopt_simplifyWithAttributes(out.data(),t.ix.data(),t.ix.size(),&t.v[0].x,t.v.size(),sizeof(V3),&t.n[0].x,sizeof(V3),aw,3,nullptr,tgt,err,0,&re);out.resize(c);t.ix=out;};
 for(size_t pi=0;pi<parts.size();pi++){Part&P=parts[pi];Part Q=P;if(gDraft)Q.h*=1.35f;Tmp&t=tm[pi];polygonise(Q,t.v,t.ix);t.raw=(int)t.ix.size()/3;if(t.ix.empty()){printf("  !! %s empty\n",P.name.c_str());continue;}t.n.resize(t.v.size());F e=P.h*.35f;
  #pragma omp parallel for schedule(dynamic,512)
  for(int i=0;i<(int)t.v.size();i++)t.n[i]=grad(P.f,t.v[i],e);
  simp(t,(size_t)(P.tris*3*2.2f),P.err);}
 {vector<V3> ap;vector<uint32_t> ai;for(auto&t:tm){uint32_t b=(uint32_t)ap.size();ap.insert(ap.end(),t.v.begin(),t.v.end());for(auto i:t.ix)ai.push_back(i+b);}BVH b;b.build(ap,ai);
  for(auto&t:tm){if(t.ix.empty()||parts[&t-&tm[0]].keep)continue;vector<char> use(t.v.size(),0),vis(t.v.size(),0);for(auto i:t.ix)use[i]=1;
   #pragma omp parallel for schedule(dynamic,256)
   for(int i=0;i<(int)t.v.size();i++)if(use[i]){int k=0;for(int r=0;r<40;r++){V3 d=cosDir(t.n[i],r,40,i);if(b.hit(t.v[i]+t.n[i]*.0012f,d,aoDist,nullptr,nullptr,nullptr,true)>=aoDist)k++;}vis[i]=k>=cullVis;}
   vector<uint32_t> o;for(size_t i=0;i<t.ix.size();i+=3)if(vis[t.ix[i]]||vis[t.ix[i+1]]||vis[t.ix[i+2]])o.insert(o.end(),{t.ix[i],t.ix[i+1],t.ix[i+2]});t.ix=o;}}
 for(size_t pi=0;pi<parts.size();pi++){Part&P=parts[pi];double t0=omp_get_wtime();Tmp&T=tm[pi];if(T.ix.empty())continue;int raw=T.raw;size_t tgt=(size_t)P.tris*3;if(gDraft)tgt=tgt*7/10;simp(T,tgt,P.err);auto&v=T.v;auto&n=T.n;auto&ix=T.ix;
  vector<uint32_t> rm(v.size());size_t uv=meshopt_optimizeVertexFetchRemap(rm.data(),ix.data(),ix.size(),v.size());vector<V3> v2(uv),n2(uv);for(size_t i=0;i<v.size();i++)if(rm[i]!=~0u){v2[rm[i]]=v[i];n2[rm[i]]=n[i];}for(auto&i:ix)i=rm[i];
  uint32_t base=(uint32_t)M.p.size();for(auto&i:ix)M.idx.push_back(i+base);M.p.insert(M.p.end(),v2.begin(),v2.end());M.n.insert(M.n.end(),n2.begin(),n2.end());
  size_t s=M.p.size();M.cv.resize(s);M.cv2.resize(s);M.sk.resize(s);M.layer.resize(s,P.layer);M.scale.resize(s,P.scale);M.partOf.resize(s,(int)pi);
  #pragma omp parallel for schedule(dynamic,256)
  for(int i=base;i<(int)s;i++){V3 p=M.p[i];auto lap=[&](F e){F c=P.f(p);return clamp((P.f(p+V3(e,0,0))+P.f(p-V3(e,0,0))+P.f(p+V3(0,e,0))+P.f(p-V3(0,e,0))+P.f(p+V3(0,0,e))+P.f(p-V3(0,0,e))-6*c)/e,-1,1);};M.cv[i]=lap(max(P.h*.8f,.003f));M.cv2[i]=lap(max(P.h*3,.012f));M.sk[i]=P.skin?P.skin(p):Skin();}
  printf("  %-16s raw %7d -> %6d tris %6d v  %.1fs\n",P.name.c_str(),raw,(int)ix.size()/3,(int)uv,omp_get_wtime()-t0);fflush(stdout);}
 // make every triangle face the way its shading normal does
 for(size_t i=0;i<M.idx.size();i+=3){V3 a=M.p[M.idx[i]],b=M.p[M.idx[i+1]],c=M.p[M.idx[i+2]];V3 n=M.n[M.idx[i]]+M.n[M.idx[i+1]]+M.n[M.idx[i+2]];if(dot(cross(b-a,c-a),n)<0)std::swap(M.idx[i+1],M.idx[i+2]);}
 // AO
 BVH bvh;bvh.build(M.p,M.idx);size_t s=M.p.size();M.ao.resize(s);M.th.resize(s);M.c.resize(s);if(gDraft)rays=max(24,rays/3);
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<(int)s;i++){V3 n=M.n[i],o=M.p[i]+n*(aoDist*.004f+.0008f);F occ=0;for(int r=0;r<rays;r++){V3 d=cosDir(n,r,rays,i);F t=bvh.hit(o,d,aoDist);if(groundPlane&&d.y<0){F tg=-o.y/d.y;if(tg>0)t=min(t,tg);}occ+=1-min(1.f,t/aoDist);}M.ao[i]=powf(1-occ/rays,1.25f*parts[M.partOf[i]].aoMul);
  F th=0;int R2=16;for(int r=0;r<R2;r++){V3 d=cosDir(-n,r,R2,i+999);F mt=aoDist*.35f;th+=bvh.hit(M.p[i]-n*.001f,d,mt)/mt;}M.th[i]=th/R2;}
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<(int)s;i++){Ctx c{M.p[i],M.n[i],M.ao[i],M.cv[i],M.cv2[i],M.th[i]};M.c[i]=parts[M.partOf[i]].paint(c);if(M.c[i].layer>=0){M.layer[i]=M.c[i].layer;if(M.c[i].scale>0)M.scale[i]=M.c[i].scale;}}
 printf("%s: %d tris, %d verts, %.1fs\n",name.c_str(),(int)M.idx.size()/3,(int)s,omp_get_wtime()-T0);return M;}
// ---------- export
struct Out{vector<uint8_t> b;void u8(int v){b.push_back((uint8_t)v);}};
struct Pack{string json="{";FILE*f=nullptr;size_t off=0;string bin,js;bool first=true;
 // written aside and swapped in when whole: build/ is shared, and nobody should ever load half a pack
 Pack(const string&base){bin=base+".bin";js=base+".json";f=fopen((bin+".part").c_str(),"wb");}
 void raw(const string&k,const string&v){if(!first)json+=",\n";first=false;json+="\""+k+"\":"+v;}
 void blob(const string&k,const vector<uint8_t>&b){raw(k,"["+std::to_string(off)+","+std::to_string(b.size())+"]");fwrite(b.data(),1,b.size(),f);off+=b.size();}
 void close(){json+="}\n";fclose(f);FILE*g=fopen((js+".part").c_str(),"w");fputs(json.c_str(),g);fclose(g);rename((bin+".part").c_str(),bin.c_str());rename((js+".part").c_str(),js.c_str());printf("wrote %s %.2f MB\n",bin.c_str(),off/1e6);}};
inline V2 octa(V3 n){F s=fabsf(n.x)+fabsf(n.y)+fabsf(n.z);n=n/max(s,1e-9f);if(n.z<0){F x=(1-fabsf(n.y))*sgn(n.x),y=(1-fabsf(n.x))*sgn(n.y);return V2(x,y);}return V2(n.x,n.y);}
inline void reorder(Mesh&M){size_t nv=M.p.size();vector<uint32_t> ix(M.idx.size());meshopt_optimizeVertexCache(ix.data(),M.idx.data(),M.idx.size(),nv);vector<uint32_t> rm(nv);size_t uv=meshopt_optimizeVertexFetchRemap(rm.data(),ix.data(),ix.size(),nv);Mesh O=M;auto R=[&](auto&dst,auto&src){if(src.empty())return;dst.resize(uv);for(size_t i=0;i<nv;i++)if(rm[i]!=~0u)dst[rm[i]]=src[i];};R(O.p,M.p);R(O.n,M.n);R(O.c,M.c);R(O.ao,M.ao);R(O.sk,M.sk);R(O.layer,M.layer);R(O.scale,M.scale);R(O.cv,M.cv);for(auto&i:ix)i=rm[i];O.idx=ix;M=O;}
inline void writeMesh(Pack&pk,Mesh M,int posBits=14,int nrmBits=10,F lod=.24f){reorder(M);vector<uint32_t> L;if(lod>0){L.resize(M.idx.size());F aw[3]={.25f,.25f,.25f},re;size_t c=meshopt_simplifyWithAttributes(L.data(),M.idx.data(),M.idx.size(),&M.p[0].x,M.p.size(),sizeof(V3),&M.n[0].x,sizeof(V3),aw,3,nullptr,(size_t)(M.idx.size()/3*lod)*3,.25f,0,&re);if(c>M.idx.size()/3*lod*3*1.6f){c=meshopt_simplifySloppy(L.data(),M.idx.data(),M.idx.size(),&M.p[0].x,M.p.size(),sizeof(V3),(size_t)(M.idx.size()/3*lod)*3,.3f,&re);}L.resize(c);vector<uint32_t> L2(c);meshopt_optimizeVertexCache(L2.data(),L.data(),c,M.p.size());L=L2;}size_t n=M.p.size();V3 lo(1e9),hi(-1e9);for(auto&p:M.p)for(int a=0;a<3;a++){lo[a]=min(lo[a],p[a]);hi[a]=max(hi[a],p[a]);}F ext=max(hi.x-lo.x,max(hi.y-lo.y,hi.z-lo.z));F q=(1<<posBits)-1;
 vector<uint8_t> o;auto s16=[&](const vector<int>&v,int mod){vector<uint8_t> a(v.size()),b(v.size());int pr=0;for(size_t i=0;i<v.size();i++){int d=(v[i]-pr);if(mod){d&=mod-1;if(d>=mod/2)d-=mod;}pr=v[i];unsigned z=d<0?(unsigned)(-d*2-1):(unsigned)(d*2);a[i]=z&255;b[i]=(z>>8)&255;}o.insert(o.end(),a.begin(),a.end());o.insert(o.end(),b.begin(),b.end());};auto s8=[&](const vector<int>&v,bool delta){int pr=0;for(int x:v){o.push_back((uint8_t)(delta?x-pr:x));pr=x;}};
 vector<int> t(n);for(int a=0;a<3;a++){for(size_t i=0;i<n;i++)t[i]=(int)roundf((M.p[i][a]-lo[a])/ext*q);s16(t,0);}
 for(size_t i=0;i<n;i++)t[i]=M.layer[i];s8(t,true);for(size_t i=0;i<n;i++)t[i]=(int)clamp(roundf(M.scale[i]*16),1,255);s8(t,true);
 F nq=(1<<(nrmBits-1))-1;for(int a=0;a<2;a++){for(size_t i=0;i<n;i++){V2 e=octa(M.n[i]);t[i]=(int)roundf((a?e.y:e.x)*nq);}s16(t,0);}
 auto enc=[](F v){return (int)clamp(roundf(sqrtf(sat(v))*255),0,255);};for(int a=0;a<3;a++){for(size_t i=0;i<n;i++)t[i]=enc(M.c[i].col[a])&~1;s8(t,true);}
 auto e8=[](F v,int m){return ((int)clamp(roundf(sat(v)*255),0,255))&m;};
 for(size_t i=0;i<n;i++)t[i]=e8(M.c[i].rough,~3);s8(t,true);for(size_t i=0;i<n;i++)t[i]=e8(M.ao[i],~1);s8(t,true);for(size_t i=0;i<n;i++)t[i]=e8(M.c[i].metal,~7);s8(t,true);for(size_t i=0;i<n;i++)t[i]=e8(M.c[i].emis,~3);s8(t,true);for(size_t i=0;i<n;i++)t[i]=e8(M.c[i].sss,~3);s8(t,true);
 if(M.skinned){vector<std::array<int,4>> B(n),W(n);for(size_t i=0;i<n;i++){int sum=0;for(int k=0;k<4;k++){B[i][k]=M.sk[i].w[k]>0?M.sk[i].b[k]:0;W[i][k]=((int)roundf(M.sk[i].w[k]*255))&~3;sum+=W[i][k];}int mk=0;for(int k=1;k<4;k++)if(W[i][k]>W[i][mk])mk=k;W[i][mk]+=255-sum;}for(int k=0;k<4;k++){for(size_t i=0;i<n;i++)t[i]=B[i][k];s8(t,true);}for(int k=0;k<4;k++){for(size_t i=0;i<n;i++)t[i]=W[i][k];s8(t,true);}}
 // indices: watermark coding, 3 byte planes
 vector<uint8_t> a,b,c;uint32_t hw=0;for(auto i:M.idx){uint32_t z=hw-i;if(i==hw)hw++;a.push_back(z&255);b.push_back((z>>8)&255);c.push_back((z>>16)&255);}o.insert(o.end(),a.begin(),a.end());o.insert(o.end(),b.begin(),b.end());o.insert(o.end(),c.begin(),c.end());
 if(L.size()){a.clear();b.clear();c.clear();int pr=0;for(auto i:L){int d=(int)i-pr;pr=i;unsigned z=d<0?-d*2-1:d*2;a.push_back(z&255);b.push_back((z>>8)&255);c.push_back((z>>16)&255);}o.insert(o.end(),a.begin(),a.end());o.insert(o.end(),b.begin(),b.end());o.insert(o.end(),c.begin(),c.end());}
 char buf[400];snprintf(buf,400,"{\"v\":%zu,\"i\":%zu,\"i2\":%zu,\"lo\":[%.5f,%.5f,%.5f],\"ext\":%.6f,\"pb\":%d,\"nb\":%d,\"sk\":%d,\"off\":%zu,\"len\":%zu,\"hi\":[%.4f,%.4f,%.4f]}",n,M.idx.size(),L.size(),lo.x,lo.y,lo.z,ext,posBits,nrmBits,M.skinned?1:0,pk.off,o.size(),hi.x,hi.y,hi.z);pk.raw(M.name,buf);fwrite(o.data(),1,o.size(),pk.f);pk.off+=o.size();}
// ---------- preview: ray traced contact sheet
struct View{F yaw,pitch,dist;V3 at;F fov=28;};
inline void preview(const Mesh&M,const string&file,const vector<View>&vs,int W,int H,int cols=4,V3 lantern=V3(0),F lanI=0){BVH b;b.build(M.p,M.idx);int rows=((int)vs.size()+cols-1)/cols;vector<uint8_t> im((size_t)W*cols*H*rows*3);V3 kd=norm(V3(-.45f,.8f,.45f)),rd=norm(V3(.7f,.35f,-.7f)),r2=norm(V3(-.8f,.2f,-.6f));
 for(size_t vi=0;vi<vs.size();vi++){View v=vs[vi];V3 fw=norm(V3(-sinf(v.yaw)*cosf(v.pitch),-sinf(v.pitch),-cosf(v.yaw)*cosf(v.pitch)));V3 cam=v.at-fw*v.dist;V3 rt=norm(cross(fw,V3(0,1,0))),up=cross(rt,fw);F tn=tanf(v.fov*PI/360);
  #pragma omp parallel for schedule(dynamic,8)
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){V3 acc(0);for(int s=0;s<4;s++){F sx=(x+.25f+.5f*(s&1))/W*2-1,sy=1-(y+.25f+.5f*(s>>1))/H*2;V3 d=norm(fw+rt*(sx*tn*W/H)+up*(sy*tn));int ti=-1;F u,w;F t=b.hit(cam,d,1e5f,&ti,&u,&w);V3 c;if(ti<0){c=mix(V3(.035f,.06f,.07f),V3(.09f,.14f,.15f),sat(sy*.5f+.5f));}else{int a=M.idx[ti*3],bb=M.idx[ti*3+1],cc=M.idx[ti*3+2];F q=1-u-w;auto L=[&](auto&A){return A[a]*q+A[bb]*u+A[cc]*w;};V3 p=cam+d*t,n=norm(L(M.n));if(dot(n,d)>0)n=norm(n-d*(dot(n,d)*1.02f));F ao=L(M.ao);V3 al=M.c[a].col*q+M.c[bb].col*u+M.c[cc].col*w;F ro=M.c[a].rough*q+M.c[bb].rough*u+M.c[cc].rough*w,me=M.c[a].metal*q+M.c[bb].metal*u+M.c[cc].metal*w,em=M.c[a].emis*q+M.c[bb].emis*u+M.c[cc].emis*w;
     V3 f0=mix(V3(.04f),al,me),df=al*(1-me);V3 view=-d;auto lit=[&](V3 l,V3 lc,bool sh,F md=1e4f){F nl=dot(n,l);if(nl<=0)return V3(0);if(sh&&b.hit(p+n*.002f,l,md,nullptr,nullptr,nullptr,true)<md)return V3(0);V3 h=norm(l+view);F nh=max(dot(n,h),0.f),nv=max(dot(n,view),.05f),vh=max(dot(view,h),0.f);F a2=ro*ro;a2=max(a2*a2,1e-4f);F dd=nh*nh*(a2-1)+1;F D=a2/(PI*dd*dd);F k=(ro+1)*(ro+1)/8;F G=1/((nl*(1-k)+k)*(nv*(1-k)+k)*4);V3 fr=f0+(V3(1)-f0)*powf(1-vh,5);return (df*(1/PI)+fr*(D*G))*lc*nl;};
     c=lit(kd,V3(3.4f,4.4f,4.5f),true)+lit(rd,V3(1.2f,2.f,2.3f),true)+lit(r2,V3(.7f,1.1f,1.3f),false);if(lanI>0){V3 l=lantern-p;F dl=len(l);c+=lit(l/dl,V3(1.f,.55f,.22f)*(lanI/(dl*dl+.02f)),true,dl*.92f);}
     V3 amb=mix(V3(.10f,.11f,.10f),V3(.30f,.46f,.50f),n.y*.5f+.5f);V3 rf=d-n*(2*dot(n,d));V3 envs=mix(V3(.05f,.06f,.06f),V3(.6f,.9f,.95f),ss(-.2f,.9f,rf.y))*(1-ro*.5f);F fr=powf(1-max(dot(n,view),0.f),5);c+=(df*amb*.9f+(f0+(V3(max(1-ro,.04f))-f0)*fr)*envs)*ao;c+=al*em*6;}
    acc+=c;}
   acc=acc*.25f*1.15f;size_t o=(((size_t)(vi/cols)*H+y)*W*cols+(vi%cols)*W+x)*3;for(int k=0;k<3;k++){F z=acc[k];z=(z*(2.51f*z+.03f))/(z*(2.43f*z+.59f)+.14f);im[o+k]=(uint8_t)clamp(powf(sat(z),1/2.2f)*255,0,255);}}}
 string pp=file+".ppm";FILE*f=fopen(pp.c_str(),"wb");fprintf(f,"P6\n%d %d\n255\n",W*cols,H*rows);fwrite(im.data(),1,im.size(),f);fclose(f);string cmd="python3 -c \"import cv2;cv2.imwrite('"+file+"',cv2.imread('"+pp+"'))\" && rm "+pp;if(system(cmd.c_str()))printf("png convert failed\n");printf("preview %s\n",file.c_str());}
