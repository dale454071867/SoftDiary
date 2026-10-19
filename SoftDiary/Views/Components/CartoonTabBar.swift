import SwiftUI

enum AppTab: Hashable, CaseIterable, Identifiable {
    case home, calendar, stats, gallery, settings

    var id: Self { self }

    var title: String {
        switch self {
        case .home: return "Pages"
        case .calendar: return "Days"
        case .stats: return "Stats"
        case .gallery: return "Faces"
        case .settings: return "More"
        }
    }

    var icon: String {
        switch self {
        case .home: return "book.closed"
        case .calendar: return "calendar"
        case .stats: return "chart.bar"
        case .gallery: return "face.smiling"
        case .settings: return "ellipsis"
        }
    }

    var tint: Color {
        AppTheme.ink
    }

    var soft: Color {
        AppTheme.butter.opacity(0.55)
    }
}

struct CartoonTabBar: View {
    @Binding var selection: AppTab
    @ObservedObject private var themeStore = ThemeStore.shared

    var body: some View {
        HStack(spacing: 0) {
            ForEach(AppTab.allCases) { tab in
                CartoonTabItem(
                    tab: tab,
                    isSelected: selection == tab
                ) {
                    withAnimation(AppTheme.softSpring) {
                        selection = tab
                    }
                }
            }
        }
        .padding(.horizontal, 6)
        .padding(.vertical, 6)
        .background {
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .fill(Color(hex: 0xFFFCF7).opacity(0.96))
                .overlay(
                    RoundedRectangle(cornerRadius: 16, style: .continuous)
                        .stroke(AppTheme.ink.opacity(0.1), lineWidth: 1)
                )
                .shadow(color: Color.black.opacity(0.06), radius: 10, y: 4)
        }
        .padding(.horizontal, 16)
        .padding(.top, 4)
        .padding(.bottom, 2)
        .id(themeStore.skin.id)
    }
}

private struct CartoonTabItem: View {
    let tab: AppTab
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(spacing: 4) {
                Image(systemName: tab.icon)
                    .font(.system(size: 15, weight: isSelected ? .semibold : .regular))
                    .foregroundStyle(isSelected ? AppTheme.ink : AppTheme.inkSoft.opacity(0.75))
                    .frame(height: 22)

                Text(tab.title)
                    .font(.system(size: 10, weight: isSelected ? .semibold : .regular))
                    .foregroundStyle(isSelected ? AppTheme.ink : AppTheme.inkSoft.opacity(0.8))
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)

                Rectangle()
                    .fill(isSelected ? AppTheme.accent : Color.clear)
                    .frame(width: 14, height: 2)
                    .cornerRadius(1)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 4)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}
