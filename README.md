# Ryuu Typing Speed Test

A modern, MonkeyType-inspired typing speed test web app built with React, TypeScript, Firebase, and Tailwind CSS.

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://reactjs.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![Stars](https://img.shields.io/github/stars/yourusername/ryuu-typing-speed?style=social)](https://github.com/ffmly/typing-test)

---

## 🚀 Live Demo
> [Try it online!](https://typingryuu.vercel.app/) <!-- Replace with your deployed link -->

---

## Features Table
| Feature         | Details                                                                 |
|----------------|-------------------------------------------------------------------------|
| Leaderboard    | All-time, per mode, medals for top 3, auto-updating                     |
| Profile        | Edit username, see best results                                         |
| User Search    | Search users, view stats and leaderboard rank                           |
| Themes         | 15+ beautiful dark & light themes, instant switching                    |
| Typing         | Raw input, character-by-character accuracy, smooth caret, MonkeyType feel|
| Responsive     | Works on desktop and mobile                                             |
| Auth           | Secure login/signup with Firebase                                       |
| Realtime       | Leaderboard and profile update instantly                                |

---

## Theme Gallery
> _Preview some of the available themes below!_

<!-- Add screenshots for each theme here -->

- Dracula
- Nord
- One Dark
- Gruvbox Dark
- Gruvbox Light
- Catppuccin Mocha
- Catppuccin Latte
- Material Ocean
- Tokyo Night
- True Black
- ...and more!

---

## Keyboard Shortcuts
- **Tab**: Move between input fields (standard)
- **Enter**: Submit forms (login, signup, search)
- _More coming soon!_

---

## FAQ
**Q: Can I use this on mobile?**  
A: Yes! The UI is fully responsive.

**Q: How do I add my own theme?**  
A: Add a new `.theme-<name>` block in `src/index.css` and add it to the theme list in `SettingsPanel.tsx`.

**Q: Is this open source?**  
A: Yes! MIT licensed. Contributions are welcome.

---

## Planned Features / Roadmap
- [ ] Custom test lengths (15s, 120s, etc.)
- [ ] More detailed stats (consistency, raw, etc.)
- [ ] Social sharing of results
- [ ] Animated caret and sound effects
- [ ] More keyboard shortcuts
- [ ] Improved mobile UX
- [ ] ...suggest more!

---

## Getting Started

1. **Clone the repo:**
   ```bash
   git clone https://github.com/ffmly/unibyte-typing.git
   cd unibyte-typing
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure Environment Variables:**
   - Create a `.env` file in the project root (see `.env.example`):
     ```env
     VITE_FIREBASE_API_KEY=your_api_key
     VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
     VITE_FIREBASE_PROJECT_ID=your_project
     VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
     VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
     VITE_FIREBASE_APP_ID=your_app_id
     VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
     ```
4. **Run locally:**
   ```bash
   npm run dev
   ```

---

## 🧹 Leaderboard Management Tools

CLI tools to view, backup, clear, and restore leaderboard scores in Firebase Firestore:

### 1. Preview Scores (Dry Run)
Inspect which scores exist without deleting anything:
```bash
npm run clear-leaderboard:dry-run
```

### 2. Clear Leaderboard
Safely wipe the scores collection (automatically creates a JSON backup in `backups/` first and asks for confirmation):
```bash
npm run clear-leaderboard
```
- **Skip confirmation prompt:**
  ```bash
  npm run clear-leaderboard:force
  ```
- **Filter by username:**
  ```bash
  node scripts/clear-leaderboard.js --user <username>
  ```
- **Filter by mode (e.g., 120s):**
  ```bash
  node scripts/clear-leaderboard.js --mode 120
  ```
- **Also delete user profiles:**
  ```bash
  node scripts/clear-leaderboard.js --include-profiles
  ```

### 3. Restore Leaderboard
Restore scores from any previous backup file:
```bash
npm run restore-leaderboard -- backups/<backup-filename>.json
```

---

## Theme Switching
- Open the settings (gear icon in the top bar)
- Choose from 15+ themes (Dracula, Nord, One Dark, Gruvbox, Catppuccin, Tokyo Night, True Black, and more)
- Theme switching is instant and works everywhere

---

## Contributing
Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

## Credits & Inspiration
- Inspired by [MonkeyType](https://monkeytype.com/)
- Color palettes from [Dracula](https://draculatheme.com/), [Nord](https://www.nordtheme.com/), [Catppuccin](https://catppuccin.com/), [Gruvbox](https://github.com/morhetz/gruvbox), [Tokyo Night](https://github.com/enkia/tokyo-night-vscode-theme), and more
- Icons by [Heroicons](https://heroicons.com/)

---

## Contact / Support
For any issues, contact me on [Instagram](https://instagram.com/ffm.ly) or open a GitHub issue.

---

## License
MIT
