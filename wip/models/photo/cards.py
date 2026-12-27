# before and now, same moments side by side, for the three creatures
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def cell(path, W, H, cols, i):
    im=Image.open(path); c,r=i%cols,i//cols
    return im.crop((c*W,r*H,(c+1)*W,(r+1)*H))
def label(im, t, s=26):
    d=ImageDraw.Draw(im); f=ImageFont.truetype(F,s); w=d.textlength(t,font=f)
    d.rectangle((0,0,w+22,s+16),fill=(8,12,14)); d.text((11,6),t,font=f,fill=(236,236,228)); return im
def sheet(out, rows, w, h):
    n=max(len(r) for r in rows); o=Image.new('RGB',(n*w+(n-1)*6, len(rows)*h+(len(rows)-1)*6),(8,12,14))
    for y,r in enumerate(rows):
        for x,(im,t) in enumerate(r):
            im=im.convert('RGB'); k=max(w/im.width,h/im.height); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
            im=im.crop(((im.width-w)//2,(im.height-h)//2,(im.width-w)//2+w,(im.height-h)//2+h))
            o.paste(label(im,t),(x*(w+6),y*(h+6)))
    o.save(out,quality=90); print(out,o.size)
D='/mnt/project-files/models/'
B='/tmp/w/brief3/live_hermit.jpg'; N='/tmp/w/r4/hermit_live3.jpg'
pick=[0,2,7,13]
sheet(D+'tolling-hermit-before-and-now.jpg',[[(cell(B,480,480,5,i),'before') for i in pick],[(cell(N,640,640,5,i),'now') for i in pick]],640,640)
B='/tmp/w/brief3/live_mourner_up.jpg'; N='/tmp/w/r4/mourner_now.jpg'
pick=[0,2,5,6]
sheet(D+'stilt-mourner-before-and-now.jpg',[[(cell(B,560,760,4,i),'before') for i in pick],[(cell(N,560,760,4,i),'now') for i in pick]],560,760)
B='/tmp/w/brief3/live_chorister.jpg'; N='/tmp/w/r4/ch_now480.jpg'
pick=[0,1,4,14]
sheet(D+'brine-chorister-before-and-now.jpg',[[(cell(B,480,480,4,i),'before') for i in pick],[(cell(N,480,480,4,i),'now') for i in pick]],560,560)
V='/tmp/w/r4/voices_now.jpg'
sheet(D+'brine-choristers-three-voices.jpg',[[(cell(V,900,700,2,0),'the three voices'),(cell(V,900,700,2,1),'from behind')],[(cell(V,900,700,2,3),'treble'),(cell(V,900,700,2,4),'bass')]],900,700)
