import Foundation

enum LegalDocument: String, Identifiable {
    case userAgreement
    case privacyPolicy

    var id: String { rawValue }

    var title: String {
        switch self {
        case .userAgreement: return "Terms of Use"
        case .privacyPolicy: return "Privacy Policy"
        }
    }

    var content: String {
        switch self {
        case .userAgreement: return Self.userAgreementText
        case .privacyPolicy: return Self.privacyPolicyText
        }
    }

    private static let userAgreementText = """
    SoftDiary Terms of Use

    SoftDiary is a personal notebook app. By using it, you agree to these terms.

    1. What the app does
    SoftDiary lets you write short notes on your iPhone, optionally with a small face drawing, doodles, photos, or voice clips. Notes are stored on your device.

    2. No account
    You do not need to create an account. There is no cloud login in this version.

    3. Your content
    Text, doodles, photos, and recordings you add belong to you. SoftDiary only keeps them locally so the app can show them back to you.

    4. Reasonable use
    Use the app lawfully. Do not use it for illegal activity.

    5. Limits
    The app is provided as-is. We are not responsible for data loss from device failure, uninstall, or similar events. Back up anything important yourself (export is available in Settings).

    6. Changes
    These terms may change. Updated text will appear in the app. If you disagree, stop using SoftDiary.

    7. Law
    These terms are governed by applicable law in your place of residence and, where relevant, the laws of the People’s Republic of China, except where mandatory consumer rules say otherwise.

    Contact: use the developer contact on the App Store listing.
    """

    private static let privacyPolicyText = """
    SoftDiary Privacy Policy

    This policy describes what SoftDiary keeps on your device and when it asks for permissions.

    1. What stays on your phone
    SoftDiary stores journal text, tags, mood/face choices, doodles, and any photos or voice clips you add in the app’s local storage. SoftDiary does not require sign-in and does not collect your name, phone number, or ID for an account.

    2. Permissions (only when you use the feature)
    - Camera: take a photo for a note
    - Photo Library: pick a photo for a note
    - Microphone: record a short voice clip
    - Face ID / Touch ID: unlock an optional passcode lock

    You can revoke permissions in iOS Settings. Related features may stop working; the rest of the notebook still works.

    3. No ads / analytics in this version
    This version does not include advertising SDKs or third-party analytics for core journaling. SoftDiary does not sell your notes.

    4. No cloud sync by default
    Notes are not uploaded to SoftDiary servers in this version.

    5. Sharing
    SoftDiary does not share your notes with third parties except where required by law.

    6. Kids
    If you are a minor, use SoftDiary with a parent or guardian’s guidance.

    7. Your controls
    You can edit or delete notes in the app. Uninstalling may erase local data. Export is available in Settings if you want a text backup.

    8. Updates
    If this policy changes, the new text will appear in the app.

    Contact: use the developer contact on the App Store listing.
    """
}
