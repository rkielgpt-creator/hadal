// One sample object per painted material, for docs/img/materials.jpg (tools/matsheet.sh). Not part of the game.
#include "core.h"
#include "mats.h"
bool gDraft=false;
static vector<Part> P;
static void part(const string&n,function<F(V3)> f,PaintFn pt,V3 lo,V3 hi,F h,int tris,int layer,F scale,bool sharp=true){Part a;a.name=n;a.f=f;a.paint=pt;a.lo=lo;a.hi=hi;a.h=h;a.tris=tris;a.layer=layer;a.scale=scale;a.skin=rigid(0);a.sharp=sharp;a.err=.02f;P.push_back(a);}
static void fin(Pack&pk,const string&n,bool gp=true){Mesh m=buildParts(n,P,1.f,96,gp,gp?1:0);m.skinned=false;P.clear();writeMesh(pk,m,14,10,0);}
// a turned knob on a stepped foot: broad curve, hard edge, groove, hollow
static F ball(V3 p){F d=sSphere(p-V3(0,.62f,0),.42f);V3 q=p-V3(0,.62f,0);d=sub(d,sTorus(rz(q,.35f),.425f,.030f),.01f);d=sub(d,sSphere(q-V3(.20f,.16f,.36f),.17f),.02f);d=smin(d,sSphere(q-V3(.20f,.16f,.30f),.085f),.01f);d=min(d,sCyl(p-V3(0,.155f,0),.075f,.20f,.015f));d=min(d,sCyl(p-V3(0,.055f,0),.055f,.36f,.018f));return d+.004f*noise(p*9);}
// cloth thrown over the same knob
static F drape(V3 p){V3 q=p-V3(0,.62f,0);F r=len(V2(q.x,q.z)),a=atan2f(q.x,q.z);F y=q.y;F hang=ss(.0f,-.62f,y);F fold=(.5f+.5f*cosf(a*7+1.7f*noise(V3(a*1.1f,y*1.6f,3))*2.f))*hang;F R=y>0?sqrtf(max(.0f,.45f*.45f-y*y)):.45f+.05f*hang;R+=fold*.10f-.03f*hang+.05f*noise(p*4.f)*hang;F d=(y>0?len(q)-.45f:r-R)*.62f;d=fabsf(d)-.009f;F hem=-(p.y-.045f-.05f*noise(V3(a*1.5f,0,2)));return smax(d,hem,.01f);}
// a lancet window: frame, bars, and the pane itself
static F lancet(V3 p,F w){V2 q(fabsf(p.x),p.y);F c=w*.7f,R=w+c;F d=q.y<.62f?q.x-w:len(V2(q.x+c,q.y-.62f))-R;return max(d,.06f-p.y);}
int main(int ac,char**av){for(int i=1;i<ac;i++)if(!strcmp(av[i],"-d"))gDraft=true;Pack pk("build/mat_test");string names="[";auto nm=[&](const string&n){names+=(names.size()>1?",\"":"\"")+n+"\"";};
 struct M_{const char*n;int shape;PaintFn p;int layer;F scale;};
 #define PF(e) [](const Ctx&c){return e;}
 vector<M_> L={
  {"mStoneOld mossOn",0,PF(mossOn(c,mPlaster(c,V3(.16f,.17f,.15f)),1.1f)),L_STONE,1.4f},{"mTimber",0,PF(mTimber(c)),L_WOOD,1.1f},{"mTar",0,PF(mTar(c)),L_TAR,1.5f},{"mBarnacle",0,PF(mBarnacle(c)),L_BARNACLE,1.2f},{"mIvory",0,PF(mIvory(c)),L_IVORY,1.3f},{"mMarrow",0,PF(mMarrow(c)),L_MARROW,1.6f},
  {"mGilt .35",0,PF(mGilt(c,.35f)),L_GILT,1.5f},{"mSilver",0,PF(mSilver(c)),L_SILVER,1.8f},{"mBellMetal",0,PF(mBellMetal(c)),L_BRASS,2.f},{"mVerdigris",0,PF(mVerdigris(c)),L_SILVER,1.4f},{"mBrass",0,mBrass,L_BRASS,2.5f},{"mIronRust",0,mIronRust,L_IRON,2.5f},
  {"mSlag 0",0,PF(mSlag(c,0)),L_SLAG,1.3f},{"mSlag .9",0,PF(mSlag(c,.9f)),L_SLAG,1.3f},{"mSoot",0,PF(mSoot(c)),L_SOOT,2.f},{"mSulphur",0,PF(mSulphur(c)),L_REEF,2.f},{"mPlaster",0,PF(mPlaster(c)),L_PLASTER,1.3f},{"mScale",0,PF(mScale(c)),L_SCALE,1.6f},
  {"mVelvet",1,PF(mVelvet(c)),L_VELVET,2.f},{"mWool",1,PF(mWool(c)),L_WOOL,1.6f},{"mOilskin",1,PF(mOilskin(c)),L_OILSKIN,2.f},{"mNet",1,PF(mNet(c)),L_NET,1.8f},{"mLeaf",1,PF(mLeaf(c)),L_LEAF,1.4f},{"mFishSkin",1,PF(mFishSkin(c)),L_FISHSKIN,2.f},
  {"mWetFlesh",0,PF(mWetFlesh(c)),L_MEMBRANE,1.6f},{"mWax",0,PF(mWax(c)),L_WAX,1.6f},{"mMoss",0,PF(mMoss(c)),L_MOSS,1.6f},{"barnOn mTimber",0,PF(barnOn(c,mTimber(c),1.1f,1.3f)),L_WOOD,1.1f},{"window green",2,PF(mGlass(c)),L_GLASS,1.5f},{"window skin",2,PF(mFishSkin(c)),L_FISHSKIN,2.f}};
 F h=gDraft?.013f:.0085f;int k=0;for(auto&m:L){nm(m.n);char id[24];snprintf(id,24,"mt%02d",k++);
  if(m.shape==0)part(m.n,ball,m.p,V3(-.47f,-.02f,-.47f),V3(.47f,1.08f,.47f),h,9000,m.layer,m.scale);
  else if(m.shape==1){part(m.n,drape,m.p,V3(-.66f,-.03f,-.66f),V3(.66f,1.11f,.66f),h,12000,m.layer,m.scale,false);if(string(m.n)=="mNet")part("in",[](V3 p){return ball(p)*1.f+.0f;},PF(mTimber(c)),V3(-.47f,-.02f,-.47f),V3(.47f,1.08f,.47f),h,5000,L_WOOD,1.1f);}
  else{part("frame",[](V3 p){F o=lancet(p-V3(0,-.06f,0),.42f),i=lancet(p,.33f);F d=smax(max(o,-i),fabsf(p.z)-.07f,.012f);F bar=min(fabsf(p.x)-.010f,fabsf(fract((p.y+.02f)/.21f)-.5f)*.21f-.010f);bar=max(max(bar,i),fabsf(p.z)-.014f);return min(d,bar);},PF(mTimber(c)),V3(-.45f,-.02f,-.09f),V3(.45f,1.3f,.09f),h,7000,L_WOOD,1.1f);
   part(m.n,[](V3 p){return max(lancet(p,.335f),fabsf(p.z+.004f*sinf(p.x*21)*cosf(p.y*17))-.011f)*.9f;},m.p,V3(-.36f,.0f,-.03f),V3(.36f,1.3f,.03f),h*.8f,3500,m.layer,m.scale,false);}
  fin(pk,id);}
 pk.raw("names",names+"]");pk.close();return 0;}
