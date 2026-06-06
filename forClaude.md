# ListenCraft Project Context for Claude

This document provides a comprehensive overview of the **ListenCraft** project. Use this context to help the user generate question "skeletons" (JSON data structures) that are compatible with the project's architecture.

## 1. Project Overview
ListenCraft is a mobile and web application built with **Expo (React Native)**. It allows users (teachers/educators) to:
- Create interactive listening tests.
- Attach audio files.
- Export tests as **standalone, interactive HTML files** that can be shared (e.g., via Telegram).
- Students open the HTML file in a browser, take the test, and see their grade immediately (logic is embedded in the HTML).

## 2. Technical Stack
- **Framework:** Expo SDK 54, React Native 0.81, Expo Router.
- **Storage:** Local persistence via `@react-native-async-storage/async-storage`.
- **Export:** Custom HTML generator (`src/utils/htmlGenerator.js`) and question transformer (`src/utils/questionExport.js`).
- **Styling:** React Native Stylesheets (for the app) and Vanilla CSS (for the exported HTML).

## 3. Core Data Structure: The Test Object
A "Test" in ListenCraft is a JSON object with the following structure:

```json
{
  "id": 1717664400000, 
  "title": "IELTS Listening Practice - Section 1",
  "instructions": "Listen to the conversation and answer the questions below.",
  "audioUri": "file://...", 
  "audioName": "section1.mp3",
  "settings": {
    "timer": true,
    "timeLimit": 30
  },
  "questions": []
}
```

## 4. Question Types and Data Models
Every question in the `questions` array must have an `id`, `type`, `text`, and `points`. Additional fields depend on the type.

### A. Multiple Choice (MCQ)
```json
{
  "id": 1,
  "type": "MCQ",
  "text": "Where did the woman lose her bag?",
  "points": "5",
  "options": ["On the bus", "At the library", "In the park", "In the café"],
  "correctIndex": 0
}
```

### B. True/False (T/F)
```json
{
  "id": 2,
  "type": "T/F",
  "text": "The woman lost her bag yesterday.",
  "points": "5",
  "correctValue": true
}
```

### C. Fill in the Blank (Fill)
Used for single-blank questions.
```json
{
  "id": 3,
  "type": "Fill",
  "text": "The bag was a small, ___ leather backpack.",
  "points": "5",
  "correctAnswer": "brown"
}
```

### D. Short Answer (Short)
Similar to Fill, but for longer textual answers.
```json
{
  "id": 4,
  "type": "Short",
  "text": "What was inside the bag?",
  "points": "5",
  "correctAnswer": "A wallet and keys"
}
```

### E. Matching Pairs (Match)
Students must match items from the left to items on the right.
```json
{
  "id": 5,
  "type": "Match",
  "text": "Match the items to their descriptions.",
  "points": "10",
  "pairs": [
    { "left": "Wallet", "right": "Red with stars" },
    { "left": "Keys", "right": "On a silver ring" },
    { "left": "Phone", "right": "Cracked screen" }
  ]
}
```

### F. Ordering / Ranking (Order)
Students must put items in the correct sequence. The `items` array should be provided in the **correct order**.
```json
{
  "id": 6,
  "type": "Order",
  "text": "Put these events in the order they happened.",
  "points": "10",
  "items": [
    "Arrived at the station",
    "Bought a ticket",
    "Boarded the train",
    "Train departed"
  ]
}
```

## 5. Implementation Details
- **Points:** Always a string (e.g., `"5"`), but can be parsed as an integer.
- **IDs:** Typically a timestamp or a simple number.
- **HTML Export:** The app uses `src/utils/questionExport.js` to strip correct answers and generate a hashed answer key for the student version.
- **Responsive:** The UI handles different screen sizes using `src/utils/responsive.js`.

## 6. How to help the user
When the user asks you to generate question "skeletons", you should:
1.  Ask for the content (transcript, audio text, or exercise description).
2.  Generate a JSON array of questions using the models above.
3.  Ensure the format is strictly compatible so the user can copy-paste it into the app or use it for development.
