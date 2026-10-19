import SwiftUI

struct DiaryCardView: View {
    let entry: DiaryEntry
    var appearDelay: Double = 0

    private static let dateFormatter: DateFormatter = {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US")
        formatter.dateFormat = "MMM d · EEE"
        return formatter
    }()

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            CharacterPortraitView(
                mood: entry.mood,
                pose: entry.pose,
                height: 96,
                showPlatform: false,
                isAnimated: false
            )
            .frame(width: 78, height: 104)

            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 6) {
                    Text(Self.dateFormatter.string(from: entry.date))
                        .font(AppTheme.captionFont)
                        .foregroundStyle(AppTheme.inkSoft)
                    Spacer()
                    if entry.isFavorite {
                        Image(systemName: "star.fill")
                            .font(.system(size: 11))
                            .foregroundStyle(AppTheme.accent)
                    }
                    Text(entry.mood.title)
                        .font(.system(size: 11, weight: .medium))
                        .foregroundStyle(entry.mood.accent)
                }

                Text(entry.displayTitle)
                    .font(AppTheme.headlineFont)
                    .foregroundStyle(AppTheme.ink)
                    .lineLimit(1)

                Text(entry.previewText)
                    .font(AppTheme.bodyFont)
                    .foregroundStyle(AppTheme.inkSoft)
                    .lineLimit(2)

                HStack(spacing: 8) {
                    ForEach(entry.tags.prefix(2)) { tag in
                        Text(tag.title)
                            .font(.system(size: 10, weight: .medium))
                            .foregroundStyle(AppTheme.inkSoft)
                    }
                    if entry.hasPhotos {
                        Text("photo")
                            .font(.system(size: 10, weight: .medium))
                            .foregroundStyle(AppTheme.inkSoft)
                    }
                    if entry.hasAudio {
                        Text("audio")
                            .font(.system(size: 10, weight: .medium))
                            .foregroundStyle(AppTheme.inkSoft)
                    }
                    if entry.hasSketch {
                        Text("doodle")
                            .font(.system(size: 10, weight: .medium))
                            .foregroundStyle(AppTheme.inkSoft)
                    }
                }
            }
        }
        .padding(14)
        .background(
            RoundedRectangle(cornerRadius: AppTheme.cardRadius, style: .continuous)
                .fill(AppTheme.card)
        )
        .overlay(alignment: .leading) {
            RoundedRectangle(cornerRadius: 1)
                .fill(entry.mood.accent.opacity(0.55))
                .frame(width: 3)
                .padding(.vertical, 12)
                .padding(.leading, 4)
        }
        .overlay(
            RoundedRectangle(cornerRadius: AppTheme.cardRadius, style: .continuous)
                .stroke(AppTheme.ink.opacity(0.08), lineWidth: 1)
        )
    }
}
