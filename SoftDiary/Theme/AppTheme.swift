import SwiftUI

enum AppTheme {
    private static var skin: AppSkin { ThemeStore.shared.skin }

    static var skyTop: Color { skin.skyTop }
    static var skyBottom: Color { skin.skyBottom }
    static var ink: Color { Color(hex: 0x2A2926) }
    static var inkSoft: Color { Color(hex: 0x6A6560) }
    static var card: Color { Color(hex: 0xFFFCF7).opacity(0.94) }
    static var bubble: Color { skin.bubble }
    static var mint: Color { skin.mint }
    static var butter: Color { skin.butter }
    static var lavender: Color { skin.lavender }
    static var accent: Color { skin.accent }
    static var rule: Color { Color(hex: 0x2A2926).opacity(0.08) }

    /// Notebook title — not the default “cute rounded” look
    static let titleFont = Font.system(.title2, design: .serif).weight(.semibold)
    static let headlineFont = Font.system(.headline, design: .default).weight(.semibold)
    static let bodyFont = Font.system(.body, design: .default)
    static let captionFont = Font.system(.caption, design: .default).weight(.regular)

    static let softSpring = Animation.easeOut(duration: 0.22)
    static let bouncy = Animation.easeOut(duration: 0.18)
    static let gentle = Animation.easeInOut(duration: 0.28)

    static let cardRadius: CGFloat = 14
    static let chipRadius: CGFloat = 8
}

extension Color {
    init(hex: UInt, opacity: Double = 1) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255,
            opacity: opacity
        )
    }
}

struct CartoonBackground: View {
    @ObservedObject private var themeStore = ThemeStore.shared

    var body: some View {
        ZStack {
            themeStore.skin.skyTop
                .ignoresSafeArea()

            LinearGradient(
                colors: [
                    themeStore.skin.skyTop,
                    themeStore.skin.skyBottom.opacity(0.85)
                ],
                startPoint: .top,
                endPoint: .bottom
            )
            .ignoresSafeArea()

            PaperGrain(skin: themeStore.skin)
        }
        .id(themeStore.skin.id)
    }
}

/// Quiet ruled-paper texture instead of floating candy blobs
private struct PaperGrain: View {
    let skin: AppSkin

    var body: some View {
        GeometryReader { geo in
            Canvas { context, size in
                let spacing: CGFloat = 28
                var y: CGFloat = 72
                while y < size.height {
                    var path = Path()
                    path.move(to: CGPoint(x: 28, y: y))
                    path.addLine(to: CGPoint(x: size.width - 20, y: y))
                    context.stroke(
                        path,
                        with: .color(Color(hex: 0x2A2926).opacity(0.045)),
                        lineWidth: 1
                    )
                    y += spacing
                }

                // Left margin rule
                var margin = Path()
                margin.move(to: CGPoint(x: 22, y: 40))
                margin.addLine(to: CGPoint(x: 22, y: size.height - 40))
                context.stroke(
                    margin,
                    with: .color(skin.accent.opacity(0.18)),
                    lineWidth: 1.5
                )
            }
            .allowsHitTesting(false)
        }
        .ignoresSafeArea()
    }
}

struct CloudBlob: Shape {
    func path(in rect: CGRect) -> Path {
        // Kept for any leftover callers; unused by main background now
        var path = Path()
        path.addEllipse(in: rect)
        return path
    }
}
