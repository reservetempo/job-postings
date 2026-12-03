// Job postings shown on the page. Claude adds new ones from the job alert
// emails (see CLAUDE.md). Your statuses and notes are NOT stored here:
// they stay in your own browser.
//
// Fields: id (stable, never change it), title, company, location,
// pay {min, max, per: "hour" | "year"} or null (max null = "from min",
// max equal to min = one exact rate), posted (YYYY-MM-DD, approximate
// when the alert says "2 days ago"), seen (date of the alert email),
// source, easyApply, responsive, summary (short notes in our own words),
// search (optional: the words for the "Find on Indeed" search when title +
// company is too long), nightShift (true when the job has night shifts,
// day/night rotations included: the page hides those by default, and also
// postings whose pay starts under $30/h).

const JOBS_UPDATED = "2026-12-03";

const JOBS = [
  {
    id: "canfab-electromecanicien-saint-bruno-de-montarville",
    title: "Électromécanicien - Electromechanic",
    company: "Canfab Packaging Inc.",
    location: "Saint-Bruno-de-Montarville, QC",
    pay: { min: 36, max: 40, per: "hour" },
    posted: "2026-12-03",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: true,
    responsive: false,
    summary: "Evening or day shift at their packaging plant in Saint-Bruno-de-Montarville."
  },
  {
    id: "kuby-robotic-technicien-service-terrain-montreal",
    title: "Technicien(ne) de service sur le terrain – Robots de service autonomes",
    company: "Kuby robotic",
    search: "Technicien service terrain Kuby",
    location: "Montréal, QC",
    pay: { min: 28, max: 35, per: "hour" },
    posted: "2026-12-02",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: true,
    responsive: false,
    summary: "Field service on autonomous service robots, with full training. Wants methodical fault-finding."
  },
  {
    id: "ramico-foods-electromecanicien-maintenance-saint-leonard",
    title: "ElectroMécanicien(ne) de maintenance",
    company: "RAMICO FOODS INC",
    location: "Saint-leonard, QC",
    pay: { min: 25, max: null, per: "hour" },
    posted: "2026-12-02",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: true,
    responsive: false,
    summary: "Maintenance in a food plant, working on your own under safety and food-hygiene rules."
  },
  {
    id: "fedex-maintenance-technician-iii-dorval",
    title: "Maintenance Technician III",
    company: "FedEx Canada",
    location: "Dorval, QC",
    pay: { min: 36.57, max: 39.71, per: "hour" },
    posted: "2026-12-02",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: false,
    responsive: false,
    summary: "Equipment maintenance, with senior technicians to call on for complex control-system problems."
  },
  {
    id: "damotech-technicien-installation-laval",
    title: "Technicien installation",
    company: "Damotech",
    location: "Laval, QC",
    pay: { min: 58000, max: 62400, per: "year" },
    posted: "2026-12-03",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: true,
    responsive: true,
    summary: "Installation work with power tools (hammer drill, reciprocating saw, grinder, band saw)."
  },
  {
    id: "trane-ai-controls-integrator-montreal",
    title: "AI Controls Integrator",
    company: "Trane Technologies",
    location: "Montréal, QC",
    pay: null,
    posted: "2026-12-02",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: false,
    responsive: false,
    summary: "Controls integration at an HVAC and building-systems company. No pay in the alert."
  },
  {
    id: "lacouronne-electromecanicien-maintenance-montreal",
    title: "ElectroMécanicien(ne) de maintenance",
    company: "lacouronne",
    location: "Montréal, QC",
    pay: { min: 28, max: 32, per: "hour" },
    posted: "2026-12-01",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: true,
    responsive: false,
    summary: "Permanent, full time, night shift, at a site outside Montréal. Transport provided.",
    nightShift: true
  },
  {
    id: "saputo-electromecanicien-maintenance-quebec",
    title: "Electromécanicien(ne) de maintenance",
    company: "Saputo Inc.",
    location: "Province de Québec",
    pay: { min: 40.25, max: null, per: "hour" },
    posted: "2026-12-01",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: false,
    responsive: false,
    summary: "Maintenance in food production. The alert gives no city, only the province."
  },
  {
    id: "pyrox-electromecanicien-terrebonne",
    title: "Électromécanicien (À partir de 28 $/h + prime de 4 $/h lors des interventions chez les clients)",
    company: "Les Industries Pyrox Inc.",
    location: "Terrebonne, QC",
    pay: { min: 28, max: null, per: "hour" },
    posted: "2026-12-01",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: true,
    responsive: false,
    summary: "Day shift, Monday to Friday. Reading electrical and mechanical drawings. A $4/h bonus for work at client sites."
  },
  {
    id: "maison-le-grand-electromecanicien-blainville",
    title: "Electromécanicien",
    company: "Maison Le Grand",
    location: "Blainville, QC",
    pay: null,
    posted: "2026-12-01",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: true,
    responsive: false,
    summary: "Diagnosing and troubleshooting production machines. Industrial electricity and mechanics."
  },
  {
    id: "cascades-electromecanicien-montreal",
    title: "Électromécanicien",
    company: "Cascades",
    location: "Montréal, QC",
    pay: { min: 36.76, max: 43.65, per: "hour" },
    posted: "2026-11-28",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: true,
    responsive: true,
    summary: "Asks for a DEP. Flexible schedule (day, night or rotation). Customer-facing.",
    nightShift: true
  },
  {
    id: "alta-forklift-field-service-technician-dorval",
    title: "Forklift Field Service Technician",
    company: "Alta Equipment Group",
    location: "Dorval, QC",
    pay: null,
    posted: "2026-11-25",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: true,
    responsive: false,
    summary: "Field service on forklifts. Wants repair experience on cars, diesel, lift trucks or heavy equipment."
  },
  {
    id: "expert-convoyeur-electromecanicien-montreal",
    title: "Électromécanicien / Electromechanic – Service Équipements Automatisation",
    company: "Expert Convoyeur Systèmes – Expert Conveyor Systems",
    search: "Électromécanicien Expert Convoyeur",
    location: "Montréal, QC",
    pay: { min: 35, max: null, per: "hour" },
    posted: "2026-11-25",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: true,
    responsive: false,
    summary: "Electrical and mechanical troubleshooting of conveyor systems, and new conveyor installations."
  },
  {
    id: "cascades-electromecanicien-rotation-candiac",
    title: "Électromécanicien (rotation jour/nuit)",
    company: "Cascades",
    location: "Candiac, QC",
    pay: { min: 42.69, max: 42.69, per: "hour" },
    posted: "2026-11-24",
    seen: "2026-12-03",
    source: "Indeed alert",
    easyApply: true,
    responsive: true,
    summary: "Day/night rotation.",
    nightShift: true
  }
];
