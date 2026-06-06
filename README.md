# ListenCraft_2

Mobile and web app for building **listening tests** with audio, multiple question types, and **standalone HTML export** for students.

## Features

- Create tests with MCQ, True/False, Fill-in-the-blank, Short answer, Matching, and Ordering
- Attach audio (MP3, WAV, M4A, etc.) and preview in the app
- Export a **self-contained HTML** file (audio embedded when possible)
- Local storage — no account required
- Works on **Android**, **iOS**, and **Web** (Expo)

## Requirements

- Node.js 18+
- npm
- [Expo Go](https://expo.dev/go) on your phone (for quick testing), or Android Studio / Xcode for native builds

## Quick start

```bash
npm install
npm run start:clear
```

Then scan the QR code with Expo Go (Android/iOS) or press `w` for web.

**Important:** After code updates, always use `npm run start:clear` (not plain `npm start` without `-c` once) so your phone loads the latest bundle. In Expo Go: shake device → **Reload**.

Verify HTML export hides answers:

```bash
npm run verify:export
```

Both lines must show `PASS`.

### Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run android` | Open on Android emulator/device |
| `npm run ios` | Open on iOS simulator (macOS only) |
| `npm run web` | Run in browser |
| `npm run build:web` | Production web build → `dist/` |
| `npm run doctor` | Check Expo project health |

## Project structure

```
app/
  index.js          # Home — list of tests
  builder/[id].js   # Test editor & preview
  _layout.js        # Navigation & theme
src/utils/
  storage.js        # AsyncStorage persistence
  htmlGenerator.js  # Interactive HTML test output
  exportTest.js     # Export & share flow
```

## Exporting tests

1. Open a test in the builder.
2. Tap **Export Test** (or share from the home menu).
3. Share the `.html` file via Telegram, email, or any app.
4. Students open the HTML in a browser — grading and timer work offline.

## Production builds

- **Web:** `npm run build:web` → deploy the `dist/` folder (Vercel, Netlify, etc.)
- **Mobile:** use [EAS Build](https://docs.expo.dev/build/introduction/):

```bash
npx eas-cli build --platform android
npx eas-cli build --platform ios
```

## Tech stack

- Expo SDK 54 · React Native 0.81 · Expo Router 6
- AsyncStorage, expo-av, expo-document-picker, expo-sharing

## License

Private project.
