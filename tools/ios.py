#!/usr/bin/env python3
# wraps single/Hadal.html as an Xcode project -> ios/Hadal-iOS/ and out/Hadal-iOS.zip
import os,shutil,json,zipfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=R+'/ios/Hadal-iOS';shutil.rmtree(R+'/ios',ignore_errors=True);A=P+'/Hadal/Assets.xcassets';os.makedirs(A+'/AppIcon.appiconset');os.makedirs(P+'/Hadal.xcodeproj');os.makedirs(R+'/out',exist_ok=True)
shutil.copy(R+'/single/Hadal.html',P+'/Hadal/Hadal.html');shutil.copy(R+'/build/icon1024.png',A+'/AppIcon.appiconset/AppIcon.png')
info={'author':'xcode','version':1}
json.dump({'info':info},open(A+'/Contents.json','w'),indent=2)
json.dump({'images':[{'filename':'AppIcon.png','idiom':'universal','platform':'ios','size':'1024x1024'}],'info':info},open(A+'/AppIcon.appiconset/Contents.json','w'),indent=2)
open(P+'/Hadal/HadalApp.swift','w').write('''import SwiftUI
import UIKit
import WebKit

// Hadal: a full-screen shell around Hadal.html, which holds the whole game.
@main
struct HadalApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .background(Color.black.ignoresSafeArea())
                .statusBarHidden(true)
                .persistentSystemOverlays(.hidden)   // hides the home bar
                .defersSystemGestures(on: .all)      // a thumb near an edge needs two swipes to leave
                .onAppear { UIApplication.shared.isIdleTimerDisabled = true }
        }
    }
}

struct GameView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = context.coordinator
        webView.isOpaque = false
        webView.backgroundColor = .black
        webView.scrollView.backgroundColor = .black
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        context.coordinator.load(into: webView)
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate {
        func load(into webView: WKWebView) {
            guard let page = Bundle.main.url(forResource: "Hadal", withExtension: "html") else { return }
            webView.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
        }

        // iOS may stop the page to save memory while the app is in the background.
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            load(into: webView)
        }
    }
}
''')
I=lambda k,n:f'AD{k:02d}00000000000000{n:06d}'
bf=[('HadalApp.swift','Sources',1),('Hadal.html','Resources',2),('Assets.xcassets','Resources',3)];types={'HadalApp.swift':'sourcecode.swift','Hadal.html':'text.html','Assets.xcassets':'folder.assetcatalog'}
def cfg(i,name,d):return f'\t\t{i} /* {name} */ = {{\n\t\t\tisa = XCBuildConfiguration;\n\t\t\tbuildSettings = {{\n'+''.join(f'\t\t\t\t{k} = {v};\n' for k,v in sorted(d.items()))+f'\t\t\t}};\n\t\t\tname = {name};\n\t\t}};\n'
base={'ALWAYS_SEARCH_USER_PATHS':'NO','CLANG_ENABLE_MODULES':'YES','CLANG_ENABLE_OBJC_ARC':'YES','COPY_PHASE_STRIP':'NO','ENABLE_USER_SCRIPT_SANDBOXING':'YES','IPHONEOS_DEPLOYMENT_TARGET':'17.0','SDKROOT':'iphoneos'}
dbg={**base,'DEBUG_INFORMATION_FORMAT':'dwarf','ENABLE_TESTABILITY':'YES','ONLY_ACTIVE_ARCH':'YES','SWIFT_ACTIVE_COMPILATION_CONDITIONS':'DEBUG','SWIFT_OPTIMIZATION_LEVEL':'"-Onone"'}
rel={**base,'DEBUG_INFORMATION_FORMAT':'"dwarf-with-dsym"','ENABLE_NS_ASSERTIONS':'NO','SWIFT_COMPILATION_MODE':'wholemodule','VALIDATE_PRODUCT':'YES'}
tgt={'ASSETCATALOG_COMPILER_APPICON_NAME':'AppIcon','CODE_SIGN_STYLE':'Automatic','CURRENT_PROJECT_VERSION':'1','GENERATE_INFOPLIST_FILE':'YES','INFOPLIST_KEY_CFBundleDisplayName':'Hadal','INFOPLIST_KEY_LSApplicationCategoryType':'"public.app-category.action-games"','INFOPLIST_KEY_UIApplicationSceneManifest_Generation':'YES','INFOPLIST_KEY_UILaunchScreen_Generation':'YES','INFOPLIST_KEY_UIStatusBarHidden':'YES','INFOPLIST_KEY_UIUserInterfaceStyle':'Dark','INFOPLIST_KEY_UISupportedInterfaceOrientations_iPhone':'"UIInterfaceOrientationPortrait UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight"','INFOPLIST_KEY_UISupportedInterfaceOrientations_iPad':'"UIInterfaceOrientationPortrait UIInterfaceOrientationPortraitUpsideDown UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight"','LD_RUNPATH_SEARCH_PATHS':'(\n\t\t\t\t\t"$(inherited)",\n\t\t\t\t\t"@executable_path/Frameworks",\n\t\t\t\t)','MARKETING_VERSION':'1.0','PRODUCT_BUNDLE_IDENTIFIER':'game.hadal.fathom7k2x','PRODUCT_NAME':'"$(TARGET_NAME)"','SWIFT_VERSION':'5.0','TARGETED_DEVICE_FAMILY':'"1,2"'}
def phase(i,isa,name,files):return f'/* Begin {isa} section */\n\t\t{i} /* {name} */ = {{\n\t\t\tisa = {isa};\n\t\t\tbuildActionMask = 2147483647;\n\t\t\tfiles = (\n'+''.join(f'\t\t\t\t{I(1,n)} /* {f} in {name} */,\n' for f,ph,n in files)+f'\t\t\t);\n\t\t\trunOnlyForDeploymentPostprocessing = 0;\n\t\t}};\n/* End {isa} section */\n\n'
def group(i,name,kids,path):return f'\t\t{i}'+(f' /* {name} */' if name else '')+' = {\n\t\t\tisa = PBXGroup;\n\t\t\tchildren = (\n'+''.join(f'\t\t\t\t{k} /* {n} */,\n' for k,n in kids)+'\t\t\t);\n'+(f'\t\t\tpath = {path};\n' if path else f'\t\t\tname = {name};\n' if name else '')+'\t\t\tsourceTree = "<group>";\n\t\t};\n'
def clist(i,what,a,b):return f'\t\t{i} /* Build configuration list for {what} */ = {{\n\t\t\tisa = XCConfigurationList;\n\t\t\tbuildConfigurations = (\n\t\t\t\t{a} /* Debug */,\n\t\t\t\t{b} /* Release */,\n\t\t\t);\n\t\t\tdefaultConfigurationIsVisible = 0;\n\t\t\tdefaultConfigurationName = Release;\n\t\t}};\n'
s='// !$*UTF8*$!\n{\n\tarchiveVersion = 1;\n\tclasses = {\n\t};\n\tobjectVersion = 56;\n\tobjects = {\n\n/* Begin PBXBuildFile section */\n'
s+=''.join(f'\t\t{I(1,n)} /* {f} in {ph} */ = {{isa = PBXBuildFile; fileRef = {I(2,n)} /* {f} */; }};\n' for f,ph,n in bf)+'/* End PBXBuildFile section */\n\n/* Begin PBXFileReference section */\n'
s+=''.join(f'\t\t{I(2,n)} /* {f} */ = {{isa = PBXFileReference; lastKnownFileType = {types[f]}; path = {f}; sourceTree = "<group>"; }};\n' for f,ph,n in bf)+f'\t\t{I(2,9)} /* Hadal.app */ = {{isa = PBXFileReference; explicitFileType = wrapper.application; includeInIndex = 0; path = Hadal.app; sourceTree = BUILT_PRODUCTS_DIR; }};\n/* End PBXFileReference section */\n\n'
s+=phase(I(3,2),'PBXFrameworksBuildPhase','Frameworks',[])
s+='/* Begin PBXGroup section */\n'+group(I(4,1),'',[(I(4,2),'Hadal'),(I(4,3),'Products')],'')+group(I(4,2),'Hadal',[(I(2,n),f) for f,ph,n in bf],'Hadal')+group(I(4,3),'Products',[(I(2,9),'Hadal.app')],'')+'/* End PBXGroup section */\n\n'
s+=f'/* Begin PBXNativeTarget section */\n\t\t{I(5,1)} /* Hadal */ = {{\n\t\t\tisa = PBXNativeTarget;\n\t\t\tbuildConfigurationList = {I(7,2)} /* Build configuration list for PBXNativeTarget "Hadal" */;\n\t\t\tbuildPhases = (\n\t\t\t\t{I(3,1)} /* Sources */,\n\t\t\t\t{I(3,2)} /* Frameworks */,\n\t\t\t\t{I(3,3)} /* Resources */,\n\t\t\t);\n\t\t\tbuildRules = (\n\t\t\t);\n\t\t\tdependencies = (\n\t\t\t);\n\t\t\tname = Hadal;\n\t\t\tproductName = Hadal;\n\t\t\tproductReference = {I(2,9)} /* Hadal.app */;\n\t\t\tproductType = "com.apple.product-type.application";\n\t\t}};\n/* End PBXNativeTarget section */\n\n'
s+=f'/* Begin PBXProject section */\n\t\t{I(6,1)} /* Project object */ = {{\n\t\t\tisa = PBXProject;\n\t\t\tattributes = {{\n\t\t\t\tBuildIndependentTargetsInParallel = 1;\n\t\t\t\tLastSwiftUpdateCheck = 1600;\n\t\t\t\tLastUpgradeCheck = 1600;\n\t\t\t\tTargetAttributes = {{\n\t\t\t\t\t{I(5,1)} = {{\n\t\t\t\t\t\tCreatedOnToolsVersion = 16.0;\n\t\t\t\t\t}};\n\t\t\t\t}};\n\t\t\t}};\n\t\t\tbuildConfigurationList = {I(7,1)} /* Build configuration list for PBXProject "Hadal" */;\n\t\t\tcompatibilityVersion = "Xcode 14.0";\n\t\t\tdevelopmentRegion = en;\n\t\t\thasScannedForEncodings = 0;\n\t\t\tknownRegions = (\n\t\t\t\ten,\n\t\t\t\tBase,\n\t\t\t);\n\t\t\tmainGroup = {I(4,1)};\n\t\t\tproductRefGroup = {I(4,3)} /* Products */;\n\t\t\tprojectDirPath = "";\n\t\t\tprojectRoot = "";\n\t\t\ttargets = (\n\t\t\t\t{I(5,1)} /* Hadal */,\n\t\t\t);\n\t\t}};\n/* End PBXProject section */\n\n'
s+=phase(I(3,3),'PBXResourcesBuildPhase','Resources',bf[1:])+phase(I(3,1),'PBXSourcesBuildPhase','Sources',bf[:1])
s+='/* Begin XCBuildConfiguration section */\n'+cfg(I(8,1),'Debug',dbg)+cfg(I(8,2),'Release',rel)+cfg(I(8,3),'Debug',tgt)+cfg(I(8,4),'Release',tgt)+'/* End XCBuildConfiguration section */\n\n/* Begin XCConfigurationList section */\n'+clist(I(7,1),'PBXProject "Hadal"',I(8,1),I(8,2))+clist(I(7,2),'PBXNativeTarget "Hadal"',I(8,3),I(8,4))+'/* End XCConfigurationList section */\n\t};\n'+f'\trootObject = {I(6,1)} /* Project object */;\n}}\n'
open(P+'/Hadal.xcodeproj/project.pbxproj','w').write(s)
open(P+'/README.txt','w').write('''HADAL FOR iPHONE AND iPAD

You need a Mac with Xcode (free from the Mac App Store), your iPhone and a cable.

1. Open Hadal.xcodeproj in Xcode.
2. In Xcode's menu choose Settings, then Accounts, and add your Apple Account. A free one is fine.
3. Click the blue Hadal icon at the top left, then the Signing & Capabilities tab, and pick yourself under Team.
   If Xcode says the bundle identifier is not available, change a few letters of it.
4. Plug in your iPhone, choose it in the bar at the top of the window, and press the Run button.

The first time, the iPhone asks for two permissions:
- Settings > Privacy & Security > Developer Mode: turn it on and let the phone restart.
- Settings > General > VPN & Device Management: trust your own developer profile.

With a free Apple Account the app stops opening after 7 days. Plug in and press Run again to renew it.
With a paid Apple Developer Program membership it lasts about a year, and you can use TestFlight or the App Store.

The whole game is Hadal/Hadal.html. To update the game, replace that one file and press Run.
The app works without an internet connection. It needs iOS 17 or later.
''')
z=R+'/out/Hadal-iOS.zip'
if os.path.exists(z):os.remove(z)
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as f:
    for r,_,fs in os.walk(P):
        for n in sorted(fs):p=os.path.join(r,n);f.write(p,os.path.relpath(p,R+'/ios'))
shutil.copy(R+'/single/Hadal.html',R+'/out/Hadal.html');print('zip %.1f MB'%(os.path.getsize(z)/1e6))
