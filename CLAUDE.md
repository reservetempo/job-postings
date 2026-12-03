# job-postings: instructions for Claude

A tracker for the user's job postings, goal companies and temporary jobs, live at https://reservetempo.github.io/job-postings/ (repo `reservetempo/job-postings`, GitHub Pages from `main`, plain static files, no build).

| File | Role |
|---|---|
| `jobs.js` | The postings (`JOBS`) and the date of the last update (`JOBS_UPDATED`). Claude adds postings here. |
| `app.js` | Tabs by status, search, sort, notes, follow-up reminder (7 days after Applied), the filter that hides postings (below; the limits are constants at the top), add by hand, backup and restore |
| `style.css`, `index.html` | Layout, phone first, light and dark. `index.html` loads each file with `?v=N`: raise N for a file you change (app.js, style.css, companies.js), or phones keep the cached copy for a while. |
| `tools/quebec_emploi.py` | Lists the Québec emploi offers that match the search, as JSON (read only) |
| `companies.js` | The goal companies (`COMPANIES`) and the date of the last update (`COMPANIES_UPDATED`): the "Goal companies" section (`#companies`). Claude researches them. |
| `temporary.js` | The "Temporary jobs" section (`#temporary`): the timeline (`TEMP_STEPS`), places to find a stage or summer job (`TEMP_LEADS`), places checked and left out (`TEMP_LEFT_OUT`) and `TEMP_UPDATED`. Claude researches them. |

**The repo is public.** The user's statuses, notes and hand-added postings stay in their browser's localStorage. Never put them in the repo, and never put the user's name, email address, where they live or start their trips, Gmail links or the alert emails' own links in it (those are personal tracking links). A Québec emploi offer's public page link is fine. Don't put commute times in it either: with several of them, someone could work out where the user lives. Only the number of transfers goes in.

## What the page hides

The user is finishing a DEP in electromechanics, has no electrician's licence or work experience yet, and doesn't want night shifts, pay under $30 an hour, or a bus/metro trip with too many transfers (2026-12-03). The page hides, by default, every posting still at status New that has:

- `nightShift: true`,
- pay that starts under `MIN_HOURLY` ($30/h; a yearly salary is divided by 2080 h),
- `transfers` above `MAX_TRANSFERS` (1), counted as in the transit check below,
- `experienceYears` above `MAX_YEARS` (2; the user raised it from 1 on 2026-12-03, since some employers asking for 2 years still hire a new graduate): the fewest years the posting requires ("3 à 5 ans" gives 3). Experience described as an asset, preferred or "un atout" doesn't count. When the description and Québec emploi's own Expérience field disagree, take the number the description states, or
- `licenceC: true`: it requires an electrician's licence (licence C, classe C, certificat de qualification or a CCQ carte de compétence d'électricien).

A posting where a fact is missing stays in view. Leave the field out when you couldn't read the full posting. A line above the list counts the hidden ones and has a "Show them" toggle. Once the user gives a posting a status, or adds one by hand, it is never hidden. Keep these postings in `jobs.js` anyway: the filter is the page's job.

## Transit check

The user gets around by bus and metro. Where their trips start is in Claude's private memory note about this page, never in this repo. If you don't have it, leave `transfers` out. When a posting has a street address or postal code (Québec emploi offers do; Indeed alerts give only the city), open Google Maps directions in the browser from that starting point, in transit mode (`https://www.google.com/maps/dir/?api=1&origin=<start>&destination=<address>&travelmode=transit`). On the best weekday-daytime trips, count each change of vehicle, but walking is fine and a switch to the REM or to another metro line doesn't count (the user's rule, 2026-12-03). The fewest is `transfers`: metro then bus = 1; orange line, yellow line, then bus = 1; blue line then REM = 0; metro, bus, bus = 2. A city alone isn't enough: leave `transfers` out.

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
   - `term` when the job isn't permanent: `"temporary"` (temporaire, remplacement, a fixed end date), `"contract"` (contractuel, à contrat), `"summer"` (emploi d'été, saisonnier) or `"student"` (emploi étudiant, stage). Take it from the full posting's job type (Indeed's "Temporary", "Contract", "Seasonal", "Internship") or its text. `termNote`: the length or dates it gives ("6 months", "May to August"). Leave both out for a permanent job or when the posting doesn't say. These postings are also listed under Temporary jobs.
   - `nightShift: true` when the title or snippet mentions night work (nuit, night, a day/night rotation, "jour, nuit, rotation"). Evening shifts (soir) are not night shifts.
   - Skip a posting that is plainly another trade (a pharmacy technician, say), and say so in the report.
   - **Read the full posting**, because the alert's snippet leaves out most of what the page filters on. In the browser, open `https://ca.indeed.com/jobs?q=<title words + company>&l=<city>`, find the card with the same title, company and pay (`a[data-jk]` links; the card's text also shows Indeed's shift tags such as "Night shift"), then open `https://ca.indeed.com/viewjob?jk=<jk>`. From its text take `experienceYears`, `licenceC`, `nightShift` (Indeed's "Night shift" tag counts) and the street address for the transit check, and put the requirements in the summary. Don't sign in to Indeed. If Indeed shows a CAPTCHA or won't load, leave those fields out and say so in the report.
