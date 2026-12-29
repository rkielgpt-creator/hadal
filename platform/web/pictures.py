#!/usr/bin/env python3
"""platform/web/pictures.py OUT   icons, start-up pictures and the picture shown when the link is sent to somebody.
Start-up pictures are kept in build/slipway/ and only made again when the loading screen or the list of devices changes."""
import hashlib,os,shutil,subprocess,sys
from PIL import Image
W=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(W));O=os.path.abspath(sys.argv[1]);os.makedirs(O,exist_ok=True)
art=lambda n:next((p for p in (f'{R}/build/slipway/{n}',f'{R}/build/{n}') if os.path.exists(p)),None)
im=Image.open(art('icon1024.png')).convert('RGB')
for s in (32,180,192,512,1024):im.resize((s,s),Image.LANCZOS).save(f'{O}/icon{s}.png',optimize=True)
m=Image.open(art('mask1024.png') or art('icon1024.png')).convert('RGB') # Android cuts a circle or a leaf out of this one
for s in (192,512):m.resize((s,s),Image.LANCZOS).save(f'{O}/mask{s}.png',optimize=True)
card=art('card.jpg')
if card:shutil.copy(card,O+'/card.jpg')
else:
    c=Image.new('RGB',(1200,630),(4,9,11));t=im.resize((630,630),Image.LANCZOS);c.paste(t,(285,0));c.save(O+'/card.jpg',quality=88)
S=R+'/build/slipway/start';page=R+'/dist/index.html';h=hashlib.sha256()
html=open(page).read();h.update(html[html.index('<div id="load"'):html.index('</svg>',html.index('<div id="load"'))].encode())
for l in open(R+'/dist/css/game.css'):
    if '#load' in l or ':root' in l or l.startswith(('.mark','.lay','html','body')):h.update(l.encode()) # only what the loading screen is made of
for f in (W+'/start.json',W+'/start.mjs'):h.update(open(f,'rb').read())
if not os.path.exists(S+'/made') or open(S+'/made').read()!=h.hexdigest():
    shutil.rmtree(S,ignore_errors=True);subprocess.run(['node',W+'/start.mjs',page,S],check=True,stdout=subprocess.DEVNULL);open(S+'/made','w').write(h.hexdigest())
shutil.rmtree(O+'/start',ignore_errors=True);os.makedirs(O+'/start')
for f in os.listdir(S):
    if f.endswith('.jpg'):shutil.copy(f'{S}/{f}',f'{O}/start/{f}')
