import Foundation

enum DiaryTag: String, CaseIterable, Identifiable, Codable {
    case life
    case study
    case work
    case love
    case travel
    case dream
    case food
    case random

    var id: String { rawValue }

    var title: String {
        switch self {
        case .life: return "Daily"
        case .study: return "School"
        case .work: return "Work"
        case .love: return "People"
        case .travel: return "Outside"
        case .dream: return "Ideas"
        case .food: return "Food"
        case .random: return "Misc"
        }
    }
}

enum WritingPrompt {
    static let all: [String] = [
        "What did you eat?",
        "Who got on your nerves?",
        "Anything worth keeping?",
        "Where did you go?",
        "What are you putting off?",
        "One thing that went okay."
    ]

    static func random() -> String {
        all.randomElement() ?? all[0]
    }
}