3. Set `JOBS_UPDATED` to today and run `node --check jobs.js`.
4. Preview it at phone width, then commit and push in this folder and check the live page.

## Adding postings from Québec emploi

Québec emploi (quebecemploi.gouv.qc.ca, the Québec government's job board, Emploi-Québec's) has no email alerts for job seekers, and its search API refuses requests from outside the site. Don't work around that. The script reads what the site offers to crawlers instead: the sitemap from robots.txt, then each matching offer's public page and its schema.org `JobPosting` data.

1. Run `python tools/quebec_emploi.py --since <JOBS_UPDATED>` in this folder (leave out `--since` for every open offer). It prints JSON: the offers within 30 km of downtown Montréal whose title matches the trades of the Indeed alerts, minus those already in `jobs.js`. Each has the title, employer, address, pay, post date, hours, the sentences about nights, years of experience and licences (`night_words`, `experience_words`, `licence_words`), the offer page's own Expérience field (`experience_field`) and the start of the description.
2. Read each description. Skip other trades (appliance repair, say) and say so in the report. Add the rest like the alert postings, with these differences:
   - `source: "Québec emploi"`, `link`: the offer's URL, `easyApply: false`, `responsive: false`.
   - `pay`: from the structured pay, or from the description when that's empty (agencies often write "Salaire : 44.86 $ / heure" only in the text).
   - `location`: where the work is. An agency's office address isn't the workplace: take the place from the description when it says so.
   - `nightShift`: read the description. "Soir et nuit" or a night premium on a rotating shift counts; an evening shift alone doesn't.
   - `experienceYears`, `licenceC`: from `experience_words`, `licence_words` and `experience_field`, as described under "What the page hides".
   - `term`, `termNote`: from `employment_type` (`TEMPORARY`, `CONTRACTOR`, `SEASONAL`, `INTERN`) and the description, as for the alerts. `FULL_TIME` or `PART_TIME` alone doesn't make a job temporary: read the description.
   - `transfers`: run the transit check above on the address.
3. Then steps 3 and 4 above.

## Goal companies

The page's second section (`index.html#companies`) lists employers worth aiming for whether or not they have a posting open. The user's criteria (2026-12-03):

- **Liked by their workers**: an award (Montréal's Top Employers, Canada's Top 100 Employers, Forbes Canada's Best Employers) or a good Indeed rating. Read the Indeed page one at a time: loading many in a row gets a 429 and a Cloudflare check, which you must not try to get past.
- **Good pay and benefits**: $30/h or more at the start. The user made an exception for the health network (CIUSSS, CHU, Santé Québec), whose scale starts lower, because of its role.
- **An important role in society**, and **no weapons makers or defence contractors** (that rules out Bombardier, CAE, Bell Textron, Pratt & Whitney Canada, Rolls-Royce, Airbus, Héroux-Devtek and AtkinsRéalis, among others).
- **Hires electromechanics** in the Montréal area, now (a DEP) or after a robotics college diploma (`fit: "robotics"`).
- **Reachable**: on a weekday daytime bus/metro trip, at most 1 transfer. Walking is fine, and a switch to the REM or to another metro line doesn't count as a transfer. Do the transit check above for each site.

Every fact on a card has a source in its `sources`, from a page you read yourself. Pay goes in `pay` only when a posting, a pay scale or an article gives the number; otherwise `payText` says it isn't published. Statuses (Not started, Watching, Contacted, Applied, Interview, Offer, Not for me) and notes live in localStorage under `companies`, like the postings'. Never change a company's `id`. After an update, set `COMPANIES_UPDATED` and run `node --check companies.js`.

## Temporary jobs

The page's third section (`index.html#temporary`) is for work between the DEP and the AEC. The user's plan (2026-12-03): the DEP stage in May 2027, maybe working on after it, then the AEC in Robotique industrielle (ELJ.3V, Collège Ahuntsic) from late August 2027. The AEC is full time, days, Monday to Friday; the 2026 group runs from August 24, 2026 to July 16, 2027, and the 2027 dates weren't published on 2026-12-03.

- **Timeline** (`TEMP_STEPS`): each step has `start` and `end` dates, and the page marks the current one "Now". When a 2027 date is published (the AEC's start, the STM's posting period, the City's student jobs, Canada Summer Jobs), update the step and its card, with the source.
- **Leads** (`TEMP_LEADS`): places to find the DEP stage or a summer job that ends by late August. Student jobs count even when they pay under $30/h: the section shows the pay, it doesn't hide them. The user's other limits still apply when a lead gives a workplace: no night shifts, at most 1 transfer (the transit check above). Every fact on a card has a source in its `sources`, from a page you read yourself; never cite a search snippet. Write who can apply as the source states it.
- **Left out** (`TEMP_LEFT_OUT`): places checked that don't fit this summer, with the reason, so they aren't researched again.
- **Postings**: the section lists every posting in `jobs.js` that has a `term`.
- Statuses and notes for the leads live in localStorage under `temp`, like the companies'. Never change a lead's `id`. After an update, set `TEMP_UPDATED` and run `node --check temporary.js`.
- Don't name the user's DEP centre in the repo: write "your centre".
