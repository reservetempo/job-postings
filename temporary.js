// Temporary jobs: work between the end of the DEP and the start of the AEC.
// The user's plan (2026-12-03): the DEP stage in May 2027, then work for the
// summer, then the AEC in Robotique industrielle in late August 2027. Claude
// researches the leads (see CLAUDE.md, "Temporary jobs"). Your statuses and
// notes are NOT stored here: they stay in your browser.
//
// TEMP_STEPS: the timeline. start and end (YYYY-MM-DD) say when a step is
// current, when is the label shown, lead points to a card in TEMP_LEADS, link
// to a page.
//
// TEMP_LEADS: places to find a stage or summer job. Fields: id (stable, never
// change it), name, kind, summary, who (who can apply), when (when to apply),
// period (when the work runs), pay ({min, max, per, note} or null) and payText,
// howIn, lookFor, links ([{label, url}]), watch (a caveat), sources.
//
// TEMP_LEFT_OUT: places checked that don't fit this summer, with the reason.
//
// Temporary postings from the alerts are not here: they are in jobs.js with a
// `term` field, and the section lists them.

const TEMP_UPDATED = "2026-12-03";

const AHUNTSIC_URL = "https://www.collegeahuntsic.qc.ca/formation-continue/aec-intensives/robotique-industrielle";

const TEMP_STEPS = [
  {
    start: "2026-12-01", end: "2027-01-31", when: "December–January",
    text: "Ask your centre how stage hosts are chosen and whether you can suggest one. Aim for a host that could keep you on for the summer.",
    lead: "stage-host"
  },
  {
    start: "2026-12-01", end: "2027-01-31", when: "December–January",
    text: "Apply to the federal student inventory (FSWEP). It's open all year, and managers pick from it.",
    lead: "fswep"
  },
  {
    start: "2026-12-01", end: "2027-01-31", when: "December–January",
    text: "Subscribe to the City of Montréal's job alerts, for its student summer jobs.",
    lead: "ville-montreal"
  },
  {
    start: "2026-12-01", end: "2027-08-23", when: "Now, and until admission opens",
    text: "On Collège Ahuntsic's Robotique industrielle page, ask to be told when admission opens. FSWEP asks that you go back to full-time studies next term, and your admission shows it.",
    link: AHUNTSIC_URL
  },
  {
    start: "2027-03-01", end: "2027-04-15", when: "Early March to mid-April 2027",
    text: "The STM posts most of its student summer jobs and paid stages. Apply while they're up.",
    lead: "stm"
  },
  {
    start: "2027-04-19", end: "2027-07-20", when: "From late April 2027",
    text: "Canada Summer Jobs postings go up on Job Bank (for ages 15 to 30).",
    lead: "csj"
  },
  {
    start: "2027-05-01", end: "2027-05-31", when: "May 2027",
    text: "Your DEP stage: 90 hours, about 3 weeks.",
    lead: "stage-host"
  },
  {
    start: "2027-06-01", end: "2027-08-20", when: "June to mid-August 2027",
    text: "Summer work: stay on at your stage host, or start the summer job you found."
  },
  {
    start: "2027-08-21", end: "2027-08-31", when: "Late August 2027",
    text: "The AEC starts. The 2026 group started on August 24, 2026; the 2027 date isn't published yet.",
    link: AHUNTSIC_URL
  }
];

