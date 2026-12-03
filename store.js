// Learning Quest — data layer.
// DEMO MODE: everything is kept in this browser's localStorage.
// To go multi-device, replace the bodies of these functions with calls to a real backend
// (e.g. Cognito for login + DynamoDB/API for progress). The rest of the app only uses this API.
window.LQ_STORE = (function () {
  "use strict";

  const D = window.LQ_DATA;
  const DB_KEY = "learning-quest:db:v2";
  const SESSION_KEY = "learning-quest:session";
  const OLD_KEY = "training-tracker:v1"; // single-user version, migrated into Nithya's board
  const STATUSES = ["Not started", "In progress", "Done", "Blocked"];

  function blank() {
    return { status: "Not started", link: "", notes: "", comments: [], signoff: null };
  }

  function seed() {
    const db = { version: 2, progress: {} };
    for (const [id, patch] of Object.entries(D.SEED)) {
      const pid = id.split("-")[0];
      db.progress[pid] = db.progress[pid] || {};
      db.progress[pid][id] = { ...blank(), ...patch };
    }
    // Bring over progress from the earlier single-user tracker, if any.
    try {
      const old = JSON.parse(localStorage.getItem(OLD_KEY) || "null");
      if (old && old.items) {
        db.progress.NI = db.progress.NI || {};
        for (const [id, r] of Object.entries(old.items)) {
          if (!/^NI-\d{2}$/.test(id) || !r) continue;
          db.progress.NI[id] = {
            ...blank(),
            status: STATUSES.includes(r.status) ? r.status : "Not started",
            link: typeof r.link === "string" ? r.link : "",
            notes: typeof r.notes === "string" ? r.notes : ""
          };
        }
      }
    } catch (e) { /* ignore */ }
    return db;
  }

  function load() {
    try {
      const parsed = JSON.parse(localStorage.getItem(DB_KEY) || "null");
      if (parsed && parsed.progress && typeof parsed.progress === "object") return parsed;
    } catch (e) { /* ignore */ }
    const db = seed();
    persist(db);
    return db;
  }

  function persist(db) {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) { /* storage unavailable */ }
  }

  let db = load();

  function rec(pid, itemId) {
    db.progress[pid] = db.progress[pid] || {};
    if (!db.progress[pid][itemId]) db.progress[pid][itemId] = blank();
    const r = db.progress[pid][itemId];
    if (!Array.isArray(r.comments)) r.comments = [];
    if (r.signoff === undefined) r.signoff = null;
    return r;
  }

  // Pick up changes made in another tab (e.g. fresher in one tab, lead in another).
  const listeners = [];
  window.addEventListener("storage", (e) => {
    if (e.key === DB_KEY) { db = load(); listeners.forEach((fn) => fn()); }
  });

  return {
    STATUSES,

    // ----- auth (demo) -----
    login(username, password) {
      const user = D.findUser(username);
      if (!user || D.DEMO_PASSWORDS[user.username] !== password) return null;
      try { sessionStorage.setItem(SESSION_KEY, user.username); } catch (e) { /* ignore */ }
      return user;
    },
    currentUser() {
      try { return D.findUser(sessionStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
    },
    logout() {
      try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
    },

    // ----- progress -----
    get(pid, itemId) {
      const r = rec(pid, itemId);
      return { ...r, comments: r.comments.slice() };
    },
    update(pid, itemId, patch) {
      const r = rec(pid, itemId);
      if ("status" in patch && STATUSES.includes(patch.status)) {
        r.status = patch.status;
        if (r.status === "Done") r.doneOn = new Date().toISOString().slice(0, 10); else delete r.doneOn;
      }
      if (typeof patch.link === "string") r.link = patch.link.trim();
      if (typeof patch.notes === "string") r.notes = patch.notes.trim();
      persist(db);
    },
    addComment(pid, itemId, by, text) {
      const t = String(text || "").trim();
      if (!t) return;
      rec(pid, itemId).comments.push({ by: by.username, name: by.name, role: by.role, text: t.slice(0, 2000), at: new Date().toISOString() });
      persist(db);
    },
    setSignoff(pid, itemId, by) {
      rec(pid, itemId).signoff = by ? { by: by.username, name: by.name, at: new Date().toISOString() } : null;
      persist(db);
    },
    onChange(fn) { listeners.push(fn); },

    // ----- backup -----
    exportAll() { return JSON.parse(JSON.stringify(db)); },
    importAll(data) {
      if (!data || typeof data.progress !== "object") throw new Error("Not a Learning Quest export");
      const ids = new Set(D.people.flatMap((p) => D.itemsFor(p.id).map((i) => i.id)));
      const clean = { version: 2, progress: {} };
      for (const [pid, items] of Object.entries(data.progress)) {
        if (!D.person(pid) || !items) continue;
        clean.progress[pid] = {};
        for (const [id, r] of Object.entries(items)) {
          if (!ids.has(id) || !r) continue;
          clean.progress[pid][id] = {
            status: STATUSES.includes(r.status) ? r.status : "Not started",
            link: typeof r.link === "string" ? r.link : "",
            notes: typeof r.notes === "string" ? r.notes : "",
            comments: Array.isArray(r.comments) ? r.comments.filter((c) => c && typeof c.text === "string").map((c) => ({
              by: String(c.by || ""), name: String(c.name || ""), role: c.role === "lead" ? "lead" : "fresher",
              text: c.text.slice(0, 2000), at: String(c.at || "")
            })) : [],
            signoff: r.signoff && typeof r.signoff === "object" ? { by: String(r.signoff.by || ""), name: String(r.signoff.name || ""), at: String(r.signoff.at || "") } : null,
            ...(typeof r.doneOn === "string" ? { doneOn: r.doneOn } : {})
          };
        }
      }
      db = clean;
      persist(db);
    },
    resetAll() {
      try { localStorage.removeItem(OLD_KEY); } catch (e) { /* ignore */ }
      db = seed();
      persist(db);
    }
  };
})();
