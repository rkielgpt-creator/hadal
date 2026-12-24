#!/usr/bin/env python3
"""platform/ios/project.py   writes Hadal.xcodeproj. Run it after adding or removing a source file; the result is kept in git,
so nobody needs this to build. There is no Mac in this studio: the project is checked by platform/tests/xcode.py and built on GitHub."""
import os
H=os.path.dirname(os.path.abspath(__file__));P=H+'/Hadal.xcodeproj'
SWIFT=sorted(f for f in os.listdir(H+'/Hadal') if f.endswith('.swift'))
RES=[('Assets.xcassets','folder.assetcatalog','Hadal'),('PrivacyInfo.xcprivacy','text.xml','Hadal'),('trial.js','sourcecode.javascript','Hadal'),('host.js','sourcecode.javascript','../shared'),('www','folder','.')]
n=0
def new():
    global n;n+=1;return f'4AD0A1{n:018d}'
q=lambda s:s if s and all(c.isalnum() or c in '._/' for c in s) else '"'+s.replace('\\','\\\\').replace('"','\\"')+'"'
def val(v,t):
    if isinstance(v,dict):return '{\n'+''.join(f'{t}\t{q(k)} = {val(x,t+chr(9))};\n' for k,x in v.items())+t+'}'
    if isinstance(v,(list,tuple)):return '(\n'+''.join(f'{t}\t{val(x,t+chr(9))},\n' for x in v)+t+')'
    return str(v) if isinstance(v,int) else q(v)
objects={}
def add(isa,**k):i=new();objects[i]={'isa':isa,**k};return i
ref=lambda name,kind,path=None,tree='<group>':add('PBXFileReference',lastKnownFileType=kind,path=path or name,sourceTree=tree,**({'name':name} if path and path!=name else {}))
def group(name,children,path=None):return add('PBXGroup',children=children,**({'path':path} if path else {'name':name} if name else {}),sourceTree='<group>')

swift={f:ref(f,'sourcecode.swift') for f in SWIFT}
inside={f:ref(f,k) for f,k,where in RES if where=='Hadal'};plist=ref('Info.plist','text.plist.xml')
outside={f:ref(f,k,(where+'/' if where!='.' else '')+f,'SOURCE_ROOT') for f,k,where in RES if where!='Hadal'}
config=ref('Config.xcconfig','text.xcconfig')
app=add('PBXFileReference',explicitFileType='wrapper.application',includeInIndex=0,path='Hadal.app',sourceTree='BUILT_PRODUCTS_DIR')
build=lambda f:add('PBXBuildFile',fileRef=f)
phase=lambda isa,files:add(isa,buildActionMask=2147483647,files=files,runOnlyForDeploymentPostprocessing=0)
sources=phase('PBXSourcesBuildPhase',[build(i) for i in swift.values()]);frameworks=phase('PBXFrameworksBuildPhase',[])
resources=phase('PBXResourcesBuildPhase',[build(i) for i in [*inside.values(),*outside.values()]])
products=group('Products',[app]);main=group(None,[config,group('Hadal',[*swift.values(),*inside.values(),plist],'Hadal'),group('Game',list(outside.values())),products])

