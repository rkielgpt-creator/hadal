from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
rows=[('a','cape','Walking',560,[0,2]),('b','cape','Running',560,[0,2]),('c','mv','A second after a fall',560,[1,2]),('d','mv','On his back',400,[1,2]),('e','hc','One of the Hollow',560,[0,1])]
W=560; G=16; top=64
H=top+sum(r[3]-26+G for r in rows)
O=Image.new('RGB',(W*4+G*3,H),(14,18,20)); d=ImageDraw.Draw(O)
d.text((W-60,14),'Before',font=F(34),fill=(220,220,215)); d.text((W*3+G*2-30,14),'Now',font=F(34),fill=(255,214,140))
y=top
for k,s,name,h,pick in rows:
    for side,p in enumerate('on'):
        I=Image.open(f'/tmp/film/x/p{p}_{k}/{s}.jpg').convert('RGB')
        for n,i in enumerate(pick):
            t=I.crop((i*W,26,(i+1)*W,h)) # without the film's own caption
            O.paste(t,((W*2+G*2)*side+n*W+(G//2 if n else 0)*0, y))
    d.rectangle((0,y+h-26-40,14+d.textlength(name,font=F(24))+14,y+h-26),fill=(14,18,20)); d.text((14,y+h-26-34),name,font=F(24),fill=(235,235,230))
    y+=h-26+G
O=O.crop((0,0,O.width,y-G)); O.save('/tmp/film/x/cape-before-after.jpg',quality=88); print(O.size)
