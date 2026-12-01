/* ==========================================================================
 * app.js – Logik der statischen Lern-App "Chemie Klasse 7"
 * Vanille-JS, kein Build. Hash-Routing: #/ | #/thema/<id> | #/thema/<id>/<sec> | #/thema/<id>/abschluss
 * Fortschritt liegt in localStorage (pro Gerät).
 * ========================================================================== */
"use strict";

const APP_VERSION = "1.0.0";
const STORAGE_KEY = "musik_kurs_v1";
const GRADE_ORDER = ["5–6", "7–8", "9–10"];
const GRADE_LABELS = { "5–6": "🎵 Klasse 5–6", "7–8": "🎶 Klasse 7–8", "9–10": "🎼 Klasse 9–10" };

/* ---------------- Fortschritt (localStorage) ---------------- */
function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === "object" && p.topics) return p;
    }
  } catch (e) { /* z. B. Privatmodus */ }
  return { topics: {} };
}
function saveProgress(p) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
}
function topicProgress(p, topicId) {
  if (!p.topics[topicId]) p.topics[topicId] = { sections: {}, stars: 0 };
  return p.topics[topicId];
}
function isDone(p, topicId, secId) {
  const t = p.topics[topicId];
  return !!(t && t.sections[secId] && t.sections[secId].done);
}
function isFailed(p, topicId, secId) {
  const t = p.topics[topicId];
  return !!(t && t.sections[secId] && t.sections[secId].failed);
}
/* Sterne pro Abschnitt: 3 = beim ersten Versuch ohne Hilfe, −1 pro Hilfe, −1 pro Fehlversuch, mind. 1 */
function sectionScore(rec) {
  let s = 3;
  if (rec && rec.maxHint > 0) s--;
  if (rec && (rec.wrongAttempts || 0) > 0) s--;
  return Math.max(1, s);
}
function starsForTopic(p, topic) {
  let stars = 3;
  topic.sections.forEach(function (s) {
    const rec = p.topics[topic.id] && p.topics[topic.id].sections[s.id];
    stars = Math.min(stars, sectionScore(rec || {}));
  });
  return stars;
}
function countFailed(p, topic) {
  return topic.sections.filter(function (s) { return isFailed(p, topic.id, s.id); }).length;
}
function countDone(p, topic) {
  return topic.sections.filter(function (s) { return isDone(p, topic.id, s.id); }).length;
}

/* ---------------- kleine Helfer ---------------- */
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
/* Erlaubt nur harmlose Format-Tags (<b>, <i>, <em>, <strong>, <br>) – alles andere bleibt escaped (XSS-sicher) */
function richText(s) {
  return esc(s).replace(/&lt;(\/?)(b|i|em|strong|br)\s*\/?&gt;/gi, "<$1$2>");
}
function starsHtml(n) {
  let h = "";
  for (let i = 1; i <= 3; i++) h += '<span class="' + (i <= n ? "" : "off") + '">⭐</span>';
  return h;
}
function crumbs(topic, secTitle) {
  let h = '<nav class="crumbs" aria-label="Brotkrumen">';
  h += '<a href="#/">🏠 Start</a>';
  if (topic) {
    h += ' <span aria-hidden="true">›</span> <a href="#/thema/' + topic.id + '">' + esc(topic.title) + "</a>";
    if (secTitle) h += ' <span aria-hidden="true">›</span> <span class="cur">' + esc(secTitle) + "</span>";
  }
  return h + "</nav>";
}
const DISCLAIMER = "⚠️ Inhalte KI-unterstützt erstellt (Mistral Large 4) – ohne Gewähr auf Richtigkeit, nur als Anregung zum Üben. Maßgeblich sind Unterricht & Kerncurriculum.";

function footerHtml() {
  return '<div class="footer">' +
    '<span>Musik Kurs 5–10 (KGS/Gymnasium) · v' + APP_VERSION + " · offline nutzbar</span>" +
    '<span>Erstellt mit <b>Mistral Large 4</b> (KI-Agent via OpenCode) · nedab · Bilder: Wikimedia Commons, siehe Credit unter jedem Bild</span>' +
    '<span class="disclaimer-line">' + DISCLAIMER + '</span>' +
    '<button class="reset-btn" id="resetBtn" type="button">🗑️ Fortschritt zurücksetzen</button>' +
    "</div>";
}

