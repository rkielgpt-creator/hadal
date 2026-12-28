#!/usr/bin/env python3
"""tools/pwa.py OUT [--site URL] [--dist DIR] [--one FILE] [--changes FILE] [--same-notes]

Turns dist/ (from tools/build.py) into the website: an installable web app, the one-file edition beside it, and everything the
update card needs. OUT may be the checkout of the published repository; releases already in it are kept for people still on them.

Every release lies in a folder of its own, v/<hash>/, so old and new files can never mix. docs/RELEASE.md explains the parts."""
import argparse,base64,gzip,hashlib,json,os,re,shutil,subprocess,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('out');a.add_argument('--site',default='https://rkielgpt-creator.github.io/hadal/');a.add_argument('--dist',default=R+'/dist')
a.add_argument('--one',default=R+'/single/Hadal.html');a.add_argument('--changes',default=R+'/docs/CHANGES.md')
a.add_argument('--same-notes',action='store_true',help='publish changed files under the notes that are already out (small repairs)')
a.add_argument('--no-pictures',action='store_true',help='for tests');a=a.parse_args();O=os.path.abspath(a.out);D=os.path.abspath(a.dist);SITE=a.site.rstrip('/')+'/';WEB=R+'/platform/web'
KEEP=3   # releases that stay online
SHELL=1  # the app around the game that a release needs; raise it only when a release calls something new in HOST
rd=lambda p,m='r':open(p,m).read()
sha=lambda b:hashlib.sha256(b).hexdigest()

def notes(text):
    """docs/CHANGES.md -> [{version, date, memo}], newest first"""
    out=[]
    for head,body in re.findall(r'^##\s+(.+?)\s*$(.*?)(?=^##\s|\Z)',text,re.M|re.S):
        m=re.match(r'([\w.]+)\s*(?:\((.+?)\))?$',head)
        if not m:sys.exit(f'docs/CHANGES.md: cannot read the heading "{head}". Write it like: ## 0.2 (3 January 2027)')
        memo=[re.sub(r'\s+',' ',re.sub(r'[*_`]','',l)).strip() for l in re.findall(r'^\s*[-*]\s+(.+?)(?=^\s*[-*]\s|\Z)',body,re.M|re.S)]
        if not memo:sys.exit(f'docs/CHANGES.md: version {m[1]} has no lines. Say what is new in 3 to 6 of them.')
        out.append({'version':m[1],'date':m[2] or '','memo':memo})
    if not out:sys.exit('docs/CHANGES.md has no versions in it.')
    return out

past=notes(rd(a.changes));now=past[0]
save=re.search(r'const V = (\d+)',rd(R+'/src/core/save.js'));saves=int(save[1]) if save else 1
files={}
for r,_,fs in os.walk(D):
    for f in fs:
        p=os.path.relpath(os.path.join(r,f),D).replace(os.sep,'/')
        if p!='index.html':files[p]=rd(os.path.join(r,f),'rb')
if not files:sys.exit('dist/ is empty: run tools/build.py first')
plain=re.sub(r'<meta name="claude:search"[^>]*>\n','',rd(D+'/index.html'))
assert '<link rel="stylesheet" href="css/game.css">' in plain and '</body>' in plain,'tools/build.py changed its page: look at tools/pwa.py'
files['js/web/shell.js']=rd(WEB+'/shell.js','rb')
h=hashlib.sha256()
for p in sorted(files):h.update(p.encode()+b'\0'+files[p])
h.update(plain.encode()+json.dumps(now).encode()+rd(__file__,'rb'));V=h.hexdigest()[:10]

# ───── what is out there already
old=json.loads(rd(O+'/version.json')) if os.path.exists(O+'/version.json') else None
first=not old and os.path.exists(O+'/sw.js') # the very first release had no version.json
build=1 if not old and not first else 2 if first else old['build'] if old['hash']==V else old['build']+1
if old and old['hash']!=V and old['version']==now['version'] and not a.same_notes:
    sys.exit(f'Version {now["version"]} is already out, and the game has changed since. Players are asked before anything is installed and want to know what is new:\n'
             f'write a new version at the top of docs/CHANGES.md (## 0.2 (date), then 3 to 6 plain lines) and run this again.\nFor a small repair that needs no words of its own: --same-notes')

