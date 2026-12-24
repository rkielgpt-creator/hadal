#!/usr/bin/env python3
"""tools/tests/update_webkit.py   the life of an update in WebKit, the engine of every browser on an iPhone (here the Linux build of it).
Shorter than update.mjs, with the same stand-in game: first visit, a save, a new release refused, played with the site gone, accepted, arrived.
Run it as: tools/slot.sh gpu xvfb-run -a -s "-screen 0 1280x900x24" env LIBGL_ALWAYS_SOFTWARE=1 WEBKIT_DISABLE_DMABUF_RENDERER=1 python3 tools/tests/update_webkit.py"""
import http.server,json,os,shutil,subprocess,sys,threading,time
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));T=f'/tmp/hadal-update-webkit-{os.getpid()}';SITE=T+'/site';os.makedirs(T);bad=0;notes=[]
def ok(what,yes,more=''):
    global bad;bad+=not yes;print(('  ok    ' if yes else '  WRONG ')+what+(f'  {more}' if more not in ('',None) else ''),flush=True)
up=True
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json'}
    def __init__(s,*a,**k):super().__init__(*a,directory=SITE,**k)
    def translate_path(s,p):return super().translate_path(p.replace('/hadal/','/',1))
    def do_GET(s):
        if not up:s.connection.close();s.close_connection=True;return
        super().do_GET()
    def end_headers(s):s.send_header('cache-control','max-age=600');s.send_header('access-control-allow-origin','*');super().end_headers()
    def log_message(s,*a):pass
class Srv(http.server.ThreadingHTTPServer):
    daemon_threads=True
    def handle_error(s,*a):pass
srv=Srv(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();URL=f'http://127.0.0.1:{srv.server_address[1]}/hadal/'
def release(label,version,memo):
    subprocess.run(['python3',R+'/tools/tests/fake_dist.py',f'{T}/{label}',label],check=True);notes.insert(0,f'## {version} ({label} day)\n'+''.join(f'- {m}\n' for m in memo));open(T+'/C.md','w').write('\n'.join(notes))
    print('  '+subprocess.run(['python3',R+'/tools/pwa.py',SITE,'--dist',f'{T}/{label}','--one',f'{T}/{label}.html','--changes',T+'/C.md','--no-pictures','--site',URL],check=True,capture_output=True,text=True).stdout.strip(),flush=True)
o=Options();o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser';o.add_argument('--automation')
d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver'));d.set_script_timeout(60);d.set_page_load_timeout(60)
js=lambda s:d.execute_async_script("const done=arguments[arguments.length-1];(async()=>{"+s+"})().then(done,e=>done('ERR '+(e.stack||e)));")
def until(s,t=25):
    end=time.time()+t
    while time.time()<end:
        try:
            v=js('return '+s)
            if v and not str(v).startswith('ERR'):return True
        except Exception:pass
        time.sleep(.2)
    return False
def go():
    try:d.get(URL)
    except Exception as e:print('  goto',str(e).split('\n')[0])
    return until("typeof App!=='undefined'&&App.ready")
CARD="document.querySelector('#layers .veil:not(.out) .card')"
card=lambda:js(f"const c={CARD};return c?c.getAttribute('aria-label')+': '+c.innerText.replace(/\\s+/g,' '):''")
tap=lambda t:js(f"const b=[...document.querySelectorAll('#layers .veil:not(.out) .card button')].find(b=>(b.innerText+(b.querySelector('[aria-label]')||{{getAttribute(){{return''}}}}).getAttribute('aria-label')).includes('{t}'));if(!b)return false;b.click();return true")
label=lambda:js('return LABEL+" "+Update.version')
state="(await (await caches.open('hadal-state')).match(Update.root+'state.json'))"
kept="await Save.ready;const s=Save.slots[Save.best()];return s&&s.parts.hero[1].lit"
try:
    print(d.capabilities.get('browserName'),d.capabilities.get('browserVersion'));print('first visit');release('A','0.1',['The first one.'])
    ok('starts',go(),label());print('        ',js("return JSON.stringify({sw:'serviceWorker' in navigator,caches:!!window.caches,secure:isSecureContext,kind:Update.kind,deflate:typeof CompressionStream,persist:!!(navigator.storage&&navigator.storage.persist)})"))
    ok('is kept',until(state),js(f"const r={state};return r?JSON.stringify(await r.json()):'nothing'"));ok('its worker runs',until("(await navigator.serviceWorker.getRegistration())?.active?.state==='activated'"))
    ok('a save is made',js("Save.begin(0);window.LIT=7;const ok=await Save.now('test');await Save.leave();return ok")==True)
    print('a new release appears');release('B','0.2',['Bells ring further.','Two rooms more.']);ok('starts',go());ok('still the old one',label()=='A 0.1',label());ok('the card asks',until(CARD),card());time.sleep(.6);ok('not now',tap('Not now')==True)
    print('played with the site gone');up=False;ok('starts',go(),label());ok('the save is there',js(kept)==7);ok('no card',not card())
    print('accepted');up=True;go();ok('the card asks again',until(CARD));tap('Install now');ok('arrives',until("LABEL==='B'&&App.ready"),label());ok('the save came along',js(kept)==7);ok('no old piece among the new',js('return App.small.label+LABEL')=='BB')
    until("(await caches.keys()).length===2");ok('the old release is let go',js("return (await caches.keys()).length")==2,js("return (await caches.keys()).join()"))
    up=False;ok('starts with the site gone',go(),label());ok('the save is there',js(kept)==7)
except Exception as e:bad+=1;print('BROKE',str(e)[:900])
finally:d.quit();srv.shutdown();shutil.rmtree(T,ignore_errors=True)
print(f'{bad} WRONG' if bad else 'all is well');sys.exit(bool(bad))
