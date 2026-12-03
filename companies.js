// Goal companies: employers worth aiming for whether or not they have a
// posting open. Claude researches them (see CLAUDE.md, "Goal companies").
// Your statuses and notes are NOT stored here: they stay in your browser.
//
// Fields: id (stable, never change it), name, sector, kind, role (why it
// matters to society), fit (when the job fits: "now" with a DEP in
// electromechanics, or "robotics" for a robotics college diploma), workers
// (evidence that its workers like it: awards, ratings), rating ({score,
// reviews, scope, url}: the Indeed rating when read), pay ({min, max, per:
// "hour" | "year", note} or null) and payText (when there is no number),
// benefits, howIn (what the job asks for), lookFor (job titles to search),
// sites ([{name, transfers}]: the fewest counted transfers on a weekday
// daytime bus/metro trip, when checked; walking is fine, and a switch to the
// REM or to another metro line doesn't count), careers (careers page),
// indeed (words for the "Find on Indeed" search), watch (a caveat),
// sources ([{label, url}]).

const COMPANIES_UPDATED = "2026-12-03";

const COMPANIES = [
  {
    id: "hydro-quebec",
    name: "Hydro-Québec",
    sector: "Electricity",
    kind: "Public (Crown corporation)",
    fit: "now",
    role: "Produces and delivers Québec's electricity, almost all of it from hydro power.",
    workers: [
      "Forbes Canada's Best Employers 2026: #12 in Canada.",
      "Indeed: 4.1/5 from 296 reviews, with pay and benefits at 4.4 and work-life balance at 4.3."
    ],
    rating: { score: 4.1, reviews: 296, scope: "Canada", url: "https://ca.indeed.com/cmp/Hydro-Qu%C3%A9bec/reviews" },
    pay: null,
    payText: "Union scale (not published in the pages read)",
    benefits: [
      "Permanent employees get priority to change workplace or schedule; evening and weekend work pays a bonus."
    ],
    howIn: "Hydro-Québec lists the DEP in électromécanique de systèmes automatisés among the trades it hires for. Most trade jobs need a class 5 driver's licence. Hiring: application, interview, online tests, an in-person assessment for some jobs, then a health check.",
    lookFor: ["Électromécanicien(ne)", "Mécanicien(ne) d'entretien", "Technicien(ne) en électromécanique"],
    sites: [],
    sitesNote: "Generating stations and substations across Québec: check each posting's address.",
    careers: "https://emploi.hydroquebec.com/",
    indeed: "électromécanicien Hydro-Québec",
    sources: [
      { label: "Forbes Canada's Best Employers 2026, Québec list (MTL Blog)", url: "https://www.mtlblog.com/canada-top-employers-companies-quebec-2026" },
      { label: "Indeed reviews of Hydro-Québec", url: "https://ca.indeed.com/cmp/Hydro-Qu%C3%A9bec/reviews" },
      { label: "Hydro-Québec: useful information about in-the-field trades", url: "https://hydroquebec.com/teachers/explore-careers/useful-information.html" }
    ]
  },
  {
    id: "ville-de-montreal-eau",
    name: "Ville de Montréal: Service de l'eau",
    sector: "Drinking water and wastewater",
    kind: "City",
    fit: "now",
    role: "Runs the plants that make Montréal's drinking water and the Jean-R.-Marcotte station that treats its wastewater.",
    workers: [
      "Montréal's Top Employers 2026 (it tops up maternity and parental leave to 90% of salary for up to 20 weeks).",
      "Indeed: 4.0/5 from 455 reviews, with pay and benefits at 4.0."
    ],
    rating: { score: 4.0, reviews: 455, scope: "Canada", url: "https://ca.indeed.com/cmp/Ville-De-Montr%C3%A9al-1/reviews" },
    pay: { min: 42.24, max: 42.24, per: "hour", note: "2024 rate in a Mécanicien(ne) industriel(le) posting at the Lachine drinking-water plant; Électrotechnicien(ne) postings showed $42.96/h. A new 6-year agreement with the blue-collar union was reached in October 2026." },
    benefits: [
      "Unionized (Syndicat des cols bleus regroupés de Montréal)."
    ],
    howIn: "The trades postings at the water plants ask for a DEP in industrial mechanics, electromechanics or a related trade. Some ask for years of experience, so read each one.",
    lookFor: ["Électromécanicien(ne)", "Mécanicien(ne) industriel(le)", "Électrotechnicien(ne)"],
    sites: [
      { name: "Atwater plant (Verdun)", transfers: 0 },
      { name: "Lachine plant", transfers: 1 },
      { name: "Charles-J.-Des Baillets plant (LaSalle)", transfers: 1 },
      { name: "Jean-R.-Marcotte station (Rivière-des-Prairies)", transfers: 1 }
    ],
    careers: "https://montreal.ca/carrieres",
    indeed: "électromécanicien Ville de Montréal",
    watch: "Pay is the 2024 rate printed in postings; check the current posting.",
    sources: [
      { label: "Montréal's Top Employers 2026 (Mediacorp)", url: "https://canadastop100.com/montreal/" },
      { label: "Indeed reviews of Ville de Montréal", url: "https://ca.indeed.com/cmp/Ville-De-Montr%C3%A9al-1/reviews" },
      { label: "Ville de Montréal trades postings on rimq.qc.ca (2024–2025 rates)" }
    ]
  },
  {
    id: "stm",
    name: "STM (Société de transport de Montréal)",
    sector: "Public transit",
    kind: "Public transit agency",
    fit: "now",
    role: "Runs Montréal's metro and buses.",
    workers: [
      "Indeed: 3.7/5 from 195 reviews. Pay and benefits score 4.2 and job security 4.0; management scores lower, 3.2."
    ],
    rating: { score: 3.7, reviews: 195, scope: "Canada", url: "https://ca.indeed.com/cmp/Soci%C3%A9t%C3%A9-De-Transport-De-Montr%C3%A9al-(stm)/reviews" },
    pay: { min: 34.86, max: 40.97, per: "hour", note: "Électromécanicien(ne) EMR (rolling stock maintenance) posting, March 2025: up to $85,200 a year." },
    benefits: [
      "Defined-benefit pension plan.",
      "Free public transit."
    ],
    howIn: "The EMR posting asks for a DEP in électromécanique de systèmes automatisés, a class 4A driver's licence and no more than 6 demerit points. No experience required.",
    lookFor: ["Électromécanicien(ne) EMR", "Électromécanicien(ne)"],
    sites: [],
    sitesNote: "Garages and shops across the island: check each posting's address.",
    careers: "https://www.stm.info/carrieres",
    indeed: "électromécanicien STM",
    watch: "The EMR job was evenings or nights: ask for an evening shift.",
    sources: [
      { label: "Indeed reviews of the STM", url: "https://ca.indeed.com/cmp/Soci%C3%A9t%C3%A9-De-Transport-De-Montr%C3%A9al-(stm)/reviews" },
      { label: "Narcity, STM jobs, March 9, 2025", url: "https://www.narcity.com/fr/montreal/emplois-payants-stm-montreal-mars-2025" }
    ]
  },
  {
    id: "ciusss-centre-ouest",
    name: "CIUSSS West-Central Montreal (Jewish General Hospital)",
    sector: "Health care",
    kind: "Public (Santé Québec)",
    fit: "now",
    role: "Runs the Jewish General Hospital, long-term care homes and CLSCs; its electromechanics keep the hospital's equipment and buildings running.",
    workers: [
      "Montréal's Top Employers 2026 (four weeks of paid vacation from the start).",
      "Forbes Canada's Best Employers 2026: the Jewish General Hospital ranks #294."
    ],
    rating: null,
    pay: { min: 26.54, max: 32.47, per: "hour", note: "Health-network scale for Électromécanicien(ne) (title 6423) from April 1, 2026: 9 steps. It rises to $27.47–$33.61 on April 1, 2027. 38.75 h a week." },
    payException: true,
    benefits: [
      "Every health-network employer pays this same scale, so it applies at any hospital."
    ],
    howIn: "The title requires a DEP in électromécanique de systèmes automatisés.",
    lookFor: ["Électromécanicien(ne)"],
    sites: [
      { name: "Jewish General Hospital (Côte-des-Neiges)", transfers: 0 }
    ],
    careers: "https://www.ciussswestcentral.ca/about-us/careers",
    indeed: "électromécanicien hôpital",
    watch: "Starts under $30/h: on the list for its role in society.",
    sources: [
      { label: "Montréal's Top Employers 2026 (Mediacorp)", url: "https://canadastop100.com/montreal/" },
      { label: "Forbes Canada's Best Employers 2026, Québec list (MTL Blog)", url: "https://www.mtlblog.com/canada-top-employers-companies-quebec-2026" },
      { label: "Health-network job titles and pay scales (CPNSSS, June 9, 2026)", url: "https://cpnsss.gouv.qc.ca/fileadmin/fichiers/Nomenclature/0.0_Nomenclature_2026-06-09.pdf" }
    ]
  },
  {
    id: "danone-canada",
    name: "Danone Canada",
    sector: "Food",
    kind: "Private (certified B Corp)",
    fit: "now",
    role: "Makes yogurt and plant-based foods in Canada; it calls itself the largest consumer-facing certified B Corp in Canada.",
    workers: [
      "Canada's Top 100 Employers 2027 and Montréal's Top Employers 2026 (maternity and parental top-up to 100% of salary for up to 26 weeks).",
      "Indeed: 4.0/5 from 3,624 reviews in all countries, with pay and benefits at 4.0."
    ],
    rating: { score: 4.0, reviews: 3624, scope: "all countries", url: "https://ca.indeed.com/cmp/Danone/reviews" },
    pay: null,
    payText: "Not shown in its postings",
    benefits: [
      "Referral bonuses of $500 to $5,000."
    ],
    howIn: "Indeed showed Électromécanicien postings at the Boucherville plant in late 2026.",
    lookFor: ["Électromécanicien(ne)"],
    sites: [
      { name: "Boucherville plant", transfers: 1 }
    ],
    careers: "https://danone.ca/working-at-danone/",
    indeed: "électromécanicien Danone",
    sources: [
      { label: "Canada's Top 100 Employers 2027, Québec list (MTL Blog)", url: "https://www.mtlblog.com/best-companies-montreal-2027-canada" },
      { label: "Montréal's Top Employers 2026 (Mediacorp)", url: "https://canadastop100.com/montreal/" },
      { label: "Indeed reviews of Danone", url: "https://ca.indeed.com/cmp/Danone/reviews" },
      { label: "Danone Canada", url: "https://danone.ca/" }
    ]
  },
  {
    id: "pharmascience",
    name: "Pharmascience",
    sector: "Medicines",
    kind: "Private (Canadian-owned)",
    fit: "now",
    role: "A Canadian maker of generic and over-the-counter medicines, made in its own plants.",
    workers: [
      "Forbes Canada's Best Employers 2026: #126 in Canada."
    ],
    rating: null,
    pay: null,
    payText: "Not published",
    benefits: [],
    howIn: "A day-shift Électromécanicien posting at the Candiac plant has appeared on job boards.",
    lookFor: ["Électromécanicien(ne)", "Technicien(ne) de maintenance"],
    sites: [
      { name: "Royalmount Ave., Montréal", transfers: 0 },
      { name: "55e Avenue, Dorval", transfers: 1 },
      { name: "Candiac plant", transfers: 1 }
    ],
    careers: "https://carrieres.pharmascience.com/",
    indeed: "électromécanicien Pharmascience",
    sources: [
      { label: "Forbes Canada's Best Employers 2026, Québec list (MTL Blog)", url: "https://www.mtlblog.com/canada-top-employers-companies-quebec-2026" },
      { label: "Pharmascience", url: "https://www.pharmascience.com/" }
    ]
  },
  {
    id: "abb-canada",
    name: "ABB Canada (and ABB Robotics)",
    sector: "Electrification and robotics",
    kind: "Private",
    fit: "robotics",
    role: "Builds electrical equipment for power grids, transit and buildings, and industrial robots. ABB Robotics Canada, in Saint-Laurent, designs, maintains and services robots.",
    workers: [
      "Montréal's Top Employers 2026 (ABB Canada, 3,480 employees, head office in Saint-Laurent)."
    ],
    rating: null,
    pay: null,
    payText: "Not published",
    benefits: [],
    howIn: "Robot field service jobs ask for a college diploma in robotics or electromechanics, and robot maintenance experience is an asset.",
    lookFor: ["Robotics field service technician", "Technicien(ne) de service, robotique", "Technicien(ne) en électromécanique"],
    sites: [
      { name: "800 boul. Hymus, Saint-Laurent", transfers: 1 }
    ],
    careers: "https://careers.abb/global/en",
    indeed: "ABB technicien robotique",
    watch: "SoftBank announced it is buying ABB's robotics business, so that part may change owner and name.",
    sources: [
      { label: "Montréal's Top Employers 2026 (Mediacorp)", url: "https://canadastop100.com/montreal/" },
      { label: "ABB Canada locations", url: "https://new.abb.com/ca/about/locations" },
      { label: "Investment Canada Act notice: ABB Robotics Canada Inc.", url: "https://ised-isde.canada.ca/site/investment-canada-act/en/node/239301" }
    ]
  }
];
