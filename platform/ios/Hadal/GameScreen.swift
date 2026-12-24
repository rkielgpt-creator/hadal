import AVFoundation
import UIKit
import WebKit

/// The whole screen: one web view that runs the game from the files on this device.
final class GameScreen: UIViewController {
    private let bridge = Bridge()
    private var web: WKWebView!
    private var started = false
    private var pageReady = false
    private var waiting: [(name: String, text: String)] = []

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        bridge.screen = self
        web = makeWebView()
        web.frame = view.bounds
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(web)
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(interrupted(_:)), name: AVAudioSession.interruptionNotification, object: nil)
        center.addObserver(self, selector: #selector(rerouted(_:)), name: AVAudioSession.routeChangeNotification, object: nil)
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        // controllers and keyboards only reach a web view that is first responder, and it must be so before the page loads
        web.becomeFirstResponder()
        if !started {
            started = true
            load()
        }
    }

    // Thumbs live near the edges: the first swipe there belongs to the game, the second to the phone.
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
    override var prefersStatusBarHidden: Bool { true }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask {
        traitCollection.userInterfaceIdiom == .pad ? .all : .allButUpsideDown
    }

    private func makeWebView() -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.setURLSchemeHandler(GameFiles(), forURLScheme: GameFiles.scheme)
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.preferences.isTextInteractionEnabled = false
        configuration.userContentController.addScriptMessageHandler(bridge, contentWorld: .page, name: "hadal")
        if let file = Bundle.main.url(forResource: "host", withExtension: "js"),
           let source = try? String(contentsOf: file, encoding: .utf8) {
            // HadalUpdates in Info.plist: whether this build may fetch newer releases of the game by itself
            let updates = Bundle.main.object(forInfoDictionaryKey: "HadalUpdates") as? String != "NO"
            configuration.userContentController.addUserScript(
                WKUserScript(
                    source: "window.__HADAL={kind:'ios',updates:\(updates)};\n" + source,
                    injectionTime: .atDocumentStart,
                    forMainFrameOnly: true
                )
            )
        }
        let web = WKWebView(frame: .zero, configuration: configuration)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = .black
        web.allowsLinkPreview = false
        web.scrollView.backgroundColor = .black
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        #if DEBUG
        web.isInspectable = true
        #endif
        return web
    }

    private func load() {
        pageReady = false
        web.load(URLRequest(url: GameFiles.start))
    }

    // MARK: stopping and going on

    // a moment of grace, so that the last words reach the disk
    private var grace = UIBackgroundTaskIdentifier.invalid

    private func endGrace() {
        guard grace != .invalid else { return }
        UIApplication.shared.endBackgroundTask(grace)
        grace = .invalid
    }

    func hold() {
        guard pageReady else { return }
        endGrace()
        grace = UIApplication.shared.beginBackgroundTask { [weak self] in self?.endGrace() }
        web.evaluateJavaScript("HOST._hold()") { [weak self] _, _ in
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { self?.endGrace() }
        }
    }

    func wake() {
        guard started else { return }
        web.becomeFirstResponder()
        guard pageReady else { return }
        web.evaluateJavaScript("HOST._wake()", completionHandler: nil)
        waiting += Keep.arrivals()
        deliver()
    }

    @objc private func interrupted(_ note: Notification) {
        guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt else { return }
        let began = raw == AVAudioSession.InterruptionType.began.rawValue
        DispatchQueue.main.async { [weak self] in
            if began { self?.hold() } else { self?.wake() }
        }
    }

    // headphones pulled out: hold still instead of filling the train with bells
    @objc private func rerouted(_ note: Notification) {
        guard let raw = note.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt,
              raw == AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue else { return }
        DispatchQueue.main.async { [weak self] in self?.hold() }
    }

    // MARK: descents coming and going

    func open(_ contexts: Set<UIOpenURLContext>) {
        for context in contexts where context.url.isFileURL {
            if let text = Keep.fetch(context.url) {
                waiting.append((name: context.url.lastPathComponent, text: text))
            }
        }
        deliver()
    }

    func pageIsReady() {
        pageReady = true
        waiting += Keep.arrivals()
        deliver()
        #if targetEnvironment(simulator)
        if ProcessInfo.processInfo.environment["HADAL_TRIAL"] != nil,
           let file = Bundle.main.url(forResource: "trial", withExtension: "js"),
           let script = try? String(contentsOf: file, encoding: .utf8) {
            web.evaluateJavaScript(script, completionHandler: nil)
        }
        #endif
    }

    private func deliver() {
        guard pageReady else { return }
        for file in waiting {
            if let data = try? JSONEncoder().encode([file.name, file.text]), let list = String(data: data, encoding: .utf8) {
                web.evaluateJavaScript("HOST._file(...\(list))", completionHandler: nil)
            }
        }
        waiting = []
    }

    func share(_ text: String, as name: String) async -> Bool {
        let file = FileManager.default.temporaryDirectory.appendingPathComponent(Keep.clean(name))
        guard presentedViewController == nil, (try? Data(text.utf8).write(to: file, options: .atomic)) != nil else { return false }
        return await withCheckedContinuation { (answer: CheckedContinuation<Bool, Never>) in
            var answered = false
            let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
            sheet.completionWithItemsHandler = { [weak self] _, completed, _, _ in
                guard !answered else { return }
                answered = true
                answer.resume(returning: completed)
                self?.web.becomeFirstResponder()
            }
            // on an iPad the sheet hangs from a point
            sheet.popoverPresentationController?.sourceView = view
            sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
            sheet.popoverPresentationController?.permittedArrowDirections = []
            present(sheet, animated: true)
        }
    }
}

extension GameScreen: WKNavigationDelegate, WKUIDelegate {
    // The game is one page. A tapped link opens in the browser; anything else goes nowhere.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = navigationAction.request.url else { return .cancel }
        if url.scheme == GameFiles.scheme || url.scheme == "about" || url.scheme == "blob" { return .allow }
        if navigationAction.navigationType == .linkActivated { visit(url) }
        return .cancel
    }

    func webView(
        _ webView: WKWebView,
        createWebViewWith configuration: WKWebViewConfiguration,
        for navigationAction: WKNavigationAction,
        windowFeatures: WKWindowFeatures
    ) -> WKWebView? {
        if let url = navigationAction.request.url { visit(url) }
        return nil
    }

    private func visit(_ url: URL) {
        if url.scheme == "https" || url.scheme == "mailto" {
            UIApplication.shared.open(url, options: [:], completionHandler: nil)
        }
    }

    // iOS may stop the page to save memory while the app sleeps. The descent is on disk, so begin again from there.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        load()
    }
}
