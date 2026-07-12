# IronLog

A local-first workout tracking app for Android. No account, no subscription, no cloud.

## What it does

IronLog is a set-logging app. You open it, pick an exercise, and log weight and reps. The rest timer starts automatically when you complete a set. Previous session weights are prefilled so you don't retype from scratch. Volume is tracked per session and shown on the dashboard as a weekly total against your rolling average.

The exercise library covers common lifts with filtering by muscle group. Workouts are stored in a local SQLite database. You can export everything to CSV from the profile screen in one tap — the file goes straight to your phone's share sheet.

## Download

**[Download IronLog v1.0.2-demo APK](https://github.com/khadyot/ironlog/releases/download/v1.0.2-demo/app-release.apk)**

Requires Android. Side-load by enabling "Install from unknown sources" in your device settings.

## Tech stack

- React Native with Expo Router
- Drizzle ORM + expo-sqlite (local SQLite, no remote DB)
- NativeWind for styling

## Run locally

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` to open on an Android emulator. For a release build, use `eas build` with the included `eas.json`.

## Privacy

All data is stored locally in a SQLite database on your device. Nothing is transmitted to any server. No analytics, no crash reporting, no third-party SDKs that make network requests. Deleting the app removes all data. No account is required at any point.

## License

MIT
