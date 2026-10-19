import SwiftUI

enum AppSkin: String, CaseIterable, Identifiable {
    case sunny
    case sakura
    case mintFresh
    case grape
    case ocean
    case cocoa

    var id: String { rawValue }

    var title: String {
        switch self {
        case .sunny: return "Plain paper"
        case .sakura: return "Rose desk"
        case .mintFresh: return "Green margin"
        case .grape: return "Graphite"
        case .ocean: return "Library blue"
        case .cocoa: return "Kraft"
        }
    }

    var subtitle: String {
        switch self {
        case .sunny: return "Default"
        case .sakura: return "Dusty rose"
        case .mintFresh: return "Sage"
        case .grape: return "Grey ink"
        case .ocean: return "Slate"
        case .cocoa: return "Brown paper"
        }
    }

    var skyTop: Color {
        switch self {
        case .sunny: return Color(hex: 0xF4EFE6)
        case .sakura: return Color(hex: 0xF3E8E6)
        case .mintFresh: return Color(hex: 0xE9F0EA)
        case .grape: return Color(hex: 0xECEBE8)
        case .ocean: return Color(hex: 0xE7ECEF)
        case .cocoa: return Color(hex: 0xEFE6DA)
        }
    }

    var skyBottom: Color {
        switch self {
        case .sunny: return Color(hex: 0xE8E2D6)
        case .sakura: return Color(hex: 0xE8D9D6)
        case .mintFresh: return Color(hex: 0xD9E5DC)
        case .grape: return Color(hex: 0xDDDCD8)
        case .ocean: return Color(hex: 0xD5DEE4)
        case .cocoa: return Color(hex: 0xE0D2C0)
        }
    }

    var butter: Color {
        switch self {
        case .sunny: return Color(hex: 0xD9C7A3)
        case .sakura: return Color(hex: 0xD8B4AE)
        case .mintFresh: return Color(hex: 0xA8C4B0)
        case .grape: return Color(hex: 0xB8B5AF)
        case .ocean: return Color(hex: 0x9BB0C0)
        case .cocoa: return Color(hex: 0xC4A484)
        }
    }

    var mint: Color {
        switch self {
        case .sunny: return Color(hex: 0xC9D4C5)
        case .sakura: return Color(hex: 0xE0C8C4)
        case .mintFresh: return Color(hex: 0xB7CFBE)
        case .grape: return Color(hex: 0xC5C3BD)
        case .ocean: return Color(hex: 0xB4C5D0)
        case .cocoa: return Color(hex: 0xD0BBA3)
        }
    }

    var lavender: Color {
        // Kept as a secondary wash — intentionally desaturated, not candy purple
        switch self {
        case .sunny: return Color(hex: 0xD4CFC4)
        case .sakura: return Color(hex: 0xDCC6C2)
        case .mintFresh: return Color(hex: 0xC5D4C9)
        case .grape: return Color(hex: 0xC9C7C2)
        case .ocean: return Color(hex: 0xC2CED6)
        case .cocoa: return Color(hex: 0xD6C4B0)
        }
    }

    var bubble: Color {
        switch self {
        case .sunny: return Color(hex: 0xEDE6DA)
        case .sakura: return Color(hex: 0xEDE0DC)
        case .mintFresh: return Color(hex: 0xE0EBE3)
        case .grape: return Color(hex: 0xE5E4E0)
        case .ocean: return Color(hex: 0xDEE6EB)
        case .cocoa: return Color(hex: 0xE9DFD1)
        }
    }

    var accent: Color {
        switch self {
        case .sunny: return Color(hex: 0x8B6914)
        case .sakura: return Color(hex: 0x9A5B56)
        case .mintFresh: return Color(hex: 0x3F6B52)
        case .grape: return Color(hex: 0x4A4844)
        case .ocean: return Color(hex: 0x3D5A6C)
        case .cocoa: return Color(hex: 0x7A5230)
        }
    }

    var previewColors: [Color] {
        [skyTop, butter, accent.opacity(0.55), skyBottom]
    }
}

final class ThemeStore: ObservableObject {
    static let shared = ThemeStore()

    @Published var skin: AppSkin {
        didSet {
            UserDefaults.standard.set(skin.rawValue, forKey: Self.storageKey)
        }
    }

    private static let storageKey = "soft_diary_app_skin"

    private init() {
        let raw = UserDefaults.standard.string(forKey: Self.storageKey) ?? AppSkin.sunny.rawValue
        skin = AppSkin(rawValue: raw) ?? .sunny
    }
}
