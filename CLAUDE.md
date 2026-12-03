# job-postings: instructions for Claude

A tracker for the user's job postings, live at https://reservetempo.github.io/job-postings/ (repo `reservetempo/job-postings`, GitHub Pages from `main`, plain static files, no build).

| File | Role |
|---|---|
| `jobs.js` | The postings (`JOBS`) and the date of the last update (`JOBS_UPDATED`). Claude adds postings here. |
| `app.js` | Tabs by status, search, sort, notes, follow-up reminder (7 days after Applied), the night-shift and low-pay filter, add by hand, backup and restore |
| `style.css`, `index.html` | Layout, phone first, light and dark |

**The repo is public.** The user's statuses, notes and hand-added postings stay in their browser's localStorage. Never put them in the repo, and never put the user's name, email address, Gmail links or the alert emails' own links in it (those are personal tracking links).

## What the page hides

The user doesn't want night shifts or pay under $30 an hour (2026-12-03). The page hides, by default, every alert posting still at status New that has `nightShift: true` or whose pay starts under `MIN_HOURLY` ($30/h, with a yearly salary divided by 2080 h). A posting with no pay listed stays in view. A line above the list counts the hidden ones and has a "Show them" toggle. Once the user gives a posting a status, or adds one by hand, it is never hidden. Keep low-pay and night-shift postings in `jobs.js` anyway: the filter is the page's job.

## Adding postings from the job alerts

The postings come from job alert emails in the user's job-search Gmail account, read with the Gmail connector.

1. Search for alerts newer than `JOBS_UPDATED`, for example `from:jobalert.indeed.com after:2026/12/03`. Read each one with `get_thread`.
2. For each posting, add an entry to `jobs.js` unless one with the same company, title and city is already there. Leave existing entries alone.
   - `id`: kebab-case `company-title-city`. Never change an id later: the user's statuses are keyed on it.
   - `title`, `company`, `location`: as the alert gives them.
   - `pay`: `{min, max, per}`. "From $X an hour" gives `max: null`; one rate "$X an hour" gives `max` equal to `min`; no pay gives `pay: null`.
   - `posted`: the alert's date minus "N days ago" ("Just posted" is the alert's date). `seen`: the alert's date.
   - `easyApply`, `responsive`: from "Easily apply" and "Responsive employer".
   - `summary`: one sentence of facts from the snippet, in your own words (shift, requirements, where). Don't copy the snippet.
   - `search` (optional): shorter words for the "Find on Indeed" search, when title + company is long.
   - `nightShift: true` when the title or snippet mentions night work (nuit, night, a day/night rotation, "jour, nuit, rotation"). Evening shifts (soir) are not night shifts.
   - Skip a posting that is plainly another trade (a pharmacy technician, say), and say so in the report.
3. Set `JOBS_UPDATED` to today and run `node --check jobs.js`.
4. Preview it at phone width, then commit and push in this folder and check the live page.
