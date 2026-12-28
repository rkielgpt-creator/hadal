#!/usr/bin/env python3
# assembles dist/: index.html, css, js, data (packs), audio and voice; and single/Hadal.html with all of it inside
import json,zlib,base64,os,shutil,subprocess,re,glob,hashlib
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=R+'/dist';shutil.rmtree(D,ignore_errors=True)
for d in ('css','js','data'):os.makedirs(f'{D}/{d}')
def lines(b,w=16384):s=base64.b64encode(b).decode();return [s[i:i+w] for i in range(0,len(s),w)]
# A pack as it travels, data/<pack>.bin: one line of text, { size?, meta }, then its bytes, deflated (raw) if that makes them fewer; size is how many there were.
# Each picture of a surface is a file of its own beside it, data/<pack>.<picture>.bin, its three JPEGs one after the other. src/sys/files.js and
# tools/prepare.py read them back
# The same pictures as a phone's card holds them (tools/astc.py) go along as data/<pack>.<picture>.astc.bin, if they were made from the painting that travels here
STALE=[]
# their blocks taken apart into sixteen planes and deflated (Picture.loose)
def planes(z):
    at=z.index(b'\n');d=z[at+1:];assert len(d)%16==0;c=zlib.compressobj(9,zlib.DEFLATED,-15,9)
    return json.dumps({**json.loads(z[:at]),'z':len(d)},separators=(',',':')).encode()+b'\n'+c.compress(b''.join(d[i::16] for i in range(16)))+c.flush()
def pressed(name,k,b,jpg):
    if k.endswith('.half'):return
    f=f'{R}/assets/skins/{k}.bin';z=open(f,'rb').read() if os.path.exists(f) else b'{}\n'
    if json.loads(z[:z.index(b'\n')]).get('of')==hashlib.sha1(b''.join(b[o:o+l] for o,l in jpg)).hexdigest()[:16]:open(f'{D}/data/{name}.{k}.astc.bin','wb').write(planes(z))
    else:STALE.append(k)
def dump(name,meta,b):
    # the lighter versions ride at the end under their own entry (tools/prepare.py): off with them first, and back on wherever the rest now ends
    light=meta.pop('~thin',None);tail=b''
    if light:tail=b[light['at']:];b=b[:light['at']]
    pics={k:m['jpg'] for k,m in meta.items() if isinstance(m,dict) and 'jpg' in m}
    if pics:
        body=b''
        for k,m in meta.items():
            if k in pics:
                open(f'{D}/data/{name}.{k}.bin','wb').write(b''.join(b[o:o+l] for o,l in m['jpg']))
                pressed(name,k,b,m['jpg'])
                meta[k]={**m,'jpg':[[sum(l for _,l in m['jpg'][:i]),l] for i,(_,l) in enumerate(m['jpg'])]}
            elif isinstance(m,dict) and m.get('len'):meta[k]={**m,'off':len(body)};body+=b[m['off']:m['off']+m['len']]
        assert len(body)+sum(l for p in pics.values() for _,l in p)==len(b),name+' holds bytes that belong to no mesh and no picture';b=body
    if light:
        d=len(b)-light['at']
        meta['~thin']={'at':len(b),'of':{n:{k:[v[0]+d,v[1]] if k in 'bcfg' and isinstance(v,list) else v for k,v in m.items()} for n,m in light['of'].items()}};b+=tail
    c=zlib.compressobj(9,zlib.DEFLATED,-15,9);z=c.compress(b)+c.flush();small=len(z)<len(b)*.97
    open(f'{D}/data/{name}.bin','wb').write(json.dumps({**({'size':len(b)} if small else {}),'meta':meta},separators=(',',':')).encode()+b'\n'+(z if small else b))
