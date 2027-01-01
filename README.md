# 🪼 JellyCode C Studio

**A VS Code-inspired C compiler and IDE with a jellyfish theme — built to run 100% offline, on phone and laptop.**

![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF)
![Platform](https://img.shields.io/badge/platform-Web%20%7C%20Android-blue)
![Offline](https://img.shields.io/badge/offline-100%25-success)
![License](https://img.shields.io/badge/license-MIT-green)

JellyCode C Studio lets students write, run, and practice C programs anywhere —
no internet, no installation, no PC required. It ships as a single self-contained
HTML file for the web and as a native Android app that embeds the exact same IDE.

> Built while preparing for a Structured Programming retake — because the best
> way to learn C is to build your own tools for it. 💪

---

## ✨ Features

- **VS Code-style workspace** — Explorer sidebar, editor tabs, line numbers,
  status bar, and a bottom OUTPUT / INPUT / PROBLEMS panel
- **Jellyfish theme** — deep-sea gradient, glowing animated jellyfish, and full
  syntax highlighting (keywords, types, strings, numbers, functions, comments)
- **Built-in C interpreter** — written from scratch in JavaScript, zero external
  libraries, zero CDN requests, so it truly works offline
- **Student-friendly errors** — problems panel shows the line number and a
  simple explanation; clicking a problem jumps to that line
- **Syllabus practice tracker** — Mid + Final syllabus combined with the
  Anisul Islam C playlist (topics tagged with exam marks / playlist number,
  done-checkboxes and a progress bar), 22 ready examples
- **Phone-first shortcuts** — sticky Ctrl key (tap Ctrl, then tap S/F/Z…),
  direct 💾 🔍 // buttons, pinch-to-zoom editor, ⛶ focus/full-code mode
- **☁️ Drive backup** — export all files + syllabus progress as one dated
  backup file, then upload it to your Drive folder (manual upload, restore
  supported)
- **Mobile-first editing** — symbol keyboard row (`{ } ( ) ; " #` …), big Run
  button, auto-save to local storage
- **Editor essentials** — multiple files, find & replace, auto-close brackets,
  format code, font size control, download/import `.c` files, minimap

## 🧠 Supported C

`int / float / double / char / long / unsigned`, 1D & 2D arrays, strings,
`if-else`, `switch`, `for / while / do-while`, functions & recursion, pointers
(`&`, `*`, arithmetic, pass-by-reference), `struct` / `typedef` / `enum`,
`printf` formatting (`%d %f %.2f %c %s %x …`), `scanf`, string library
(`strlen`, `strcpy`, `strcat`, `strcmp`), math (`sqrt`, `pow`, `abs`),
`rand / srand`, `malloc / calloc / free`, `#define`, ternary operator, `sizeof`.

The interpreter is covered by **37 automated tests** (`dev/test-interpreter.js`),
and every bundled example is verified to run.

## 🚀 Quick Start

### Web (phone or laptop)
Open [`web/jellycode-c-studio.html`](web/jellycode-c-studio.html) in any browser.
That's it — after downloading the file it works completely offline.

### Android app
Every push builds a debug APK with GitHub Actions:

1. Open the **Actions** tab of this repository
2. Open the latest **Build APK** run
3. Download the **`jellycode-c-debug`** artifact and install `app-debug.apk`

The Android app requests **no INTERNET permission** — offline by design.

## 🛠️ Tech Stack

| Layer | Technology |
| --- | --- |
| IDE & interpreter | Vanilla JavaScript, HTML, CSS (no frameworks) |
| Android shell | Kotlin + WebView (portrait, DOM storage) |
| Build | Gradle 8.7, Android Gradle Plugin 8.5.2, Kotlin 1.9.24, JDK 17 |
| CI | GitHub Actions (APK build + interpreter tests) |

## 📁 Project Structure

```text
.
├── web/                        # Single-file web version
│   └── jellycode-c-studio.html
├── app/                        # Android app (Kotlin WebView shell)
│   └── src/main/assets/        #   └─ same IDE, embedded for offline use
├── dev/                        # IDE + interpreter source and tests
│   ├── c-interpreter.js        #   C interpreter (from scratch)
│   ├── ide-app.js              #   Editor logic
│   ├── ide-template.html       #   UI template / jellyfish theme
│   ├── build-html.py           #   Bundles everything into one HTML file
│   └── test-interpreter.js     #   37 interpreter tests
└── .github/workflows/          # CI: APK build + tests
```

## 🧪 Development

```bash
# Rebuild the single-file HTML after editing dev/ sources
python3 dev/build-html.py

# Run the interpreter test suite
node dev/test-interpreter.js
```

## 📝 Changelog

### v1.2
- 🤏 Pinch-to-zoom editor (two fingers, 10–28px) + Ctrl+wheel on laptop
- ⛶ Focus mode — hide activity bar, sidebar and panel for full-screen code
- 📱 Sticky Ctrl key for phones + direct Save / Find / Comment buttons
- 🎓 Combined Mid + Final syllabus & Anisul Islam playlist tracker with
  progress bar and 8 new examples (operators/CLO1, nested if, math, series,
  2D array, error finding, file handling, advanced C)
- 🗂️ Virtual file handling in the interpreter (`fopen`/`fprintf`/`fgets`/`fclose`)
- ☁️ One-tap backup export for Google Drive + restore from backup file

## 📝 Changelog

- **v1.2.1** — Undo/Redo buttons (↩/↪) with per-file history, Ctrl+Z / Ctrl+Y
- **v1.2** — Pinch zoom, focus mode, sticky-Ctrl phone shortcuts, combined
  Mid/Final + Anisul Islam syllabus tracker (22 examples), Drive backup export,
  virtual file handling in the interpreter
- **v1.0** — First release: jellyfish-themed offline C IDE for web + Android

## 🗺️ Roadmap

- [x] Syllabus practice tracker with progress
- [ ] Step-by-step execution visualizer
- [ ] Export output / share code as image
- [ ] Signed release APK

## 🤝 Contributing

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License

Released under the [MIT License](LICENSE).

---

### 🇧🇩 বাংলায় সংক্ষেপে

এটা নিজের বানানো VS Code-স্টাইল C কম্পাইলার — জেলিফিশ থিম, রঙিন কোড, পুরোপুরি
অফলাইন। ওয়েব ভার্সন ফোন/ল্যাপটপের ব্রাউজারে চলবে, Android অ্যাপ GitHub Actions
থেকে APK ডাউনলোড করে ইনস্টল করা যাবে। Structured Programming প্র্যাকটিসের জন্য
১৪টা ready উদাহরণ ভেতরেই আছে। 🪼
