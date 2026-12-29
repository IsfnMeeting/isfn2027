/* ISFN 2027 meeting app - layout and behaviour only.
   All content comes from data/info.js, data/program.js and data/posters.js. */
(function () {
  "use strict";
  const INFO = window.INFO || {}, PROGRAM = window.PROGRAM || { days: [] }, POSTERS = window.POSTERS || [];
  const DAYS = PROGRAM.days;
  const $ = (s) => document.querySelector(s);
  const view = $("#view");

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const paras = (t) => esc(t).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
  const toMin = (h) => { const m = /(\d\d?):(\d\d)/.exec(h || ""); return m ? +m[1] * 60 + +m[2] : null; };
  const initials = (n) => n.replace(/\(.*?\)/g, "").replace(/^(Prof\.|Dr\.)\s*/, "").split(/[\s-]+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const surname = (n) => { const w = n.replace(/\(.*?\)|,.*$/g, "").replace(/^(Prof\.|Dr\.)\s*/, "").trim().split(/\s+/); return (w[w.length - 1] || "").toLowerCase(); };
  const store = {
    get(k, d) { try { const v = localStorage.getItem("isfn27-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("isfn27-" + k, JSON.stringify(v)); } catch (e) {} },
  };
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>';
  const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const tbd = (v) => (!v || /^TBD$/i.test(v) ? '<span class="tbd">TBD</span>' : esc(v));

  /* ---------- index of talks ---------- */
  const TALKS = {};      // id -> {talk, session, day}
  DAYS.forEach((d) => d.items.forEach((it) => (it.sessions || []).forEach((s) => s.talks.forEach((t) => { TALKS[t.id] = { t, s, d }; }))));
  const POSTER_BY = {}; POSTERS.forEach((p) => { POSTER_BY["P-" + p.board] = p; });

  /* ---------- state ---------- */
  let fav = new Set(store.get("fav", []));
  const state = { day: store.get("day", null), hall: "all", sday: "all", pday: "sun", q: "", pq: "", topic: "" };

  /* ---------- time (Israel); test with ?now=2027-01-11T09:15 ---------- */
  function nowIL() {
    const q = new URLSearchParams(location.search).get("now");
    if (q && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(q)) return { date: q.slice(0, 10), min: toMin(q.slice(11, 16)) };
    try {
      const p = {};
      new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
        .formatToParts(new Date()).forEach((x) => (p[x.type] = x.value));
      return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
    } catch (e) { return { date: "", min: 0 }; }
  }
  const todayId = () => { const n = nowIL(); const d = DAYS.find((x) => x.iso === n.date); return d ? d.id : null; };
  function status(d, start, end) {
    const n = nowIL();
    if (n.date !== d.iso) return n.date > d.iso ? "past" : "";
    const a = toMin(start), b = toMin(end);
    if (n.min >= b) return "past";
    if (n.min >= a) return "now";
    return "";
  }

  /* ---------- pieces ---------- */
  const starBtn = (id, label) => `<button class="star" data-fav="${esc(id)}" aria-pressed="${fav.has(id)}" aria-label="${fav.has(id) ? "Remove from" : "Add to"} my schedule: ${esc(label)}">${STAR}</button>`;
  const absBlock = (text, label) => text ? `<details class="abs"><summary>${label || "Abstract"}</summary><div class="abstract">${paras(text)}</div></details>` : "";
  const plenAff = (n) => { const a = (INFO.plenaryAffiliations || {})[n]; return a ? `<div class="aff">${esc(a)}</div>` : ""; };
  const titleOf = (t) => t.title ? `<div class="ttl">${esc(t.title)}</div>` : `<div class="ttl pending">Title to be announced</div>`;

  function talkRow(t, d, extra) {
    const st = status(d, t.start, t.end);
    return `<li class="talk${st === "now" ? " is-now" : ""}">
      <span class="t">${t.start}${st === "now" ? '<br><span class="live">Now</span>' : ""}</span>
      <div><div class="who">${esc(t.speaker)}</div>${t.aff ? `<div class="aff">${esc(t.aff)}</div>` : ""}${titleOf(t)}${extra || ""}${absBlock(t.abstract)}</div>
      ${starBtn(t.id, t.speaker)}</li>`;
  }

  function sessionCard(s, d, open) {
    const n = s.talks.filter((t) => fav.has(t.id)).length;
    return `<details class="sess" data-code="${s.code}"${open ? " open" : ""}><summary>
      <span class="code">${s.code}</span>
      <div><div class="stitle">${esc(s.title)}</div>
        <div class="smeta"><span class="hall">${esc(s.hall)}</span> · Chair${s.chairs.length > 1 ? "s" : ""}: ${esc(s.chairs.join(", "))}${n ? ` · <span class="mine-dot">★ ${n}</span>` : ""}</div></div>
      ${CHEV}</summary>
      <ul class="talks">${s.talks.map((t) => talkRow(t, d)).join("")}</ul></details>`;
  }

  const dayPicker = (cur, attr, extra) => `<div class="chips daypick" role="group" aria-label="Choose day">${DAYS.concat(extra || []).map((x) =>
    `<button class="chip" data-${attr}="${x.id}" aria-pressed="${x.id === cur}">${x.label}${x.id === todayId() ? '<span class="today-dot" title="Today"></span>' : ""}<small>${x.date}</small></button>`).join("")}</div>`;

  /* ---------- Program ---------- */
  function renderProgram() {
    if (!state.day || !DAYS.find((x) => x.id === state.day)) state.day = todayId() || DAYS[0].id;
    const d = DAYS.find((x) => x.id === state.day);
    const halls = [...new Set(DAYS.flatMap((x) => x.items.flatMap((i) => (i.sessions || []).map((s) => s.hall))))];
    let nextShown = false;
    const extra = (INFO.events || []).filter((e) => e.day === d.id);
    const all = d.items.concat(extra).map((it, i) => [it, i]).sort((a, b) => a[0].start.localeCompare(b[0].start) || a[1] - b[1]).map((x) => x[0]);
    const items = all.map((it) => {
      let st = it.timeLabel ? "" : status(d, it.start, it.end), badge = "";
      if (st === "now") badge = '<span class="live">Now</span>';
      else if (!st && !it.timeLabel && todayId() === d.id && !nextShown) { badge = '<span class="live next">Next</span>'; nextShown = true; }
      const time = it.timeLabel ? `<div class="time">${esc(it.timeLabel)}</div>` : `<div class="time">${it.start}<small>${it.end}</small></div>`;
      if (it.kind === "event" || it.kind === "poster") {
        return `<div class="slot${st ? " is-" + st : ""}">${time}<div class="block ${it.kind}">
          ${it.label ? `<span class="kind">${esc(it.label)}</span>` : ""}${badge}<h2>${esc(it.title)}</h2>
          ${it.place ? `<div class="smeta"><span class="hall">${esc(it.place)}</span></div>` : ""}${it.note ? `<div class="ttl">${esc(it.note)}</div>` : ""}
          ${it.kind === "poster" ? `<a class="more" href="#posters" data-plink="${d.id}">See the posters of this session →</a>` : ""}</div></div>`;
      }
      if (it.kind === "parallel") {
        const ss = it.sessions.filter((s) => state.hall === "all" || s.hall === state.hall);
        return `<div class="slot${st ? " is-" + st : ""}">${time}<div class="block parallel">
          <span class="kind">${esc(it.title)}</span>${badge}
          ${ss.map((s) => sessionCard(s, d, state.hall !== "all")).join("")}</div></div>`;
      }
      if (it.kind === "break") return `<div class="slot${st ? " is-" + st : ""}">${time}<div class="block break">${esc(it.title)}${badge}</div></div>`;
      const hall = it.kind === "plenary" ? `<div class="smeta">Hall: ${tbd(INFO.venue && INFO.venue.plenaryHall)}</div>` : "";
      return `<div class="slot${st ? " is-" + st : ""}">${time}<div class="block ${it.kind}">
        ${it.kind === "plenary" ? '<span class="kind">Plenary</span>' : ""}${badge}
        <h2>${esc(it.title)}</h2>${it.speaker ? `<div class="who" style="margin-top:4px">${esc(it.speaker)}</div>${plenAff(it.speaker)}<div class="ttl pending">Title to be announced</div>` : ""}${hall}</div></div>`;
    }).join("");
    return `<h1>Program</h1>
      <p class="lede">${INFO.preliminary ? "Preliminary program: times and speakers may change. " : ""}Tap a session to see its talks, and ★ to add a talk to your schedule.</p>
      ${dayPicker(d.id, "day")}
      <div class="chips" role="group" aria-label="Filter by hall">${["all"].concat(halls).map((h) =>
        `<button class="chip" data-hall="${esc(h)}" aria-pressed="${h === state.hall}">${h === "all" ? "All halls" : esc(h)}</button>`).join("")}</div>
      ${items}`;
  }

  /* ---------- Speakers ---------- */
  function speakerList() {
    const out = [];
    DAYS.forEach((d) => d.items.forEach((it) => {
      if (it.kind === "plenary" && it.speaker) out.push({ name: it.speaker, plenary: it, d });
      (it.sessions || []).forEach((s) => s.talks.forEach((t) => out.push({ name: t.speaker, t, s, d })));
    }));
    return out.sort((a, b) => surname(a.name).localeCompare(surname(b.name)) || a.name.localeCompare(b.name));
  }
  function renderSpeakers() {
    const all = speakerList(), q = state.q.trim().toLowerCase();
    const list = all.filter((x) => (state.sday === "all" || x.d.id === state.sday) &&
      (!q || [x.name, x.t && x.t.aff, x.t && x.t.title, x.s && x.s.title, x.s && x.s.code].join(" ").toLowerCase().includes(q)));
    const cards = list.map((x) => {
      if (x.plenary) return `<article class="card"><div class="card-h"><span class="avatar">${esc(initials(x.name))}</span>
        <div><div class="who">${esc(x.name)}</div>${plenAff(x.name)}<div class="when">${x.d.label} ${x.d.date} · ${x.plenary.start}–${x.plenary.end} · ${esc(x.plenary.title)}</div>
        <div class="ttl pending">Title to be announced</div></div><span></span></div></article>`;
      const t = x.t;
      return `<article class="card"><div class="card-h"><span class="avatar">${esc(initials(x.name))}</span>
        <div><div class="who">${esc(x.name)}</div>${t.aff ? `<div class="aff">${esc(t.aff)}</div>` : ""}
        <div class="when">${x.d.label} ${x.d.date} · ${t.start}–${t.end} · ${x.s.code} · ${esc(x.s.hall)}</div>
        ${titleOf(t)}${absBlock(t.abstract)}</div>${starBtn(t.id, t.speaker)}</div></article>`;
    }).join("");
    return `<h1>Speakers</h1><p class="lede">${all.length} talks, sorted by surname. Search by name, institution, topic or session code.</p>
      ${dayPicker(state.sday, "sday", [{ id: "all", label: "All", date: "3 days" }])}
      <input id="q" class="search" type="search" placeholder="e.g. memory, Weizmann, B4" value="${esc(state.q)}" aria-label="Search speakers">
      <p class="count">${list.length} shown</p>
      <div class="cards">${cards || `<div class="empty"><h2>No match</h2><p>Try another word.</p></div>`}</div>`;
  }

  /* ---------- Posters ---------- */
  function posterCard(p) {
    const id = "P-" + p.board;
    return `<article class="card" id="poster-${esc(p.board)}"><div class="card-h"><span class="avatar pno">${esc(p.board)}</span>
      <div><div class="who">${p.title ? esc(p.title) : '<span class="pending">Title to be announced</span>'}</div>
      <div class="aff">${esc(p.presenter)}${p.aff ? " · " + esc(p.aff) : ""}</div>
      ${p.topic ? `<span class="topic">${esc(p.topic)}</span>` : ""}
      ${absBlock((p.authors ? "Authors: " + p.authors + "\n\n" : "") + (p.abstract || ""), "Abstract")}</div>
      ${starBtn(id, "poster " + p.board)}</div></article>`;
  }
  function renderPosters() {
    const ps = (INFO.posterSessions || []).find((x) => x.day === state.pday) || {};
    const q = state.pq.trim().toLowerCase();
    const dayList = POSTERS.filter((p) => p.day === state.pday);
    const topics = [...new Set(dayList.map((p) => p.topic).filter(Boolean))].sort();
    if (state.topic && !topics.includes(state.topic)) state.topic = "";
    const list = dayList.filter((p) => (!state.topic || p.topic === state.topic) &&
      (!q || [p.board, p.title, p.presenter, p.aff, p.topic, p.authors].join(" ").toLowerCase().includes(q)));
    const pdays = DAYS.filter((d) => POSTERS.some((p) => p.day === d.id));
    return `<h1>Posters</h1>
      <p class="lede">${POSTERS.length} posters on two days. Time: ${tbd(ps.time)} · Place: ${tbd(ps.place)}</p>
      <div class="chips daypick" role="group" aria-label="Choose poster day">${pdays.map((d) =>
        `<button class="chip" data-pday="${d.id}" aria-pressed="${d.id === state.pday}">${d.label}<small>${d.date} · ${POSTERS.filter((p) => p.day === d.id).length} posters</small></button>`).join("")}</div>
      <input id="pq" class="search" type="search" placeholder="Title, presenter, institution or board (e.g. A012)" value="${esc(state.pq)}" aria-label="Search posters">
      <div class="toolbar"><select id="topic" aria-label="Filter by topic"><option value="">All topics</option>${topics.map((t) =>
        `<option${t === state.topic ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></div>
      <p class="count">${list.length} shown</p>
      <div class="cards">${list.map(posterCard).join("") || `<div class="empty"><h2>No match</h2><p>Try another word or topic.</p></div>`}</div>`;
  }

  /* ---------- My schedule ---------- */
  function renderMine() {
    const talks = [...fav].map((id) => TALKS[id]).filter(Boolean)
      .sort((a, b) => a.d.iso.localeCompare(b.d.iso) || a.t.start.localeCompare(b.t.start));
    const posters = [...fav].map((id) => POSTER_BY[id]).filter(Boolean).sort((a, b) => a.board.localeCompare(b.board));
    if (!talks.length && !posters.length) return `<h1>My schedule</h1><div class="empty"><h2>Nothing starred yet</h2>
      <p>Tap ★ next to a talk or poster to add it here. Your choices are saved only on this device.</p></div>`;
    let html = `<h1>My schedule</h1><p class="lede">Saved only on this device. Overlapping talks are marked.</p>`;
    DAYS.forEach((d) => {
      const dt = talks.filter((x) => x.d.id === d.id), dp = posters.filter((p) => p.day === d.id);
      if (!dt.length && !dp.length) return;
      html += `<h2 class="dayhead">${esc(d.long)}</h2>`;
      if (dt.length) html += `<div class="block" style="padding:4px 0"><ul class="talks">${dt.map((x, i) => {
        const clash = dt.some((y, j) => j !== i && y.s.code !== x.s.code && toMin(y.t.start) < toMin(x.t.end) && toMin(x.t.start) < toMin(y.t.end));
        return talkRow(x.t, d, `<div class="smeta">${x.s.code} · <span class="hall">${esc(x.s.hall)}</span> · ${x.t.start}–${x.t.end}${clash ? ' · <span class="conflict">overlaps another starred talk</span>' : ""}</div>`);
      }).join("")}</ul></div>`;
      if (dp.length) html += `<div class="cards" style="margin-top:10px">${dp.map(posterCard).join("")}</div>`;
    });
    return html;
  }

  /* ---------- Info ---------- */
  const boardRange = (day) => { const b = POSTERS.filter((x) => x.day === day).map((x) => x.board).sort(); return b.length ? `${b[0]}–${b[b.length - 1]} (${b.length} posters)` : "TBD"; };
  function renderInfo() {
    const v = INFO.venue || {};
    const map = (v.maps || []).length ? v.maps.map((m) => `<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.label)}</a>`).join("<br>") : tbd("");
    return `<h1>Info</h1><p class="lede">${esc(INFO.edition || "")} · ${esc(INFO.society || "")}</p><div class="info">
      <section class="card"><h2>Dates and venue</h2><dl>
        <dt>Dates</dt><dd>${esc(INFO.dates)}</dd><dt>City</dt><dd>${esc(INFO.city)}</dd>
        <dt>Venue</dt><dd>${tbd(v.name)}</dd><dt>Address</dt><dd>${tbd(v.address)}</dd><dt>Map</dt><dd>${map}</dd></dl></section>
      <section class="card"><h2>Halls</h2>${v.hallsHotel ? `<p style="margin:0 0 6px;font-size:.92rem">All session halls are at the ${esc(v.hallsHotel)}. Poster sessions are at the Queen of Sheba Hotel.</p>` : ""}<ul style="margin:0 0 8px;padding-left:20px;font-size:.92rem">${(v.halls || []).map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
        <dl><dt>Plenaries</dt><dd>${tbd(v.plenaryHall)}</dd></dl></section>
      <section class="card"><h2>Poster sessions</h2><dl>${(INFO.posterSessions || []).map((p) =>
        `<dt>${esc(p.label)}</dt><dd>Boards ${esc(boardRange(p.day))}<br>Time: ${tbd(p.time)} · Place: ${tbd(p.place)}</dd>`).join("")}</dl></section>
      ${(INFO.sections || []).map((s) => `<section class="card"><h2>${esc(s.title)}</h2><div>${/^TBD$/i.test(s.text) ? tbd("") : paras(s.text)}${s.link ? `<p><a href="${esc(s.link)}" target="_blank" rel="noopener">${esc(s.linkText || s.link)}</a></p>` : ""}</div></section>`).join("")}
      <section class="card"><h2>Contact</h2><dl><dt>${esc((INFO.contact && INFO.contact.emailLabel) || "Email")}</dt><dd>${INFO.contact && INFO.contact.email ? `<a href="mailto:${esc(INFO.contact.email)}">${esc(INFO.contact.email)}</a>` : tbd("")}</dd>
        <dt>Website</dt><dd>${INFO.contact && INFO.contact.website ? `<a href="${esc(INFO.contact.website)}" target="_blank" rel="noopener">${esc(INFO.contact.website)}</a>` : tbd("")}</dd></dl></section>
      <section class="card"><h2>Using this app</h2><p style="margin:0;font-size:.92rem">Your starred talks are stored only on this phone. After the first visit the app works offline; reconnect now and then to get program updates.</p></section>
      </div><p class="foot">Program data updated ${esc(PROGRAM.meta ? PROGRAM.meta.built : "")}</p>`;
  }

  /* ---------- routing ---------- */
  const VIEWS = { program: renderProgram, speakers: renderSpeakers, posters: renderPosters, mine: renderMine, info: renderInfo };
  function tab() { const t = location.hash.slice(1); return VIEWS[t] ? t : "program"; }
  function render(keepScroll) {
    const t = tab(), y = window.scrollY;
    const open = [...view.querySelectorAll("details[open]")].map((d) => d.dataset.code).filter(Boolean);
    view.innerHTML = VIEWS[t]();
    if (keepScroll) { open.forEach((c) => { const el = view.querySelector(`details.sess[data-code="${c}"]`); if (el) el.open = true; }); window.scrollTo(0, y); }
    document.querySelectorAll(".tabs a").forEach((a) => a.setAttribute("aria-current", a.dataset.tab === t ? "page" : "false"));
  }
  window.addEventListener("hashchange", () => { render(false); window.scrollTo(0, 0); });

  view.addEventListener("click", (e) => {
    const l = e.target.closest("a[data-plink]");
    if (l) { state.pday = l.dataset.plink; state.topic = ""; state.pq = ""; return; }
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.fav) {
      e.preventDefault();
      const id = b.dataset.fav;
      fav.has(id) ? fav.delete(id) : fav.add(id);
      store.set("fav", [...fav]);
      if (tab() === "mine") return render(true);
      document.querySelectorAll(`.star[data-fav="${CSS.escape(id)}"]`).forEach((s) => s.setAttribute("aria-pressed", fav.has(id)));
      return;
    }
    if (b.dataset.day) { state.day = b.dataset.day; store.set("day", state.day); render(false); }
    else if (b.dataset.hall) { state.hall = b.dataset.hall; render(true); }
    else if (b.dataset.sday) { state.sday = b.dataset.sday; render(true); }
    else if (b.dataset.pday) { state.pday = b.dataset.pday; state.topic = ""; render(true); }
  });
  function refocus(id, val) { const el = document.getElementById(id); if (el) { el.focus(); el.setSelectionRange(val.length, val.length); } }
  view.addEventListener("input", (e) => {
    if (e.target.id === "q") { state.q = e.target.value; render(true); refocus("q", state.q); }
    if (e.target.id === "pq") { state.pq = e.target.value; render(true); refocus("pq", state.pq); }
  });
  view.addEventListener("change", (e) => { if (e.target.id === "topic") { state.topic = e.target.value; render(true); } });

  /* ---------- header ---------- */
  $("#h-name").textContent = INFO.name || "ISFN 2027";
  $("#h-sub").textContent = `${INFO.city || ""} · ${INFO.dates || ""}`;
  $("#h-prelim").hidden = !INFO.preliminary;
  render(false);
  // refresh Now/Next every minute while open
  setInterval(() => { if (tab() === "program" && !view.contains(document.activeElement)) render(true); }, 60000);

  /* ---------- install + offline ---------- */
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const box = $("#install"), btn = $("#install-btn"), msg = $("#install-msg");
  let deferred = null;
  if (!standalone && !store.get("install-x", false)) {
    window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; btn.hidden = false; box.hidden = false; });
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) { msg.textContent = "To install: tap Share, then “Add to Home Screen”."; box.hidden = false; }
  }
  btn.addEventListener("click", async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; box.hidden = true; });
  $("#install-x").addEventListener("click", () => { box.hidden = true; store.set("install-x", true); });
})();
