(function () {
  "use strict";

  const D = window.LQ_DATA;
  const S = window.LQ_STORE;
  const DAY = 24 * 60 * 60 * 1000;

  // ---------- theme config ----------
  const STATUSES = S.STATUSES;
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
  const TRACK_TITLE = {
    "Onboarding": "Base Camp", "AI full stack": "Build with AI", "ML & MLOps": "ML Lab", "AI & GenAI": "GenAI & RAG",
    "Agentic AI": "Agents Arena", "Data engineering": "Data Pipelines", "Computer vision & Spatial AI": "Vision Lab", "Showcase": "Showcase"
  };
  const TRACK_GRAD = {
    "Onboarding": ["#14b8a6", "#3b9eff"], "AI full stack": ["#6366f1", "#a855f7"], "ML & MLOps": ["#f59e0b", "#ff5c7a"],
    "AI & GenAI": ["#ec4899", "#f97316"], "Agentic AI": ["#8b5cf6", "#ec4899"], "Data engineering": ["#0ea5e9", "#22c55e"],
    "Computer vision & Spatial AI": ["#22c55e", "#eab308"], "Showcase": ["#ff7a3d", "#ec4899"]
  };
  const PERSON_COLOR = { NI: ["#6d3cf5", "#ff5c9a"], AK: ["#0ea5e9", "#22c55e"], RA: ["#f59e0b", "#ef4444"] };

  const TYPE_ICON = { "Setup": "🛠️", "Course": "📚", "Demo + deck": "🚀", "Cert": "🏅", "Showcase": "🎤", "Final demo day": "🏆" };
  const TYPE_XP = { "Setup": 50, "Course": 100, "Demo + deck": 200, "Cert": 150, "Showcase": 150, "Final demo day": 300 };
  const RANKS = [
    { min: 0, name: "Rookie", icon: "🌱" },
    { min: 400, name: "Apprentice", icon: "🧪" },
    { min: 1000, name: "Builder", icon: "🔧" },
    { min: 1800, name: "Engineer", icon: "⚡" },
    { min: 2600, name: "Champion", icon: "👑" }
  ];

  // ---------- helpers ----------
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isSafeUrl = (u) => /^https?:\/\//i.test(u);
  const initials = (name) => String(name).slice(0, 2).toUpperCase();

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
  const fmtStamp = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); };
  const daysUntil = (iso) => Math.round((parseDate(iso) - TODAY) / DAY);

  function relLabel(days) {
    if (days === 0) return "due today";
    if (days === 1) return "due tomorrow";
    if (days > 1) return `in ${days} days`;
    if (days === -1) return "1 day late";
    return `${-days} days late`;
  }

  // ---------- data access ----------
  const itemsFor = (pid) => D.itemsFor(pid).map((it) => ({ ...it, ...S.get(pid, it.id) }));
  const isLate = (it) => it.status !== "Done" && daysUntil(it.due) < 0;
  const xpOf = (it) => TYPE_XP[it.type] || 100;

  function rankFor(xp) {
    let r = 0;
    RANKS.forEach((rk, i) => { if (xp >= rk.min) r = i; });
    return { rank: RANKS[r], next: RANKS[r + 1] || null };
  }

  function weekMeta(group) {
    const primary = group.find((i) => i.type === "Demo + deck") || group.find((i) => i.type === "Course") ||
      group.find((i) => i.track !== "Showcase") || group[0];
    let title = TRACK_TITLE[primary.track] || "Week";
    let grad = TRACK_GRAD[primary.track] || ["#8b5cf6", "#ec4899"];
    if (primary.track === "AI full stack" && !group.some((i) => i.type === "Demo + deck")) { title = "Cloud Certified"; grad = ["#3b82f6", "#06b6d4"]; }
    const sc = group.find((i) => i.type === "Showcase");
    if (sc) { const m = sc.task.match(/Showcase #(\d+)/); title += ` + Showcase${m ? ` #${m[1]}` : ""}`; }
    if (group.some((i) => i.type === "Final demo day")) title += " + Grand Finale";
    return { title, c1: grad[0], c2: grad[1] };
  }

  function summary(pid) {
    const all = itemsFor(pid);
    const done = all.filter((i) => i.status === "Done");
    const xp = done.reduce((s, i) => s + xpOf(i), 0);
    const upcoming = all.filter((i) => i.status !== "Done" && daysUntil(i.due) >= 0).sort((a, b) => a.due.localeCompare(b.due));
    const openFuture = all.filter((i) => daysUntil(i.due) >= 0).sort((a, b) => a.due.localeCompare(b.due));
    const curWeek = openFuture.length ? openFuture[0].week : null;
    const lastDue = all.reduce((m, i) => (i.due > m ? i.due : m), all[0].due);
    return {
      all, done: done.length, total: all.length,
      pct: Math.round((done.length / all.length) * 100),
      xp, totalXp: all.reduce((s, i) => s + xpOf(i), 0),
      late: all.filter(isLate),
      prog: all.filter((i) => i.status === "In progress"),
      blocked: all.filter((i) => i.status === "Blocked"),
      awaiting: all.filter((i) => i.status === "Done" && !i.signoff),
      next: upcoming[0] || null,
      upcoming, curWeek, lastDue,
      curWeekTitle: curWeek == null ? "" : weekMeta(all.filter((i) => i.week === curWeek)).title
    };
  }

  // ---------- UI state ----------
  const ui = {
    user: S.currentUser(),
    viewing: null,          // lead: person id being viewed
    open: new Set(),        // expanded quest ids
    tracks: new Set(), status: "", q: "",
    intro: true
  };

  function canSee(pid) {
    if (!ui.user) return false;
    if (ui.user.role === "fresher") return ui.user.personId === pid;
    return ui.user.team.includes(pid);
  }

  // ---------- toast ----------
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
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

  // =====================================================================
  // LOGIN
  // =====================================================================
  function renderLogin() {
    const accounts = [
      ...D.people.map((p) => ({ username: p.username, name: p.name, sub: `Fresher · ${p.id}`, c: PERSON_COLOR[p.id] })),
      ...D.leads.map((l) => ({ username: l.username, name: l.name, sub: `Lead · ${D.people.filter((p) => p.lead === l.username).map((p) => p.name).join(", ")}`, c: ["#334155", "#64748b"] }))
    ];
    $("#app").innerHTML = `
      <div class="login-wrap">
        <div class="login-card">
          <div class="brand brand-dark"><span class="logo">◆</span> Learning Quest</div>
          <h1>Sign in</h1>
          <p class="muted">Track your fresher training, or your team's.</p>
          <form id="login-form" novalidate>
            <label>Username<input name="username" autocomplete="username" required></label>
            <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
            <p class="login-error" id="login-error" role="alert"></p>
            <button type="submit" class="btn-solid block">Sign in</button>
          </form>
          <div class="demo-box">
            <div class="demo-head"><span class="demo-tag">Demo mode</span> Quick sign-in</div>
            <div class="demo-list">
              ${accounts.map((a) => `<button type="button" class="demo-acct" data-action="quick-login" data-username="${esc(a.username)}">
                <span class="avatar" style="--a1:${a.c[0]};--a2:${a.c[1]}">${esc(initials(a.name))}</span>
                <span class="demo-text"><b>${esc(a.name)}</b><small>${esc(a.sub)}</small></span>
                <span class="demo-go">→</span>
              </button>`).join("")}
            </div>
          </div>
        </div>
      </div>`;
    const f = $("#login-form");
    f.username.focus();
  }

  function doLogin(username, password) {
    const user = S.login(username, password);
    if (!user) return false;
    ui.user = user;
    ui.viewing = null;
    resetFilters();
    ui.intro = true;
    render();
    window.scrollTo(0, 0);
    toast(`Welcome, ${user.name} 👋`);
    return true;
  }

  // =====================================================================
  // SHARED PIECES
  // =====================================================================
  function topnav() {
    const u = ui.user;
    const sub = u.role === "fresher" ? `Fresher · Lead: ${u.leadName}` : `Lead · ${u.team.length} fresher${u.team.length === 1 ? "" : "s"}`;
    const c = u.role === "fresher" ? PERSON_COLOR[u.personId] : ["#334155", "#64748b"];
    return `<nav class="topnav">
      <div class="brand"><span class="logo">◆</span> Learning Quest <span class="demo-tag light">Demo mode</span></div>
      <div class="user-chip">
        <span class="avatar" style="--a1:${c[0]};--a2:${c[1]}">${esc(initials(u.name))}</span>
        <span class="uc-text"><b>${esc(u.name)}</b><small>${esc(sub)}</small></span>
        <button type="button" class="btn" data-action="logout">Sign out</button>
      </div>
    </nav>`;
  }

  function ring(pct, sub) {
    return `<div class="ring-box">
      <svg class="ring" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="50" class="ring-track"/>
        <circle cx="60" cy="60" r="50" class="ring-fill" style="stroke-dashoffset:${314.16 * (1 - pct / 100)}"/>
      </svg>
      <div class="ring-label"><div class="ring-pct">${pct}%</div><div class="ring-sub">${esc(sub)}</div></div>
    </div>`;
  }

  function miniRing(pct) {
    return `<svg class="mini-ring" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="18" class="mr-track"/>
      <circle cx="22" cy="22" r="18" class="mr-fill" style="stroke-dashoffset:${113.1 * (1 - pct / 100)}"/>
    </svg>`;
  }

  function footer() {
    return `<footer class="wrap foot">
      <span>💾 Demo mode: data is saved in this browser only. Use Export to back it up.</span>
      <button type="button" class="link-btn" data-action="reset">Reset demo data</button>
    </footer>`;
  }

  function miniRow(it, pid, extra) {
    const d = daysUntil(it.due);
    const tag = extra || (it.status === "Done" ? "done" : relLabel(d));
    return `<button type="button" class="mini" data-jump="${esc(it.id)}" data-person="${esc(pid)}">
      <span class="ico">${TYPE_ICON[it.type] || "⭐"}</span>
      <span class="mid">${esc(it.id)}</span>
      <span class="mini-type">${esc(it.type)}</span>
      <span class="tag ${!extra && d < 0 && it.status !== "Done" ? "late" : ""}">${esc(tag)}</span>
    </button>`;
  }

  // =====================================================================
  // BOARD (one fresher) — used by the fresher, and by a lead viewing a fresher
  // =====================================================================
  function renderBoard(pid) {
    const p = D.person(pid);
    const s = summary(pid);
    const asLead = ui.user.role === "lead";
    const lead = D.leads.find((l) => l.username === p.lead);
    const { rank, next } = rankFor(s.xp);
    const span = next ? next.min - rank.min : 1;
    const into = next ? s.xp - rank.min : 1;
    const left = Math.max(0, daysUntil(s.lastDue));

    const eyebrow = asLead
      ? `<button type="button" class="back" data-action="back">← Team</button> Viewing ${esc(p.name)}'s board as lead`
      : `Lead: ${esc(lead ? lead.name : "")} · Today: ${fmtDate(TODAY)}`;

    $("#app").innerHTML = `
      <header class="hero" style="--h1:${PERSON_COLOR[pid][0]};--h2:${PERSON_COLOR[pid][1]}">
        <div class="wrap">
          ${topnav()}
          <div class="hero-inner">
            <div class="hero-text">
              <p class="eyebrow">${eyebrow}</p>
              <h1>${esc(p.name)}'s <span class="grad">Learning Quest</span></h1>
              <p class="hero-sub">${esc(D.program)} · ${esc(p.id)} · ${fmtDay(parseDate("2026-11-27"))} – ${fmtDate(parseDate(s.lastDue))} · ${left} days to Grand Finale</p>
              <div class="rank">
                <span class="rank-badge">${rank.icon}</span>
                <div class="rank-meta">
                  <div class="rank-line"><b>${rank.name}</b><span>${s.xp} / ${s.totalXp} XP</span></div>
                  <div class="xp-bar"><span style="width:${Math.min(100, (into / span) * 100)}%"></span></div>
                  <div class="rank-next">${next ? `${next.min - s.xp} XP to ${next.icon} ${next.name}` : "Max rank reached 🎉"}</div>
                </div>
              </div>
              <div class="hero-actions">
                <button type="button" class="btn btn-primary" data-action="copy-update" data-person="${esc(pid)}">📋 Copy status update</button>
                <button type="button" class="btn" data-action="export">⬇ Export</button>
                <button type="button" class="btn" data-action="import">⬆ Import</button>
              </div>
            </div>
            ${ring(s.pct, `${s.done} of ${s.total} quests`)}
          </div>
        </div>
      </header>

      <main class="wrap">
        <section class="cards-3">
          <div class="card glow-pink">${nextCard(s, pid)}</div>
          <div class="card glow-violet">${attentionCard(s, pid, asLead)}</div>
          <div class="card glow-blue"><h2 class="card-title">🧭 Tracks</h2>${tracksHtml(s.all)}</div>
        </section>

        <section class="toolbar" aria-label="Filters">
          <div class="search"><span aria-hidden="true">🔎</span><input type="search" id="f-search" placeholder="Search quests…" aria-label="Search" value="${esc(ui.q)}"></div>
          <div class="seg" id="f-status" role="group" aria-label="Filter by status"></div>
          <div class="chips" id="f-tracks" role="group" aria-label="Filter by track"></div>
        </section>

        <section class="weeks ${ui.intro ? "intro" : ""}" id="weeks" aria-label="Weekly plan"></section>
      </main>
      ${footer()}`;

    renderFilters(s.all);
    renderWeeks(pid);
    if (ui.intro) { ui.intro = false; setTimeout(() => { const w = $("#weeks"); if (w) w.classList.remove("intro"); }, 700); }
  }

  function nextCard(s, pid) {
    let html = `<h2 class="card-title">⏰ Next deadline</h2>`;
    if (!s.next) return html + `<p class="calm"><span class="big">🎉</span> No deadlines left.</p>`;
    const d = daysUntil(s.next.due);
    const batch = s.upcoming.filter((i) => i.due === s.next.due);
    return html + `<div class="countdown"><span class="num">${d === 0 ? "Today" : d}</span>${d === 0 ? "" : `<span class="unit">${d === 1 ? "day" : "days"}</span>`}</div>
      <div class="next-date">${fmtDate(parseDate(s.next.due))}</div>
      ${batch.map((i) => miniRow(i, pid)).join("")}`;
  }

  function attentionCard(s, pid, asLead) {
    let html = `<h2 class="card-title">🔥 Needs attention</h2>`;
    const rows = [];
    s.late.forEach((i) => rows.push(miniRow(i, pid)));
    s.blocked.filter((i) => !isLate(i)).forEach((i) => rows.push(miniRow(i, pid, "blocked")));
    if (asLead) s.awaiting.forEach((i) => rows.push(miniRow(i, pid, "needs sign-off")));
    s.prog.filter((i) => !isLate(i)).forEach((i) => rows.push(miniRow(i, pid, "in progress")));
    return html + (rows.length ? rows.slice(0, 6).join("") : `<p class="calm"><span class="big">😌</span> Nothing overdue or blocked.</p>`);
  }

  function tracksHtml(all) {
    const tracks = Object.keys(TRACK_COLOR).filter((t) => all.some((i) => i.track === t));
    return tracks.map((t) => {
      const list = all.filter((i) => i.track === t);
      const done = list.filter((i) => i.status === "Done").length;
      return `<div class="track" style="--c:${TRACK_COLOR[t]}" data-track-only="${esc(t)}" title="Show only ${esc(t)}">
        <span class="nm"><span class="dot"></span>${esc(t)}</span>
        <span class="ct">${done}/${list.length}</span>
        <div class="bar"><span style="width:${(done / list.length) * 100}%"></span></div>
      </div>`;
    }).join("");
  }

  function renderFilters(all) {
    const st = $("#f-status");
    const tr = $("#f-tracks");
    if (!st || !tr) return;
    st.innerHTML = ["", ...STATUSES].map((s) =>
      `<button type="button" data-status="${esc(s)}" class="${ui.status === s ? "on" : ""}" aria-pressed="${ui.status === s}">${s || "All"}</button>`).join("");
    const tracks = Object.keys(TRACK_COLOR).filter((t) => all.some((i) => i.track === t));
    tr.innerHTML = tracks.map((t) =>
      `<button type="button" class="chip-btn ${ui.tracks.has(t) ? "on" : ""}" style="--c:${TRACK_COLOR[t]}" data-track="${esc(t)}" aria-pressed="${ui.tracks.has(t)}">${esc(t)}</button>`).join("");
  }

  function resetFilters() { ui.tracks.clear(); ui.status = ""; ui.q = ""; ui.open.clear(); }

  function matches(i) {
    const q = ui.q.trim().toLowerCase();
    return (!q || `${i.id} ${i.task} ${i.output} ${i.stretch} ${i.notes} ${i.track} ${i.type}`.toLowerCase().includes(q)) &&
      (!ui.tracks.size || ui.tracks.has(i.track)) &&
      (!ui.status || i.status === ui.status);
  }

  function commentsHtml(it) {
    const list = it.comments.map((c) => `<div class="comment ${c.role === "lead" ? "from-lead" : ""}">
        <span class="avatar sm" style="--a1:${c.role === "lead" ? "#334155" : "#6d3cf5"};--a2:${c.role === "lead" ? "#64748b" : "#ff5c9a"}">${esc(initials(c.name))}</span>
        <div class="c-body"><div class="c-head"><b>${esc(c.name)}</b> <small>${c.role === "lead" ? "Lead" : "Fresher"} · ${esc(fmtStamp(c.at))}</small></div><p>${esc(c.text)}</p></div>
      </div>`).join("");
    return `<div class="comments">
      <div class="c-title">💬 Comments${it.comments.length ? ` (${it.comments.length})` : ""}</div>
      ${list || `<p class="c-empty">No comments yet.</p>`}
      <div class="comment-add">
        <textarea rows="1" data-comment placeholder="${ui.user.role === "lead" ? "Leave feedback for the fresher…" : "Reply to your lead…"}" aria-label="Add a comment on ${esc(it.id)}"></textarea>
        <button type="button" class="btn-solid sm" data-action="comment">Post</button>
      </div>
    </div>`;
  }

  function signoffHtml(it, asLead) {
    if (it.signoff) {
      return `<div class="signoff on">✔ Signed off by ${esc(it.signoff.name)} · ${esc(fmtStamp(it.signoff.at))}
        ${asLead ? `<button type="button" class="link-btn" data-action="unsignoff">Undo</button>` : ""}</div>`;
    }
    if (asLead) {
      return `<div class="signoff">${it.status === "Done" ? "Marked done, waiting for your sign-off." : "Not marked done yet."}
        <button type="button" class="btn-solid sm" data-action="signoff">✔ Sign off</button></div>`;
    }
    return it.status === "Done" ? `<div class="signoff">⏳ Waiting for lead sign-off</div>` : "";
  }

  function questTile(it, pid) {
    const asLead = ui.user.role === "lead";
    const d = daysUntil(it.due);
    const late = isLate(it);
    const cls = STATUS_CLASS[it.status];
    const open = ui.open.has(it.id);
    const linkHtml = it.link
      ? (isSafeUrl(it.link) ? `<a href="${esc(it.link)}" target="_blank" rel="noopener noreferrer">${esc(it.link)}</a>` : esc(it.link))
      : "";

    const pill = asLead
      ? `<span class="pill static s-${cls}" title="Only ${esc(D.person(pid).name)} can change the status">${STATUS_ICON[it.status]} ${esc(it.status)}</span>`
      : `<button type="button" class="pill s-${cls}" data-action="cycle" title="Click to change status">${STATUS_ICON[it.status]} ${esc(it.status)}</button>`;

    const editor = asLead
      ? `<div class="readonly">
           <div><b>Evidence:</b> ${linkHtml || `<span class="muted">No link yet</span>`}</div>
           <div><b>Fresher's notes:</b> ${it.notes ? esc(it.notes) : `<span class="muted">None</span>`}</div>
         </div>`
      : `<div class="q-form">
           <select data-field="status" aria-label="Status for ${esc(it.id)}">${STATUSES.map((s) => `<option ${s === it.status ? "selected" : ""}>${s}</option>`).join("")}</select>
           <input type="url" data-field="link" placeholder="Link to evidence (certificate, repo, deck…)" value="${esc(it.link)}" aria-label="Evidence link for ${esc(it.id)}">
           <textarea data-field="notes" rows="1" placeholder="Notes" aria-label="Notes for ${esc(it.id)}">${esc(it.notes)}</textarea>
         </div>
         ${linkHtml ? `<div class="q-link">🔗 ${linkHtml}</div>` : ""}`;

    return `<article class="quest ${late ? "late" : ""} ${it.status === "Done" ? "is-done" : ""} ${open ? "open" : ""}" style="--c:${TRACK_COLOR[it.track] || "#8b5cf6"}" data-id="${esc(it.id)}" data-person="${esc(pid)}">
      <div class="q-main">
        <span class="q-icon" aria-hidden="true">${TYPE_ICON[it.type] || "⭐"}</span>
        <button type="button" class="q-open" aria-expanded="${open}" data-action="toggle">
          <span class="q-top">
            <span class="q-id">${esc(it.id)}</span>
            <span class="q-type">${esc(it.type)}</span>
            <span>· ${xpOf(it)} XP</span>
            ${late ? `<span class="q-late">${relLabel(d)}</span>` : ""}
            ${it.signoff ? `<span class="q-signed">✔ Signed off</span>` : ""}
            ${it.comments.length ? `<span class="q-cc">💬 ${it.comments.length}</span>` : ""}
            <span class="q-caret">▾</span>
          </span>
          <span class="q-task">${esc(it.task)}</span>
        </button>
        ${pill}
      </div>
      <div class="q-details">
        <p class="q-meta"><b>Track:</b> ${esc(it.track)} · <b>Due:</b> ${fmtShort(parseDate(it.due))}${it.status === "Done" ? "" : ` (${relLabel(d)})`}<br>
          <b>Evidence needed:</b> ${esc(it.output)}${it.stretch ? `<br><b>⭐ Stretch:</b> ${esc(it.stretch)}` : ""}</p>
        ${editor}
        ${signoffHtml(it, asLead)}
        ${commentsHtml(it)}
      </div>
    </article>`;
  }

  function renderWeeks(pid) {
    const box = $("#weeks");
    if (!box) return;
    const s = summary(pid);
    const weeks = [...new Set(s.all.map((i) => i.week))].sort((a, b) => a - b);
    let shown = 0;
    const html = weeks.map((w) => {
      const group = s.all.filter((i) => i.week === w);
      const visible = group.filter(matches);
      if (!visible.length) return "";
      shown++;
      const meta = weekMeta(group);
      const done = group.filter((i) => i.status === "Done").length;
      const xpDone = group.filter((i) => i.status === "Done").reduce((t, i) => t + xpOf(i), 0);
      const xpAll = group.reduce((t, i) => t + xpOf(i), 0);
      const lastDue = group.reduce((m, i) => (i.due > m ? i.due : m), group[0].due);
      const start = new Date(parseDate(lastDue).getTime() - 4 * DAY);
      const cleared = done === group.length;
      return `<section class="week ${w === s.curWeek ? "current" : ""} ${cleared ? "cleared" : ""}" style="--w1:${meta.c1};--w2:${meta.c2}" aria-label="Week ${w}">
        <div class="week-head">
          ${w === s.curWeek ? `<span class="ribbon">${ui.user.role === "lead" ? "THIS WEEK" : "YOU ARE HERE"}</span>` : ""}
          <div class="row">
            <div class="week-num">${w}</div>
            <div class="week-titles">
              <div class="week-label">Week ${w}${cleared ? ` <span class="cleared-tag">✓ Cleared</span>` : ""}</div>
              <div class="week-title">${esc(meta.title)}</div>
              <div class="week-dates">${fmtDay(start)} – ${fmtShort(parseDate(lastDue))}</div>
            </div>
            <div class="week-score">${done}/${group.length} done<span class="xp">${xpDone}/${xpAll} XP</span></div>
          </div>
          <div class="week-bar"><span style="width:${(done / group.length) * 100}%"></span></div>
        </div>
        <div class="week-body">${visible.map((i) => questTile(i, pid)).join("")}</div>
      </section>`;
    }).join("");
    box.innerHTML = shown ? html : `<p class="no-results">No quests match these filters 🔍</p>`;
  }

  // =====================================================================
  // TEAM (lead home)
  // =====================================================================
  function renderTeam() {
    const u = ui.user;
    const team = u.team.map((pid) => ({ p: D.person(pid), s: summary(pid) }));
    const total = team.reduce((t, m) => t + m.s.total, 0);
    const done = team.reduce((t, m) => t + m.s.done, 0);
    const pct = total ? Math.round((done / total) * 100) : 0;
    const late = team.reduce((t, m) => t + m.s.late.length, 0);
    const awaiting = team.reduce((t, m) => t + m.s.awaiting.length, 0);

    const memberCard = ({ p, s }) => {
      const { rank } = rankFor(s.xp);
      const c = PERSON_COLOR[p.id];
      return `<article class="member" style="--m1:${c[0]};--m2:${c[1]}">
        <div class="member-head">
          <span class="avatar lg" style="--a1:${c[0]};--a2:${c[1]}">${esc(initials(p.name))}</span>
          <div class="mh-text">
            <h3>${esc(p.name)}</h3>
            <div class="muted small">${esc(p.id)} · ${rank.icon} ${rank.name} · ${s.xp} XP</div>
          </div>
          <div class="mh-ring">${miniRing(s.pct)}<span>${s.pct}%</span></div>
        </div>
        <div class="member-stats">
          <div><b>${s.done}/${s.total}</b><small>done</small></div>
          <div><b>${s.prog.length}</b><small>in progress</small></div>
          <div class="${s.late.length ? "bad" : ""}"><b>${s.late.length}</b><small>overdue</small></div>
          <div class="${s.awaiting.length ? "warn" : ""}"><b>${s.awaiting.length}</b><small>to sign off</small></div>
        </div>
        <div class="member-line">📍 ${s.curWeek == null ? "Program complete" : `Week ${s.curWeek} · ${esc(s.curWeekTitle)}`}</div>
        <div class="member-line">⏰ ${s.next ? `Next: <span class="mono">${esc(s.next.id)}</span> ${esc(s.next.type)} · ${relLabel(daysUntil(s.next.due))}` : "No deadlines left"}</div>
        <button type="button" class="btn-solid block" data-action="open-person" data-person="${esc(p.id)}">Open ${esc(p.name)}'s board →</button>
      </article>`;
    };

    const attention = [];
    team.forEach(({ p, s }) => {
      s.late.forEach((i) => attention.push(miniRow(i, p.id, `${p.name} · ${relLabel(daysUntil(i.due))}`)));
      s.awaiting.forEach((i) => attention.push(miniRow(i, p.id, `${p.name} · needs sign-off`)));
      s.blocked.filter((i) => !isLate(i)).forEach((i) => attention.push(miniRow(i, p.id, `${p.name} · blocked`)));
    });

    const recent = [];
    team.forEach(({ p, s }) => s.all.forEach((i) => i.comments.forEach((c) => recent.push({ p, i, c }))));
    recent.sort((a, b) => String(b.c.at).localeCompare(String(a.c.at)));

    $("#app").innerHTML = `
      <header class="hero" style="--h1:#1e293b;--h2:#6d3cf5">
        <div class="wrap">
          ${topnav()}
          <div class="hero-inner">
            <div class="hero-text">
              <p class="eyebrow">Lead dashboard · Today: ${fmtDate(TODAY)}</p>
              <h1>${esc(u.name)}'s <span class="grad">Team</span></h1>
              <p class="hero-sub">${team.length} fresher${team.length === 1 ? "" : "s"}: ${team.map((m) => esc(m.p.name)).join(", ")}</p>
              <div class="hero-pills">
                <span class="hp ${late ? "bad" : ""}">${late} overdue</span>
                <span class="hp ${awaiting ? "warn" : ""}">${awaiting} awaiting your sign-off</span>
                <span class="hp">${done}/${total} quests done</span>
              </div>
              <div class="hero-actions">
                <button type="button" class="btn btn-primary" data-action="copy-team">📋 Copy team summary</button>
                <button type="button" class="btn" data-action="export">⬇ Export</button>
                <button type="button" class="btn" data-action="import">⬆ Import</button>
              </div>
            </div>
            ${ring(pct, "team progress")}
          </div>
        </div>
      </header>

      <main class="wrap">
        <section class="team-grid">${team.map(memberCard).join("")}</section>
        <section class="grid-2">
          <div class="card glow-violet">
            <h2 class="card-title">🔥 Needs your attention</h2>
            ${attention.length ? attention.slice(0, 10).join("") : `<p class="calm"><span class="big">😌</span> Nothing overdue, blocked or waiting for sign-off.</p>`}
          </div>
          <div class="card glow-blue">
            <h2 class="card-title">💬 Recent comments</h2>
            ${recent.length ? recent.slice(0, 6).map(({ p, i, c }) => `<button type="button" class="mini" data-jump="${esc(i.id)}" data-person="${esc(p.id)}">
                <span class="mid">${esc(i.id)}</span><span class="mini-type"><b>${esc(c.name)}:</b> ${esc(c.text.length > 60 ? c.text.slice(0, 60) + "…" : c.text)}</span>
                <span class="tag">${esc(fmtStamp(c.at))}</span></button>`).join("") : `<p class="calm">No comments yet. Open a fresher's board and click any quest to leave feedback.</p>`}
          </div>
        </section>
      </main>
      ${footer()}`;
  }

  // =====================================================================
  // ROUTER
  // =====================================================================
  function render() {
    if (!ui.user) return renderLogin();
    if (ui.user.role === "fresher") return renderBoard(ui.user.personId);
    if (ui.viewing && canSee(ui.viewing)) return renderBoard(ui.viewing);
    ui.viewing = null;
    return renderTeam();
  }

  function currentPid() {
    if (!ui.user) return null;
    return ui.user.role === "fresher" ? ui.user.personId : ui.viewing;
  }

  // ---------- actions ----------
  function setStatus(pid, id, status) {
    if (ui.user.role !== "fresher" || ui.user.personId !== pid) return;
    const before = S.get(pid, id).status;
    if (before === status) return;
    S.update(pid, id, { status });
    render();
    const pill = document.querySelector(`.quest[data-id="${CSS.escape(id)}"] .pill`);
    if (pill) pill.classList.add("bump");
    if (status === "Done") {
      const it = D.itemsFor(pid).find((i) => i.id === id);
      const box = (pill || document.body).getBoundingClientRect();
      confetti(box.left + box.width / 2, box.top + box.height / 2);
      toast(`+${xpOf(it)} XP · ${id} complete! 🎉`);
      if (itemsFor(pid).filter((i) => i.week === it.week).every((i) => i.status === "Done")) {
        setTimeout(() => { confetti(innerWidth / 2, innerHeight / 3, 160); toast(`Week ${it.week} cleared! 🏆`); }, 500);
      }
    }
  }

  function jumpTo(pid, id) {
    if (!canSee(pid)) return;
    if (ui.user.role === "lead" && ui.viewing !== pid) { ui.viewing = pid; ui.intro = false; resetFilters(); }
    ui.q = ""; ui.tracks.clear(); ui.status = "";
    ui.open.add(id);
    render();
    const el = document.querySelector(`.quest[data-id="${CSS.escape(id)}"]`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("flash");
    setTimeout(() => el.classList.remove("flash"), 1300);
  }

  function personUpdate(pid) {
    const p = D.person(pid);
    const s = summary(pid);
    const line = (i) => `- ${i.id} ${i.type}: ${i.task}${i.link ? ` (${i.link})` : ""}${i.notes ? ` — ${i.notes}` : ""}${i.signoff ? ` [signed off by ${i.signoff.name}]` : ""}`;
    const section = (title, list) => list.length ? `\n${title}\n${list.map(line).join("\n")}\n` : "";
    const soon = s.upcoming.filter((i) => daysUntil(i.due) <= 7);
    return `Training update — ${p.name} (${p.id}) — ${fmtDate(TODAY)}
Overall: ${s.done}/${s.total} items done (${s.pct}%)
${section("Done:", s.all.filter((i) => i.status === "Done"))}${section("In progress:", s.prog)}${section("Blocked:", s.blocked)}${section("Overdue:", s.late)}${section("Due in the next 7 days:", soon)}`.trim();
  }

  function teamUpdate() {
    const lines = ui.user.team.map((pid) => {
      const p = D.person(pid);
      const s = summary(pid);
      return `- ${p.name} (${p.id}): ${s.done}/${s.total} done (${s.pct}%), ${s.late.length} overdue, ${s.awaiting.length} awaiting sign-off` +
        (s.next ? `; next: ${s.next.id} ${s.next.type} ${relLabel(daysUntil(s.next.due))}` : "");
    });
    return `Team update — ${ui.user.name} — ${fmtDate(TODAY)}\n${lines.join("\n")}`;
  }

  async function copyText(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch (e) { window.prompt("Copy this:", text); }
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...S.exportAll() }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `learning-quest-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ---------- events ----------
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "login-form") return;
    e.preventDefault();
    const f = e.target;
    if (!doLogin(f.username.value, f.password.value)) {
      $("#login-error").textContent = "Wrong username or password.";
      f.password.value = "";
      f.password.focus();
    }
  });

  document.addEventListener("click", (e) => {
    const t = e.target;

    const j = t.closest("[data-jump]");
    if (j) { jumpTo(j.dataset.person, j.dataset.jump); return; }

    const st = t.closest("#f-status [data-status]");
    if (st) { ui.status = st.dataset.status; renderFilters(summary(currentPid()).all); renderWeeks(currentPid()); return; }

    const only = t.closest("[data-track-only]");
    if (only) {
      ui.tracks = new Set([only.dataset.trackOnly]);
      renderFilters(summary(currentPid()).all); renderWeeks(currentPid());
      $("#weeks").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const tr = t.closest("#f-tracks [data-track]");
    if (tr) {
      const name = tr.dataset.track;
      if (ui.tracks.has(name)) ui.tracks.delete(name); else ui.tracks.add(name);
      renderFilters(summary(currentPid()).all); renderWeeks(currentPid());
      return;
    }

    const a = t.closest("[data-action]");
    if (!a) return;
    const quest = a.closest(".quest");
    const qid = quest && quest.dataset.id;
    const qpid = quest && quest.dataset.person;

    switch (a.dataset.action) {
      case "quick-login":
        doLogin(a.dataset.username, D.DEMO_PASSWORDS[a.dataset.username]);
        break;
      case "logout":
        S.logout(); ui.user = null; ui.viewing = null; resetFilters(); render(); window.scrollTo(0, 0);
        break;
      case "open-person":
        if (canSee(a.dataset.person)) { ui.viewing = a.dataset.person; resetFilters(); ui.intro = true; render(); window.scrollTo(0, 0); }
        break;
      case "back":
        ui.viewing = null; resetFilters(); render(); window.scrollTo(0, 0);
        break;
      case "toggle":
        if (ui.open.has(qid)) ui.open.delete(qid); else ui.open.add(qid);
        quest.classList.toggle("open");
        a.setAttribute("aria-expanded", String(quest.classList.contains("open")));
        break;
      case "cycle": {
        const cur = S.get(qpid, qid).status;
        setStatus(qpid, qid, STATUSES[(STATUSES.indexOf(cur) + 1) % STATUSES.length]);
        break;
      }
      case "comment": {
        const ta = quest.querySelector("[data-comment]");
        if (!ta.value.trim()) { ta.focus(); return; }
        if (!canSee(qpid)) return;
        S.addComment(qpid, qid, ui.user, ta.value);
        ui.open.add(qid);
        render();
        toast("💬 Comment posted");
        break;
      }
      case "signoff":
        if (ui.user.role !== "lead" || !canSee(qpid)) return;
        S.setSignoff(qpid, qid, ui.user);
        ui.open.add(qid);
        render();
        { const el = document.querySelector(`.quest[data-id="${CSS.escape(qid)}"] .signoff`);
          if (el) { const b = el.getBoundingClientRect(); confetti(b.left + 60, b.top + b.height / 2, 50); } }
        toast(`✔ ${qid} signed off`);
        break;
      case "unsignoff":
        if (ui.user.role !== "lead" || !canSee(qpid)) return;
        S.setSignoff(qpid, qid, null);
        ui.open.add(qid);
        render();
        break;
      case "copy-update":
        copyText(personUpdate(a.dataset.person), "📋 Status update copied");
        break;
      case "copy-team":
        copyText(teamUpdate(), "📋 Team summary copied");
        break;
      case "export":
        exportJson();
        break;
      case "import":
        $("#file-import").click();
        break;
      case "reset":
        if (confirm("Reset ALL demo data (every fresher's statuses, links, notes, comments and sign-offs)? This can't be undone. Export first if you want a backup.")) {
          S.resetAll(); ui.open.clear(); render(); toast("Demo data reset");
        }
        break;
    }
  });

  document.addEventListener("change", (e) => {
    const field = e.target.dataset && e.target.dataset.field;
    const quest = e.target.closest && e.target.closest(".quest");
    if (!field || !quest || !ui.user || ui.user.role !== "fresher") return;
    const pid = quest.dataset.person;
    const id = quest.dataset.id;
    if (pid !== ui.user.personId) return;
    if (field === "status") { setStatus(pid, id, e.target.value); return; }
    S.update(pid, id, { [field]: e.target.value });
    if (field === "link") render();
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "f-search") { ui.q = e.target.value; renderWeeks(currentPid()); }
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.matches && e.target.matches("[data-comment]") && e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      const btn = e.target.closest(".quest").querySelector('[data-action="comment"]');
      if (btn) btn.click();
    }
  });

  $("#file-import").addEventListener("change", (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try { S.importAll(JSON.parse(reader.result)); render(); toast("⬆ Data imported"); }
      catch (err) { toast("That file isn't a Learning Quest export"); }
    };
    reader.readAsText(file);
  });

  // Another tab changed the data (e.g. fresher and lead open side by side).
  S.onChange(() => { if (ui.user) render(); });

  render();
})();
