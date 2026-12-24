# JEE Revision Tracker

A lightweight, private revision tracker for JEE Main preparation. It helps you track Physics, Chemistry and Maths topics, confidence levels, weak areas and mock-test scores.

## Features

- Starter checklist covering major JEE Physics, Chemistry and Maths areas
- Topic status: not started, in progress, revised or weak area
- Confidence rating from 1 to 5 for every topic
- Revision count and last-revised date
- Search and filters by subject and status
- Automatic weak-area list
- Today's focus list, prioritising due revisions, weak areas and unfinished topics
- Spaced-revision due dates based on confidence (1–14 days)
- Subject-wise progress bars for Physics, Chemistry and Maths
- 25, 50 and 90-minute study timer with daily totals and study streak
- Mock-test score history, latest-score change, best score and trend chart
- Light and dark mode
- Countdown to the JEE Main 2027 Session 1 exam window
- JSON backup export and import
- No account, backend or tracking — data stays in your browser's local storage

## Run locally

Open `index.html` in a browser, or serve the folder with any static file server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Tech

- HTML
- CSS
- Vanilla JavaScript
- Browser local storage

## Privacy

Your topics, confidence ratings, mock scores and study sessions are stored only in your own browser. Export a JSON backup before clearing browser data or switching devices.

## Licence

MIT
