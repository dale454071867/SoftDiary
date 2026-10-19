import Foundation

enum CharacterPose: String, CaseIterable, Identifiable, Codable {
    case idle
    case wave
    case cheer
    case shy
    case sit
    case sleep

    var id: String { rawValue }

    var title: String {
        switch self {
        case .idle: return "Standing"
        case .wave: return "Hi"
        case .cheer: return "Yay"
        case .shy: return "Hide"
        case .sit: return "Sit"
        case .sleep: return "Zzz"
        }
    }

    var subtitle: String {
        switch self {
        case .idle: return "Just standing"
        case .wave: return "Quick hello"
        case .cheer: return "A bit loud"
        case .shy: return "Half behind hands"
        case .sit: return "On the floor"
        case .sleep: return "Eyes closed"
        }
    }
}