/* ---------------- Router ---------------- */
function parseHash() {
  const h = location.hash.replace(/^#\/?/, "");
  const parts = h.split("/").filter(Boolean);
  if (parts.length === 0) return { route: "home" };
  if (parts[0] === "thema" && parts[1]) {
    const topic = TOPICS.find(function (t) { return t.id === parts[1]; });
    if (!topic) return { route: "home" };
    if (parts.length === 2) return { route: "topic", topic: topic };
    if (parts[2] === "abschluss") return { route: "abschluss", topic: topic };
    const idx = topic.sections.findIndex(function (s) { return s.id === parts[2]; });
    if (idx >= 0) return { route: "section", topic: topic, secIndex: idx };
    return { route: "topic", topic: topic };
  }
  return { route: "home" };
}

function render() {
  const app = document.getElementById("app");
  const r = parseHash();
  if (r.route === "home") renderHome(app);
  else if (r.route === "topic") renderTopic(app, r.topic);
  else if (r.route === "section") renderSection(app, r.topic, r.secIndex);
  else if (r.route === "abschluss") renderAbschluss(app, r.topic);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", render);

/* ---------------- Startseite ---------------- */
function renderHome(app) {
  const p = loadProgress();
  let doneTotal = 0, starsTotal = 0;
  TOPICS.forEach(function (t) {
    doneTotal += countDone(p, t);
    const tp = p.topics[t.id];
    if (tp) starsTotal += tp.stars || 0;
  });

  let html = '';
  html += '<div class="topbar"><h1 style="margin:0">🎵 Musik Kurs 5–10</h1></div>';
  html += '<p class="subtitle">Lern-App für den Musik-Kurs Klasse 5–10 (KGS, gymnasialer Zweig) · wähle dein Thema!</p>';
  html += '<div class="disclaimer">' + DISCLAIMER + '</div>';
  html += '<div class="search-wrap"><input id="search" type="search" placeholder="🔍 Thema suchen … z. B. ‚brenner‘" aria-label="Themen durchsuchen" autocomplete="off" /></div>';
  GRADE_ORDER.forEach(function (g) {
    const inGrade = TOPICS.filter(function (t) { return t.grade === g; });
    if (!inGrade.length) return;
    html += '<section class="grade-group" data-grade="' + g + '"><h2 class="grade-head">' + (GRADE_LABELS[g] || g) + '</h2><div class="tiles">';
    inGrade.forEach(function (t) {
      const tp = p.topics[t.id];
      const stars = tp && tp.stars ? tp.stars : 0;
      const done = countDone(p, t);
      html += '<a class="tile" href="#/thema/' + t.id + '" data-search="' + esc((t.title + " " + t.subtitle + " " + t.keywords).toLowerCase()) + '">' +
        '<span class="ticon">' + t.icon + '</span>' +
        '<h2>' + esc(t.title) + '</h2>' +
        '<p class="sub">' + esc(t.subtitle) + (done > 0 ? ' · ' + done + '/' + t.sections.length + ' erledigt' : '') + '</p>' +
        '<span class="tstars">' + starsHtml(stars) + '</span>' +
        '<span class="ver">' + esc(t.version) + '</span>' +
        '</a>';
    });
    html += '</div></section>';
  });
  html += '<p class="no-results hidden" id="noResults">😕 Kein Thema gefunden. Versuch es mit einem anderen Wort.</p>';
  html += footerHtml();
  app.innerHTML = html;

  /* Suche: tolerant (Groß-/Kleinschreibung egal, Teilwörter matchen) */
  const search = document.getElementById("search");
  const tiles = Array.prototype.slice.call(document.querySelectorAll(".tile"));
  const noRes = document.getElementById("noResults");
  search.addEventListener("input", function () {
    const q = search.value.trim().toLowerCase();
    let visible = 0;
    tiles.forEach(function (tile) {
      const hay = tile.getAttribute("data-search");
      const show = q === "" || hay.indexOf(q) !== -1;
      tile.classList.toggle("hidden", !show);
      if (show) visible++;
    });
    /* leere Jahrgangs-Gruppen bei aktiver Suche ausblenden */
    Array.prototype.forEach.call(document.querySelectorAll(".grade-group"), function (grp) {
      const any = grp.querySelectorAll(".tile:not(.hidden)").length > 0;
      grp.classList.toggle("hidden", !any);
    });
    noRes.classList.toggle("hidden", visible > 0);
  });

  document.getElementById("resetBtn").addEventListener("click", function () {
    if (window.confirm("Wirklich den gesamten Fortschritt (Abschnitte & Sterne) auf diesem Gerät löschen?")) {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      renderHome(document.getElementById("app"));
    }
  });

  document.title = "Musik Kurs 5–10 v" + APP_VERSION;
}

/* ---------------- Themen-Übersicht ---------------- */
function renderTopic(app, topic) {
  const p = loadProgress();
  const done = countDone(p, topic);
  const tp = p.topics[topic.id];
  const stars = tp && tp.stars ? tp.stars : 0;

  let html = crumbs(topic);
  html += '<div class="topbar"><a class="back-btn" href="#/" aria-label="Zurück zur Startseite">⬅️</a>' +
    '<div class="topic-head"><span class="ticon">' + topic.icon + '</span>' +
    '<div><h1>' + esc(topic.title) + ' <span class="ver-pill">' + esc(topic.version) + '</span> <span class="ver-pill">Klasse ' + esc(topic.grade) + '</span></h1>' +
    '<p class="subtitle" style="margin:0">' + esc(topic.subtitle) + '</p></div></div></div>';

  html += '<div class="progress"><span>📖 ' + done + ' von ' + topic.sections.length + ' Abschnitten erledigt</span>' +
    '<span class="tstars">' + starsHtml(stars) + '</span></div>';

  html += '<div style="margin-top:10px">';
  topic.sections.forEach(function (s, i) {
    const doneSec = isDone(p, topic.id, s.id);
    const unlocked = i === 0 || isDone(p, topic.id, topic.sections[i - 1].id);
    const failedSec = isFailed(p, topic.id, s.id);
    const cls = doneSec ? "sec-row done" : unlocked ? "sec-row" : "sec-row locked";
    const icon = doneSec ? (failedSec ? "⚠️" : "✅") : unlocked ? "▶️" : "🔒";
    if (unlocked) {
      html += '<a class="' + cls + '" href="#/thema/' + topic.id + '/' + s.id + '">' +
        '<span class="num">' + (i + 1) + '</span><span>' + esc(s.title) + '</span><span class="st">' + icon + '</span></a>';
    } else {
      html += '<div class="' + cls + '" aria-disabled="true">' +
        '<span class="num">' + (i + 1) + '</span><span>' + esc(s.title) + '</span><span class="st">' + icon + '</span></div>';
    }
  });
  html += '</div>';
  html += footerHtml();
  app.innerHTML = html;
  bindReset(app);
  document.title = topic.title + " – Musik Kurs 5–10 v" + APP_VERSION;
}

/* ---------------- Abschnitt (Lernkarte + Frage) ---------------- */
function renderSection(app, topic, secIndex) {
  const p = loadProgress();
  const sec = topic.sections[secIndex];
  const tp = topicProgress(p, topic.id);

  let html = crumbs(topic, sec.title);
  const backTarget = secIndex > 0 ? "#/thema/" + topic.id + "/" + topic.sections[secIndex - 1].id : "#/thema/" + topic.id;
  html += '<div class="topbar"><a class="back-btn" href="' + backTarget + '" aria-label="Zurück">⬅️</a><h1 style="margin:0;font-size:1.25rem">Abschnitt ' + (secIndex + 1) + '</h1></div>';

  /* Fortschrittsbalken mit Punktnavigation */
  html += '<div class="progress"><span>Abschnitt ' + (secIndex + 1) + ' von ' + topic.sections.length + '</span><span class="dots" role="navigation" aria-label="Abschnitte">';
  topic.sections.forEach(function (s, i) {
    const doneSec = isDone(p, topic.id, s.id);
    const failedSec = isFailed(p, topic.id, s.id);
    const unlocked = i === 0 || isDone(p, topic.id, topic.sections[i - 1].id);
    const cls = "dot " + (doneSec ? "done" + (failedSec ? " failed" : "") : i === secIndex ? "current" : unlocked ? "" : "locked");
    if (doneSec || i === secIndex) {
      html += '<button type="button" class="' + cls + '" data-go="' + i + '" aria-label="Abschnitt ' + (i + 1) + '">' + (doneSec ? (failedSec ? "⚠" : "✓") : i + 1) + '</button>';
    } else {
      html += '<span class="' + cls + '" aria-hidden="true">·</span>';
    }
  });
  html += '</span></div>';

  /* Lernkarte – Bild (mit Quellenangabe) oder inline SVG */
  const media = sec.media || (typeof MEDIA !== "undefined" ? MEDIA[topic.id + "/" + sec.id] : null);
  let illu;
  if (media) {
    illu = '<img class="illu-img" src="' + media.src + '" alt="' + esc(media.alt) + '" loading="lazy" />' +
      '<p class="credit">🖼️ Bild: ' + esc(media.source) + '</p>';
  } else {
    illu = '<div class="illu">' + sec.svg + '</div>';
  }
  html += '<div class="card">' + illu + sec.card + '</div>';

  /* Frage */
  const q = sec.question;
  html += '<div class="card qblock">' +
    '<p class="qtext">❓ ' + richText(q.q) + '</p>' +
    '<div id="opts">';
  q.options.forEach(function (opt, i) {
    html += '<button type="button" class="opt" data-i="' + i + '">' + esc(opt) + '</button>';
  });
  html += '</div>' +
    '<button type="button" class="hint-btn" id="hintBtn">💡 Hilfe</button>' +
    '<div class="hints" id="hints"></div>' +
    '<div class="feedback" id="feedback"></div>' +
    '<button type="button" class="next-btn hidden" id="nextBtn">Weiter ➜</button>' +
    '</div>';

  html += footerHtml();
  app.innerHTML = html;
  bindReset(app);

  /* Punktnavigation */
  Array.prototype.forEach.call(app.querySelectorAll(".dot[data-go]"), function (d) {
    d.addEventListener("click", function () {
      const i = parseInt(d.getAttribute("data-go"), 10);
      location.hash = "#/thema/" + topic.id + "/" + topic.sections[i].id;
    });
  });

  /* Zustand dieser Ansicht */
  let busy = false;          /* Schutz gegen Doppel-Tippen */
  let hintLevel = 0;         /* 0 = keine Hilfe, 1–3 = Stufe */
  let solved = false;
  let wrongAttempts = 0;     /* Fehlversuche – nach 2 wird die Lösung gezeigt und der Abschnitt als „noch üben" markiert */
  let failed = false;
  const opts = app.querySelectorAll(".opt");
  const fb = document.getElementById("feedback");
  const hintsBox = document.getElementById("hints");
  const hintBtn = document.getElementById("hintBtn");
  const nextBtn = document.getElementById("nextBtn");

  function showHints() {
    let h = "";
    for (let i = 0; i < hintLevel; i++) h += '<div class="hint">💡 <b>Stufe ' + (i + 1) + ':</b> ' + richText(q.hints[i]) + '</div>';
    hintsBox.innerHTML = h;
    hintBtn.textContent = hintLevel >= 3 ? "💡 Alle 3 Hilfen angezeigt" : "💡 Hilfe (Stufe " + (hintLevel + 1) + " von 3)";
    hintBtn.disabled = hintLevel >= 3;
  }

  hintBtn.addEventListener("click", function () {
    if (busy || hintLevel >= 3) return;
    busy = true;
    hintLevel++;
    /* Hilfe merken → beeinflusst die Sterne */
    const rec = tp.sections[sec.id] || { done: false, maxHint: 0, wrongAttempts: 0, failed: false };
    rec.maxHint = Math.max(rec.maxHint || 0, hintLevel);
    tp.sections[sec.id] = rec;
    saveProgress(p);
    showHints();
    setTimeout(function () { busy = false; }, 250);
  });

  Array.prototype.forEach.call(opts, function (btn) {
    btn.addEventListener("click", function () {
      if (busy || solved) return;
      busy = true;
      const i = parseInt(btn.getAttribute("data-i"), 10);
      if (i === q.correct) {
        solved = true;
        btn.classList.add("correct");
        Array.prototype.forEach.call(opts, function (b) { b.disabled = true; });
        /* Abschnitt als erledigt speichern – ein später richtiger Versuch löscht eine frühere „noch üben"-Markierung */
        const rec = tp.sections[sec.id] || { done: false, maxHint: 0, wrongAttempts: 0, failed: false };
        rec.done = true;
        rec.failed = false;
        tp.sections[sec.id] = rec;
        saveProgress(p);
        fb.innerHTML = "🎉 Richtig! " + richText(q.why);
        fb.className = "feedback fb-good";
        nextBtn.classList.remove("hidden");
        nextBtn.textContent = secIndex + 1 < topic.sections.length ? "Weiter ➜" : "Zum Ergebnis 🏁";
        busy = false;
      } else {
        wrongAttempts++;
        const recW = tp.sections[sec.id] || { done: false, maxHint: 0, wrongAttempts: 0, failed: false };
        recW.wrongAttempts = wrongAttempts;
        tp.sections[sec.id] = recW;
        saveProgress(p);
        if (wrongAttempts >= 2) {
          /* FEHLVERSUCHE aufgebraucht → Lösung zeigen, Abschnitt als „noch üben" markieren (Scheitern ist möglich!) */
          solved = true;
          failed = true;
          Array.prototype.forEach.call(opts, function (b, idx) {
            b.disabled = true;
            if (idx === q.c) b.classList.add("correct");
            if (idx === i) b.classList.add("wrong");
          });
          const recF = tp.sections[sec.id];
          recF.done = true;
          recF.failed = true;
          saveProgress(p);
          fb.innerHTML = "🙈 Noch nicht ganz! Richtig wäre: „" + richText(q.options[q.c]) + "“. " + richText(q.why) + " → als ‚noch üben‘ markiert.";
          fb.className = "feedback fb-bad";
          nextBtn.classList.remove("hidden");
          nextBtn.textContent = secIndex + 1 < topic.sections.length ? "Weiter ➜" : "Zum Ergebnis 🏁";
          busy = false;
        } else {
          btn.classList.add("wrong");
          fb.textContent = "🙈 Nicht ganz – noch ein Versuch! 💪 (Fehlversuch " + wrongAttempts + " von 2)";
          fb.className = "feedback fb-bad";
          setTimeout(function () {
            btn.classList.remove("wrong");
            busy = false; /* erneutes Tippen erlaubt, aber begrenzt */
          }, 450);
        }
      }
    });
  });

  nextBtn.addEventListener("click", function () {
    if (!solved || busy) return;
    busy = true;
    if (secIndex + 1 < topic.sections.length) {
      location.hash = "#/thema/" + topic.id + "/" + topic.sections[secIndex + 1].id;
    } else {
      location.hash = "#/thema/" + topic.id + "/abschluss";
    }
  });

  document.title = sec.title + " – " + topic.title + " v" + APP_VERSION + " · Klasse " + topic.grade;
}

/* ---------------- Abschlussseite pro Thema ---------------- */
function renderAbschluss(app, topic) {
  const p = loadProgress();
  const tp = topicProgress(p, topic.id);
  const allDone = topic.sections.every(function (s) { return isDone(p, topic.id, s.id); });
  let stars = 0;
  if (allDone) {
    stars = starsForTopic(p, topic); /* schwächster Abschnitt bestimmt die Sterne */
    tp.stars = Math.max(tp.stars || 0, stars); /* beste Leistung zählt */
    saveProgress(p);
  } else {
    stars = tp.stars || 0;
  }
  const failedCount = countFailed(p, topic);
  const nextTopic = TOPICS[TOPICS.indexOf(topic) + 1];

  let msg = stars === 3 ? "Perfekt! Alles beim ersten Versuch ohne Hilfe gelöst – du kennst dich musikalisch aus! 🎵🏆"
    : stars === 2 ? "Super gemacht! Nur kleine Hilfe oder ein Fehlversuch! 👍"
    : "Geschafft – aber nicht alles auf Anhieb! 💪";
  if (failedCount > 0) {
    msg += " ⚠️ " + failedCount + " Abschnitt(e) waren nicht beim ersten Versuch lösbar – übe sie über die Punkte nochmal!";
  }

  let html = crumbs(topic, "Ergebnis");
  html += '<div class="topbar"><a class="back-btn" href="#/thema/' + topic.id + '" aria-label="Zurück zum Thema">⬅️</a>' +
    '<h1 style="margin:0">' + esc(topic.title) + '</h1></div>';
  html += '<div class="card finale">' +
    '<h2>🏁 Thema geschafft!</h2>' +
    '<div class="stars-big">' + starsHtml(stars) + '</div>' +
    '<p><b>' + countDone(p, topic) + ' von ' + topic.sections.length + '</b> Abschnitten erledigt.<br>' + msg + '</p>' +
    '<a class="big-cta" href="#/">🏠 Zur Startseite</a>' +
    '<a class="big-cta secondary" href="#/thema/' + topic.id + '/' + topic.sections[0].id + '">🔁 Thema wiederholen</a>' +
    (nextTopic ? '<a class="big-cta secondary" href="#/thema/' + nextTopic.id + '">➡️ Nächstes Thema: ' + esc(nextTopic.title) + '</a>' : '') +
    '</div>';
  html += footerHtml();
  app.innerHTML = html;
  bindReset(app);
  document.title = "Ergebnis: " + topic.title + " – Musik Kurs 5–10 v" + APP_VERSION;
}

/* ---------------- Reset-Button binden ---------------- */
function bindReset(app) {
  const b = app.querySelector("#resetBtn");
  if (!b) return;
  b.addEventListener("click", function () {
    if (window.confirm("Wirklich den gesamten Fortschritt (Abschnitte & Sterne) auf diesem Gerät löschen?")) {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      render();
    }
  });
}

/* ---------------- Start & Offline (Service Worker) ---------------- */
render();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function () { /* offline optional */ });
  });
}
