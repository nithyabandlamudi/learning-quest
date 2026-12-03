# Learning Quest — Fresher Training Tracker

A progress tracker for the fresher training program (27 Nov 2026 – 22 Jan 2027), designed like a game quest, with separate logins for freshers and their leads.
Built end to end with Claude Code as the Week 1 demo (tracker item **NI-03**).

## Who can sign in

| User | Role | Sees |
|---|---|---|
| Nithya | Fresher (NI) | Own board, can update it |
| Akansha | Fresher (AK) | Own board, can update it |
| Abhinav | Fresher (RA) | Own board, can update it |
| Rithvik | Lead | Team page for Nithya + Akansha, can comment and sign off |
| Ram | Lead | Team page for Abhinav, can comment and sign off |

Usernames are the lowercase first names. Demo passwords are in `data.js` (`DEMO_PASSWORDS`), and the login page has one-click **Quick sign-in** buttons for the demo.

> ⚠️ **Demo mode.** The passwords ship to the browser and all data is saved in the browser's localStorage. This is fine for a demo, but it is **not secure** and data doesn't sync between computers. See "Going live" below.

## Features

**Freshers**
- Own 19 training items from the tracker PDF, with their own due dates (Abhinav's schedule is different)
- Week board, 2 weeks per row, with themed week names, dates, progress and a "You are here" marker
- Click a status pill to cycle Not started → In progress → Done → Blocked; Done sets off confetti and adds XP
- Open a quest to add an evidence link and notes, see the lead's sign-off, and reply to comments
- XP and ranks (🌱 Rookie → 👑 Champion), a progress ring, a next-deadline countdown, and "Needs attention"
- Copy status update: a plain-text progress message for the lead

**Leads**
- Team page: a card for each fresher with progress, overdue items, items waiting for sign-off, current week and next deadline
- "Needs your attention": overdue, blocked and waiting-for-sign-off items across the team. Click one to jump to it
- "Recent comments" across the team
- Open any fresher's board (read-only status), **comment** on any item, and **sign off** items (e.g. the NI-01 setup checklist)
- Copy team summary

**Everyone:** filters (search, status, track), Export / Import of all data as JSON, light and dark mode, and works on phones.

## Tech

Plain HTML, CSS and JavaScript, with no framework and no build step.

| File | What it does |
|---|---|
| `index.html` | Page shell |
| `styles.css` | Theme, layout, dark mode |
| `data.js` | Freshers, leads, the 19 tasks, each fresher's schedule, demo passwords |
| `store.js` | **Data layer**: login, progress, comments, sign-offs (localStorage in demo mode) |
| `app.js` | Screens: login, fresher board, lead team page; all interactions |

## Run locally

Open `index.html` in a browser. Tip: add `?today=2026-12-03` to the URL to pin "today" for a demo.

Demo flow: sign in as a fresher, mark an item Done and comment → Sign out → sign in as their lead → see it under "Needs your attention" → open it → sign off and reply.
To see live updates, open the fresher and the lead in two tabs of the same browser.

## Deploy (AWS Amplify, no Git needed)

1. Zip the **contents** of this folder (`index.html` at the top of the zip).
2. AWS Console → **Amplify** → **Create new app** → **Deploy without Git**.
3. Name the app, drag in the zip, **Save and deploy**, and you get a live URL.

## Going live (real logins + shared data)

Only `store.js` needs to change; the screens don't.
- **Login:** Amazon Cognito user pool with a `lead` group. Replace `login / currentUser / logout`.
- **Data:** DynamoDB table keyed by `personId` + `itemId`, behind API Gateway + Lambda (or AppSync). Replace `get / update / addComment / setSignoff`.
- **Access rules on the server:** freshers can write only their own items; leads can read their team and write only comments and sign-offs.
- Remove `DEMO_PASSWORDS` from `data.js`.
