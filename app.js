(function () {
  "use strict";

  const DATA = window.TRACKER;
  const STORE_KEY = "training-tracker:v1";
  const DAY = 24 * 60 * 60 * 1000;

  // ---------- theme config ----------
  const STATUSES = ["Not started", "In progress", "Done", "Blocked"];
  const STATUS_CLASS = { "Not started": "idle", "In progress": "progress", "Done": "done", "Blocked": "blocked" };
  const STATUS_ICON = { "Not started": "○", "In progress": "◐", "Done": "✔", "Blocked": "⛔" };

  const TRACK_COLOR = {
    "Onboarding": "#14b8a6",
    "AI full stack": "#6366f1",
    "ML & MLOps": "#f59e0b",
    "AI & GenAI": "#ec4899",
    "Agentic AI": "#8b5cf6",
    "Data engineering": "#0ea5e9",
    "Computer vision & Spatial AI": "#22c55e",
    "Showcase": "#ff7a3d"
  };

  const TYPE_ICON = { "Setup": "🛠️", "Course": "📚", "Demo + deck": "🚀", "Cert": "🏅", "Showcase": "🎤", "Final demo day": "🏆" };
  const TYPE_XP = { "Setup": 50, "Course": 100, "Demo + deck": 200, "Cert": 150, "Showcase": 150, "Final demo day": 300 };

  const WEEK_META = {
    0: { title: "Base Camp", c1: "#14b8a6", c2: "#3b9eff" },
    1: { title: "Build with AI", c1: "#6366f1", c2: "#a855f7" },
    2: { title: "Cloud Certified", c1: "#3b82f6", c2: "#06b6d4" },
    3: { title: "ML Lab + Showcase #1", c1: "#f59e0b", c2: "#ff5c7a" },
    4: { title: "Holiday Break", c1: "#94a3b8", c2: "#64748b" },
    5: { title: "GenAI & RAG", c1: "#ec4899", c2: "#f97316" },
    6: { title: "Agents Arena", c1: "#8b5cf6", c2: "#ec4899" },
    7: { title: "Data Pipelines", c1: "#0ea5e9", c2: "#22c55e" },
    8: { title: "Vision & Grand Finale", c1: "#22c55e", c2: "#eab308" }
  };

  const RANKS = [
    { min: 0, name: "Rookie", icon: "🌱" },
    { min: 400, name: "Apprentice", icon: "🧪" },
    { min: 1000, name: "Builder", icon: "🔧" },
    { min: 1800, name: "Engineer", icon: "⚡" },
    { min: 2600, name: "Champion", icon: "👑" }
  ];

  // ---------- helpers ----------
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isSafeUrl = (u) => /^https?:\/\//i.test(u);

  function parseDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  // "Today" can be pinned for demos: index.html?today=2026-12-03
  function getToday() {
    const q = new URLSearchParams(location.search).get("today");
    if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return parseDate(q);
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }
  const TODAY = getToday();

  const fmtDate = (d) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const fmtShort = (d) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const fmtDay = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const daysUntil = (iso) => Math.round((parseDate(iso) - TODAY) / DAY);

  function relLabel(days) {
    if (days === 0) return "due today";
    if (days === 1) return "due tomorrow";
    if (days > 1) return `in ${days} days`;
    if (days === -1) return "1 day late";
    return `${-days} days late`;
  }

  // ---------- state ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === "object" && parsed.items) return parsed;
    } catch (e) { /* storage unavailable */ }
    return { items: {} };
  }
  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function rec(id) {
    if (!state.items[id]) state.items[id] = { status: "Not started", link: "", notes: "" };
    return state.items[id];
  }

  const items = () => DATA.items.map((it) => ({ ...it, ...rec(it.id) }));
  const isLate = (it) => it.status !== "Done" && daysUntil(it.due) < 0;
  const xpOf = (it) => TYPE_XP[it.type] || 100;

  // UI state (not saved)
  const ui = { open: new Set(), tracks: new Set(), status: "", q: "" };

  // ---------- toast ----------
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  // ---------- confetti ----------
  const confetti = (() => {
    const cv = $("#confetti");
    const ctx = cv.getContext("2d");
    const colors = ["#ff4f8b", "#8b5cf6", "#3b9eff", "#14b8a6", "#f59e0b", "#22c55e", "#ff7a3d"];
    let parts = [];
    let running = false;
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resize() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
    addEventListener("resize", resize);
    resize();

    function tick() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.vy += 0.25; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life / 30);
        ctx.translate(p.x * devicePixelRatio, p.y * devicePixelRatio);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      }
      if (parts.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, cv.width, cv.height); }
    }

    return function burst(x, y, n = 80) {
      if (reduce) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 4 + Math.random() * 7;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
          s: (6 + Math.random() * 6) * devicePixelRatio, color: colors[(Math.random() * colors.length) | 0], life: 70 + Math.random() * 40 });
      }
      if (!running) { running = true; requestAnimationFrame(tick); }
    };
  })();

  // ---------- hero ----------
  function renderHero() {
    const all = items();
    const done = all.filter((i) => i.status === "Done");
    const pct = Math.round((done.length / all.length) * 100);
    const xp = done.reduce((s, i) => s + xpOf(i), 0);
    const totalXp = all.reduce((s, i) => s + xpOf(i), 0);

    $("#hero-name").textContent = DATA.person;
    $("#eyebrow").textContent = `Lead: ${DATA.lead} · Today: ${fmtDate(TODAY)}`;
    const lastDue = all.reduce((m, i) => (i.due > m ? i.due : m), all[0].due);
    const left = Math.max(0, daysUntil(lastDue));
    $("#hero-sub").textContent = `${DATA.program} · ${left} days to Grand Finale`;

    $("#ring-pct").textContent = `${pct}%`;
    $("#ring-sub").textContent = `${done.length} of ${all.length} quests`;
    $("#ring-fill").style.strokeDashoffset = String(314.16 * (1 - pct / 100));

    let r = 0;
    RANKS.forEach((rk, i) => { if (xp >= rk.min) r = i; });
    const rank = RANKS[r];
    const next = RANKS[r + 1];
    $("#rank-badge").textContent = rank.icon;
    $("#rank-name").textContent = rank.name;
    $("#xp-text").textContent = `${xp} / ${totalXp} XP`;
    const span = next ? next.min - rank.min : 1;
    const into = next ? xp - rank.min : 1;
    $("#xp-fill").style.width = `${Math.min(100, (into / span) * 100)}%`;
    $("#rank-next").textContent = next ? `${next.min - xp} XP to ${next.icon} ${next.name}` : "Max rank reached 🎉";
  }

  // ---------- summary cards ----------
  function miniRow(it) {
    const d = daysUntil(it.due);
    return `<button type="button" class="mini" data-jump="${esc(it.id)}">
      <span class="ico">${TYPE_ICON[it.type] || "⭐"}</span>
      <span class="mid">${esc(it.id)}</span>
      <span>${esc(it.type)}</span>
      <span class="tag ${d < 0 ? "late" : ""}">${it.status === "Done" ? "done" : relLabel(d)}</span>
    </button>`;
  }

  function renderCards() {
    const open = items().filter((i) => i.status !== "Done");
    const upcoming = open.filter((i) => daysUntil(i.due) >= 0).sort((a, b) => a.due.localeCompare(b.due));

    // Next deadline
    let next = `<h2 class="card-title">⏰ Next deadline</h2>`;
    if (upcoming.length) {
      const due = upcoming[0].due;
      const d = daysUntil(due);
      const batch = upcoming.filter((i) => i.due === due);
      next += `<div class="countdown"><span class="num">${d === 0 ? "Today" : d}</span>${d === 0 ? "" : `<span class="unit">${d === 1 ? "day" : "days"}</span>`}</div>
        <div class="next-date">${fmtDate(parseDate(due))}</div>
        ${batch.map(miniRow).join("")}`;
    } else {
      next += `<p class="calm"><span class="big">🎉</span> No deadlines left.</p>`;
    }
    $("#card-next").innerHTML = next;

    // Needs attention: overdue + blocked + in progress
    const late = open.filter(isLate);
    const blocked = open.filter((i) => i.status === "Blocked" && !isLate(i));
    const prog = open.filter((i) => i.status === "In progress" && !isLate(i));
    let att = `<h2 class="card-title">🔥 Needs attention</h2>`;
    const rows = [...late, ...blocked, ...prog].slice(0, 5);
    att += rows.length ? rows.map(miniRow).join("") : `<p class="calm"><span class="big">😌</span> Nothing overdue or blocked.</p>`;
    $("#card-attention").innerHTML = att;
  }

  function renderTracks() {
    const all = items();
    const tracks = Object.keys(TRACK_COLOR).filter((t) => all.some((i) => i.track === t));
    $("#tracks").innerHTML = tracks.map((t) => {
      const list = all.filter((i) => i.track === t);
      const done = list.filter((i) => i.status === "Done").length;
      return `<div class="track" style="--c:${TRACK_COLOR[t]}" data-track="${esc(t)}" title="Show only ${esc(t)}">
        <span class="nm"><span class="dot"></span>${esc(t)}</span>
        <span class="ct">${done}/${list.length}</span>
        <div class="bar"><span style="width:${(done / list.length) * 100}%"></span></div>
      </div>`;
    }).join("");
  }

  // ---------- filters ----------
  function renderFilters() {
    $("#f-status").innerHTML = ["", ...STATUSES].map((s) =>
      `<button type="button" data-status="${esc(s)}" class="${ui.status === s ? "on" : ""}" aria-pressed="${ui.status === s}">${s || "All"}</button>`
    ).join("");

    const tracks = Object.keys(TRACK_COLOR).filter((t) => DATA.items.some((i) => i.track === t));
    $("#f-tracks").innerHTML = tracks.map((t) =>
      `<button type="button" class="chip-btn ${ui.tracks.has(t) ? "on" : ""}" style="--c:${TRACK_COLOR[t]}" data-track="${esc(t)}" aria-pressed="${ui.tracks.has(t)}">${esc(t)}</button>`
    ).join("");
  }

  function matches(i) {
    const q = ui.q.trim().toLowerCase();
    return (!q || `${i.id} ${i.task} ${i.output} ${i.stretch} ${i.notes} ${i.track} ${i.type}`.toLowerCase().includes(q)) &&
      (!ui.tracks.size || ui.tracks.has(i.track)) &&
      (!ui.status || i.status === ui.status);
  }

  // ---------- weeks ----------
  function currentWeek() {
    const open = DATA.items.filter((i) => daysUntil(i.due) >= 0).sort((a, b) => a.due.localeCompare(b.due));
    return open.length ? open[0].week : null;
  }

  function questTile(it) {
    const d = daysUntil(it.due);
    const late = isLate(it);
    const cls = STATUS_CLASS[it.status];
    const open = ui.open.has(it.id);
    const opts = STATUSES.map((s) => `<option ${s === it.status ? "selected" : ""}>${s}</option>`).join("");
    const link = it.link
      ? `<div class="q-link">🔗 ${isSafeUrl(it.link) ? `<a href="${esc(it.link)}" target="_blank" rel="noopener noreferrer">${esc(it.link)}</a>` : esc(it.link)}</div>`
      : "";

    return `<article class="quest ${late ? "late" : ""} ${it.status === "Done" ? "is-done" : ""} ${open ? "open" : ""}" style="--c:${TRACK_COLOR[it.track] || "#8b5cf6"}" data-id="${esc(it.id)}">
      <div class="q-main">
        <span class="q-icon" aria-hidden="true">${TYPE_ICON[it.type] || "⭐"}</span>
        <button type="button" class="q-open" aria-expanded="${open}" data-action="toggle">
          <span class="q-top">
            <span class="q-id">${esc(it.id)}</span>
            <span class="q-type">${esc(it.type)}</span>
            <span>· ${xpOf(it)} XP</span>
            ${late ? `<span class="q-late">${relLabel(d)}</span>` : ""}
            <span class="q-caret">▾</span>
          </span>
          <span class="q-task">${esc(it.task)}</span>
        </button>
        <button type="button" class="pill s-${cls}" data-action="cycle" title="Click to change status">${STATUS_ICON[it.status]} ${esc(it.status)}</button>
      </div>
      <div class="q-details">
        <p class="q-meta"><b>Track:</b> ${esc(it.track)} · <b>Due:</b> ${fmtShort(parseDate(it.due))}${it.status === "Done" ? "" : ` (${relLabel(d)})`}<br>
          <b>Evidence needed:</b> ${esc(it.output)}${it.stretch ? `<br><b>⭐ Stretch:</b> ${esc(it.stretch)}` : ""}</p>
        <div class="q-form">
          <select data-field="status" aria-label="Status for ${esc(it.id)}">${opts}</select>
          <input type="url" data-field="link" placeholder="Link to evidence (certificate, repo, deck…)" value="${esc(it.link)}" aria-label="Evidence link for ${esc(it.id)}">
          <textarea data-field="notes" rows="1" placeholder="Notes" aria-label="Notes for ${esc(it.id)}">${esc(it.notes)}</textarea>
        </div>
        ${link}
      </div>
    </article>`;
  }

  function renderWeeks() {
    const all = items();
    const cur = currentWeek();
    const weeks = [...new Set(all.map((i) => i.week))].sort((a, b) => a - b);
    let shown = 0;

    const html = weeks.map((w) => {
      const group = all.filter((i) => i.week === w);
      const visible = group.filter(matches);
      if (!visible.length) return "";
      shown++;
      const meta = WEEK_META[w] || { title: `Week ${w}`, c1: "#8b5cf6", c2: "#ec4899" };
      const done = group.filter((i) => i.status === "Done").length;
      const xpDone = group.filter((i) => i.status === "Done").reduce((s, i) => s + xpOf(i), 0);
      const xpAll = group.reduce((s, i) => s + xpOf(i), 0);
      const lastDue = group.reduce((m, i) => (i.due > m ? i.due : m), group[0].due);
      const start = new Date(parseDate(lastDue).getTime() - 4 * DAY);
      const cleared = done === group.length;

      return `<section class="week ${w === cur ? "current" : ""} ${cleared ? "cleared" : ""}" style="--w1:${meta.c1};--w2:${meta.c2}" aria-label="Week ${w}">
        <div class="week-head">
          ${w === cur ? `<span class="ribbon">YOU ARE HERE</span>` : ""}
          <div class="row">
            <div class="week-num">${w}</div>
            <div class="week-titles">
              <div class="week-label">Week ${w}</div>
              <div class="week-title">${esc(meta.title)}</div>
              <div class="week-dates">${fmtDay(start)} – ${fmtShort(parseDate(lastDue))}</div>
            </div>
            <div class="week-score">${done}/${group.length} done<span class="xp">${xpDone}/${xpAll} XP</span></div>
          </div>
          <div class="week-bar"><span style="width:${(done / group.length) * 100}%"></span></div>
        </div>
        <div class="week-body">${visible.map(questTile).join("")}</div>
      </section>`;
    }).join("");

    $("#weeks").innerHTML = shown ? html : `<p class="no-results">No quests match these filters 🔍</p>`;
  }

  function renderAll() {
    renderHero();
    renderCards();
    renderTracks();
    renderFilters();
    renderWeeks();
  }

  // ---------- status changes ----------
  function setStatus(id, status, originEl) {
    const r = rec(id);
    const was = r.status;
    if (was === status) return;
    r.status = status;
    if (status === "Done") r.doneOn = new Date().toISOString().slice(0, 10); else delete r.doneOn;
    saveState();
    renderAll();

    const pill = document.querySelector(`[data-id="${CSS.escape(id)}"] .pill`);
    if (pill) pill.classList.add("bump");

    if (status === "Done") {
      const it = DATA.items.find((i) => i.id === id);
      const box = (pill || originEl || document.body).getBoundingClientRect();
      confetti(box.left + box.width / 2, box.top + box.height / 2);
      toast(`+${xpOf(it)} XP · ${id} complete! 🎉`);
      const weekItems = items().filter((i) => i.week === it.week);
      if (weekItems.every((i) => i.status === "Done")) {
        setTimeout(() => { confetti(innerWidth / 2, innerHeight / 3, 160); toast(`Week ${it.week} cleared! 🏆`); }, 500);
      }
    }
  }

  function jumpTo(id) {
    ui.q = ""; $("#f-search").value = "";
    ui.tracks.clear(); ui.status = "";
    ui.open.add(id);
    renderAll();
    const el = document.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("flash");
    setTimeout(() => el.classList.remove("flash"), 1300);
  }

  // ---------- status update text ----------
  function buildUpdate() {
    const all = items();
    const done = all.filter((i) => i.status === "Done");
    const prog = all.filter((i) => i.status === "In progress");
    const blocked = all.filter((i) => i.status === "Blocked");
    const late = all.filter(isLate);
    const next = all.filter((i) => i.status !== "Done" && daysUntil(i.due) >= 0 && daysUntil(i.due) <= 7);
    const line = (i) => `- ${i.id} ${i.type}: ${i.task}${i.link ? ` (${i.link})` : ""}${i.notes ? ` — ${i.notes}` : ""}`;
    const section = (title, list) => list.length ? `\n${title}\n${list.map(line).join("\n")}\n` : "";

    return `Training update — ${DATA.person} — ${fmtDate(TODAY)}
Overall: ${done.length}/${all.length} items done (${Math.round((done.length / all.length) * 100)}%)
${section("Done:", done)}${section("In progress:", prog)}${section("Blocked:", blocked)}${section("Overdue:", late)}${section("Due in the next 7 days:", next)}`.trim();
  }

  async function copyUpdate() {
    const text = buildUpdate();
    try {
      await navigator.clipboard.writeText(text);
      toast("📋 Status update copied");
    } catch (e) {
      window.prompt("Copy your status update:", text);
    }
  }

  // ---------- export / import / reset ----------
  function exportJson() {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...state }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `training-tracker-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function importJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || typeof data.items !== "object") throw new Error("bad file");
        const ids = new Set(DATA.items.map((i) => i.id));
        const clean = {};
        for (const [id, r] of Object.entries(data.items)) {
          if (!ids.has(id) || !r) continue;
          clean[id] = {
            status: STATUSES.includes(r.status) ? r.status : "Not started",
            link: typeof r.link === "string" ? r.link : "",
            notes: typeof r.notes === "string" ? r.notes : "",
            ...(typeof r.doneOn === "string" ? { doneOn: r.doneOn } : {})
          };
        }
        state = { items: clean };
        saveState();
        renderAll();
        toast("⬆ Progress imported");
      } catch (e) {
        toast("That file isn't a tracker export");
      }
    };
    reader.readAsText(file);
  }

  function reset() {
    if (!confirm("Reset all statuses, links and notes? This can't be undone (export first if you want a backup).")) return;
    state = { items: {} };
    ui.open.clear();
    saveState();
    renderAll();
    toast("Progress reset");
  }

  // ---------- events ----------
  $("#weeks").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const id = btn.closest(".quest").dataset.id;
    if (btn.dataset.action === "toggle") {
      if (ui.open.has(id)) ui.open.delete(id); else ui.open.add(id);
      const q = btn.closest(".quest");
      q.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(q.classList.contains("open")));
    } else if (btn.dataset.action === "cycle") {
      const cur = rec(id).status;
      const nxt = STATUSES[(STATUSES.indexOf(cur) + 1) % STATUSES.length];
      setStatus(id, nxt, btn);
    }
  });

  $("#weeks").addEventListener("change", (e) => {
    const field = e.target.dataset.field;
    const q = e.target.closest(".quest");
    if (!field || !q) return;
    const id = q.dataset.id;
    if (field === "status") { setStatus(id, e.target.value, e.target); return; }
    rec(id)[field] = e.target.value.trim();
    saveState();
    if (field === "link") renderAll();
  });

  document.addEventListener("click", (e) => {
    const j = e.target.closest("[data-jump]");
    if (j) { jumpTo(j.dataset.jump); return; }

    const st = e.target.closest("#f-status [data-status]");
    if (st) { ui.status = st.dataset.status; renderFilters(); renderWeeks(); return; }

    const tr = e.target.closest("[data-track]");
    if (tr) {
      const t = tr.dataset.track;
      if (tr.classList.contains("track")) { ui.tracks = new Set([t]); }
      else if (ui.tracks.has(t)) ui.tracks.delete(t); else ui.tracks.add(t);
      renderFilters(); renderWeeks();
      if (tr.classList.contains("track")) $("#weeks").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  $("#f-search").addEventListener("input", (e) => { ui.q = e.target.value; renderWeeks(); });
  $("#btn-update").addEventListener("click", copyUpdate);
  $("#btn-export").addEventListener("click", exportJson);
  $("#file-import").addEventListener("change", (e) => {
    if (e.target.files[0]) importJson(e.target.files[0]);
    e.target.value = "";
  });
  $("#btn-reset").addEventListener("click", reset);

  $("#weeks").classList.add("intro");
  renderAll();
  setTimeout(() => $("#weeks").classList.remove("intro"), 700);
})();
