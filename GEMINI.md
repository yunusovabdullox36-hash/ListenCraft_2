# ListenCraft Project - Project Instructions

Welcome to the ListenCraft project. This application is designed to help users create interactive listening exercises (listening crafts) that can be shared as standalone HTML files.

## Project Vision
ListenCraft allows educators and learners to:
1. Build listening tests with various question types (MCQ, T/F, Fill-in-the-blanks, Matching, Ordering).
2. Attach audio materials.
3. Generate a beautiful, responsive, and self-contained HTML file for the test.
4. Share these tests via Telegram.
5. Grade students' performance.

## Core Mandates
- **Responsive Design:** The app must be fully responsive, working seamlessly on both mobile (Android/iOS) and desktop (Web).
- **No Bot Logic:** All Telegram-bot related logic is strictly forbidden. Communication with Telegram should be via sharing or deep links.
- **Local Storage:** Use `@react-native-async-storage/async-storage` for local data persistence.
- **Visual Excellence:** Use `expo-linear-gradient` and modern CSS/styling for a polished look.

## Architecture
- **Framework:** Expo (React Native) with Expo Router.
- **Styling:** React Native Stylesheets (standard) with a focus on flexbox for responsiveness.
- **Storage:** `src/utils/storage.js` manages local test data.
- **HTML Engine:** `src/utils/htmlGenerator.js` generates the final interactive test.

## Development Tasks
Task tracking is managed via sub-agent reports:
- [x] [UI & UX Enhancement](./docs/TASK_UI.md)
- [x] [Listening Builder Logic](./docs/TASK_BUILDER.md)
- [x] [Sharing & Export](./docs/TASK_EXPORT.md)
- [x] [Deployment & Infrastructure](./docs/TASK_DEPLOY.md)

