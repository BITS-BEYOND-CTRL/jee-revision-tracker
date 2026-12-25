# JEE Revision Tracker

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Live demo](https://img.shields.io/badge/live-demo-brightgreen)](https://bits-beyond-ctrl.github.io/jee-revision-tracker/)
[![PWA](https://img.shields.io/badge/PWA-installable-blue)](#run-locally)
[![No sign-up](https://img.shields.io/badge/no_sign--up-private_by_default-purple)](#privacy-and-security)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-orange)](CONTRIBUTING.md)

> 🌐 **Live website:** [https://bits-beyond-ctrl.github.io/jee-revision-tracker/](https://bits-beyond-ctrl.github.io/jee-revision-tracker/) — quick look, no install needed.

Free, private, open-source revision tracker for JEE Main — all 54 syllabus units, spaced revision, mocks, mistake log. No account, progress stays in your browser.

![JEE Revision Tracker preview](https://image.thum.io/get/width/900/https://bits-beyond-ctrl.github.io/jee-revision-tracker/)

⭐ If this helps your JEE prep, star the repo — it helps other students find it.
🐛 Found a wrong formula/bug? [Open an issue](https://github.com/BITS-BEYOND-CTRL/jee-revision-tracker/issues) · 🤝 [Contribute](CONTRIBUTING.md)

A complete, private revision tracker for JEE Main Paper 1 (B.E./B.Tech.), live at
https://bits-beyond-ctrl.github.io/jee-revision-tracker/

It covers all **54 syllabus units**:

- Physics: 20 units, including Experimental Skills
- Chemistry: 20 units across Physical, Inorganic, Organic and Practical Chemistry
- Mathematics: 14 units

## Works on every major platform

Open the same website on **Mac, Windows, Linux, Android, iPhone or iPad** in a
modern browser. The responsive layout adapts to phones, tablets, laptops and
desktops, with touch-friendly controls and safe-area support.

- Chrome/Edge on Android, Windows, Mac or Linux: use **Install app** when offered.
- iPhone/iPad: open in Safari, tap **Share**, then **Add to Home Screen**.
- Progress is stored separately in each browser; use backup export/import to
  move it between devices.

## Features

- Complete unit-wise syllabus with subtopic summaries and suggested priority
- Theory, formulas/facts, PYQ and test-practice checklist for every unit
- Topic status, confidence, notes, PYQ count and revision history
- Spaced-revision due dates based on confidence
- Today's focus list, daily pace estimate and next-7-days revision schedule
- Readiness score and subject-wise progress
- 25, 50 and 90-minute study timer with daily totals and streak
- Mock scores, subject averages, strongest/weakest subject, target gap and trend chart
- Mistake log by subject and error type
- Search, subject/group/status filters and multiple sort options
- Custom topics
- Calm static lo-fi focus room with Rainy Night, Sakura Dawn, Cozy Sunset and Forest Morning scenes
- Interactive lamp, window, vinyl player and cat
- Browser-generated lo-fi chords and rain sound with volume control
- Full-screen focus mode
- Smooth animations with an on/off toggle and reduced-motion support
- Light/dark mode, printable revision sheet and offline support after first visit
- Optional PIN lock for casual-access protection
- Checksum-verified backups and password-encrypted AES-GCM backups
- Safety snapshot before import or reset

## Privacy and security

There is no account, backend, analytics, advertising or third-party resource.
Progress stays in the browser's local storage and is not uploaded by the app.
See [SECURITY.md](SECURITY.md) for the exact protections and limitations,
including the fact that browser local storage is not encrypted at rest.

## Run locally

Serve the folder with any static file server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. Opening `index.html` directly also works
for the main tracker, while offline/PWA features require HTTPS or localhost.

## Tech

- HTML
- CSS
- Vanilla JavaScript
- Browser local storage and Web Crypto
- Service worker for offline use

## Licence

MIT

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the professional release history.


## APEX standard
Part of Nilesh Bugalia's 11-project portfolio. Built in public, versioned, documented, and continuously upgraded.

## AI API key policy (BYOK)

This project contains **no API key of the owner** and makes no paid AI calls on the owner's account. All current AI/ML features run locally in the browser/device. If a future version adds a cloud AI provider, each user must enter **their own API key**, stored only on their own device/browser, never sent to or billed to the owner.
