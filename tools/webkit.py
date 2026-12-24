# drive the real WebKit engine: wk.py URL WxH script.py
import sys,os,time,subprocess,json,base64
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
url,size=sys.argv[1],sys.argv[2];w,h=map(int,size.split('x'))
o=Options();o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser';o.add_argument('--automation')
d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver'))
d.set_script_timeout(280);d.set_page_load_timeout(120)
try:
    print(d.capabilities.get('browserName'),d.capabilities.get('browserVersion'));d.set_window_size(w,h);t0=time.time();d.get(url)
    js=lambda s,*a:d.execute_script(s,*a)
    def ajs(s):return d.execute_async_script("const done=arguments[arguments.length-1];(async()=>{"+s+"})().then(done,e=>done('ERR '+(e.stack||e)));")
    def shot(p):open(p,'wb').write(d.get_screenshot_as_png())
    exec(open(sys.argv[3]).read())
finally:d.quit()
