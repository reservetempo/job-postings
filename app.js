(function () {
  "use strict";

  // Everything personal (statuses, notes, hand-added postings) lives in this
  // browser's localStorage under STORE_KEY. Nothing is sent anywhere.
  const STORE_KEY = "jobPostings.v1";
  const UI_KEY = "jobPostings.ui";
  const FOLLOW_UP_DAYS = 7;
  const HOURS_PER_YEAR = 2080;
  // Hidden by default (the user's rules, 2026-12-03): night shifts (nightShift
  // in jobs.js, day/night rotations included), pay that starts under
  // MIN_HOURLY, a bus/metro trip with more than MAX_TRANSFERS transfers (a
  // switch to the REM or to another metro line doesn't count), more
  // than MAX_YEARS years of required experience, and a required electrician's
  // licence (licenceC), which the user doesn't have.
  const MIN_HOURLY = 30;
  const MAX_TRANSFERS = 1;
  const MAX_YEARS = 2; // 2 years still shows: some employers take a new graduate

  const STATUSES = [
    ["new", "New"],
    ["interested", "Interested"],
    ["applied", "Applied"],
    ["interview", "Interview"],
    ["offer", "Offer"],
    ["rejected", "Rejected"],
    ["skip", "Not for me"]
  ];
  const STATUS_LABEL = Object.fromEntries(STATUSES);
  const CLOSED = new Set(["rejected", "skip"]);
  const SENT = new Set(["applied", "interview", "offer", "rejected"]);

  const TABS = [
    ["open", "Open", s => !CLOSED.has(s)],
    ["new", "New", s => s === "new"],
    ["interested", "Interested", s => s === "interested"],
    ["applied", "Applied", s => s === "applied"],
    ["interview", "Interview", s => s === "interview"],
    ["offer", "Offer", s => s === "offer"],
    ["closed", "Closed", s => CLOSED.has(s)],
    ["all", "All", () => true]
  ];

  // Goal companies (companies.js): employers worth aiming for even when they
  // have no posting open. Their statuses and notes live in the same store.
  const CO_STATUSES = [
    ["new", "Not started"],
    ["watching", "Watching"],
    ["contacted", "Contacted"],
    ["applied", "Applied"],
    ["interview", "Interview"],
    ["offer", "Offer"],
    ["skip", "Not for me"]
  ];
  const CO_STATUS_LABEL = Object.fromEntries(CO_STATUSES);
  const CO_TABS = [
    ["open", "Open", s => s !== "skip"],
    ["watching", "Watching", s => s === "watching"],
    ["contacted", "Contacted", s => s === "contacted"],
    ["applied", "Applied", s => s === "applied" || s === "interview" || s === "offer"],
    ["skip", "Not for me", s => s === "skip"],
    ["all", "All", () => true]
  ];
  // Colours reuse the postings' status colours.
  const CO_COLOUR = { new: "new", watching: "interested", contacted: "interested", applied: "applied", interview: "interview", offer: "offer", skip: "skip" };

  // Temporary jobs (temporary.js): places to find the DEP stage and a summer
  // job before the AEC. They use the goal companies' statuses, kept under
  // "temp" in the store. Postings with a `term` in jobs.js are listed there too.
  const TERM_LABEL = { temporary: "Temporary", contract: "Contract", summer: "Summer job", student: "Student job" };

  const $ = id => document.getElementById(id);
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  // ---------- storage ----------

  function cleanStore(d) {
    const out = { jobs: {}, custom: [], companies: {}, temp: {} };
    if (!d || typeof d !== "object") return out;
    for (const key of ["companies", "temp"]) {
      if (!d[key] || typeof d[key] !== "object") continue;
      for (const [id, v] of Object.entries(d[key])) {
        if (!v || typeof v !== "object") continue;
        const e = { status: CO_STATUS_LABEL[v.status] ? v.status : "new" };
        if (typeof v.notes === "string" && v.notes) e.notes = v.notes;
        if (e.status !== "new" || e.notes) out[key][String(id)] = e;
      }
    }
    if (d.jobs && typeof d.jobs === "object") {
      for (const [id, v] of Object.entries(d.jobs)) {
        if (!v || typeof v !== "object") continue;
        const e = { status: STATUS_LABEL[v.status] ? v.status : "new" };
        if (typeof v.notes === "string" && v.notes) e.notes = v.notes;
        if (DATE_RE.test(v.appliedOn || "")) e.appliedOn = v.appliedOn;
        out.jobs[String(id)] = e;
      }
    }
    if (Array.isArray(d.custom)) {
      for (const j of d.custom) {
        if (!j || typeof j.id !== "string" || !j.id.startsWith("custom-")) continue;
        if (typeof j.title !== "string" || typeof j.company !== "string") continue;
        const str = k => (typeof j[k] === "string" ? j[k] : "");
        out.custom.push({
          id: j.id,
          title: j.title,
          company: j.company,
          location: str("location"),
          payText: str("payText"),
          link: safeLink(str("link")),
          posted: DATE_RE.test(j.posted || "") ? j.posted : "",
          seen: DATE_RE.test(j.seen || "") ? j.seen : "",
          summary: str("summary"),
          source: "Added by you"
        });
      }
    }
    return out;
  }

  function loadStore() {
    try { return cleanStore(JSON.parse(localStorage.getItem(STORE_KEY))); }
    catch (e) { return cleanStore(null); }
  }

  let store = loadStore();
  function save() { localStorage.setItem(STORE_KEY, JSON.stringify(store)); }

  const ui = Object.assign({ tab: "open", coTab: "open", tmpTab: "open", sort: "posted", easy: false, showHidden: false, q: "" }, (() => {
    try { return JSON.parse(localStorage.getItem(UI_KEY)) || {}; } catch (e) { return {}; }
  })());
  if (!TABS.some(t => t[0] === ui.tab)) ui.tab = "open";
  if (!CO_TABS.some(t => t[0] === ui.coTab)) ui.coTab = "open";
  if (!CO_TABS.some(t => t[0] === ui.tmpTab)) ui.tmpTab = "open";
  function saveUi() {
    localStorage.setItem(UI_KEY, JSON.stringify({ tab: ui.tab, coTab: ui.coTab, tmpTab: ui.tmpTab, sort: ui.sort, easy: ui.easy, showHidden: ui.showHidden }));
  }

  // Goal companies ("companies") and temporary-job leads ("temp") keep a
  // status and notes the same way.
  function leadEntry(key, id) { return store[key][id] || { status: "new" }; }
  function setLeadEntry(key, id, patch) {
    const e = Object.assign({ status: "new" }, store[key][id], patch);
    for (const k of Object.keys(e)) if (e[k] === undefined || e[k] === "") delete e[k];
    if (e.status === "new" && !e.notes) delete store[key][id];
    else store[key][id] = e;
    save();
  }
  function coEntry(id) { return leadEntry("companies", id); }
  function coStatusOf(id) { return coEntry(id).status || "new"; }
  function setCoEntry(id, patch) { setLeadEntry("companies", id, patch); }
  function tmpEntry(id) { return leadEntry("temp", id); }
  function tmpStatusOf(id) { return tmpEntry(id).status || "new"; }
  function setTmpEntry(id, patch) { setLeadEntry("temp", id, patch); }

  function entry(id) { return store.jobs[id] || { status: "new" }; }
  function statusOf(id) { return entry(id).status || "new"; }
  function setEntry(id, patch) {
    const e = Object.assign({ status: "new" }, store.jobs[id], patch);
    for (const k of Object.keys(e)) if (e[k] === undefined || e[k] === "") delete e[k];
    store.jobs[id] = e;
    save();
  }

  // ---------- helpers ----------

  function safeLink(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function parseISO(s) {
    if (!DATE_RE.test(s || "")) return null;
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function daysAgo(s) {
    const d = parseISO(s);
    if (!d) return null;
    return Math.round((parseISO(todayISO()) - d) / 86400000);
  }
  function fmtDate(s) {
    const d = parseISO(s);
    if (!d) return "";
    const opts = { month: "short", day: "numeric" };
    if (d.getFullYear() !== new Date().getFullYear()) opts.year = "numeric";
    return d.toLocaleDateString("en-CA", opts);
  }
  function ago(s) {
    const n = daysAgo(s);
    if (n === null) return "";
    if (n <= 0) return "today";
    if (n === 1) return "yesterday";
    return n + " days ago";
  }
  function fold(s) {
    return (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }
  function money(n) {
    return "$" + n.toLocaleString("en-CA", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }
  function hourly2(n) { return "$" + n.toFixed(2); }

  function payText(job) {
    if (job.payText) return job.payText;
    const p = job.pay;
    if (!p || typeof p.min !== "number") return "";
    const unit = p.per === "year" ? "/yr" : "/h";
    let t;
    if (p.max == null) t = "From " + money(p.min) + unit;
    else if (p.max === p.min) t = money(p.min) + unit;
    else t = money(p.min) + "–" + money(p.max).slice(1) + unit;
    if (p.per === "year") {
      const lo = p.min / HOURS_PER_YEAR;
      const hi = p.max == null ? null : p.max / HOURS_PER_YEAR;
      t += " (≈ " + hourly2(lo) + (hi && hi !== lo ? "–" + hi.toFixed(2) : "") + "/h)";
    }
    return t;
  }

  // Hourly figure used to sort by pay (the lowest rate the posting promises).
  function payValue(job) {
    const p = job.pay;
    if (p && typeof p.min === "number") return p.per === "year" ? p.min / HOURS_PER_YEAR : p.min;
    const m = (job.payText || "").replace(/,/g, "").match(/\d+(\.\d+)?/);
    if (!m) return -1;
    const n = parseFloat(m[0]);
    return n > 1000 ? n / HOURS_PER_YEAR : n;
  }

  function lowPay(job) {
    if (job.custom) return false;
    const v = payValue(job);
    return v >= 0 && v < MIN_HOURLY;
  }

  // Only alert postings you haven't touched are hidden: once you give one a
  // status, or add it by hand, it stays in view.
  function farByTransit(job) {
    return typeof job.transfers === "number" && job.transfers > MAX_TRANSFERS;
  }

  function tooSenior(job) {
    return (typeof job.experienceYears === "number" && job.experienceYears > MAX_YEARS) || !!job.licenceC;
  }

  function isHidden(job) {
    return !job.custom && statusOf(job.id) === "new" &&
      (!!job.nightShift || lowPay(job) || farByTransit(job) || tooSenior(job));
  }

  function indeedUrl(job) {
    const what = job.search || (job.title.replace(/\(.*?\)/g, " ") + " " + job.company);
    const where = /^province/i.test(job.location || "") ? "" : (job.location || "");
    return "https://ca.indeed.com/jobs?q=" + encodeURIComponent(what.replace(/\s+/g, " ").trim()) +
      "&l=" + encodeURIComponent(where);
  }

  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids) if (c) n.append(c);
    return n;
  }

  // ---------- data ----------

  function allJobs() {
    const base = (typeof JOBS !== "undefined" ? JOBS : []).map(j => Object.assign({}, j, { custom: false }));
    const mine = store.custom.map(j => Object.assign({}, j, { custom: true }));
    return base.concat(mine);
  }

  function visibleJobs(jobs) {
    const tab = TABS.find(t => t[0] === ui.tab);
    const q = fold(ui.q).trim();
    let list = jobs.filter(j => tab[2](statusOf(j.id)));
    if (ui.easy) list = list.filter(j => j.easyApply);
    if (q) {
      const words = q.split(/\s+/);
      list = list.filter(j => {
        const hay = fold([j.title, j.company, j.location, j.summary, entry(j.id).notes].join(" "));
        return words.every(w => hay.includes(w));
      });
    }
    const byPosted = (a, b) => (b.posted || b.seen || "").localeCompare(a.posted || a.seen || "");
    if (ui.sort === "pay") list.sort((a, b) => payValue(b) - payValue(a) || byPosted(a, b));
    else if (ui.sort === "company") list.sort((a, b) => a.company.localeCompare(b.company, "fr") || byPosted(a, b));
    else list.sort(byPosted);
    return list;
  }

  function followUpDue(id) {
    const e = entry(id);
    return e.status === "applied" && e.appliedOn && daysAgo(e.appliedOn) >= FOLLOW_UP_DAYS;
  }

  // ---------- rendering ----------

  function renderMeta(jobs) {
    const n = typeof JOBS !== "undefined" ? JOBS.length : 0;
    let t = n + " posting" + (n === 1 ? "" : "s") + " from Indeed alerts and Québec emploi";
    if (store.custom.length) t += " + " + store.custom.length + " added by you";
    if (typeof JOBS_UPDATED !== "undefined") t += " · updated " + fmtDate(JOBS_UPDATED);
    $("meta").textContent = t;
  }

  function renderTabs(jobs) {
    const box = $("tabs");
    box.textContent = "";
    for (const [key, label, test] of TABS) {
      const count = jobs.filter(j => test(statusOf(j.id))).length;
      box.append(el("button", {
        type: "button",
        class: "tab",
        "aria-pressed": String(ui.tab === key),
        onclick: () => { ui.tab = key; saveUi(); render(); }
      }, label, el("span", { class: "n", text: String(count) })));
    }
  }

  function renderHiddenNote(hidden) {
    const p = $("hidden-note");
    p.textContent = "";
    if (!hidden.length) { p.hidden = true; return; }
    p.hidden = false;
    const n = hidden.length;
    const what = n === 1 ? "posting" : "postings";
    const why = "night shifts, pay under $" + MIN_HOURLY + "/h, " + (MAX_TRANSFERS + 1) + "+ bus/metro transfers, " +
      (MAX_YEARS + 1) + "+ years of experience or a licence C";
    p.append(
      ui.showHidden ? "Showing " + n + " " + what + " with " + why + ". " : n + " " + what + " hidden: " + why + ". ",
      el("button", {
        type: "button",
        class: "link inline",
        text: ui.showHidden ? "Hide them" : "Show them",
        onclick: () => { ui.showHidden = !ui.showHidden; saveUi(); render(); }
      }));
  }

  function renderFollowups(jobs) {
    const due = jobs.filter(j => followUpDue(j.id));
    const p = $("followups");
    if (!due.length) { p.hidden = true; return; }
    p.hidden = false;
    const names = due.map(j => j.company).join(", ");
    p.textContent = (due.length === 1 ? "1 application was" : due.length + " applications were") +
      " sent " + FOLLOW_UP_DAYS + "+ days ago with no answer yet (" + names + "). A good time to follow up.";
  }

  function card(job) {
    const id = job.id;
    const e = entry(id);
    const status = e.status || "new";

    const chips = el("div", { class: "chips" });
    const pay = payText(job);
    chips.append(el("span", { class: "chip" + (pay ? " pay" : " flag") + (lowPay(job) ? " warn" : ""), text: pay || "Pay not listed" }));
    if (job.nightShift) chips.append(el("span", { class: "chip warn", text: "Night shifts" }));
    if (typeof job.experienceYears === "number" && job.experienceYears > 0) {
      const y = job.experienceYears;
      chips.append(el("span", {
        class: "chip" + (y > MAX_YEARS ? " warn" : " flag"),
        text: "Asks for " + y + "+ year" + (y === 1 ? "" : "s") + " of experience"
      }));
    }
    if (job.licenceC) chips.append(el("span", { class: "chip warn", text: "Needs a licence C" }));
    if (job.term) chips.append(el("span", { class: "chip term", text: (TERM_LABEL[job.term] || job.term) + (job.termNote ? ": " + job.termNote : "") }));
    if (typeof job.transfers === "number") {
      const t = job.transfers;
      chips.append(el("span", {
        class: "chip" + (farByTransit(job) ? " warn" : " flag"),
        text: "Bus/metro: " + (t === 0 ? "no transfer" : t + " transfer" + (t === 1 ? "" : "s"))
      }));
    }
    if (job.posted) {
      const approx = job.custom ? "" : "~";
      chips.append(el("span", { class: "chip", text: "Posted " + approx + fmtDate(job.posted) + " (" + ago(job.posted) + ")" }));
    }
    if (job.easyApply) chips.append(el("span", { class: "chip flag", text: "Easy apply" }));
    if (job.responsive) chips.append(el("span", { class: "chip flag", text: "Responsive employer" }));
    if (job.custom) chips.append(el("span", { class: "chip flag", text: "Added by you" }));
    else if (job.source && job.source !== "Indeed alert") chips.append(el("span", { class: "chip flag", text: job.source }));

    const select = el("select", { "aria-label": "Status of " + job.title, "data-status": status });
    for (const [key, label] of STATUSES) select.append(el("option", { value: key, selected: key === status }, label));
    select.addEventListener("change", () => {
      const s = select.value;
      const patch = { status: s };
      if (SENT.has(s) && !entry(id).appliedOn) patch.appliedOn = todayISO();
      if (!SENT.has(s)) patch.appliedOn = undefined;
      setEntry(id, patch);
      render();
    });

    const link = safeLink(job.link)
      ? el("a", { class: "button", href: safeLink(job.link), target: "_blank", rel: "noopener noreferrer", text: "Open posting ↗" })
      : el("a", { class: "button", href: indeedUrl(job), target: "_blank", rel: "noopener noreferrer", text: "Find on Indeed ↗" });

    const notes = notesWidget("Notes on " + job.title, "Contact name, questions, what you sent, next step…",
      e.notes, v => setEntry(id, { notes: v }));

    const actions = el("div", { class: "actions" }, select, link, notes.button);
    if (e.appliedOn && SENT.has(status)) {
      const due = followUpDue(id);
      actions.append(el("span", {
        class: "applied-on" + (due ? " due" : ""),
        text: "Applied " + fmtDate(e.appliedOn) + (due ? " · follow up" : "")
      }));
    }
    if (job.custom) {
      actions.append(el("button", {
        type: "button",
        class: "link danger",
        text: "Remove",
        onclick: () => {
          if (!confirm("Remove “" + job.title + "” from your list?")) return;
          store.custom = store.custom.filter(j => j.id !== id);
          delete store.jobs[id];
          save();
          render();
        }
      }));
    }

    return el("article", { class: "card" + (CLOSED.has(status) ? " closed" : ""), "data-status": status },
      el("h2", { text: job.title }),
      el("p", { class: "where", text: [job.company, job.location].filter(Boolean).join(" · ") }),
      chips,
      job.summary ? el("p", { class: "summary", text: job.summary }) : null,
      actions,
      notes.box);
  }

  // A "Notes" button and the text box it opens; saves as you type.
  function notesWidget(label, placeholder, initial, onSave) {
    const box = el("div", { class: "notes", hidden: true });
    const area = el("textarea", { "aria-label": label, placeholder });
    area.value = initial || "";
    const saved = el("div", { class: "saved" });
    let timer;
    area.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        onSave(area.value);
        button.textContent = area.value ? "Notes •" : "Notes";
        saved.textContent = "Saved";
        setTimeout(() => { saved.textContent = ""; }, 1200);
      }, 400);
    });
    box.append(area, saved);
    const button = el("button", {
      type: "button",
      class: "link",
      "aria-expanded": "false",
      text: initial ? "Notes •" : "Notes",
      onclick: () => {
        box.hidden = !box.hidden;
        button.setAttribute("aria-expanded", String(!box.hidden));
        if (!box.hidden) area.focus();
      }
    });
    return { button, box };
  }

  // ---------- goal companies ----------

  function allCompanies() { return typeof COMPANIES !== "undefined" ? COMPANIES : []; }

  function coPayText(co) {
    const p = co.pay;
    if (!p || typeof p.min !== "number") return co.payText || "Pay not published";
    const unit = p.per === "year" ? "/yr" : "/h";
    return p.max == null || p.max === p.min ? money(p.min) + unit : money(p.min) + "–" + money(p.max).slice(1) + unit;
  }

  function bestTransfers(co) {
    const t = (co.sites || []).map(s => s.transfers).filter(n => typeof n === "number");
    return t.length ? Math.min(...t) : null;
  }

  function transfersText(t) {
    return t === 0 ? "no transfer" : t + " transfer" + (t === 1 ? "" : "s");
  }

  function section(title, ...kids) {
    return el("div", { class: "co-section" }, el("h3", { text: title }), ...kids);
  }

  function bullets(items) {
    const ul = el("ul");
    for (const t of items) ul.append(el("li", null, t));
    return ul;
  }

  function sourceList(sources) {
    const src = el("ul", { class: "sources" });
    for (const s of sources) {
      const url = safeLink(s.url);
      src.append(el("li", null, url
        ? el("a", { href: url, target: "_blank", rel: "noopener noreferrer", text: s.label })
        : s.label));
    }
    return src;
  }

  function sourcesBox(sources) {
    return el("details", { class: "co-sources" }, el("summary", { text: "Sources" }), sourceList(sources));
  }

  function statusTabs(box, tabs, items, statusFn, current, onPick) {
    box.textContent = "";
    for (const [key, label, test] of tabs) {
      const count = items.filter(x => test(statusFn(x.id))).length;
      box.append(el("button", {
        type: "button",
        class: "tab",
        "aria-pressed": String(current === key),
        onclick: () => onPick(key)
      }, label, el("span", { class: "n", text: String(count) })));
    }
  }

  function coCard(co) {
    const id = co.id;
    const e = coEntry(id);
    const status = e.status || "new";

    const chips = el("div", { class: "chips" });
    const lowStart = co.pay && typeof co.pay.min === "number" && co.pay.per === "hour" && co.pay.min < MIN_HOURLY;
    chips.append(el("span", { class: "chip" + (co.pay ? " pay" : " flag") + (lowStart ? " warn" : ""), text: coPayText(co) }));
    if (co.rating) {
      chips.append(el("span", {
        class: "chip",
        text: "Indeed " + co.rating.score.toFixed(1) + "/5" + (co.rating.scope && co.rating.scope !== "Canada" ? " (" + co.rating.scope + ")" : "")
      }));
    }
    const best = bestTransfers(co);
    if (best !== null) {
      chips.append(el("span", { class: "chip" + (best > MAX_TRANSFERS ? " warn" : " flag"), text: "Bus/metro: " + transfersText(best) }));
    }
    chips.append(el("span", { class: "chip flag", text: co.fit === "robotics" ? "Fits a robotics diploma" : "Fits a DEP in electromechanics" }));
    chips.append(el("span", { class: "chip flag", text: co.kind }));

    const body = el("div", { class: "co-body" });
    body.append(section("Why workers like it", bullets(co.workers || [])));

    const payLines = [];
    if (co.pay && co.pay.note) payLines.push(co.pay.note);
    for (const b of co.benefits || []) payLines.push(b);
    if (payLines.length) body.append(section("Pay and benefits", bullets(payLines)));

    if (co.howIn) body.append(section("Getting in", el("p", { text: co.howIn })));
    if (co.lookFor && co.lookFor.length) body.append(section("Job titles to look for", el("p", { text: co.lookFor.join(" · ") })));

    const siteLines = (co.sites || []).map(s =>
      s.name + (typeof s.transfers === "number" ? ": " + transfersText(s.transfers) : ""));
    if (co.sitesNote) siteLines.push(co.sitesNote);
    if (siteLines.length) body.append(section("Where", bullets(siteLines)));

    if (co.watch) body.append(el("p", { class: "co-watch", text: co.watch }));

    if (co.sources && co.sources.length) body.append(sourcesBox(co.sources));

    const select = el("select", { "aria-label": "Status of " + co.name, "data-status": CO_COLOUR[status] });
    for (const [key, label] of CO_STATUSES) select.append(el("option", { value: key, selected: key === status }, label));
    select.addEventListener("change", () => { setCoEntry(id, { status: select.value }); render(); });

    const notes = notesWidget("Notes on " + co.name, "Who you talked to, events, what you sent, next step…",
      e.notes, v => setCoEntry(id, { notes: v }));

    const actions = el("div", { class: "actions" },
      select,
      safeLink(co.careers) ? el("a", { class: "button", href: co.careers, target: "_blank", rel: "noopener noreferrer", text: "Careers page ↗" }) : null,
      el("a", {
        class: "button",
        href: "https://ca.indeed.com/jobs?q=" + encodeURIComponent(co.indeed || co.name) + "&l=" + encodeURIComponent("Montréal, QC"),
        target: "_blank",
        rel: "noopener noreferrer",
        text: "Find on Indeed ↗"
      }),
      notes.button);

    return el("article", { class: "card co" + (status === "skip" ? " closed" : ""), "data-status": CO_COLOUR[status] },
      el("h2", { text: co.name }),
      el("p", { class: "where", text: co.sector }),
      chips,
      el("p", { class: "summary", text: co.role }),
      body,
      actions,
      notes.box);
  }

  function renderCompanies() {
    const all = allCompanies();
    let t = all.length + " compan" + (all.length === 1 ? "y" : "ies") + " to aim for";
    if (typeof COMPANIES_UPDATED !== "undefined") t += " · updated " + fmtDate(COMPANIES_UPDATED);
    $("meta").textContent = t;

    statusTabs($("co-tabs"), CO_TABS, all, coStatusOf, ui.coTab, key => { ui.coTab = key; saveUi(); render(); });

    const tab = CO_TABS.find(x => x[0] === ui.coTab);
    const shown = all.filter(c => tab[2](coStatusOf(c.id)));
    const box = $("co-list");
    box.textContent = "";
    for (const c of shown) box.append(coCard(c));
    $("co-empty").hidden = shown.length > 0;
  }

  // ---------- temporary jobs ----------

  function allTempLeads() { return typeof TEMP_LEADS !== "undefined" ? TEMP_LEADS : []; }

  function tmpCard(lead) {
    const id = lead.id;
    const e = tmpEntry(id);
    const status = e.status || "new";

    const chips = el("div", { class: "chips" });
    const lowStart = lead.pay && typeof lead.pay.min === "number" && lead.pay.per === "hour" && lead.pay.min < MIN_HOURLY;
    chips.append(el("span", { class: "chip" + (lead.pay ? " pay" : " flag") + (lowStart ? " warn" : ""), text: coPayText(lead) }));
    chips.append(el("span", { class: "chip flag", text: lead.kind }));

    const body = el("div", { class: "co-body" });
    if (lead.who && lead.who.length) body.append(section("Who can apply", bullets(lead.who)));
    if (lead.when) body.append(section("When to apply", el("p", { text: lead.when })));
    if (lead.period) body.append(section("When you'd work", el("p", { text: lead.period })));
    if (lead.pay && lead.pay.note) body.append(section("Pay", el("p", { text: lead.pay.note })));
    if (lead.howIn) body.append(section("Getting in", el("p", { text: lead.howIn })));
    if (lead.lookFor && lead.lookFor.length) body.append(section("Words to search for", el("p", { text: lead.lookFor.join(" · ") })));
    if (lead.watch) body.append(el("p", { class: "co-watch", text: lead.watch }));
    if (lead.sources && lead.sources.length) body.append(sourcesBox(lead.sources));

    const select = el("select", { "aria-label": "Status of " + lead.name, "data-status": CO_COLOUR[status] });
    for (const [key, label] of CO_STATUSES) select.append(el("option", { value: key, selected: key === status }, label));
    select.addEventListener("change", () => { setTmpEntry(id, { status: select.value }); render(); });

    const notes = notesWidget("Notes on " + lead.name, "Who you talked to, dates, what you sent, next step…",
      e.notes, v => setTmpEntry(id, { notes: v }));

    const actions = el("div", { class: "actions" }, select);
    for (const l of lead.links || []) {
      if (safeLink(l.url)) actions.append(el("a", { class: "button", href: l.url, target: "_blank", rel: "noopener noreferrer", text: l.label + " ↗" }));
    }
    actions.append(notes.button);

    return el("article", { class: "card co" + (status === "skip" ? " closed" : ""), id: "lead-" + id, "data-status": CO_COLOUR[status] },
      el("h2", { text: lead.name }),
      chips,
      el("p", { class: "summary", text: lead.summary }),
      body,
      actions,
      notes.box);
  }

  // Scroll to a lead's card, showing every lead if a status tab hides it.
  function goToLead(id) {
    if (!$("lead-" + id)) { ui.tmpTab = "all"; saveUi(); render(); }
    const c = $("lead-" + id);
    if (c) c.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderPlan() {
    const box = $("tmp-plan");
    box.textContent = "";
    const today = todayISO();
    const names = Object.fromEntries(allTempLeads().map(l => [l.id, l.name]));
    for (const st of typeof TEMP_STEPS !== "undefined" ? TEMP_STEPS : []) {
      const now = st.start <= today && today <= st.end;
      const past = st.end < today;
      const p = el("p", null, st.text + " ");
      if (st.lead && names[st.lead]) {
        p.append(el("button", { type: "button", class: "link inline", text: "See: " + names[st.lead], onclick: () => goToLead(st.lead) }));
      } else if (safeLink(st.link)) {
        p.append(el("a", { href: st.link, target: "_blank", rel: "noopener noreferrer", text: "Open the page ↗" }));
      }
      box.append(el("li", { class: "step" + (now ? " now" : "") + (past ? " past" : "") },
        el("div", { class: "when" }, st.when, now ? el("span", { class: "badge", text: "Now" }) : null),
        p));
    }
  }

  function renderTemporary() {
    const all = allTempLeads();
    let t = all.length + " place" + (all.length === 1 ? "" : "s") + " to find a stage or summer job";
    if (typeof TEMP_UPDATED !== "undefined") t += " · updated " + fmtDate(TEMP_UPDATED);
    $("meta").textContent = t;

    renderPlan();
    statusTabs($("tmp-tabs"), CO_TABS, all, tmpStatusOf, ui.tmpTab, key => { ui.tmpTab = key; saveUi(); render(); });

    const tab = CO_TABS.find(x => x[0] === ui.tmpTab);
    const shown = all.filter(l => tab[2](tmpStatusOf(l.id)));
    const box = $("tmp-list");
    box.textContent = "";
    for (const l of shown) box.append(tmpCard(l));
    $("tmp-empty").hidden = shown.length > 0;

    const posts = allJobs().filter(j => j.term)
      .sort((a, b) => (b.posted || b.seen || "").localeCompare(a.posted || a.seen || ""));
    const pbox = $("tmp-postings");
    pbox.textContent = "";
    for (const j of posts) pbox.append(card(j));
    $("tmp-postings-empty").hidden = posts.length > 0;

    const left = typeof TEMP_LEFT_OUT !== "undefined" ? TEMP_LEFT_OUT : [];
    const lbox = $("tmp-left-out");
    lbox.textContent = "";
    for (const x of left) {
      lbox.append(el("div", { class: "left-out" },
        el("p", null, el("strong", { text: x.name + ": " }), x.why),
        x.sources && x.sources.length ? sourceList(x.sources) : null));
    }
    $("tmp-left-panel").hidden = !left.length;
  }

  // ---------- views ----------

  const VIEWS = ["postings", "companies", "temporary"];

  function currentView() {
    const v = location.hash.slice(1);
    return VIEWS.includes(v) ? v : "postings";
  }

  function showView() {
    const v = currentView();
    for (const k of VIEWS) {
      $("view-" + k).hidden = v !== k;
      $("foot-" + k).hidden = v !== k;
    }
    for (const k of VIEWS) {
      const a = $("view-link-" + k);
      if (k === v) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
  }
  window.addEventListener("hashchange", () => { showView(); render(); });

  function render() {
    if (currentView() === "companies") { renderCompanies(); return; }
    if (currentView() === "temporary") { renderTemporary(); return; }
    const all = allJobs();
    const hidden = all.filter(isHidden);
    const jobs = ui.showHidden ? all : all.filter(j => !isHidden(j));
    renderMeta(all);
    renderTabs(jobs);
    renderHiddenNote(hidden);
    renderFollowups(all);
    const list = visibleJobs(jobs);
    const box = $("list");
    box.textContent = "";
    for (const j of list) box.append(card(j));
    $("empty").hidden = list.length > 0;
  }

  // ---------- controls ----------

  $("q").value = ui.q;
  $("sort").value = ui.sort;
  $("easy").checked = !!ui.easy;
  $("q").addEventListener("input", ev => { ui.q = ev.target.value; render(); });
  $("sort").addEventListener("change", ev => { ui.sort = ev.target.value; saveUi(); render(); });
  $("easy").addEventListener("change", ev => { ui.easy = ev.target.checked; saveUi(); render(); });

  $("add-form").addEventListener("submit", ev => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const v = k => String(f.get(k) || "").trim();
    store.custom.push({
      id: "custom-" + Date.now().toString(36),
      title: v("title"),
      company: v("company"),
      location: v("location"),
      payText: v("payText"),
      link: safeLink(v("link")),
      posted: DATE_RE.test(v("posted")) ? v("posted") : todayISO(),
      seen: todayISO(),
      summary: "",
      source: "Added by you"
    });
    save();
    ev.target.reset();
    $("add-panel").open = false;
    ui.tab = "open";
    saveUi();
    render();
  });

  $("export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ app: "job-postings", version: 1, exported: new Date().toISOString(), data: store }, null, 2)],
      { type: "application/json" });
    const a = el("a", { href: URL.createObjectURL(blob), download: "job-postings-backup-" + todayISO() + ".json" });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    $("io-msg").textContent = "Backup downloaded.";
  });

  $("import").addEventListener("change", ev => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    file.text().then(txt => {
      let d;
      try { d = JSON.parse(txt); } catch (e) { $("io-msg").textContent = "That file is not a backup from this page."; return; }
      const next = cleanStore(d && d.data ? d.data : d);
      const n = Object.keys(next.jobs).length + next.custom.length + Object.keys(next.companies).length + Object.keys(next.temp).length;
      if (!n) { $("io-msg").textContent = "That backup is empty."; return; }
      if (!confirm("Replace the statuses and notes in this browser with the backup?")) return;
      store = next;
      save();
      render();
      $("io-msg").textContent = "Backup restored.";
    }).finally(() => { ev.target.value = ""; });
  });

  showView();
  render();
})();