both={'ALWAYS_SEARCH_USER_PATHS':'NO','CLANG_ENABLE_MODULES':'YES','CLANG_ENABLE_OBJC_ARC':'YES','COPY_PHASE_STRIP':'NO','ENABLE_USER_SCRIPT_SANDBOXING':'YES','SDKROOT':'iphoneos','SWIFT_VERSION':'5.0'}
debug={**both,'DEBUG_INFORMATION_FORMAT':'dwarf','ENABLE_TESTABILITY':'YES','ONLY_ACTIVE_ARCH':'YES','SWIFT_ACTIVE_COMPILATION_CONDITIONS':'DEBUG','SWIFT_OPTIMIZATION_LEVEL':'-Onone'}
release={**both,'DEBUG_INFORMATION_FORMAT':'dwarf-with-dsym','ENABLE_NS_ASSERTIONS':'NO','SWIFT_COMPILATION_MODE':'wholemodule','SWIFT_OPTIMIZATION_LEVEL':'-O','VALIDATE_PRODUCT':'YES'}
target={'ASSETCATALOG_COMPILER_APPICON_NAME':'AppIcon','CODE_SIGN_STYLE':'Automatic','GENERATE_INFOPLIST_FILE':'NO','INFOPLIST_FILE':'Hadal/Info.plist','LD_RUNPATH_SEARCH_PATHS':['$(inherited)','@executable_path/Frameworks'],'PRODUCT_NAME':'$(TARGET_NAME)','SUPPORTED_PLATFORMS':'iphoneos iphonesimulator','SUPPORTS_MACCATALYST':'NO','SUPPORTS_MAC_DESIGNED_FOR_IPHONE_IPAD':'YES','TARGETED_DEVICE_FAMILY':'1,2'}
conf=lambda name,settings,**k:add('XCBuildConfiguration',buildSettings=dict(sorted(settings.items())),name=name,**k)
lst=lambda a,b:add('XCConfigurationList',buildConfigurations=[a,b],defaultConfigurationIsVisible=0,defaultConfigurationName='Release')
for_project=lst(conf('Debug',debug,baseConfigurationReference=config),conf('Release',release,baseConfigurationReference=config))
for_target=lst(conf('Debug',target),conf('Release',target))
hadal=add('PBXNativeTarget',buildConfigurationList=for_target,buildPhases=[sources,frameworks,resources],buildRules=[],dependencies=[],name='Hadal',productName='Hadal',productReference=app,productType='com.apple.product-type.application')
root=add('PBXProject',attributes={'BuildIndependentTargetsInParallel':1,'LastSwiftUpdateCheck':2600,'LastUpgradeCheck':2600,'TargetAttributes':{hadal:{'CreatedOnToolsVersion':'26.0'}}},buildConfigurationList=for_project,compatibilityVersion='Xcode 14.0',developmentRegion='en',hasScannedForEncodings=0,knownRegions=['en','Base'],mainGroup=main,productRefGroup=products,projectDirPath='',projectRoot='',targets=[hadal])

out='// !$*UTF8*$!\n'+val({'archiveVersion':1,'classes':{},'objectVersion':56,'objects':dict(sorted(objects.items(),key=lambda o:(o[1]['isa'],o[0]))),'rootObject':root},'')+'\n'
os.makedirs(P+'/xcshareddata/xcschemes',exist_ok=True);open(P+'/project.pbxproj','w').write(out)
b=f'''<BuildableReference BuildableIdentifier = "primary" BlueprintIdentifier = "{hadal}" BuildableName = "Hadal.app" BlueprintName = "Hadal" ReferencedContainer = "container:Hadal.xcodeproj"></BuildableReference>'''
open(P+'/xcshareddata/xcschemes/Hadal.xcscheme','w').write(f'''<?xml version="1.0" encoding="UTF-8"?>
<Scheme LastUpgradeVersion = "2600" version = "1.7">
   <BuildAction parallelizeBuildables = "YES" buildImplicitDependencies = "YES">
      <BuildActionEntries>
         <BuildActionEntry buildForTesting = "YES" buildForRunning = "YES" buildForProfiling = "YES" buildForArchiving = "YES" buildForAnalyzing = "YES">
            {b}
         </BuildActionEntry>
      </BuildActionEntries>
   </BuildAction>
   <LaunchAction buildConfiguration = "Debug" selectedDebuggerIdentifier = "Xcode.DebuggerFoundation.Debugger.LLDB" selectedLauncherIdentifier = "Xcode.DebuggerFoundation.Launcher.LLDB" launchStyle = "0" useCustomWorkingDirectory = "NO" ignoresPersistentStateOnLaunch = "NO" debugDocumentVersioning = "YES" debugServiceExtension = "internal" allowLocationSimulation = "YES">
      <BuildableProductRunnable runnableDebuggingMode = "0">
         {b}
      </BuildableProductRunnable>
   </LaunchAction>
   <ProfileAction buildConfiguration = "Release" shouldUseLaunchSchemeArgsEnv = "YES" savedToolIdentifier = "" useCustomWorkingDirectory = "NO" debugDocumentVersioning = "YES">
      <BuildableProductRunnable runnableDebuggingMode = "0">
         {b}
      </BuildableProductRunnable>
   </ProfileAction>
   <AnalyzeAction buildConfiguration = "Debug"></AnalyzeAction>
   <ArchiveAction buildConfiguration = "Release" revealArchiveInOrganizer = "YES"></ArchiveAction>
</Scheme>
''')
print(len(objects),'objects',len(SWIFT),'swift files')
