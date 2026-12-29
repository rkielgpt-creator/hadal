import Foundation

/// Everything worth keeping. The game's own shelves stay out of sight in Application Support.
/// A readable copy of each descent lies in Documents, where the Files app shows it under "On My iPhone, Hadal".
enum Keep {
    private static let files = FileManager.default
    private static let documents = files.urls(for: .documentDirectory, in: .userDomainMask)[0]
    private static let support = files.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
    private static let shelves = folder("Shelves")
    private static let published = folder("Published")

    private static func folder(_ name: String) -> URL {
        let url = support.appendingPathComponent(name, isDirectory: true)
        try? files.createDirectory(at: url, withIntermediateDirectories: true)
        return url
    }

    // any text may be a key; what cannot stand in a file name is written as %xx
    private static let plain = CharacterSet(charactersIn: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_")

    private static func shelf(_ key: String) -> URL {
        let name = key.addingPercentEncoding(withAllowedCharacters: plain) ?? "unnamed"
        return shelves.appendingPathComponent(name + ".hadal")
    }

    static func read(_ key: String) -> String? {
        try? String(contentsOf: shelf(key), encoding: .utf8)
    }

    /// Written aside, swapped into place in one step, then read back.
    static func write(_ text: String, to key: String) throws {
        let data = Data(text.utf8)
        try data.write(to: shelf(key), options: .atomic)
        guard try Data(contentsOf: shelf(key)) == data else { throw CocoaError(.fileWriteUnknown) }
    }

    static func remove(_ key: String) {
        try? files.removeItem(at: shelf(key))
    }

    static func keys() -> [String] {
        let names = (try? files.contentsOfDirectory(atPath: shelves.path)) ?? []
        return names.filter { $0.hasSuffix(".hadal") }.compactMap { String($0.dropLast(6)).removingPercentEncoding }.sorted()
    }

    // MARK: copies people can see

    static func clean(_ name: String) -> String {
        let safe = name.components(separatedBy: CharacterSet(charactersIn: "/\\:\0")).joined(separator: " ")
        return safe.isEmpty || safe.hasPrefix(".") ? "Descent.hadal" : safe
    }

    static func publish(_ text: String, as name: String) throws {
        let data = Data(text.utf8), name = clean(name)
        // remembered first: if the app is stopped between the two lines, the worst is one question too many
        try data.write(to: published.appendingPathComponent(name), options: .atomic)
        try data.write(to: documents.appendingPathComponent(name), options: .atomic)
    }

    /// Descents that somebody put into the folder, or replaced there, since the game last wrote to it.
    static func arrivals() -> [(name: String, text: String)] {
        let names = (try? files.contentsOfDirectory(atPath: documents.path)) ?? []
        var found: [(name: String, text: String)] = []
        for name in names.sorted() where name.lowercased().hasSuffix(".hadal") {
            guard let data = try? Data(contentsOf: documents.appendingPathComponent(name)), data.count < 8_000_000 else { continue }
            let known = published.appendingPathComponent(name)
            if let old = try? Data(contentsOf: known), old == data { continue }
            try? data.write(to: known, options: .atomic)
            if let text = String(data: data, encoding: .utf8) { found.append((name: name, text: text)) }
        }
        return found
    }

    /// Reads a file from anywhere: iCloud Drive, Messages, another app.
    static func fetch(_ url: URL) -> String? {
        let scoped = url.startAccessingSecurityScopedResource()
        defer { if scoped { url.stopAccessingSecurityScopedResource() } }
        var text: String?
        var problem: NSError?
        NSFileCoordinator().coordinate(readingItemAt: url, options: [], error: &problem) { file in
            if let data = try? Data(contentsOf: file), data.count < 8_000_000 { text = String(data: data, encoding: .utf8) }
        }
        // what other apps hand over arrives as a copy in the inbox, which is ours to tidy
        if url.deletingLastPathComponent().lastPathComponent == "Inbox" { try? files.removeItem(at: url) }
        return text
    }

    /// Only for the trial run on GitHub.
    static func note(_ text: String, as name: String) {
        try? Data(text.utf8).write(to: documents.appendingPathComponent(clean(name)), options: .atomic)
    }
}