# a pack travels if it has been baked and something asks for it: the hero, or whatever a region or a creature lists under packs: [...]
SRC='\n'.join(open(f).read() for f in sorted(glob.glob(R+'/src/**/*.js',recursive=True)))
want=['hero','common']+sorted({n for m in re.findall(r"\bpacks\s*:\s*\[([^\]]*)\]",SRC) for n in re.findall(r"['\"]([\w/.-]+)['\"]",m)}-{'hero','common'})
PACKS=[n for n in want if os.path.exists(f'{R}/build/{n}.json') and os.path.exists(f'{R}/build/{n}.bin')]
if set(want)-set(PACKS):raise SystemExit('Missing assets. Prepare this checkout with python3 tools/prepare.py. ' + ', '.join(sorted(set(want)-set(PACKS))))
key=lambda n:n.replace('/','_')
for n in PACKS:dump(key(n),json.load(open(f'{R}/build/{n}.json')),open(f'{R}/build/{n}.bin','rb').read())
subprocess.run(['node',R+'/tools/light.mjs',D+'/data'],check=True)
f=f'{R}/assets/skins/materials.bin';z=open(f,'rb').read() if os.path.exists(f) else b'{}\n'
if json.loads(z[:z.index(b'\n')]).get('of')==hashlib.sha1(open(f'{R}/src/core/textures.js','rb').read()).hexdigest()[:16]:open(f'{D}/data/materials.astc.bin','wb').write(planes(z))
else:STALE.append('materials')
if STALE:print('No pressed skins (phones unfold the JPEGs):',' '.join(STALE),'- far -a "astcenc python3-opencv python3-numpy" -g assets/skins python3 tools/astc.py')
# sounds and voices each bring a folder of their own: an index.json and the files it names
for d,src in (('audio',R+'/build/snd/ship'),('voice',R+'/build/voice/ship')):
    if os.path.exists(src+'/index.json'):
        os.makedirs(f'{D}/{d}',exist_ok=True)
        for f in sorted(os.listdir(src)):shutil.copy(f'{src}/{f}',f'{D}/{d}/{f}')
if os.path.exists(D+'/audio/index.json'):subprocess.run(['node',R+'/tools/opus/apart.mjs',D+'/audio'],check=True)
CARRY=[d for d in ('data','audio','voice') if os.path.isdir(f'{D}/{d}')]
subprocess.run(['python3',R+'/tools/manifest.py'],check=True,stdout=subprocess.DEVNULL)
ORDER=json.load(open(f'{R}/src/manifest.json'))['scripts']
for d in {os.path.dirname(j) for j in ORDER}:os.makedirs(f'{D}/js/{d}',exist_ok=True)
size={f'{d}/{f}':os.path.getsize(f'{D}/{d}/{f}') for d in CARRY for f in sorted(os.listdir(f'{D}/{d}'))}
for j in ORDER:
    s=open(f'{R}/src/{j}.js').read()
    if j=='sys/files':assert 'const SIZES = {};' in s;s=s.replace('const SIZES = {};','const SIZES = '+json.dumps(size)+';')
    open(f'{D}/js/{j}.js','w').write(s)
