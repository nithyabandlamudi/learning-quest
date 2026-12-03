# Prompt log

How this app was built with Claude Code (Claude desktop app, Code tab), Thu 3 Dec 2026.

## 1. Planning

> *[uploaded Freshers_Training_Tracker.pdf]* so, I'm a junior software engineer and I'm in training/learning period right now, so let me upload the tracker here and you can help me in organizing and finishing my given tasks on time. I'm in week 1 now and the demo is creating some tracker using Claude, so check it and give me the plan

**Result:** Claude read the PDF, found my rows (NI-01 – NI-19), noticed that Week 1 is due the next day and NI-01 is overdue, and proposed a demo: a learning-progress tracker built on my own tracker data.

> Adjust plan first → *(answered: change timeline/priorities, 10+ hours available, nothing started yet)*

**Result:** an hour-by-hour plan for Thursday and Friday.

## 2. Build

> forget the courses, I'll do it, today let's start and finish building the demo tracker ok?

**What Claude did:**
- Checked the machine: Node.js and Git were not installed, so it chose plain HTML/CSS/JS with no build step. It can be deployed to AWS Amplify by uploading a zip.
- Turned the 19 tracker rows into `data.js`.
- Built the dashboard, focus panel, per-track progress, a week-grouped list with status / evidence link / notes, filters, "copy status update", export / import and reset.
- Ran it in a browser and tested: changing status updates the stats, links are saved, overdue items are flagged, the layout works at phone width.
- Fixed a bug found in testing: the "Showcase" chip showed twice when track and type were the same.

## 3. Redesign

> I want you to change the frontend, be creative, make it into a theme, interactive, colorful. I want the weeks to be side by side not below each other, each row should contain 2 weeks, plan it like that

**What Claude did:**
- Turned the app into a "Learning Quest": XP for each item, ranks, a gradient hero banner with a progress ring.
- Laid out the weeks as colorful cards, 2 per row (1 per row on phones), each with a themed name, dates, a progress bar and a "You are here" marker on the current week.
- Added click-to-cycle status pills, expandable quest cards, confetti on Done, colored track filter chips, and "jump to item" from the summary cards.
- Tested at laptop width, phone width and in dark mode. Fixed 3 issues found in testing: the ribbon overlapped the score, the entrance animation replayed on every click, and the task text showed twice when a quest was opened.

## 4. Next prompts

*(Add each new prompt here as you go: deploying, adding login, making the deck.)*

## What I learned

- Give Claude the real source material (the PDF) instead of describing it. It picked up dates and IDs I would have had to type.
- Ask for a plan first, then build. Change the plan when your situation is different.
- Check what's installed before choosing a tech stack.
- Test in the browser, not just by reading the code. A real bug turned up.
