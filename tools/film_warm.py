# draws what tools/film_dry.js wrote down with the real meshes, in the warm studio (tools/lookd.mjs): python3 tools/film_warm.py IN.json OUT.jpg
import json, sys, os, base64, urllib.request
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = json.load(open(sys.argv[1]))
names = {a['mesh'] for s in J['shots'] for a in s['A']}
packs = []
for f in sorted(os.listdir(R + '/build')):
    if f.endswith('.json') and not f.endswith('_t.json'):
        try:
            if names & set(json.load(open(R + '/build/' + f))):
                packs.append(f[:-5])
        except Exception:
            pass
JS = r"""
await start(2);const A={};for(const n of PK){const o=await pack(n);for(const k in o)if(!(k in A))A[k]=o[k];}
stage();cv.width=J.w;cv.height=J.h;R.resize(J.w,J.h);R.statics=[];
const sh=document.createElement('canvas'),C=J.cols;sh.width=C*J.w;sh.height=Math.ceil(J.shots.length/C)*J.h;const g=sh.getContext('2d');
J.shots.forEach((s,i)=>{
  let row=0;const gy=s.g;
  R.actors=s.A.map(a=>{
    const q={mesh:A[a.mesh],em:a.em,emc:a.emc,rim:a.rim,tint:a.tint,ds:a.ds,dis:a.dis,flash:a.flash};if(!q.mesh)return null;
    if(a.bones){const b=Uint8Array.from(atob(a.bones),c=>c.charCodeAt(0)),f=new Float32Array(b.buffer);q.skin=1;q.row=row;const n=f.length/12;for(let j=0;j<n;j++)R.setBone(row,j,[0,0,0,1],[0,0,0],[0,0,0]);const o=row*MAXB*12;for(let j=0;j<f.length;j++)R.bones[o+j]=f[j];for(let j=0;j<n;j++)R.bones[o+j*12+7]-=gy;row++;}
    else{q.m=new Float32Array(a.m);q.m[13]-=gy;}
    return q;}).filter(Boolean);
  const e=s.e.p.slice(),l=s.e.l.slice();e[1]-=gy;l[1]-=gy;const d=vsub(e,l),n=vnorm([d[0],0,d[2]]),r=[n[2],0,-n[0]];
  R.lights=[{p:[l[0]+n[0]*1.6+r[0]*1.5,l[1]+1.0,l[2]+n[2]*1.6+r[2]*1.5],c:[4.2,3.0,1.9],r:9,v:0},{p:[l[0]-n[0]*1.8-r[0]*1.6,l[1]+1.2,l[2]-n[2]*1.8-r[2]*1.6],c:[.9,2.2,2.4],r:9,v:0}];
  R.setCamera(e,l,[0,1,0],J.fov,J.w/J.h);R.dof=[5,5,0,1];R.t=9+i*.1;R.render(l);gl.finish();
  g.drawImage(cv,(i%C)*J.w,Math.floor(i/C)*J.h);g.fillStyle='#cfe';g.font='12px sans-serif';g.fillText(s.t,(i%C)*J.w+5,Math.floor(i/C)*J.h+14);
});
return sh.toDataURL('image/jpeg',.9);
"""
code = 'const J=' + json.dumps(J) + ',PK=' + json.dumps(packs) + ';' + JS
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
u = 'http://127.0.0.1:4790/'
try:
    op.open(u, timeout=3).read()
except Exception:  # nobody home: look.py knows how to wake the studio
    os.system(f'cd {R} && python3 tools/look.py hero lantern shots/_wake.jpg --yaws 0 --size 64 >/dev/null 2>&1')
j = json.loads(op.open(urllib.request.Request(u, json.dumps({'root': R, 'code': code}).encode()), timeout=560).read())
for l in j['log'][:6]:
    print(l)
if not j['ok']:
    print('ERR', j['err'])
elif isinstance(j['r'], str) and j['r'].startswith('data:'):
    open(sys.argv[2], 'wb').write(base64.b64decode(j['r'].split(',')[1]))
print('time %.1fs' % j['time'])
