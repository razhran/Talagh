<div align="center">
  <img src="assets/brand/symbol.png" alt="Talagh logo" width="108" />
  <h1>Talagh | طلاقة</h1>
  <p><strong>Learn beyond memorization.</strong></p>
  <p>A flexible, local-first English vocabulary learning app.</p>
  <img alt="Version 3.0" src="https://img.shields.io/badge/version-3.0-6A35F6" />
  <img alt="Progressive Web App" src="https://img.shields.io/badge/PWA-ready-6A35F6" />
  <img alt="Vanilla JavaScript" src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E" />
  <img alt="MIT License" src="https://img.shields.io/badge/license-MIT-green" />
</div>

## About

**Talagh** (Arabic: طلاقة, meaning *fluency*) is a personal English vocabulary learning project designed to help learners move beyond memorization and express themselves naturally and confidently.

It combines contextual vocabulary, active recall, spaced repetition and flexible learning schedules in a clean, mobile-first experience. Talagh is built for independent learners who want meaningful progress without the pressure of mandatory daily study.

## Features

- **Flexible learning:** Choose daily lessons or an alternating learning and review schedule.
- **Weekly goals:** Set a vocabulary target that fits your routine.
- **Smart streak protection:** Maintain consistency with rules tailored to your learning schedule.
- **Vacation mode:** Take a break from today through Saturday without losing your streak.
- **Personalized onboarding:** Choose your name, preferred schedule and weekly vocabulary goal.
- **Active recall:** Multiple-choice, typing, fill-in-the-blank and listening exercises.
- **Spaced repetition:** Review vocabulary at expanding intervals, with extra attention to weaker words.
- **Vocabulary library:** Explore meanings, examples and additional definitions, or add personal words.
- **Quick Review:** Practice previously learned words independently of daily progress.
- **Local-first storage:** No account or backend required; export and restore your learning data.
- **Mobile-first PWA:** Install on supported devices, with light and dark themes and offline access to cached resources.

## Learning modes

| Feature | Daily Learning | Alternating Learning |
| --- | --- | --- |
| Scheduled learning days | Every day | Sunday, Tuesday, Thursday |
| Dedicated review days | — | Monday, Wednesday, Friday (optional) |
| Fixed rest day | — | Saturday |
| Lesson target | 3–10 words | 6–10 words |
| Weekly planned goal | 21–70 words | 18–30 words |
| Streak protection | 3 weekly skip credits | Automatic on review and rest days |

Daily Learning skip credits renew every Sunday and may be consumed automatically for missed days. In Alternating Learning, missing a required learning day breaks the streak; optional review and rest days protect it. Protected days do not increase the streak unless a qualifying activity is completed.

Vacation mode protects the streak until the end of Saturday, without retroactively covering earlier missed days. Learning modes can be changed without waiting for a new week, subject to active lesson or quiz safeguards.

Weekly targets represent planned vocabulary practice, not a guarantee that every word is new or mastered.

## Getting started

No package installation, build step or API key is required.

1. Clone or download this repository.
2. Open a terminal in the project directory.
3. Start a local HTTP server:

```bash
python -m http.server 8000
```

4. Open `http://localhost:8000` in your browser.

For GitHub Pages, publish the repository root from **Settings → Pages**. Use HTTPS or localhost for service worker and PWA functionality. Opening `index.html` directly through `file://` is not recommended.

## Technology

| Technology | Role |
| --- | --- |
| HTML5 / CSS3 | Responsive interface and visual identity |
| Vanilla JavaScript (ES modules) | Application logic and learning engine |
| IndexedDB | Local vocabulary, progress and settings |
| Service Worker / Web App Manifest | Installation and offline caching |
| Web Speech API | Vocabulary pronunciation |

## Project structure

```text
Talagh/
├── index.html
├── manifest.webmanifest
├── sw.js
├── assets/              # Interface styles, icons and brand assets
├── data/                # Built-in vocabulary and supporting data
├── js/
│   ├── app.js           # UI, learning flows and settings
│   ├── engine.js        # Learning, review and streak logic
│   └── db.js            # IndexedDB persistence
├── tests/               # Automated regression tests
├── BRAND-GUIDE.md
├── README.md
└── LICENSE
```

## Testing

With Node.js installed, run the automated tests from the project root:

```bash
node --test tests/*.mjs
```

## Privacy & data

Learning history, preferences and personal vocabulary are stored locally in the browser. Talagh does not require registration or a cloud database. Clearing site data or switching browsers or devices may remove or separate your progress; regular backup exports are recommended.

Third-party icon resources may require an internet connection, and speech synthesis availability depends on the browser and operating system. Offline functionality depends on successful caching.

## Contributing

Contributions are welcome. Open an issue for bugs or suggestions, or submit a pull request with a clear description of your changes. Please preserve existing learning data, maintain compatibility with backups and keep the interface accessible and mobile-friendly.

## Credits & acknowledgements

**Created, designed and maintained by Raed AlZahrani.**

OpenAI ChatGPT assisted with planning, implementation and documentation. Google Gemini assisted with visual identity development. Flaticon UIcons are third-party resources and remain subject to their respective license terms.

## License

The original project source code is made available under the [MIT License](LICENSE). Third-party assets remain subject to their respective licenses. The Talagh name, logo and original brand artwork are excluded from the MIT license; reuse of those brand assets requires permission from their rights holder.

**Copyright © 2026 Raed AlZahrani.**

For questions, feedback or brand usage inquiries: [Rudyzhrani@gmail.com](mailto:Rudyzhrani@gmail.com)

---
<div align="center">
  <strong>Talagh · طلاقة</strong><br />
  <sub>Learn consistently, not necessarily daily.</sub>
</div>
