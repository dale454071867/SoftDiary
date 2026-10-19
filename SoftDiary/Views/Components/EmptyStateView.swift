import SwiftUI

struct EmptyStateView: View {
    var onWrite: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            CharacterPortraitView(mood: .curious, pose: .idle, height: 120, showPlatform: false, isAnimated: false)
                .frame(maxWidth: .infinity, alignment: .leading)

            Text("Blank so far")
                .font(AppTheme.titleFont)
                .foregroundStyle(AppTheme.ink)

            Text("This is just a notebook. First page whenever.")
                .font(AppTheme.bodyFont)
                .foregroundStyle(AppTheme.inkSoft)
                .fixedSize(horizontal: false, vertical: true)

            Button(action: onWrite) {
                Text("Start a page")
                    .font(AppTheme.headlineFont)
                    .foregroundStyle(Color(hex: 0xF7F3EB))
                    .padding(.horizontal, 16)
                    .padding(.vertical, 11)
                    .background(
                        RoundedRectangle(cornerRadius: AppTheme.chipRadius, style: .continuous)
                            .fill(AppTheme.ink)
                    )
            }
            .buttonStyle(CartoonPressStyle())
            .padding(.top, 4)
        }
        .padding(28)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct CartoonPressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .opacity(configuration.isPressed ? 0.72 : 1)
            .animation(.easeOut(duration: 0.12), value: configuration.isPressed)
    }
}

struct SaveSuccessBurst: View {
    @State private var expand = false

    var body: some View {
        ZStack {
            ForEach(0..<6, id: \.self) { index in
                Circle()
                    .fill(AppTheme.ink.opacity(0.18))
                    .frame(width: 6, height: 6)
                    .offset(y: expand ? -48 : 0)
                    .rotationEffect(.degrees(Double(index) * 60))
                    .opacity(expand ? 0 : 1)
            }
        }
        .onAppear {
            withAnimation(.easeOut(duration: 0.55)) {
                expand = true
            }
        }
    }
}
