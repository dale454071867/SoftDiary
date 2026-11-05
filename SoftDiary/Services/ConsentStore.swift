import Foundation

/// In-memory only: each cold launch asks again. Agree is not persisted.
final class ConsentStore: ObservableObject {
    static let shared = ConsentStore()

    private static let legacyKey = "softdiary_privacy_web_accepted_v1"

    @Published private(set) var hasAccepted = false

    private init() {
        // Drop any previously saved flag so old installs also stop remembering.
        UserDefaults.standard.removeObject(forKey: Self.legacyKey)
    }

    func accept() {
        hasAccepted = true
    }

    func reset() {
        hasAccepted = false
    }
}
