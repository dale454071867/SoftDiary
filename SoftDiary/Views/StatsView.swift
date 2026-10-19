import SwiftUI

struct StatsView: View {
    @EnvironmentObject private var store: DiaryStore

    private var topMood: Mood {
        store.moodCounts().max(by: { $0.1 < $1.1 })?.0 ?? .sunny
    }

    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(spacing: 20) {
                Text("Tally")
                    .font(AppTheme.titleFont)
                    .foregroundStyle(AppTheme.ink)
                    .frame(maxWidth: .infinity, alignment: .leading)

                heroCard
                streakRow
                moodBars
                favoriteSection
            }
            .padding(20)
            .padding(.bottom, TabBarLayout.contentBottomPadding)
        }
        .toolbar(.hidden, for: .navigationBar)
    }

    private var heroCard: some View {
        HStack(spacing: 12) {
            CharacterPortraitView(
                mood: topMood,
                pose: topMood.recommendedPose,
                height: 160
            )

            VStack(alignment: .leading, spacing: 8) {
                Text("Shows up a lot")
                    .font(AppTheme.captionFont)
                    .foregroundStyle(AppTheme.inkSoft)
                Text(topMood.title)
                    .font(.system(size: 26, weight: .semibold, design: .serif))
                    .foregroundStyle(AppTheme.ink)
                Text("\(store.entries.count) pages")
                    .font(AppTheme.bodyFont)
                    .foregroundStyle(AppTheme.inkSoft)
                Text("\(store.favoriteEntries.count) starred")
                    .font(AppTheme.captionFont)
                    .foregroundStyle(topMood.accent)
            }
            Spacer(minLength: 0)
        }
        .padding(16)
        .background(
            RoundedRectangle(cornerRadius: AppTheme.cardRadius, style: .continuous)
                .fill(AppTheme.card)
        )
        .overlay(
            RoundedRectangle(cornerRadius: AppTheme.cardRadius, style: .continuous)
                .stroke(AppTheme.ink.opacity(0.08), lineWidth: 1)
        )
    }

    private var streakRow: some View {
        HStack(spacing: 12) {
            CharacterPortraitView(mood: .sunny, pose: .cheer, height: 90, isAnimated: true)
            VStack(alignment: .leading, spacing: 4) {
                Text("\(store.currentStreak) days in a row")
                    .font(AppTheme.headlineFont)
                    .foregroundStyle(AppTheme.ink)
                Text(store.currentStreak > 0 ? "Not bad." : "Write today if you feel like it.")
                    .font(AppTheme.captionFont)
                    .foregroundStyle(AppTheme.inkSoft)
            }
            Spacer()
        }
        .padding(14)
        .background(
            RoundedRectangle(cornerRadius: AppTheme.cardRadius, style: .continuous)
                .fill(AppTheme.bubble)
        )
        .overlay(
            RoundedRectangle(cornerRadius: AppTheme.cardRadius, style: .continuous)
                .stroke(AppTheme.ink.opacity(0.08), lineWidth: 1)
        )
    }

    private var moodBars: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Breakdown")
                .font(AppTheme.headlineFont)
                .foregroundStyle(AppTheme.ink)

            let counts = store.moodCounts()
            let maxValue = max(counts.map(\.1).max() ?? 1, 1)

            ForEach(counts, id: \.0) { mood, count in
                HStack(spacing: 10) {
                    CharacterPortraitView(
                        mood: mood,
                        pose: mood.recommendedPose,
                        height: 48,
                        showPlatform: false,
                        isAnimated: false
                    )
                    .frame(width: 40, height: 52)

                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Text(mood.title)
                                .font(AppTheme.captionFont)
                                .foregroundStyle(AppTheme.ink)
                            Spacer()
                            Text("\(count)")
                                .font(AppTheme.captionFont)
                                .foregroundStyle(AppTheme.inkSoft)
                        }
                        GeometryReader { geo in
                            ZStack(alignment: .leading) {
                                Capsule().fill(Color.white.opacity(0.55))
                                Capsule()
                                    .fill(mood.accent)
                                    .frame(width: geo.size.width * CGFloat(count) / CGFloat(maxValue))
                            }
                        }
                        .frame(height: 10)
                    }
                }
            }
        }
        .padding(16)
        .background(
            RoundedRectangle(cornerRadius: AppTheme.cardRadius, style: .continuous)
                .fill(AppTheme.card)
        )
        .overlay(
            RoundedRectangle(cornerRadius: AppTheme.cardRadius, style: .continuous)
                .stroke(AppTheme.ink.opacity(0.08), lineWidth: 1)
        )
    }

    @ViewBuilder
    private var favoriteSection: some View {
        if !store.favoriteEntries.isEmpty {
            VStack(alignment: .leading, spacing: 12) {
                Text("Starred pages")
                    .font(AppTheme.headlineFont)
                    .foregroundStyle(AppTheme.ink)

                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 14) {
                        ForEach(store.favoriteEntries.prefix(8)) { entry in
                            VStack(spacing: 8) {
                                CharacterPortraitView(
                                    mood: entry.mood,
                                    pose: entry.pose,
                                    height: 120,
                                    isAnimated: false
                                )
                                Text(entry.displayTitle)
                                    .font(AppTheme.captionFont)
                                    .foregroundStyle(AppTheme.ink)
                                    .lineLimit(1)
                                    .frame(width: 100)
                            }
                            .padding(10)
                            .background(
                                RoundedRectangle(cornerRadius: AppTheme.cardRadius, style: .continuous)
                                    .fill(entry.mood.softFill)
                            )
                        }
                    }
                }
            }
        }
    }
}
