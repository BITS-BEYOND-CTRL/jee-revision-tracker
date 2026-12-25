# Contributing

Thanks for helping JEE students! Contributions welcome — bug fixes, formula corrections, syllabus updates, accessibility, docs.

## Quick start
```bash
git clone https://github.com/BITS-BEYOND-CTRL/jee-revision-tracker.git
cd jee-revision-tracker
python3 -m http.server 8000
# open http://localhost:8000
```
No build step, no dependencies, no API key needed. Vanilla HTML/CSS/JS.

## Guidelines
- Keep it private-by-default: no analytics, trackers, accounts, or uploading user progress.
- Preserve existing `localStorage` keys / backup format, or add a migration — students' data must never break.
- Don't copy PYQ question content, coaching material, or copyrighted text. Original summaries only.
- Test on a phone-sized viewport (390px) and desktop; check dark mode + reduced motion.
- Small, focused PRs. Describe what changed and how you tested it.
- Formula/syllabus fixes: cite the source (NCERT / official NTA syllabus) in the PR.

## Issues
Found a wrong formula or bug? Open an issue with subject, chapter, and what you expected. Feature ideas welcome too.

## Licence
By contributing you agree your work is MIT-licensed (see LICENSE).
