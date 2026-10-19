import SwiftUI

struct HomeView: View {
    @EnvironmentObject private var store: DiaryStore
    var onWrite: () -> Void
    var onOpen: (DiaryEntry) -> Void

    @State private var query = ""
    @State private var filterMood: Mood?
    @State private var filterTag: DiaryTag?
    @State private var favoritesOnly = false
    @State private var showFilters = false

    private var filtered: [DiaryEntry] {
        store.filtered(
            query: query,
            mood: filterMood,
            tag: filterTag,
            favoritesOnly: favoritesOnly
        )
    }

    var body: some View {
        VStack(spacing: 0) {
            header
                .padding(.horizontal, 22)
                .padding(.top, 8)
                .padding(.bottom, 10)

            searchBar
                .padding(.horizontal, 22)
                .padding(.bottom, 8)

            if showFilters {
                filterBar
                    .padding(.horizontal, 22)
                    .padding(.bottom, 8)
                    .transition(.opacity)
            }

            if filtered.isEmpty {
                Spacer()
                if store.entries.isEmpty {
                    EmptyStateView(onWrite: onWrite)
                } else {
                    VStack(spacing: 10) {
                        Text("No matches")
                            .font(AppTheme.headlineFont)
                            .foregroundStyle(AppTheme.ink)
                        Text("Clear the search or filters.")
                            .font(AppTheme.captionFont)
                            .foregroundStyle(AppTheme.inkSoft)
                    }
                }
                Spacer()
            } else {
                ScrollView(showsIndicators: false) {
                    LazyVStack(spacing: 12) {
                        if store.currentStreak > 0 || !store.entries.isEmpty {
                            Text("\(store.entries.count) pages · streak \(store.currentStreak)")
                                .font(AppTheme.captionFont)
                                .foregroundStyle(AppTheme.inkSoft)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(.horizontal, 22)
                        }

                        ForEach(filtered) { entry in
                            Button {
                                onOpen(entry)
                            } label: {
                                DiaryCardView(entry: entry)
                            }
                            .buttonStyle(CartoonPressStyle())
                            .padding(.horizontal, 22)
                            .contextMenu {
                                Button {
                                    store.toggleFavorite(entry)
                                } label: {
                                    Label(entry.isFavorite ? "Unstar" : "Star", systemImage: entry.isFavorite ? "star.slash" : "star")
                                }
                                Button(role: .destructive) {
                                    withAnimation(AppTheme.gentle) {
                                        store.delete(entry)
                                    }
                                } label: {
                                    Label("Delete", systemImage: "trash")
                                }
                            }
                        }
                    }
                    .padding(.bottom, TabBarLayout.contentBottomPadding + 56)
                    .padding(.top, 4)
                }
            }
        }
        .overlay(alignment: .bottomTrailing) {
            writeFAB
                .padding(.trailing, 22)
                .padding(.bottom, TabBarLayout.fabBottomPadding)
        }
        .toolbar(.hidden, for: .navigationBar)
    }

    private var header: some View {
        HStack(alignment: .firstTextBaseline) {
            VStack(alignment: .leading, spacing: 4) {
                Text(greeting)
                    .font(AppTheme.captionFont)
                    .foregroundStyle(AppTheme.inkSoft)
                Text("SoftDiary")
                    .font(.system(size: 28, weight: .semibold, design: .serif))
                    .foregroundStyle(AppTheme.ink)
            }

            Spacer()

            Button(action: onWrite) {
                Text("Write")
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundStyle(Color(hex: 0xF7F3EB))
                    .padding(.horizontal, 14)
                    .padding(.vertical, 9)
                    .background(
                        RoundedRectangle(cornerRadius: AppTheme.chipRadius, style: .continuous)
                            .fill(AppTheme.ink)
                    )
            }
            .buttonStyle(CartoonPressStyle())
        }
    }

    private var searchBar: some View {
        HStack(spacing: 10) {
            Image(systemName: "magnifyingglass")
                .foregroundStyle(AppTheme.inkSoft)
            TextField("Search pages", text: $query)
                .font(AppTheme.bodyFont)
            Button {
                withAnimation(AppTheme.softSpring) {
                    showFilters.toggle()
                }
            } label: {
                Text(showFilters ? "Hide" : "Filter")
                    .font(AppTheme.captionFont.weight(.medium))
                    .foregroundStyle(AppTheme.inkSoft)
            }
        }
        .padding(12)
        .background(
            RoundedRectangle(cornerRadius: AppTheme.chipRadius, style: .continuous)
                .fill(AppTheme.card)
                .overlay(
                    RoundedRectangle(cornerRadius: AppTheme.chipRadius, style: .continuous)
                        .stroke(AppTheme.ink.opacity(0.08), lineWidth: 1)
                )
        )
    }

    private var filterBar: some View {
        VStack(alignment: .leading, spacing: 10) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    filterChip("All", active: filterMood == nil) { filterMood = nil }
                    ForEach(Mood.allCases) { mood in
                        filterChip(mood.title, active: filterMood == mood) { filterMood = mood }
                    }
                }
            }
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    filterChip("Any tag", active: filterTag == nil) { filterTag = nil }
                    ForEach(DiaryTag.allCases) { tag in
                        filterChip(tag.title, active: filterTag == tag) { filterTag = tag }
                    }
                    filterChip(favoritesOnly ? "Starred ✓" : "Starred", active: favoritesOnly) {
                        favoritesOnly.toggle()
                    }
                }
            }
        }
    }

    private func filterChip(_ title: String, active: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(AppTheme.captionFont)
                .foregroundStyle(active ? AppTheme.ink : AppTheme.inkSoft)
                .padding(.horizontal, 10)
                .padding(.vertical, 7)
                .background(
                    RoundedRectangle(cornerRadius: AppTheme.chipRadius, style: .continuous)
                        .fill(active ? AppTheme.butter.opacity(0.7) : AppTheme.card)
                )
                .overlay(
                    RoundedRectangle(cornerRadius: AppTheme.chipRadius, style: .continuous)
                        .stroke(AppTheme.ink.opacity(active ? 0.18 : 0.08), lineWidth: 1)
                )
        }
        .buttonStyle(.plain)
    }

    private var writeFAB: some View {
        Button(action: onWrite) {
            Image(systemName: "plus")
                .font(.system(size: 20, weight: .semibold))
                .foregroundStyle(Color(hex: 0xF7F3EB))
                .frame(width: 54, height: 54)
                .background(
                    RoundedRectangle(cornerRadius: 14, style: .continuous)
                        .fill(AppTheme.ink)
                )
                .shadow(color: Color.black.opacity(0.12), radius: 8, y: 3)
        }
        .buttonStyle(CartoonPressStyle())
        .accessibilityLabel("Write page")
    }

    private var greeting: String {
        let hour = Calendar.current.component(.hour, from: Date())
        switch hour {
        case 5..<11: return "Morning"
        case 11..<17: return "Hello"
        case 17..<22: return "Evening"
        default: return "Late"
        }
    }
}
