# Job postings

A page for keeping track of job postings from email job alerts and Québec emploi, goal companies and temporary jobs: mark each one New, Interested, Applied, Interview, Offer, Rejected or Not for me, keep notes, and see which applications are due for a follow-up.

Live: https://reservetempo.github.io/job-postings/

Statuses, notes and postings you add by hand are saved in your browser only (localStorage). They are not in this repo. Use "Download backup" on the page to keep them or move them to another device.

## Run it locally

```
python -m http.server 8000
```

Then open http://localhost:8000/. Opening `index.html` directly also works.

## Files

- `jobs.js`: the postings (Claude adds new ones from the job alerts, see `CLAUDE.md`)
- `companies.js`: the goal companies, employers worth aiming for even when they have no posting open (the "Goal companies" section)
- `temporary.js`: the "Temporary jobs" section, for a stage and a summer job before starting a college program: a timeline and places to look
- `tools/quebec_emploi.py`: lists matching Québec emploi offers from the site's public sitemap and offer pages
- `app.js`: filters, statuses, notes, backup and restore
- `style.css`, `index.html`
