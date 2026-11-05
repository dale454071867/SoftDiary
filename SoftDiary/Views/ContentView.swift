import SwiftUI

struct ContentView: View {
    @EnvironmentObject private var lockStore: LockStore
    @ObservedObject private var themeStore = ThemeStore.shared
    @ObservedObject private var consentStore = ConsentStore.shared
    @State private var showSplash = true

    private var consentURL: URL {
        URL(string: "https://softdiary-support.454071867.workers.dev/consent")!
    }

    var body: some View {
        ZStack {
            if consentStore.hasAccepted {
                MainTabView()
                    .opacity(showSplash ? 0 : 1)
                    .allowsHitTesting(!showSplash && lockStore.isUnlocked)

                if showSplash {
                    LaunchSplash {
                        withAnimation(AppTheme.gentle) {
                            showSplash = false
                        }
                    }
                    .transition(.opacity)
                    .zIndex(2)
                }

                if !showSplash && lockStore.isLockEnabled && lockStore.hasPIN && !lockStore.isUnlocked {
                    LockScreenView()
                        .transition(.opacity)
                        .zIndex(3)
                }
            } else {
                PrivacyConsentWebView(
                    pageURL: consentURL,
                    onAgree: {
                        withAnimation(AppTheme.gentle) {
                            consentStore.accept()
                            showSplash = true
                        }
                    },
                    onReject: {
                        // Required by the privacy gate: leave the app when the user declines.
                        exit(0)
                    }
                )
                .zIndex(10)
            }
        }
        .id(themeStore.skin.id)
    }
}

private struct LaunchSplash: View {
    var onEnter: () -> Void

    @ObservedObject private var themeStore = ThemeStore.shared
    @State private var appear = false
    @State private var openedDocument: LegalDocument?

    var body: some View {
        ZStack {
            themeStore.skin.skyTop
                .ignoresSafeArea()

            GeometryReader { geo in
                Path { path in
                    path.move(to: CGPoint(x: 36, y: 0))
                    path.addLine(to: CGPoint(x: 36, y: geo.size.height))
                }
                .stroke(themeStore.skin.accent.opacity(0.22), lineWidth: 1.5)
            }
            .ignoresSafeArea()
            .allowsHitTesting(false)

            VStack(spacing: 0) {
                Spacer()

                VStack(alignment: .leading, spacing: 14) {
                    Image("BrandLogo")
                        .resizable()
                        .scaledToFit()
                        .frame(width: 88, height: 88)
                        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                        .overlay(
                            RoundedRectangle(cornerRadius: 10, style: .continuous)
                                .stroke(AppTheme.ink.opacity(0.12), lineWidth: 1)
                        )
                        .opacity(appear ? 1 : 0)

                    Text("SoftDiary")
                        .font(.system(size: 34, weight: .semibold, design: .serif))
                        .foregroundStyle(AppTheme.ink)
                        .opacity(appear ? 1 : 0)

                    Text("Private notebook.\nWrite when you feel like it.")
                        .font(AppTheme.bodyFont)
                        .foregroundStyle(AppTheme.inkSoft)
                        .fixedSize(horizontal: false, vertical: true)
                        .opacity(appear ? 1 : 0)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 48)

                Spacer()

                VStack(spacing: 14) {
                    Button(action: onEnter) {
                        Text("Open")
                            .font(.system(size: 17, weight: .semibold, design: .default))
                            .foregroundStyle(Color(hex: 0xF7F3EB))
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 15)
                            .background(
                                RoundedRectangle(cornerRadius: 10, style: .continuous)
                                    .fill(AppTheme.ink)
                            )
                    }
                    .buttonStyle(CartoonPressStyle())
                    .padding(.horizontal, 48)

                    agreementHint
                        .padding(.horizontal, 40)
                }
                .opacity(appear ? 1 : 0)
                .padding(.bottom, 36)
            }
        }
        .sheet(item: $openedDocument) { document in
            AgreementDocumentView(document: document)
        }
        .onAppear {
            withAnimation(.easeOut(duration: 0.35)) {
                appear = true
            }
        }
    }

    private var agreementHint: some View {
        VStack(spacing: 6) {
            Text("Opening means you agree to the")
                .font(AppTheme.captionFont)
                .foregroundStyle(AppTheme.inkSoft)

            HStack(spacing: 4) {
                Button {
                    openedDocument = .userAgreement
                } label: {
                    Text("Terms")
                        .font(AppTheme.captionFont.weight(.semibold))
                        .foregroundStyle(themeStore.skin.accent)
                }
                .buttonStyle(.plain)

                Text("and")
                    .font(AppTheme.captionFont)
                    .foregroundStyle(AppTheme.inkSoft)

                Button {
                    openedDocument = .privacyPolicy
                } label: {
                    Text("Privacy")
                        .font(AppTheme.captionFont.weight(.semibold))
                        .foregroundStyle(themeStore.skin.accent)
                }
                .buttonStyle(.plain)
            }
        }
        .multilineTextAlignment(.center)
        .frame(maxWidth: .infinity)
    }
}

#Preview {
    ContentView()
        .environmentObject(DiaryStore())
        .environmentObject(LockStore())
}
