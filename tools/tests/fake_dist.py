# tools/tests/fake_dist.py OUT LABEL [broken]   a tiny stand-in for the game, to try the update machinery quickly: the real Save, Layer, card and Update, no picture
import os,sys,re,json,shutil
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));O,label=sys.argv[1],sys.argv[2];shutil.rmtree(O,ignore_errors=True)
for d in ('css','js/core','js/ui','js/sys','data'):os.makedirs(f'{O}/{d}')
open(O+'/css/game.css','w').write(open(R+'/src/ui/style.css').read())
for f in ('core/math','core/registry','core/save','ui/letters','ui/carry','ui/layer','ui/update','sys/update'):open(f'{O}/js/{f}.js','w').write(open(f'{R}/src/{f}.js').read())
broken='broken' in sys.argv
open(O+'/js/sys/fake.js','w').write(('throw new Error("does not start");' if broken else '')+'''const $=s=>document.querySelector(s);const LABEL=%s;const G={mode:'title',begin(){this.mode='play';Bus.emit('begin')}};const Input={dev:'key'};const Stage={el:null,w:innerWidth,h:innerHeight,box:e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}}};
const UI={el:{},tick(){},say(){},pause(){},start(){G.begin()},saves(){}};const Snd={};
const App={ready:false,paused:false,async start(){await Save.ready;const get=async u=>{const e=document.getElementById('file:'+u);return e?JSON.parse(e.textContent):(await fetch(u)).json()};this.big=await get('data/big.json');const l=await get('data/small.json');UI.el.title=$('#title');$('#load').remove();document.title=LABEL;this.small=l;this.ready=true;Layer.quiet()}};Save.part('hero',{save(){return{lit:window.LIT||0}},load(o){window.LIT=o.lit},fresh(){window.LIT=0}});'''%json.dumps(label))
order=['core/math','core/registry','core/save','ui/letters','ui/carry','ui/layer','sys/fake','ui/update','sys/update']
import random
rnd=random.Random(1);big=[rnd.random() for _ in range(260000)];json.dump(big,open(O+'/data/big.json','w'));json.dump({'label':label},open(O+'/data/small.json','w'))
for i in range(12):
    r=random.Random(f'{i}{label if i%2 else ""}');open(f'{O}/data/p{i}.json','w').write(json.dumps([r.random() for _ in range(20000)]))
open(O+'/index.html','w').write('''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Hadal</title>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#04090b">
<link rel="stylesheet" href="css/game.css">
</head>
<body>
<div id="stage" style="width:100vw;height:100vh"><div id="title" class="lay"><h1>'''+label+'''</h1></div><div id="layers"></div></div>
<div id="load" class="lay"><svg class="mark"></svg><p role="status">Lowering the line</p><i><b></b></i></div>
'''+'\n'.join(f'<script defer src="js/{j}.js"></script>' for j in order)+'''
<script>addEventListener('DOMContentLoaded', () => { App.start(); });</script>
</body>
</html>
''')

# the one-file edition of the same
one=open(O+'/index.html').read().replace('<link rel="stylesheet" href="css/game.css">','<style>'+open(O+'/css/game.css').read()+'</style>')
data=''.join(f'<script type="text/plain" id="file:data/{f}">{open(f"{O}/data/{f}").read()}</script>\n' for f in ('big.json','small.json'))
k=one.index('<script defer')
one=one[:k]+data+one[k:]
for j in order:one=one.replace(f'<script defer src="js/{j}.js"></script>','<script>\n'+open(f'{O}/js/{j}.js').read()+'</script>')
open(O.rstrip('/')+'.html','w').write(one)
