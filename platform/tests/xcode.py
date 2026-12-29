#!/usr/bin/env python3
"""platform/tests/xcode.py   what can be said about the iPhone project without a Mac: that the project file reads, that everything it
points at exists, that the scheme names the right target, that Info.plist only uses settings that are set, that the pictures have the right size."""
import json,os,plistlib,re,sys,xml.dom.minidom
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));I=R+'/platform/ios';bad=0
def ok(what,yes,more=''):
    global bad;bad+=not yes;print(('  ok    ' if yes else '  WRONG ')+what+(f'  {more}' if more!='' else ''))
def read(s):
    """the old property-list format Xcode keeps its projects in"""
    p=0
    def skip():
        nonlocal p
        while True:
            m=re.compile(r'\s+|/\*.*?\*/|//[^\n]*',re.S).match(s,p)
            if not m:return
            p=m.end()
    def value():
        nonlocal p;skip();c=s[p]
        if c=='{':
            p+=1;d={}
            while True:
                skip()
                if s[p]=='}':p+=1;return d
                k=value();skip();assert s[p]=='=',s[p-40:p+20];p+=1;v=value();skip();assert s[p]==';',s[p-40:p+20];p+=1;assert k not in d,k;d[k]=v
        if c=='(':
            p+=1;l=[]
            while True:
                skip()
                if s[p]==')':p+=1;return l
                l.append(value());skip()
                if s[p]==',':p+=1
        if c=='"':
            m=re.compile(r'"((?:[^"\\]|\\.)*)"',re.S).match(s,p);p=m.end();return re.sub(r'\\(.)',r'\1',m[1])
        m=re.compile(r'[\w./$-]+').match(s,p);assert m,s[p-40:p+20];p=m.end();return m[0]
    v=value();skip();assert p==len(s);return v
proj=read(open(I+'/Hadal.xcodeproj/project.pbxproj').read());O=proj['objects'];ok('the project reads',proj['rootObject'] in O,f'{len(O)} objects')
ids=[i for i in re.findall(r'\b[0-9A-F]{24}\b',json.dumps(list(O.values())))];ok('every reference leads somewhere',all(i in O for i in ids),len(ids))
def paths(i,at=''):
    o=O[i];here=o.get('path','')
    if o.get('sourceTree')=='SOURCE_ROOT':at=''
    here=os.path.normpath(os.path.join(at,here)) if here else at
    if o['isa']=='PBXGroup':
        for c in o['children']:yield from paths(c,here)
    elif o.get('sourceTree')!='BUILT_PRODUCTS_DIR':yield i,here
root=O[proj['rootObject']];where=dict(paths(root['mainGroup']))
missing=[p for p in where.values() if not os.path.exists(f'{I}/{p}') and p!='www'];ok('every file is there',not missing,missing or len(where))
target=O[root['targets'][0]];used=[O[f]['fileRef'] for ph in target['buildPhases'] for f in O[ph]['files']]
compiled={where[O[f]['fileRef']] for ph in target['buildPhases'] if O[ph]['isa']=='PBXSourcesBuildPhase' for f in O[ph]['files']}
swift={f'Hadal/{f}' for f in os.listdir(I+'/Hadal') if f.endswith('.swift')};ok('every Swift file is compiled',compiled==swift,sorted(swift^compiled) or len(swift))
ok('Info.plist is not copied as a resource',not any(where[i].endswith('Info.plist') for i in used));ok('the game folder travels whole',any(where[i]=='www' and O[i]['lastKnownFileType']=='folder' for i in used))
scheme=open(I+'/Hadal.xcodeproj/xcshareddata/xcschemes/Hadal.xcscheme').read();xml.dom.minidom.parseString(scheme)
ok('the scheme names the target',set(re.findall(r'BlueprintIdentifier = "(\w+)"',scheme))=={root['targets'][0]})
conf=dict(re.findall(r'^([A-Z_]+)\s*=\s*(.+?)\s*$',open(I+'/Config.xcconfig').read(),re.M));sets=set(conf)
for l in (root,target):
    for c in O[l['buildConfigurationList']]['buildConfigurations']:sets|=set(O[c]['buildSettings'])
info=plistlib.load(open(I+'/Hadal/Info.plist','rb'));need=set(re.findall(r'\$\((\w+)\)',json.dumps(info)))-{'EXECUTABLE_NAME','PRODUCT_MODULE_NAME','PRODUCT_BUNDLE_PACKAGE_TYPE'}
ok('Info.plist only asks for settings that exist',need<=sets,sorted(need-sets) or ' '.join(sorted(need)))
scene=info['UIApplicationSceneManifest']['UISceneConfigurations']['UIWindowSceneSessionRoleApplication'][0]['UISceneDelegateClassName'].split('.')[-1]
code=''.join(open(f'{I}/{f}').read() for f in sorted(swift));ok('the scene delegate exists',f'class {scene}' in code,scene)
ok('a launch screen is declared',info['UILaunchScreen']['UIColorName']=='LaunchInk');priv=plistlib.load(open(I+'/Hadal/PrivacyInfo.xcprivacy','rb'));ok('the privacy manifest says nothing is collected',priv['NSPrivacyTracking'] is False and priv['NSPrivacyCollectedDataTypes']==[])
# Apple wants a reason for some calls; we make none of them, and the manifest says so
asks=[w for w in ('UserDefaults','systemUptime','mach_absolute_time','volumeAvailableCapacity','systemFreeSize','modificationDate','creationDate','contentModificationDateKey','activeInputModes') if w in code];ok('no call that needs a reason in the privacy manifest',not asks,asks)
A=I+'/Hadal/Assets.xcassets'
if os.path.isdir(A):
    from PIL import Image
    for d,_,fs in os.walk(A):
        if 'Contents.json' not in fs:continue
        j=json.load(open(d+'/Contents.json'));names=[x['filename'] for x in j.get('images',[]) if 'filename' in x];ok(os.path.relpath(d,A)+' is complete',all(os.path.exists(f'{d}/{n}') for n in names),' '.join(names))
        if d.endswith('.appiconset'):
            for n in names:im=Image.open(f'{d}/{n}');ok(f'{n} is 1024 square'+('' if 'dark' in n or 'tint' in n else ' without transparency'),im.size==(1024,1024) and ('dark' in n or 'tint' in n or im.mode=='RGB'),im.mode)
else:ok('the pictures are there',False,'run platform/ios/pictures.py')
ops=lambda f,pat:set(re.findall(pat,open(f).read()));js=ops(R+'/platform/shared/host.js',r"(?:call|tell)\('(\w+)'")|{'trial'};sw=ops(I+'/Hadal/Bridge.swift',r'case "(\w+)"')
ok('the page and the app speak the same words',js-{'quit','fullscreen','grab'}<=sw and sw<=js,f'only in the page {sorted(js-sw-{"quit","fullscreen","grab"})}, only in the app {sorted(sw-js)}' if js-{'quit','fullscreen','grab'}!=sw else len(sw))
print(f'{bad} WRONG' if bad else 'all is well');sys.exit(bool(bad))
