import SwiftUI

enum Mood: String, CaseIterable, Identifiable, Codable {
    case sunny
    case calm
    case curious
    case sleepy
    case rainy
    case stormy

    var id: String { rawValue }

    var title: String {
        switch self {
        case .sunny: return "Good"
        case .calm: return "Okay"
        case .curious: return "Hmm"
        case .sleepy: return "Tired"
        case .rainy: return "Low"
        case .stormy: return "Mad"
        }
    }

    var accent: Color {
        switch self {
        case .sunny: return Color(hex: 0xB8860B)
        case .calm: return Color(hex: 0x5B7C8A)
        case .curious: return Color(hex: 0x6E5A7A)
        case .sleepy: return Color(hex: 0x5F7A6A)
        case .rainy: return Color(hex: 0x6A7A8C)
        case .stormy: return Color(hex: 0xA05A52)
        }
    }

    var softFill: Color {
        accent.opacity(0.14)
    }

    var cheekColor: Color {
        switch self {
        case .stormy: return Color(hex: 0xD4A8A4)
        default: return Color(hex: 0xD8B0A4)
        }
    }

    var hairColor: Color {
        switch self {
        case .sunny: return Color(hex: 0x8A6230)
        case .calm: return Color(hex: 0x4F5F6A)
        case .curious: return Color(hex: 0x56485E)
        case .sleepy: return Color(hex: 0x4A5E52)
        case .rainy: return Color(hex: 0x4E5A66)
        case .stormy: return Color(hex: 0x6E4540)
        }
    }

    var outfitColor: Color {
        switch self {
        case .sunny: return Color(hex: 0xD2B97A)
        case .calm: return Color(hex: 0x8FA8B4)
        case .curious: return Color(hex: 0x9A8AA8)
        case .sleepy: return Color(hex: 0x8EAEA0)
        case .rainy: return Color(hex: 0x8FA0B0)
        case .stormy: return Color(hex: 0xC09088)
        }
    }

    var skinColor: Color {
        Color(hex: 0xE8CDB8)
    }

    var recommendedPose: CharacterPose {
        switch self {
        case .sunny: return .cheer
        case .calm: return .idle
        case .curious: return .wave
        case .sleepy: return .sleep
        case .rainy: return .sit
        case .stormy: return .shy
        }
    }
}
