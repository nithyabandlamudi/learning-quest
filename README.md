# Learning Quest — Training Tracker

A personal progress dashboard for the 8-week fresher training program (27 Nov 2026 – 22 Jan 2027), designed like a game quest.
Built end to end with Claude Code as the Week 1 demo (tracker item **NI-03**).

## Features

- **Quest theme:** every task is a "quest" worth XP (Setup 50, Course 100, Cert 150, Showcase 150, Demo 200, Final 300). Earning XP moves you up the ranks: 🌱 Rookie → 🧪 Apprentice → 🔧 Builder → ⚡ Engineer → 👑 Champion
- **Hero banner:** progress ring, rank and XP bar, days to the Grand Finale
- **Week board, 2 weeks per row:** each week is a colored card with a themed name (Base Camp, Build with AI, Cloud Certified…), dates, its own progress bar and XP. The current week has a "You are here" ribbon; a finished week is marked "Cleared"
- **Click a status pill** to cycle Not started → In progress → Done → Blocked. Marking something Done sets off confetti 🎉, and clearing a whole week sets off a bigger burst
- **Click a quest** to open it: evidence needed, stretch goal, status, evidence link and notes
- **Summary cards:** a countdown to the next deadline, "Needs attention" (overdue, blocked, in progress) and per-track progress. Click any item to jump to it
- **Filters:** search, status buttons, colored track chips (click a track in the Tracks card to show only that track)
- **Copy status update:** one click builds a plain-text progress update for the lead
- **Export / Import:** back up progress as JSON or move it to another browser
- Works on desktop and phone, light and dark mode, and respects "reduce motion"

## Tech

Plain HTML, CSS and JavaScript, with no framework and no build step.

| File | What it does |
|---|---|
| `index.html` | Page layout |
| `styles.css` | Styling, responsive layout, dark mode |
| `data.js` | The 19 training items (from the tracker PDF) |
| `app.js` | Rendering, filters, status updates, saving, export / import |

Progress is saved in the browser's `localStorage`.

## Run locally

Open `index.html` in any browser. That's it.

Demo tip: add `?today=2026-12-03` to the URL to pin "today" to a specific date.

## Deploy (AWS Amplify, no Git needed)

1. Zip the **contents** of this folder (so `index.html` is at the top of the zip).
2. AWS Console → **Amplify** → **Create new app** → **Deploy without Git**.
3. Name the app, drag in the zip, **Save and deploy**.
4. Amplify gives you a live URL like `https://main.xxxxx.amplifyapp.com`.

To redeploy, upload a new zip to the same app.

## Roadmap (stretch)

- Login with Amazon Cognito (Amplify Auth)
- Save progress per user in DynamoDB instead of the browser
- Lead view: see all freshers' progress
