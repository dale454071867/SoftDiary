import Foundation

/// Remembers whether the remote privacy notice was accepted.
final class ConsentStore: ObservableObject {
    static let shared = ConsentStore()

    private static let key = "softdiary_privacy_web_accepted_v1"

    @Published private(set) var hasAccepted: Bool

    private init() {
        hasAccepted = UserDefaults.standard.bool(forKey: Self.key)
    }

    func accept() {
        UserDefaults.standard.set(true, forKey: Self.key)
        hasAccepted = true
    }
}