# ───── the pages: plain for the apps, page.html for the web, and the one-file edition
me={'name':'Hadal',**now,'build':build,'hash':V,'site':SITE,'saves':saves,'shell':SHELL,'past':past[1:]}
stamp=lambda:'<script type="application/json" id="hadal-version">'+json.dumps(me,ensure_ascii=True,separators=(',',':')).replace('<','\\u003c')+'</script>\n'
text='You are a diver with a lantern and an anchor, walking on the sea bed while the sea hangs overhead. An action game that plays in your browser, on a phone or a computer.'
sizes=json.loads(rd(WEB+'/start.json')) # every iPhone and iPad: [points wide, points high, pixels a point]
start=''.join(f'<link rel="apple-touch-startup-image" media="(device-width:{w}px) and (device-height:{h}px) and (-webkit-device-pixel-ratio:{d}) and (orientation:{o})" href="../../icons/start/{x*d}x{y*d}.jpg">\n' for w,h,d in sizes for o,x,y in (('portrait',w,h),('landscape',h,w)))
head=f'''<base href="v/{V}/">
<link rel="manifest" href="../../manifest.webmanifest">
<link rel="apple-touch-icon" href="../../icons/icon180.png">
<link rel="icon" type="image/png" sizes="192x192" href="../../icons/icon192.png">
<link rel="icon" type="image/png" sizes="32x32" href="../../icons/icon32.png">
<link id="whole" rel="alternate" type="text/html" title="The whole game as one file" href="../../Hadal.html">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Hadal">
<meta name="format-detection" content="telephone=no">
<meta name="description" content="{text}">
<link rel="canonical" href="{SITE}">
<meta property="og:type" content="website"><meta property="og:title" content="Hadal"><meta property="og:description" content="The sea did not drain. It rose."><meta property="og:url" content="{SITE}"><meta property="og:image" content="{SITE}icons/card.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
{start}'''
css='<link rel="stylesheet" href="css/game.css">'
files['index.html']=plain.replace(css,stamp()+css,1).encode()
files['page.html']=plain.replace(css,head+stamp()+css,1).replace('</body>','<script defer src="js/web/shell.js"></script>\n</body>',1).encode()
# page.html is parsed before its deferred scripts run, and shell.js must come after the game's own
wire=lambda p,b:len(gzip.compress(b,6)) if p.rsplit('.',1)[-1] in ('js','css','json','html','svg','txt') else len(b)
table={p:[len(b),sha(b),wire(p,b)] for p,b in sorted(files.items())}
# The whole pictures of surfaces are on a list of their own: only the rich level shows them, every other shows the halves beside them. So are the whole packs of
# which there is one for phones (tools/light.mjs). An updater that does
# not know the second list (0.7 and older) leaves them out, and the game fetches them when it wants them
rich={p:table.pop(p) for p in list(table) if p.endswith('.bin') and (p[:-4]+'.half.bin' in table or p.replace('data/','data/l-',1) in table)}
# …and the halves as the cards of most phones take them, for whoever has such a card: a third list, that updaters up to 0.10 leave out in the same way
pressed={p:table.pop(p) for p in list(table) if p.endswith('.astc.bin')}
listing=json.dumps({'hash':V,'build':build,'version':now['version'],'files':table,'rich':rich,'pressed':pressed},separators=(',',':')).encode()

# ───── writing
if os.path.commonpath([os.path.realpath(O),R])==os.path.realpath(O):sys.exit("Use a staging directory such as site/ for release output.")
shutil.rmtree(f'{O}/v/{V}',ignore_errors=True)
def put(p,b):
    p=os.path.join(O,p);os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(b if isinstance(b,bytes) else b.encode())
for p,b in files.items():put(f'v/{V}/{p}',b)
put(f'v/{V}/files.json',listing);put('index.html',files['page.html']);put('sw.js',rd(WEB+'/sw.js'));put('.nojekyll','')
one=re.sub(r'<script type="application/json" id="hadal-version">.*?</script>\n','',rd(a.one)) if os.path.exists(a.one) else None
if one:
    assert '</head>' in one;one=one.replace('</head>',stamp()+'</head>',1).encode();put('Hadal.html',one)
info={**me,'size':sum(t[0] for t in table.values()),'wire':sum(t[2] for t in table.values()),'list':sha(listing),'whole':[len(one),sha(one),wire('x.html',one)] if one else None}
# Releases through 0.4 render the entire memo before the consent buttons.
# Even a single bullet can hide a choice at 135% text on a 320pt display.
# The installed game keeps all its notes. New clients can scroll the details.
info['details']=now['memo']
info['memo']=[]
put('version.json',json.dumps(info,indent=1,ensure_ascii=False)+'\n')
# older releases stay for a while: somebody may be in the middle of one
def number(d):
    try:return json.loads(rd(f'{O}/v/{d}/files.json'))['build']
    except Exception:return 0
for d in sorted((d for d in os.listdir(O+'/v') if re.fullmatch('[a-f0-9]{10}',d) and number(d)),key=number,reverse=True)[KEEP:]:shutil.rmtree(f'{O}/v/{d}')

# ───── icons, start-up pictures, manifest, the few plain pages
if not a.no_pictures:subprocess.run([sys.executable,WEB+'/pictures.py',O+'/icons'],check=True)
icon=lambda s,k='any',n='icon':{'src':f'icons/{n}{s}.png','sizes':f'{s}x{s}','type':'image/png','purpose':k}
put('manifest.webmanifest',json.dumps({'id':'./','name':'Hadal','short_name':'Hadal','description':'The sea did not drain. It rose. '+text,'lang':'en','dir':'ltr','start_url':'./','scope':'./','display':'fullscreen','display_override':['fullscreen','standalone'],'orientation':'any','background_color':'#04090b','theme_color':'#04090b','categories':['games','entertainment'],'icons':[icon(s) for s in (192,512,1024)]+[icon(s,'maskable','mask') for s in (192,512)]},indent=1)+'\n')
for f in sorted(os.listdir(WEB+'/pages')) if os.path.isdir(WEB+'/pages') else []:
    b=rd(f'{WEB}/pages/{f}');put(f,b.replace('{SITE}',SITE).replace('{VERSION}',now['version']).replace('{DATE}',now['date']))
for f in ('README.md','CREDITS.md'):
    if os.path.exists(f'{R}/{f}'):put(f,rd(f'{R}/{f}'))
# a phone leaves out the halves it has pressed, and the takes it never opens (src/sys/update.js, list)
phone=sum(t[2] for p,t in {**table,**pressed}.items() if p.replace('.half.bin','.astc.bin') not in pressed or p in pressed)-sum(t[2] for p,t in table.items() if p.startswith('audio/rest_'))
print(f'release {now["version"]} (build {build}, {V}): {len(files)} files, a phone fetches {phone/1e6:.1f} MB; {info["size"]/1e6:.1f} MB, {info["wire"]/1e6:.1f} MB on the wire'+(f', and {sum(t[2] for t in rich.values())/1e6:.1f} MB of whole pictures for Rich' if rich else '')+(f'; one file {len(one)/1e6:.1f} MB' if one else '')+f'; online: {", ".join(sorted(os.listdir(O+"/v"),key=number,reverse=True))}')
