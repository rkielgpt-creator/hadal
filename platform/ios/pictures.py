#!/usr/bin/env python3
"""platform/ios/pictures.py   fills Hadal/Assets.xcassets: the icon (light, dark, tinted) and the picture shown while the app starts.
Takes build/slipway/icon1024.png if it is there, else build/icon1024.png, and the wordmark from dist/index.html."""
import json,os,re,shutil,subprocess
from PIL import Image,ImageEnhance,ImageOps
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));A=H+'/Hadal/Assets.xcassets';info={'author':'xcode','version':1}
def folder(n):d=f'{A}/{n}';shutil.rmtree(d,ignore_errors=True);os.makedirs(d);return d
def note(d,**k):json.dump({**k,'info':info},open(d+'/Contents.json','w'),indent=2)
os.makedirs(A,exist_ok=True);note(A)
art=lambda *n:next(p for x in n for p in (f'{R}/build/slipway/{x}',f'{R}/build/{x}') if os.path.exists(p))
icon=Image.open(art('icon1024.png')).convert('RGB').resize((1024,1024),Image.LANCZOS)
d=folder('AppIcon.appiconset');icon.save(d+'/AppIcon.png',optimize=True)
# in the dark the water around the face goes down, the face stays
dark=Image.open(art('icon1024-dark.png')).convert('RGB') if any(os.path.exists(f'{R}/build/{p}icon1024-dark.png') for p in ('slipway/','')) else ImageEnhance.Brightness(icon).enhance(.72)
dark.save(d+'/AppIcon-dark.png',optimize=True)
# tinted icons are grey; the phone lays its own colour over them
grey=ImageOps.autocontrast(ImageOps.grayscale(dark),cutoff=(2,.4));grey.convert('RGB').save(d+'/AppIcon-tinted.png',optimize=True)
look=lambda v:{'appearances':[{'appearance':'luminosity','value':v}]};one=lambda n:{'filename':n,'idiom':'universal','platform':'ios','size':'1024x1024'}
note(d,images=[one('AppIcon.png'),{**look('dark'),**one('AppIcon-dark.png')},{**look('tinted'),**one('AppIcon-tinted.png')}])
d=folder('LaunchInk.colorset');note(d,colors=[{'idiom':'universal','color':{'color-space':'srgb','components':{'red':'0x04','green':'0x09','blue':'0x0B','alpha':'1.000'}}}])
d=folder('LaunchMark.imageset');svg=re.search(r'<svg class="mark".*?</svg>',open(R+'/dist/index.html').read(),re.S)[0].replace('<svg class="mark"','<svg xmlns="http://www.w3.org/2000/svg" fill="#ddd6c4" width="860" height="372"',1)
open('/tmp/mark.svg','w').write(svg)
for s in (1,2,3):subprocess.run(['rsvg-convert','-w',str(280*s),'/tmp/mark.svg','-o',f'{d}/mark@{s}x.png'],check=True)
note(d,images=[{'filename':f'mark@{s}x.png','idiom':'universal','scale':f'{s}x'} for s in (1,2,3)])
print('icon, dark, tinted and launch pictures made')