subprocess.run(['node','--expose-internals',R+'/tools/plain.mjs',f'{D}/js'],check=True) # plain letters, no comments: Safari holds such a script once and not three times
shutil.copy(f'{R}/src/ui/style.css',f'{D}/css/game.css')
ui=open(f'{R}/src/ui/ui.js').read();m=ui[ui.index('const MARK'):ui.index('\n})();',ui.index('const MARK'))+6];mark=subprocess.run(['node','-e',m+'\nconsole.log(MARK())'],capture_output=True,text=True,check=True).stdout.strip()
desc="Hadal is a short playable action game demo in the soulslike genre. A diver with an anchor for a sword fights eldritch sea creatures beneath an ocean that hangs overhead like a ceiling. A tutorial teaches striking, rolling, lantern parries and lock-on, then come a bell-wearing hermit crab and a two-phase boss, the Hadal Abbess. It is real-time 3D in deep teal and lantern gold, and plays with keyboard and mouse, a gamepad or twin on-screen joysticks."
assert len(desc)<600,len(desc)
peek=open(f'{R}/src/ui/peek.html').read().strip() # shown when scripts are blocked (previews in mail, chat, Drive)
html=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Hadal</title>
<meta name="claude:search" content="{desc}">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#04090b">
<link rel="stylesheet" href="css/game.css">
</head>
<body>
<div id="stage"><canvas id="c" tabindex="0" aria-label="Game view"></canvas></div>
<div id="load" class="lay">{mark}<p role="status">Lowering the line</p><i><b></b></i>{peek}</div>
<script>addEventListener('error', e => {{ const p = document.querySelector('#load p'); if (p && !window.LOADED) p.textContent = 'The descent failed on this device. ' + (e.message || 'A file did not arrive.'); }}, true);</script>
'''+'\n'.join(f'<script defer src="js/{j}.js"></script>' for j in ORDER)+'''
<script>addEventListener('DOMContentLoaded', () => { if (!/[?&]manual/.test(location.search)) App.start(); else window.MANUAL = 1; });</script>
</body>
</html>
'''
open(f'{D}/index.html','w').write(html)
# the one-file edition: the same page with every file folded in, for wrapping as an app or opening without a server
S=R+'/single';shutil.rmtree(S,ignore_errors=True);os.makedirs(S)
rd=lambda p:open(f'{D}/{p}').read()
code=''.join(rd(f'js/{j}.js') for j in ORDER);assert '</script' not in code.lower() and '<!--' not in code,'script text would end early'
one=html.replace('<link rel="stylesheet" href="css/game.css">','<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Hadal">\n'+(f'<link rel="apple-touch-icon" href="data:image/png;base64,{base64.b64encode(open(R+"/icons/icon180.png","rb").read()).decode()}">\n' if os.path.exists(R+'/icons/icon180.png') else '')+'<style>\n'+rd('css/game.css')+'</style>')
one=re.sub(r'<meta name="claude:search"[^>]*>\n','',one).replace('<div id="peek">','<div id="peek" class="file">')
text=lambda u:'\n'.join(lines(open(f'{D}/{u}','rb').read()))
# it carries only the whole pictures, which every level can do with
keep={u:n for u,n in size.items() if not u.endswith(('.half.bin','.astc.bin')) and not u.startswith('data/l-')}
data=''.join(f'<script type="text/plain" id="file:{u}">{text(u)}</script>\n' for u in keep)
k=one.index('<script defer src="js/core/math.js">');e=one.index("<script>addEventListener('DOMContentLoaded'")
one=one[:k]+data+''.join(f'<script data-js="js/{j}.js">\n{rd(f"js/{j}.js")}</script>\n' for j in ORDER)+one[e:]
one=one.replace('const SIZES = '+json.dumps(size)+';','const SIZES = '+json.dumps(keep)+';',1);assert '.half.bin"' not in one and '.astc.bin"' not in one
assert 'src="' not in one.split('<script type="text/plain"')[0] and 'href="css' not in one
open(f'{S}/Hadal.html','w').write(one);print('one file %.2f MB'%(os.path.getsize(f'{S}/Hadal.html')/1e6))
# the light versions of the meshes have to come out of the packs that travel as they went in
subprocess.run(['node',R+'/tests/thin.mjs'],check=True)
tot=sum(os.path.getsize(os.path.join(r,f)) for r,_,fs in os.walk(D) for f in fs)
print('packs',' '.join(f'{n} {sum(v for k,v in size.items() if k.startswith("data/"+key(n)+"."))/1e6:.2f}' for n in PACKS),'|',' '.join(f'{d} {sum(v for k,v in size.items() if k.startswith(d+"/"))/1e6:.2f}' for d in CARRY));print('files',sum(len(f) for _,_,f in os.walk(D)),'total %.2f MB'%(tot/1e6))
