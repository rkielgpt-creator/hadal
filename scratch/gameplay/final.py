from PIL import Image, ImageDraw, ImageFont
P = '/tmp/hurl/pic/'; W, H = 960, 578
def f(n, k): i = Image.open(P + f'f{n}.jpg').convert('RGB'); return i.crop((0, k * 600 + 22, W, (k + 1) * 600))
items = [(f(1, 0), 'A Chorister lifts a jar of lamp oil over its shoulder'), (f(2, 1), 'A Hollow kicks one at you'),
 (f(3, 0), 'Strike it, and it breaks in the air'), (f(4, 1), 'A heavy strike sends it back'),
 (f(5, 1), 'Raise the lantern, and the oil burns before it reaches you'), (f(6, 1), 'If it breaks on you, the oil stays on you and burns')]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 26)
S = Image.new('RGB', (W * 2 + 12, (H + 12) * 3 - 12), (8, 10, 12)); d = ImageDraw.Draw(S)
for i, (im, t) in enumerate(items):
    x, y = (i % 2) * (W + 12), (i // 2) * (H + 12)
    S.paste(im, (x, y))
    for dx, dy in ((2, 2), (1, 1)): d.text((x + 20 + dx, y + H - 46 + dy), t, font=F, fill=(0, 0, 0))
    d.text((x + 20, y + H - 46), t, font=F, fill=(244, 240, 226))
S.save('/tmp/hurl/pic/thrown-at-you.jpg', quality=88); print(S.size)
