# ISFN 2027 Annual Meeting – participant app

Mobile-friendly program app for the ISFN 2027 Annual Meeting (Eilat, January 10–12, 2027).
Live at **https://isfnmeeting.github.io/isfn2027/** · installable on phones · works offline after the first visit.

## What is where

| Path | What it is |
|---|---|
| `data/program.js` | Program, sessions, talks, titles, abstracts – **generated**, don't edit by hand |
| `data/posters.js` | Posters by day and board – **generated** |
| `data/info.js` | Venue, poster session times, practical info, "Preliminary" label – **edited by hand** |
| `scripts/build_data.py` | Builds the two generated files from the Excel files |
| `index.html`, `app/` | Layout, style and behaviour (no content) |
| `sw.js` | Offline support |

## Updating the program, speakers or posters

1. Fix the Excel files in `..\מושבים\abstracts selection\`:
   - `ISFN2027 agenda with talk times.xlsx` – sessions, halls, chairs, talk order and times
   - `ISFN2027 all abstracts - for KLD <date>.xlsx` – talk and poster titles/abstracts (the newest file is used)
   - `ISFN2027 late posters ... - for KLD <date>.xlsx` – late posters (the newest file is used)
2. Run the build from this folder:
   ```
   C:\Users\sedut\AppData\Local\anaconda3\envs\isfn\python.exe scripts\build_data.py
   ```
   It prints counts and warnings (e.g. a talk with no matching abstract), and stamps a new
   version in `sw.js` so phones pick up the change.
3. Preview locally:
   ```
   C:\Users\sedut\AppData\Local\anaconda3\envs\isfn\python.exe -m http.server 8027 --bind 127.0.0.1
   ```
   then open http://127.0.0.1:8027/ (add `?now=2027-01-11T09:15` to test the "Now" marker).
4. Publish: review the changes (`git diff --stat`), then `git add -A`, `git commit`, `git push`.
   GitHub Pages updates within a minute or two.

## Practical information

Edit `data/info.js`. Anything still unknown stays `"TBD"`. Set `preliminary: false` only when the program is final.

## Privacy

The build writes only public fields: names, workplaces, titles, topics, authors and abstracts.
Emails, phone numbers, judges and internal notes are never written to the site.
