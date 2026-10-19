import SwiftUI

struct PortraitGalleryView: View {
    var onWriteWith: (Mood, CharacterPose) -> Void

    @State private var mood: Mood = .sunny
    @State private var pose: CharacterPose = .cheer
    @State private var appear = false

    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(spacing: 20) {
                Text("Faces")
                    .font(AppTheme.titleFont)
                    .foregroundStyle(AppTheme.ink)
                    .frame(maxWidth: .infinity, alignment: .leading)

                Text("Pick a face, then write. Or just poke around.")
                    .font(AppTheme.bodyFont)
                    .foregroundStyle(AppTheme.inkSoft)
                    .frame(maxWidth: .infinity, alignment: .leading)

                stage
                MoodPortraitPicker(mood: $mood, pose: $pose)

                Button {
                    onWriteWith(mood, pose)
                } label: {
                    Text("Write with this face")
                        .font(AppTheme.headlineFont)
                        .foregroundStyle(Color(hex: 0xF7F3EB))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 14)
                        .background(
                            RoundedRectangle(cornerRadius: AppTheme.chipRadius, style: .continuous)
                                .fill(AppTheme.ink)
                        )
                }
                .buttonStyle(CartoonPressStyle())

                poseCatalog
            }
            .padding(20)
            .padding(.bottom, TabBarLayout.contentBottomPadding)
        }
        .toolbar(.hidden, for: .navigationBar)
        .onAppear {
            withAnimation(AppTheme.softSpring) { appear = true }
        }
    }

    private var stage: some View {
        ZStack {
            RoundedRectangle(cornerRadius: AppTheme.cardRadius, style: .continuous)
                .fill(AppTheme.card)
                .frame(height: 260)
                .overlay(
                    RoundedRectangle(cornerRadius: AppTheme.cardRadius, style: .continuous)
                        .stroke(AppTheme.ink.opacity(0.08), lineWidth: 1)
                )

            CharacterPortraitView(mood: mood, pose: pose, height: 200, isAnimated: false)
                .opacity(appear ? 1 : 0)

            VStack {
                Spacer()
                HStack(spacing: 10) {
                    Text(mood.title)
                        .font(AppTheme.captionFont)
                        .foregroundStyle(AppTheme.inkSoft)
                    Text("·")
                        .foregroundStyle(AppTheme.inkSoft)
                    Text(pose.title)
                        .font(AppTheme.captionFont)
                        .foregroundStyle(AppTheme.inkSoft)
                }
                .padding(.bottom, 14)
            }
            .frame(height: 260)
        }
    }

    private var poseCatalog: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("All poses")
                .font(AppTheme.headlineFont)
                .foregroundStyle(AppTheme.ink)

            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
                ForEach(CharacterPose.allCases) { item in
                    Button {
                        withAnimation(AppTheme.bouncy) { pose = item }
                    } label: {
                        VStack(spacing: 8) {
                            CharacterPortraitView(
                                mood: mood,
                                pose: item,
                                height: 120,
                                isAnimated: pose == item
                            )
                            Text(item.title)
                                .font(AppTheme.headlineFont)
                                .foregroundStyle(AppTheme.ink)
                            Text(item.subtitle)
                                .font(AppTheme.captionFont)
                                .foregroundStyle(AppTheme.inkSoft)
                                .multilineTextAlignment(.center)
                                .lineLimit(2)
                        }
                        .padding(10)
                        .frame(maxWidth: .infinity)
                        .background(
                            RoundedRectangle(cornerRadius: 24, style: .continuous)
                                .fill(pose == item ? mood.softFill : AppTheme.card)
                        )
                    }
                    .buttonStyle(CartoonPressStyle())
                }
            }
        }
    }
}
