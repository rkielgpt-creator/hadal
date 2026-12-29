import Foundation
import WebKit

/// Serves the game as hadal://localhost/… from the files on this device: the copy inside the app, or a newer release the
/// player agreed to (Releases.swift). The page itself never comes from the network.
final class GameFiles: NSObject, WKURLSchemeHandler {
    static let scheme = "hadal"
    // "localhost" lets the page use everything browsers keep for secure pages
    static let start = URL(string: "hadal://localhost/index.html")!

    private var root = Releases.bundled
    private let reading = DispatchQueue(label: "game.files", qos: .userInitiated, attributes: .concurrent)
    private var live = Set<ObjectIdentifier>()

    private static let types = [
        "html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8",
        "json": "application/json", "mp3": "audio/mpeg", "m4a": "audio/mp4", "ogg": "audio/ogg", "png": "image/png",
        "jpg": "image/jpeg", "webp": "image/webp", "svg": "image/svg+xml", "wasm": "application/wasm", "txt": "text/plain; charset=utf-8",
    ]

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        let ticket = ObjectIdentifier(urlSchemeTask)
        guard let url = urlSchemeTask.request.url, !url.path.contains("..") else {
            urlSchemeTask.didFailWithError(URLError(.badURL))
            return
        }
        live.insert(ticket)
        let name = url.path == "/" ? "index.html" : String(url.path.dropFirst())
        // every start of the page settles which release it is; all its files then come from there
        if name == "index.html" { root = Releases.current() }
        let file = root.appendingPathComponent(name)
        reading.async {
            let data = try? Data(contentsOf: file, options: .mappedIfSafe)
            DispatchQueue.main.async {
                // the page may have let go of this file while it was being read
                guard self.live.remove(ticket) != nil else { return }
                let answer = HTTPURLResponse(
                    url: url,
                    statusCode: data == nil ? 404 : 200,
                    httpVersion: "HTTP/1.1",
                    headerFields: [
                        "Content-Type": GameFiles.types[file.pathExtension.lowercased()] ?? "application/octet-stream",
                        "Content-Length": String(data?.count ?? 0),
                        "Cache-Control": "no-store",
                    ]
                )!
                urlSchemeTask.didReceive(answer)
                urlSchemeTask.didReceive(data ?? Data())
                urlSchemeTask.didFinish()
            }
        }
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {
        live.remove(ObjectIdentifier(urlSchemeTask))
    }
}
