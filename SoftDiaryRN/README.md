# SoftDiary (React Native)

1:1 Expo / React Native port of the native SoftDiary iOS app.

- Display name: **SoftDiary**
- Bundle ID / package: `com.softdiary.app`
- Icon / brand logo copied from the native asset catalog
- Local-only notebook: pages, calendar, stats, faces, passcode, export

## Run

```bash
cd SoftDiaryRN
npm install
npx expo start
```

Then press `i` for iOS simulator or scan the QR code with Expo Go.

For a device build with the real bundle id:

```bash
npx expo prebuild
npx expo run:ios
```

## Notes

- Privacy consent loads `https://softdiary-support.pages.dev/consent` every cold launch (not persisted), matching native.
- Reject on Android exits the app; on iOS shows “Please close SoftDiary.”
- Portrait / card / tab / splash / lock / gallery layouts are aligned to the SwiftUI geometry and copy; portrait is SVG with the same colors, poses, blink/breathe timing.
