import UIKit
import WebKit

/// What the game may ask of the app. The other side of this is platform/shared/host.js.
@MainActor
final class Bridge: NSObject, WKScriptMessageHandlerWithReply {
    weak var screen: GameScreen?
    private let feel = Feel()

    func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage
    ) async -> (Any?, String?) {
        guard let body = message.body as? [String: Any], let op = body["op"] as? String else {
            return (nil, "not a message")
        }
        do {
            return (try await answer(op, body), nil)
        } catch {
            return (nil, error.localizedDescription)
        }
    }

    private func answer(_ op: String, _ body: [String: Any]) async throws -> Any? {
        func word(_ name: String) -> String { body[name] as? String ?? "" }
        switch op {
        // descents
        case "get":
            return Keep.read(word("key"))
        case "set":
            try Keep.write(word("text"), to: word("key"))
        case "del":
            Keep.remove(word("key"))
        case "keys":
            return Keep.keys()
        case "publish":
            try Keep.publish(word("text"), as: word("name"))
        case "share":
            return await screen?.share(word("text"), as: word("name")) ?? false
        // newer releases of the game, kept in the app's own storage
        case "gamestate":
            return Releases.state()
        case "gamekeep":
            try Releases.keep(word("text"))
        case "gamehave":
            return Releases.have(word("hash"), check: body["check"] as? [String: String] ?? [:])
        case "gameput":
            guard let data = Data(base64Encoded: word("data")) else { throw CocoaError(.fileReadCorruptFile) }
            try Releases.put(data, print: word("print"), hash: word("hash"), path: word("path"))
        case "gametake":
            return try Releases.take(hash: word("hash"), path: word("path"), from: word("from"), old: word("old"), print: word("print"))
        case "gameonly":
            Releases.only(word("hash"))
        // the phone itself
        case "haptic":
            feel.play(word("kind"), power: (body["power"] as? NSNumber)?.floatValue ?? 1)
        case "buzz":
            feel.buzz((body["list"] as? [NSNumber] ?? []).map { $0.doubleValue })
        case "awake":
            UIApplication.shared.isIdleTimerDisabled = body["on"] as? Bool ?? false
        case "ready":
            screen?.pageIsReady()
        case "trial":
            Keep.note(word("text"), as: "trial.txt")
        default:
            break
        }
        return nil
    }
}
