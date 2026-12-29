import CryptoKit
import Foundation

/// Where the game comes from: the copy inside the app, or a newer release that the player agreed to and that lies whole in the
/// app's own storage. src/sys/update.js fetches releases and writes `state.json`; this decides at every start what is served,
/// and goes back by itself when a release is damaged or does not start.
enum Releases {
    struct Release: Codable {
        var hash: String
        var build: Int
        var version: String?
    }

    struct State: Codable {
        var now: Release?
        var before: Release?
        var sure: Bool?
        var tries: Int?
        var bad: String?
    }

    private static let files = FileManager.default
    static let enabled = Bundle.main.object(forInfoDictionaryKey: "HadalUpdates") as? String != "NO"
    static let bundled = Bundle.main.bundleURL.appendingPathComponent("www", isDirectory: true)
    private static let shelf: URL = {
        var url = files.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("Game", isDirectory: true)
        try? files.createDirectory(at: url, withIntermediateDirectories: true)
        // it can always be fetched again, so it does not belong in anybody's backup
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        try? url.setResourceValues(values)
        return url
    }()
    private static let note = shelf.appendingPathComponent("state.json")

    // MARK: what the page may read and write

    static func state() -> String {
        (try? String(contentsOf: note, encoding: .utf8)) ?? "{}"
    }

    static func keep(_ text: String) throws {
        let data = Data(text.utf8)
        let state = try JSONDecoder().decode(State.self, from: data)
        guard enabled, let now = state.now, let folder = room(now.hash), whole(folder, release: now) else {
            throw CocoaError(.fileReadCorruptFile)
        }
        try data.write(to: note, options: .atomic)
    }

    private static func matches(_ source: URL, _ print: String) -> Bool {
        guard let data = try? Data(contentsOf: source, options: .mappedIfSafe) else { return false }
        return SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined() == print
    }

    static func have(_ hash: String, check: [String: String]) -> [String] {
        guard let folder = room(hash), let all = files.enumerator(at: folder, includingPropertiesForKeys: [.isRegularFileKey]) else { return [] }
        let root = folder.standardizedFileURL.path + "/"
        var names: [String] = []
        for case let url as URL in all where (try? url.resourceValues(forKeys: [.isRegularFileKey]))?.isRegularFile == true {
            let path = url.standardizedFileURL.path
            guard path.hasPrefix(root) else { continue }
            let name = String(path.dropFirst(root.count))
            if let print = check[name], !matches(url, print) { continue }
            names.append(name)
        }
        return names
    }

    static func put(_ data: Data, print: String, hash: String, path: String) throws {
        let seal = SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
        guard seal == print else { throw CocoaError(.fileReadCorruptFile) }
        let place = try spot(hash, path)
        try files.createDirectory(at: place.deletingLastPathComponent(), withIntermediateDirectories: true)
        try data.write(to: place, options: .atomic)
    }

    /// A file that did not change is taken over from the release that is running.
    static func take(hash: String, path: String, from: String, old: String, print: String) throws -> Bool {
        guard let source = room(from)?.appendingPathComponent(old), safe(old), files.fileExists(atPath: source.path) else { return false }
        guard hash != from, print.isEmpty || matches(source, print) else { return false }
        let place = try spot(hash, path)
        try files.createDirectory(at: place.deletingLastPathComponent(), withIntermediateDirectories: true)
        try? files.removeItem(at: place)
        try files.copyItem(at: source, to: place)
        return true
    }

    /// Lets go of every release but this one.
    static func only(_ hash: String) {
        for name in (try? files.contentsOfDirectory(atPath: shelf.path)) ?? [] where name != hash && name != "state.json" {
            try? files.removeItem(at: shelf.appendingPathComponent(name))
        }
    }

    // MARK: at every start of the page

    static func current() -> URL {
        guard enabled, var state = try? JSONDecoder().decode(State.self, from: Data(contentsOf: note)) else { return bundled }
        // a new app from the store may carry a newer game than the one that was fetched
        if let now = state.now, now.build <= listing(bundled).build {
            state = State()
            only("")
            save(state)
        }
        // a release that has not yet shown that it starts gets three chances
        if let now = state.now, state.sure != true {
            state.tries = (state.tries ?? 0) + 1
            if state.tries ?? 0 > 3 { state = State(now: state.before, before: nil, sure: true, tries: 0, bad: now.hash) }
            save(state)
        }
        while let now = state.now {
            if let found = room(now.hash), whole(found, release: now) { return found }
            state = State(now: state.before, before: nil, sure: true, tries: 0, bad: now.hash)
            save(state)
        }
        return bundled
    }

    private static func save(_ state: State) {
        try? JSONEncoder().encode(state).write(to: note, options: .atomic)
    }

    /// Every file on the release's own list is there, at its full length.
    private static func whole(_ folder: URL, release: Release) -> Bool {
        let list = listing(folder)
        guard list.hash == release.hash, list.build == release.build, list.sizes["index.html"] != nil else { return false }
        return list.sizes.allSatisfy { path, size in
            guard safe(path) else { return false }
            let found = try? files.attributesOfItem(atPath: folder.appendingPathComponent(path).path)[.size] as? NSNumber
            return found?.intValue == size
        }
    }

    private static func listing(_ folder: URL) -> (hash: String, build: Int, sizes: [String: Int]) {
        guard let data = try? Data(contentsOf: folder.appendingPathComponent("files.json")),
              let list = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let entries = list["files"] as? [String: [Any]] else { return ("", 0, [:]) }
        let sizes = entries.compactMapValues { ($0.first as? NSNumber)?.intValue }
        guard sizes.count == entries.count else { return ("", 0, [:]) }
        return (list["hash"] as? String ?? "", (list["build"] as? NSNumber)?.intValue ?? 0, sizes)
    }

    // MARK: places

    private static let home = listing(bundled).hash

    private static func room(_ hash: String) -> URL? {
        guard !hash.isEmpty, hash.allSatisfy({ $0.isASCII && ($0.isLetter || $0.isNumber) }) else { return nil }
        return hash == home ? bundled : shelf.appendingPathComponent(hash, isDirectory: true)
    }

    private static func safe(_ path: String) -> Bool {
        !path.isEmpty && !path.hasPrefix("/") && !path.contains("..") && !path.contains("\\")
    }

    private static func spot(_ hash: String, _ path: String) throws -> URL {
        guard hash != home, safe(path), let folder = room(hash) else { throw CocoaError(.fileWriteInvalidFileName) }
        return folder.appendingPathComponent(path)
    }
}