const TEMP_LEADS = [
  {
    id: "stage-host",
    name: "Your DEP stage host",
    kind: "Stage, then summer work",
    summary: "The DEP ends with a stage in a workplace. An employer who has seen you work for 3 weeks is the easiest summer hire.",
    who: [
      "Every DEP student does the stage. In the program's current version (5888) it is the module Enter the workforce (783-26): 90 hours, about 3 weeks full time."
    ],
    when: "The stage is in May 2027. Find out now how hosts are chosen.",
    period: "May 2027, then June to mid-August if they keep you on.",
    pay: null,
    payText: "Stage pay depends on the host",
    howIn: "Ask your centre whether you can suggest a host. Pick one that hires electromechanics for the summer, and say at the stage interview that you're free until late August. Use the page's limits: no night shifts, at most 1 transfer. The STM takes DEP stagiaires (see its card); the goal companies and the employers in your postings are other hosts to suggest.",
    lookFor: ["Stage en électromécanique", "Stagiaire en maintenance"],
    links: [],
    watch: "Your centre confirms the stage dates and hours: they may differ from this.",
    sources: [
      { label: "Inforoute FPT, DEP 5888 Automated Systems Electromechanics: list of modules", url: "https://www.inforoutefpt.org/formation-professionnelle/diplome-etudes-professionnelles/5888" }
    ]
  },
  {
    id: "stm",
    name: "STM: student summer job or stage",
    kind: "Public transit agency",
    summary: "The STM hires students every summer, maintenance (entretien) among other areas, and takes stagiaires whose program has a graded stage.",
    who: [
      "Summer job: 16 or older (18 for some jobs), and proof that you're a full-time student this session at a school recognized by the Ministry of Education. Your DEP is this session.",
      "Stage: your program must have a graded stage and a stage supervisor at your school. The DEP's stage does."
    ],
    when: "Most student jobs are posted from early March to mid-April; most paid stages in March and April.",
    period: "Summer jobs run from April 1 to the first Monday of September. The STM is flexible about start and end dates around school.",
    pay: null,
    payText: "Pay not published for student jobs",
    howIn: "When the posting period ends, the STM draws applicants by lot, screens them on the criteria, then interviews them in the order of the draw. You must pass the interview and the other steps of the job, which can include a medical exam.",
    lookFor: ["Emploi étudiant – entretien", "Stage en électromécanique"],
    links: [{ label: "STM student jobs and stages", url: "https://www.stm.info/carrieres/domaines-emplois/stage-emploi-etudiant" }],
    watch: "Selection starts with a draw, so apply elsewhere too.",
    sources: [
      { label: "STM, Stages et emplois étudiants (its FAQ: who can apply, dates, selection)", url: "https://www.stm.info/carrieres/domaines-emplois/stage-emploi-etudiant" }
    ]
  },
  {
    id: "ville-montreal",
    name: "Ville de Montréal: student summer jobs",
    kind: "City",
    summary: "The City hires more than 1,200 people a year for seasonal jobs, student jobs and stages. Its student jobs are full time in the summer and related to your field of study.",
    who: [
      "Students at the secondary (DES), vocational (DEP) or college (DEC) level."
    ],
    when: "The City's page gives no dates: subscribe to its job alerts now.",
    period: "Full time, in the summer.",
    pay: null,
    payText: "Pay not published on the page",
    howIn: "Apply on the City's job site: the offers are in the category Emploi étudiant – Emploi d'été – Emploi saisonnier.",
    lookFor: ["Emploi étudiant", "Étudiant(e) en électromécanique"],
    links: [
      { label: "Student jobs and stages", url: "https://montreal.ca/sujets/emplois-saisonniers-etudiants-et-stages" },
      { label: "Job alerts", url: "https://montreal.ca/sabonner-aux-alertes-emplois" }
    ],
    watch: "The City's stages are for university students, so for you this is a summer job, not the DEP stage.",
    sources: [
      { label: "Ville de Montréal, Emplois saisonniers, étudiants et stages", url: "https://montreal.ca/sujets/emplois-saisonniers-etudiants-et-stages" }
    ]
  },
  {
    id: "fswep",
    name: "Federal Student Work Experience Program (FSWEP)",
    kind: "Government of Canada",
    summary: "The federal public service's student hiring. One application goes into an inventory that more than 200 departments and agencies hire from, trades included.",
    who: [
      "You're registered as a full-time student now.",
      "You'll return to full-time studies next term: the AEC, full time in the day.",
      "Preference goes to Canadian citizens and permanent residents."
    ],
    when: "The inventory is open all year. Apply now and keep your profile up to date.",
    period: "Full- or part-time jobs, whenever a manager picks you.",
    pay: { min: 17.75, max: 23.55, per: "hour", note: "Student rates since May 1, 2025: $17.75/h for secondary school, $17.75 to $23.55/h for college/CEGEP." },
    howIn: "Managers search the inventory for the skills they need. If you match, you get an email, then a test or an interview.",
    lookFor: [],
    links: [{ label: "FSWEP: apply", url: "https://www.canada.ca/en/public-service-commission/jobs/services/recruitment/students/federal-student-work-program.html" }],
    watch: "The pay is well under $30/h.",
    sources: [
      { label: "Canada.ca, Federal Student Work Experience Program", url: "https://www.canada.ca/en/public-service-commission/jobs/services/recruitment/students/federal-student-work-program.html" },
      { label: "Canada.ca, Student rates of pay (effective May 1, 2025)", url: "https://www.canada.ca/en/treasury-board-secretariat/services/pay/rates-pay/student-rates-pay.html" }
    ]
  },
  {
    id: "csj",
    name: "Canada Summer Jobs (on Job Bank)",
    kind: "Federal wage subsidy",
    summary: "Ottawa pays part of the wage of summer jobs at non-profits, public bodies and small businesses. Construction is one of the 2027 priorities.",
    who: [
      "Youth 15 to 30 years old. The program doesn't ask for student status."
    ],
    when: "In 2026 the postings opened on Job Bank on April 20 and ran to July 20.",
    period: "Full time (30 to 40 hours a week), 6 to 16 weeks, between April 19 and August 28, 2027.",
    pay: null,
    payText: "Set by the employer",
    howIn: "The employers are non-profits, public bodies (not federal or provincial departments) and private businesses with 50 or fewer full-time employees. The subsidy covers up to half of the minimum wage, or all of it for a non-profit.",
    lookFor: ["Électromécanicien", "Aide-mécanicien", "Maintenance"],
    links: [{ label: "Job Bank for youth", url: "https://www.jobbank.gc.ca/youth" }],
    watch: "Only if you're 30 or under.",
    sources: [
      { label: "Canada.ca, Backgrounder: Canada Summer Jobs 2027 (Oct. 27, 2026)", url: "https://www.canada.ca/en/employment-social-development/news/2026/10/backgrounder-canada-summer-jobs-2027.html" },
      { label: "Canada.ca, Canada Summer Jobs 2026: youth hiring period now open (Apr. 20, 2026)", url: "https://www.canada.ca/en/employment-social-development/news/2026/04/canada-summer-jobs-2026-youth-hiring-period-now-open-with-up-to-100000-jobs-available.html" }
    ]
  }
];

const TEMP_LEFT_OUT = [
  {
    name: "Hydro-Québec",
    why: "Its student jobs are tour-guide jobs for university students, and its stages are for college and university students. It stays on the Goal companies page.",
    sources: [
      { label: "Hydro-Québec, student jobs", url: "https://emploi.hydroquebec.com/go/Emplois-pour-les-etudiants-et-etudiantes/2661517/" },
      { label: "Hydro-Québec, stages and programs", url: "https://emploi.hydroquebec.com/content/Stages-et-programmes/?locale=fr_FR" }
    ]
  }
];
