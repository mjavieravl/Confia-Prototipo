/* ConfIA · aplicación de demostración (vistas, navegación y estado local) */
(function () {
  "use strict";
  const D = window.CONFIA;
  const C = window.Charts;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = (id) => D.PARAMS.find((p) => p.id === id);
  const S = (id) => D.STATIONS.find((s) => s.id === id);
  const person = (id) => D.PEOPLE.find((p) => p.id === id) || { name: id };
  const fmt = C.fmt;
  const fmtV = (pid, v) => (v == null ? "—" : fmt(v, P(pid).dec) + (P(pid).unit ? " " + P(pid).unit : ""));
  const hhmm = (d) => d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false });
  const dmy = (d) => d.toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" }).replace(".", "");
  const dt = (d) => d.toLocaleString("es-CL", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).replace(".", "");
  const rel = (d) => {
    const m = Math.round((Date.now() - d.getTime()) / 60000);
    if (m < 60) return `hace ${Math.max(m, 1)} min`;
    const h = Math.round(m / 60);
    if (h < 48) return `hace ${h} h`;
    return `hace ${Math.round(h / 24)} días`;
  };
  const LV_NAME = { verde: "Verde", amarillo: "Amarillo", naranja: "Naranja", rojo: "Rojo", gris: "Sin datos" };
  const LV_RANK = { gris: -1, verde: 0, amarillo: 1, naranja: 2, rojo: 3 };
  const LV_COLOR = { verde: "#3d8a4f", amarillo: "#c99a06", naranja: "#e0701f", rojo: "#c62828", gris: "#9aa7a1" };
  const lvChip = (lv, extra = "") => `<span class="lv lv-${lv}">${LV_NAME[lv]}${extra}</span>`;

  /* ---------- estado local (persistente en el navegador) ---------- */
  const KEY = "confia-demo-v1";
  const state = Object.assign({ log: [], incStatus: {}, thresholds: {}, thrVersions: [], alertStatus: {} }, JSON.parse(localStorage.getItem(KEY) || "{}"));
  state.log.forEach((e) => (e.t = new Date(e.t)));
  state.thrVersions.forEach((e) => (e.from = new Date(e.from)));
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  // aplicar umbrales editados
  Object.entries(state.thresholds).forEach(([pid, t]) => { Object.assign(P(pid).thr, t.thr); Object.assign(P(pid).warn, t.warn); });

  const allLog = () => [...D.LOG, ...state.log].sort((a, b) => b.t - a.t);
  const incStatus = (inc) => state.incStatus[inc.id] || inc.status;
  const alertStatus = (a) => state.alertStatus[a.id] || a.status;

  // huella encadenada (ilustrativa; en producción sería un registro inalterable real)
  function hashStr(s) {
    let h1 = 0x811c9dc5, h2 = 0x1234567;
    for (let i = 0; i < s.length; i++) { h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619); h2 = Math.imul(h2 ^ s.charCodeAt(i), 2246822507); }
    return ((h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0")).repeat(2);
  }
  function chainHashes() {
    const asc = allLog().slice().reverse();
    let prev = "0".repeat(32);
    asc.forEach((e) => { e.hash = hashStr(prev + e.t.toISOString() + e.text + e.by); prev = e.hash; });
  }

  /* ---------- cálculos ---------- */
  function stationLevel(stId) {
    const st = S(stId);
    if (st.status === "mantención") return "gris";
    let lv = "verde";
    D.PARAMS.forEach((p) => {
      const l = D.latest(stId, p.id);
      const x = D.levelFor(p.id, l && l.v, stId);
      if (LV_RANK[x] > LV_RANK[lv]) lv = x;
    });
    activeAlerts().filter((a) => a.station === stId && a.level !== "verde").forEach((a) => { if (LV_RANK[a.level] > LV_RANK[lv]) lv = a.level; });
    return lv;
  }
  const activeAlerts = () => D.ALERTS.filter((a) => !/Cerrada/.test(alertStatus(a)));
  function riskScore() {
    const water = activeAlerts().filter((a) => !a.dataQuality);
    const top = water.reduce((m, a) => Math.max(m, LV_RANK[a.level]), 0);
    const base = [12, 35, 58, 82][top];
    const extra = Math.min(activeAlerts().filter((a) => a.level !== "verde").length - 1, 4) * 3;
    const score = Math.min(98, base + Math.max(extra, 0));
    const label = score < 25 ? "Bajo" : score < 50 ? "Moderado" : score < 75 ? "Elevado" : "Alto";
    const lv = score < 25 ? "verde" : score < 50 ? "amarillo" : score < 75 ? "naranja" : "rojo";
    return { score, label, lv };
  }
  // velocidad referencial del flujo (m/s) según escenario de caudal
  const FLOW = { bajo: [0.35, 0.7], medio: [0.5, 1.0], alto: [0.8, 1.5] };
  function eta(km, flow = "medio") {
    const [vmin, vmax] = FLOW[flow];
    return [km * 1000 / vmax / 3600, km * 1000 / vmin / 3600];
  }
  const fmtH = (h) => (h < 1 ? `${Math.round(h * 60)} min` : `${fmt(h, h < 10 ? 1 : 0)} h`);
  function downstream(stId) {
    const st = S(stId);
    if (st.km == null) return [];
    const pts = [
      ...D.STATIONS.filter((s) => s.km != null && s.km > st.km).map((s) => ({ kind: "Estación", id: s.id, name: s.name, km: s.km - st.km, use: s.role })),
      ...D.RECEPTORS.filter((r) => r.km > st.km).map((r) => ({ kind: r.type, id: r.id, name: r.name, km: r.km - st.km, use: r.use, pop: r.pop, receptor: true }))
    ];
    return pts.sort((a, b) => a.km - b.km);
  }
  function anomaliesIdx(arr, b, k = 3) {
    const out = [];
    arr.forEach((d, i) => { if (d.v != null && Math.abs((d.v - b.mean) / b.sd) > k) out.push(i); });
    return out;
  }
  const lastHours = (stId, pid, h) => D.series[stId][pid].slice(-h - 1);

  /* ---------- UI comunes ---------- */
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2800);
  }
  function openModal(title, html, onMount) {
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = html;
    $("#modal").hidden = false;
    onMount && onMount($("#modalBody"));
    const f = $("#modalBody select, #modalBody input, #modalBody textarea");
    f && f.focus();
  }
  function closeModal() { $("#modal").hidden = true; }
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal" || e.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  function download(name, content, type = "text/plain") {
    const blob = new Blob(["\ufeff" + content], { type: type + ";charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- mapa esquemático de cuenca ---------- */
  const RIVER = [[880, 70], [845, 120], [790, 165], [735, 205], [680, 250], [620, 290], [545, 330], [470, 360], [400, 400], [320, 440], [250, 470], [180, 505], [95, 560], [20, 600]];
  const TRIB = [[720, 600], [640, 530], [560, 470], [510, 410], [470, 360]];
  const TRIB2 = [[960, 40], [930, 90], [880, 70]];
  function smooth(pts) {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
    }
    return d;
  }
  function mapSVG(opts = {}) {
    const L = Object.assign({ estaciones: true, instalaciones: true, captaciones: true, flujo: true, anomalias: true, labels: true }, opts.layers || {});
    const sel = opts.selected;
    const river = smooth(RIVER), trib = smooth(TRIB), trib2 = smooth(TRIB2);
    let s = `<svg viewBox="0 0 1000 620" role="img" aria-label="Mapa esquemático e ilustrativo de la cuenca">
    <defs>
      <linearGradient id="terrain" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#d9ddd0"/><stop offset=".45" stop-color="#e6eadf"/><stop offset="1" stop-color="#eef2ec"/>
      </linearGradient>
      <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#e0701f" stroke-width="2" opacity=".35"/></pattern>
    </defs>
    <rect width="1000" height="620" fill="url(#terrain)"/>
    <g fill="none" stroke="#c5ccbc" stroke-width="1">
      <path d="M620,0 C700,60 760,40 1000,10"/><path d="M700,0 C760,90 850,60 1000,90"/><path d="M780,0 C820,120 900,140 1000,170"/>
      <path d="M560,0 C640,120 760,110 1000,250"/><path d="M500,0 C600,170 780,200 1000,340"/><path d="M640,620 C700,520 820,470 1000,450"/>
    </g>
    <path d="M0,470 C80,450 160,520 230,560 C260,580 300,600 320,620 L0,620 Z" fill="#dfe3e6" opacity=".9"/>
    <text x="22" y="508" class="map-label sm">Área urbana (ilustrativa)</text>
    <text x="975" y="300" class="map-label it" text-anchor="end" style="letter-spacing:.3em">Cordillera de los Andes</text>`;
    if (L.anomalias) {
      s += `<ellipse cx="575" cy="312" rx="92" ry="34" transform="rotate(-25 575 312)" fill="url(#hatch)" stroke="#e0701f" stroke-dasharray="4 4" stroke-width="1.5"/>
      <text x="600" y="358" class="map-label sm" style="fill:#a84b0c">Sector con señal anómala</text>`;
    }
    s += `<path d="${trib2}" stroke="#7fb8c4" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="${trib}" stroke="#7fb8c4" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="${river}" stroke="#5aa3b4" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    if (L.flujo) s += `<path d="${river}" stroke="#fff" stroke-width="2" fill="none" class="flow" opacity=".9"/><path d="${trib}" stroke="#fff" stroke-width="1.5" fill="none" class="flow" opacity=".8"/>`;
    s += `<text x="330" y="425" class="map-label it" style="fill:#2f6f80" transform="rotate(-28 330 425)">Río Mapocho</text>
      <text x="700" y="215" class="map-label it" style="fill:#2f6f80" transform="rotate(-36 700 215)">Estero San Francisco</text>
      <text x="600" y="540" class="map-label it" style="fill:#2f6f80;font-size:11px" transform="rotate(-38 600 540)">Estero Molina</text>`;
    if (L.instalaciones) {
      D.FACILITIES.forEach((f) => {
        if (f.type === "operacion") s += `<g><rect x="${f.x - 42}" y="${f.y - 32}" width="84" height="64" rx="10" fill="#697431" opacity=".22" stroke="#697431"/><rect x="${f.x - 9}" y="${f.y - 9}" width="18" height="18" rx="3" fill="#475d2e"/>${L.labels ? `<text x="${f.x}" y="${f.y + 48}" text-anchor="middle" class="map-label">Operación minera</text>` : ""}<title>${esc(f.name)} (ubicación ilustrativa)</title></g>`;
        else if (f.type === "descarga") s += `<g><path d="M${f.x},${f.y - 9} L${f.x + 9},${f.y + 7} L${f.x - 9},${f.y + 7} Z" fill="${f.id === "D-2" ? "#b5bca9" : "#7a1f3d"}" stroke="#fff" stroke-width="1.5"/>${L.labels ? `<text x="${f.x + 12}" y="${f.y - 6}" class="map-label sm">${f.id}</text>` : ""}<title>${esc(f.name)}</title></g>`;
        else s += `<g><rect x="${f.x - 7}" y="${f.y - 7}" width="14" height="14" rx="2" fill="#697431" stroke="#fff" stroke-width="1.5"/><title>${esc(f.name)}</title></g>`;
      });
    }
    if (L.captaciones) {
      D.RECEPTORS.forEach((r) => {
        s += `<g><path d="M${r.x},${r.y - 11} C${r.x + 7},${r.y - 2} ${r.x + 8},${r.y + 2} ${r.x + 8},${r.y + 4} A8,8 0 0 1 ${r.x - 8},${r.y + 4} C${r.x - 8},${r.y + 2} ${r.x - 7},${r.y - 2} ${r.x},${r.y - 11} Z" fill="#068176" stroke="#fff" stroke-width="1.5"/>${L.labels ? `<text x="${r.x}" y="${r.y + 26}" text-anchor="middle" class="map-label sm">${r.id}</text>` : ""}<title>${esc(r.type)}: ${esc(r.name)}</title></g>`;
      });
    }
    if (L.estaciones) {
      D.STATIONS.forEach((st) => {
        const lv = stationLevel(st.id);
        const c = LV_COLOR[lv];
        const pulse = LV_RANK[lv] >= 2 ? `<circle cx="${st.x}" cy="${st.y}" r="12" fill="${c}" class="pulse"/>` : "";
        s += `<g class="map-st ${sel === st.id ? "sel" : ""}" data-st="${st.id}" tabindex="0" role="button" aria-label="Estación ${st.id} ${esc(st.name)}, nivel ${LV_NAME[lv]}">
          ${pulse}<circle cx="${st.x}" cy="${st.y}" r="20" fill="transparent"/>
          <circle cx="${st.x}" cy="${st.y}" r="11" fill="#fff" class="st-ring" stroke="${c}" stroke-width="2.5"/>
          <circle cx="${st.x}" cy="${st.y}" r="6" fill="${c}"/>
          ${st.status === "mantención" ? `<text x="${st.x}" y="${st.y + 3.5}" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">M</text>` : ""}
          ${L.labels ? `<text x="${st.x + 16}" y="${st.y + 4}" class="map-label">${st.id}</text>` : ""}
        </g>`;
      });
    }
    s += `<g transform="translate(940,560)"><circle r="20" fill="#fff" opacity=".85"/><path d="M0,-14 L5,4 L0,0 L-5,4 Z" fill="#15282f"/><text y="16" text-anchor="middle" font-size="9" font-weight="700" fill="#15282f">N</text></g>`;
    s += `</svg>`;
    return s;
  }
  function bindMap(root, onSelect) {
    $$(".map-st", root).forEach((g) => {
      const go = () => onSelect(g.dataset.st);
      g.addEventListener("click", go);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      g.addEventListener("mousemove", (e) => {
        const st = S(g.dataset.st), lv = stationLevel(st.id);
        C.showTip(`<div class="t-head">${st.id} · ${esc(st.role)}</div><div class="t-val">${esc(st.name)}</div><div>Nivel: ${LV_NAME[lv]} · ${st.status}</div>`, e.clientX, e.clientY);
      });
      g.addEventListener("mouseleave", C.hideTip);
    });
  }
  const mapLegend = () => `<div class="map-legend">
    <span><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill="#2e8b57"/></svg>Estación de monitoreo (color = nivel)</span>
    <span><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill="#9aa7a1"/></svg>Estación en mantención</span>
    <span><svg width="14" height="14"><rect x="2" y="2" width="10" height="10" rx="2" fill="#475d2e"/></svg>Operación e instalaciones</span>
    <span><svg width="14" height="14"><path d="M7,2 L13,12 L1,12 Z" fill="#7a1f3d"/></svg>Punto de descarga</span>
    <span><svg width="14" height="14"><circle cx="7" cy="8" r="5" fill="#068176"/></svg>Captación aguas abajo</span>
    <span><svg width="22" height="10"><line x1="0" y1="5" x2="22" y2="5" stroke="#5aa3b4" stroke-width="4"/></svg>Cauce y sentido del flujo</span>
    <span><svg width="16" height="12"><rect width="16" height="12" fill="url(#hatchL)" stroke="#e0701f" stroke-dasharray="3 2"/><defs><pattern id="hatchL" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#e0701f" stroke-width="1.5" opacity=".5"/></pattern></defs></svg>Sector con señal anómala</span>
  </div>`;

  /* ---------- registro de decisiones ---------- */
  const MEASURES = [
    "Verificación del sensor en terreno",
    "Muestra de contraste a laboratorio acreditado",
    "Revisión de la operación de la descarga D-1",
    "Revisión de la planta de tratamiento de aguas de contacto",
    "Aumento de frecuencia de monitoreo aguas abajo",
    "Aviso preventivo al operador de la captación APR",
    "Muestreo manual de respaldo"
  ];
  const DECISIONS = [
    "Mantener monitoreo reforzado mientras se verifica",
    "Verificar en terreno antes de decidir medidas operacionales",
    "Ajustar preventivamente la operación de la descarga",
    "Escalar a gerencia de medio ambiente",
    "Cerrar como señal no confirmada (con evidencia)"
  ];
  function decisionModal(alertId) {
    const a = D.ALERTS.find((x) => x.id === alertId) || D.ALERTS[0];
    const inc = D.INCIDENTS.find((i) => i.alerts.includes(a.id));
    openModal("Registrar decisión y medidas", `
      <p class="muted" style="margin-top:0">Alerta <strong>${a.id}</strong> · ${esc(a.title)}${inc ? ` · Incidente ${inc.id}` : ""}</p>
      <form id="decForm" class="form-grid">
        <label class="field full">Decisión del equipo
          <select name="decision" required>${DECISIONS.map((d) => `<option>${esc(d)}</option>`).join("")}</select>
        </label>
        <label class="field">Responsable principal
          <select name="owner">${D.PEOPLE.filter((p) => p.perm !== "Solo lectura").map((p) => `<option value="${p.id}">${esc(p.name)} · ${esc(p.role)}</option>`).join("")}</select>
        </label>
        <label class="field">Estado del incidente
          <select name="status"><option>En curso</option><option>Abierto</option><option>Cerrado</option></select>
        </label>
        <div class="field full">Medidas preventivas
          <div class="checks">${MEASURES.map((m, i) => `<label><input type="checkbox" name="m" value="${esc(m)}" ${i < 2 ? "checked" : ""}/> ${esc(m)}</label>`).join("")}</div>
        </div>
        <label class="field full">Fundamento y observaciones
          <textarea name="notes" placeholder="Ej.: Se prioriza verificación del sensor y muestra de contraste antes de ajustar la operación.">Señal coherente en tres parámetros, no observada aguas arriba. Se verifica antes de intervenir la operación.</textarea>
        </label>
        <div class="full note">La decisión queda registrada en la bitácora con fecha, hora, usuario y huella encadenada (demostración: se guarda solo en este navegador).</div>
        <div class="full row" style="justify-content:flex-end">
          <button type="button" class="btn" data-close>Cancelar</button>
          <button type="submit" class="btn btn-accent">Registrar en bitácora</button>
        </div>
      </form>`, (root) => {
      $("#decForm", root).addEventListener("submit", (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const ms = f.getAll("m");
        const owner = person(f.get("owner")).name;
        const now = new Date();
        const incId = inc ? inc.id : null;
        state.log.push({ t: now, type: "decision", text: `Decisión: ${f.get("decision")}. Responsable: ${owner}.${f.get("notes") ? " Fundamento: " + f.get("notes") : ""}`, by: "Valentina Rojas", inc: incId });
        if (ms.length) state.log.push({ t: new Date(now.getTime() + 1000), type: "accion", text: `Medidas preventivas registradas: ${ms.join("; ")}.`, by: "Valentina Rojas", inc: incId });
        if (inc) {
          state.incStatus[inc.id] = f.get("status");
          if (f.get("status") === "Cerrado") inc.alerts.forEach((id) => (state.alertStatus[id] = "Cerrada"));
          else state.alertStatus[a.id] = "En revisión";
        }
        save();
        closeModal();
        toast("Decisión registrada en la bitácora");
        render();
      });
    });
  }

  /* ================= VISTAS ================= */
  const views = {};


  /* ----- Inicio ----- */
  views.inicio = function (v) {
    const moments = [
      ["img/rio.jpg", "Observa", "Reúne en un solo lugar lo que ya miden los sensores, los laboratorios y las estaciones públicas, y lo compara con lo normal de cada punto del río."],
      ["img/rajo-aereo.jpg", "Avisa", "Cuando algo cambia de forma inusual, avisa en minutos qué cambió, dónde, y en cuánto tiempo podría llegar a quienes usan el agua aguas abajo."],
      ["img/invierno-faena.jpg", "Respalda", "Cada revisión, decisión y medida queda registrada con fecha y responsable, lista para auditorías, la autoridad y la comunidad."]
    ];
    v.innerHTML = `
      <section class="cover bleed">
        <img src="img/cordillera-faena.jpg" alt="Cerros de la cordillera con faena minera e instalaciones en las laderas" />
        <div class="cover-text">
          <img class="cover-logo" src="img/logo-confia-blanco.svg" alt="ConfIA" />
          <p class="cover-kicker">Inteligencia hídrica para la gran minería</p>
          <h1>Saber a tiempo qué le pasa al agua.</h1>
          <p>ConfIA ayuda a los equipos de medio ambiente, operación y cumplimiento a notar cambios en la calidad del agua antes de que se conviertan en incidentes, y a dejar evidencia clara de cómo respondieron.</p>
          <div class="row"><a class="btn btn-accent btn-lg" href="#/dashboard">Entrar a la demo</a><a class="btn btn-ghost btn-lg" href="#/alertas">Ver una alerta</a></div>
        </div>
        <p class="cover-credit">Foto: WeHaKa, CC BY-SA 4.0</p>
      </section>

      <section class="moments">
        ${moments.map(([img, t, d], i) => `<article class="moment"><img src="${img}" alt="" loading="lazy"/><div><span class="moment-n">${i + 1}</span><h2>${t}</h2><p>${d}</p></div></article>`).join("")}
      </section>

      <section class="manifesto">
        <p class="manifesto-lead">Servimos a empresas mineras, y en especial a la <em>gran minería</em>, con una oferta enfocada en <em>seguridad y calidad</em>.</p>
        <div class="manifesto-grid">
          <div><h3>Elegimos la gran minería</h3><p>Antes que la pequeña y mediana minería: faenas con redes de monitoreo, altas exigencias y mucho en juego aguas abajo.</p></div>
          <div><h3>Nos diferencia la fiabilidad</h3><p>Por eso nos elegirán frente a entidades sanitarias: datos verificados, umbrales explicables y un registro que no se borra.</p></div>
          <div><h3>Nuestras palancas</h3><p><strong>Personas éticas</strong>, <strong>recursos</strong> y <strong>tecnología de vanguardia</strong>.</p></div>
        </div>
      </section>

      <section class="honest">
        <div><h2>Una alerta es una señal para revisar, no un veredicto.</h2>
        <p>ConfIA no afirma que haya contaminación, no reemplaza al laboratorio ni a los especialistas, y nunca opera equipos de la faena. La decisión siempre es del equipo responsable.</p></div>
        <div class="honest-side"><p>Esta demostración usa el caso <strong>Los Bronces · cuenca del río Mapocho</strong> con datos ficticios. ConfIA está pensada para cualquier faena de gran minería.</p>
        <button class="btn" onclick="confiaInstall()">Instalar como app</button></div>
      </section>`;
  };
  views.propuesta = views.inicio;

  /* ----- Hoy (panorama) ----- */
  const dash = { param: "mn", station: "EM-03", range: 24 };
  views.dashboard = function (v) {
    const act = activeAlerts();
    const water = act.filter((a) => !a.dataQuality && a.level !== "verde").sort((a, b) => LV_RANK[b.level] - LV_RANK[a.level]);
    const top = water[0];
    const follow = water.slice(1);
    const equip = act.filter((a) => a.dataQuality || a.level === "verde");
    const h = new Date().getHours();
    const hello = h < 12 ? "Buenos días" : h < 20 ? "Buenas tardes" : "Buenas noches";
    const recv = top ? downstream(top.station).find((d) => d.receptor) : null;
    const [e1, e2] = recv ? eta(recv.km) : [0, 0];
    const base = top ? D.baselineFor(top.station, top.param) : null;
    const plain = (st) => {
      const lv = stationLevel(st.id);
      if (st.status === "mantención") return "En mantención, sin datos";
      const al = act.filter((a) => a.station === st.id && a.level !== "verde");
      if (!al.length) return "Todo normal";
      return al.map((a) => a.dataQuality ? "Señal intermitente" : `Revisar ${P(a.param).name.toLowerCase()}`).join(" · ");
    };
    v.innerHTML = `
      <section class="hello">
        <div class="hello-text">
          <p class="muted">${hello}, Valentina · ${new Date().toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1>${top ? `Hay <span class="hl">1 señal</span> que conviene revisar ahora.` : "Todo está en orden."}</h1>
          <p>${follow.length} más en seguimiento, ${equip.length} avisos de equipos. El resto de la red de monitoreo se ve normal.</p>
        </div>
        <div class="hello-img" style="background-image:url(img/invierno-faena.jpg)" role="img" aria-label="Faena minera en invierno"></div>
      </section>

      ${top ? `<section class="focus" style="--ac:${LV_COLOR[top.level]}">
        <div class="focus-main">
          <div class="row">${lvChip(top.level)}<span class="muted small">${top.id} · ${rel(top.time)}</span></div>
          <h2>${esc(top.title)}</h2>
          <p>El manganeso en <strong>${esc(S(top.station).name)}</strong> subió a <strong>${fmtV(top.param, top.value)}</strong>, unas <strong>${fmt(top.value / base.mean, 0)} veces</strong> lo habitual para este punto, y sigue subiendo desde hace unas 7 horas. Aguas arriba todo está normal.</p>
          <div class="row" style="margin-top:14px"><button class="btn btn-accent" id="decideTop">Revisar y registrar decisión</button><a class="btn" href="#/alertas" data-alert="${top.id}">Ver detalle</a><a class="btn" href="#/mapa" id="mapTop">Ver en el mapa</a></div>
        </div>
        <div class="focus-facts">
          <div><span class="k">Lectura actual</span><span class="v">${fmtV(top.param, top.value)}</span><span class="s">Normal: ~${fmt(base.mean, 3)} mg/L</span></div>
          <div><span class="k">Umbral preventivo</span><span class="v">${fmtV(top.param, P(top.param).thr.max)}</span><span class="s">Configurable, ilustrativo</span></div>
          ${recv ? `<div><span class="k">Primera captación aguas abajo</span><span class="v">${fmtH(e1)}–${fmtH(e2)}</span><span class="s">${esc(recv.name)} · estimación</span></div>` : ""}
        </div>
      </section>` : ""}

      <div class="grid g-today">
        <div class="card">
          <div class="card-head">
            <div><h2 id="dashChartTitle"></h2><div class="sub" id="dashChartSub"></div></div>
            <div class="seg" role="group" aria-label="Rango"><button data-r="24" class="${dash.range === 24 ? "on" : ""}">24 h</button><button data-r="168" class="${dash.range === 168 ? "on" : ""}">7 días</button></div>
          </div>
          <div class="param-chips" id="kpis"></div>
          <div id="dashChart"></div>
          <div class="legend"><span><i class="sw"></i>Lectura</span><span><i class="sw sw-band"></i>Rango normal</span><span><i class="sw sw-thr"></i>Umbral preventivo</span></div>
        </div>
        <div class="card">
          <div class="card-head"><div><h2>Dónde está pasando</h2><div class="sub">Toca una estación para verla</div></div><a class="btn btn-sm" href="#/mapa">Mapa completo</a></div>
          <div class="map-wrap" id="dashMap"></div>
        </div>
      </div>

      <h2 class="sec-title">Estaciones de monitoreo</h2>
      <div class="stations">${D.STATIONS.map((s) => { const lv = stationLevel(s.id); return `<button class="station" data-st="${s.id}" style="--sc:${LV_COLOR[lv]}"><span class="dot"></span><span><strong>${esc(s.name)}</strong><span class="muted small">${s.id} · ${plain(s)}</span></span></button>`; }).join("")}</div>`;

    function drawKpis() {
      $("#kpis").innerHTML = D.PARAMS.map((p) => {
        const l = D.latest(dash.station, p.id);
        const lv = D.levelFor(p.id, l && l.v, dash.station);
        return `<button class="pchip ${p.id === dash.param ? "on" : ""}" data-p="${p.id}" aria-pressed="${p.id === dash.param}"><i style="background:${LV_COLOR[lv]}" title="${LV_NAME[lv]}"></i><span>${p.short || p.name}</span><b>${l ? fmt(l.v, p.dec) : "—"}</b></button>`;
      }).join("");
      $$("#kpis .pchip").forEach((b) => b.addEventListener("click", () => { dash.param = b.dataset.p; drawKpis(); drawChart(); }));
    }
    function drawChart() {
      const p = P(dash.param), b = D.baselineFor(dash.station, p.id), data = lastHours(dash.station, p.id, dash.range);
      $("#dashChartTitle").textContent = `${p.name} en ${S(dash.station).name}`;
      $("#dashChartSub").textContent = `${dash.station} · últimas ${dash.range === 24 ? "24 horas" : "7 días"}${p.unit ? " · " + p.unit : ""}`;
      C.lineChart($("#dashChart"), { data, unit: p.unit, dec: p.dec, band: { lo: b.mean - 2 * b.sd, hi: b.mean + 2 * b.sd }, thr: p.thr.max, thrLabel: "Umbral preventivo", anomalies: [], height: 230, label: `${p.name} en ${dash.station}` });
    }
    function redrawMap() {
      $("#dashMap").innerHTML = mapSVG({ selected: dash.station, layers: { instalaciones: false, labels: true } });
      bindMap($("#dashMap"), (id) => { dash.station = id; redrawMap(); drawKpis(); drawChart(); $$(".station", v).forEach((x) => x.classList.toggle("on", x.dataset.st === id)); });
    }
    $$(".seg button[data-r]", v).forEach((b) => b.addEventListener("click", () => { dash.range = +b.dataset.r; $$(".seg button[data-r]", v).forEach((x) => x.classList.toggle("on", x === b)); drawChart(); }));
    $$(".station", v).forEach((b) => { b.classList.toggle("on", b.dataset.st === dash.station); b.addEventListener("click", () => { dash.station = b.dataset.st; $$(".station", v).forEach((x) => x.classList.toggle("on", x === b)); redrawMap(); drawKpis(); drawChart(); }); });
    if (top) {
      $("#decideTop").addEventListener("click", () => decisionModal(top.id));
      $("[data-alert]", v).addEventListener("click", () => (alertsUI.open = top.id));
      $("#mapTop").addEventListener("click", () => (mapUI.selected = top.station));
    }
    drawKpis(); drawChart(); redrawMap();
    v._resize = drawChart;
  };

  /* ----- Mapa ----- */
  const mapUI = { selected: "EM-03", layers: { estaciones: true, instalaciones: true, captaciones: true, flujo: true, anomalias: true, labels: true } };
  views.mapa = function (v) {
    const LN = { estaciones: "Estaciones", instalaciones: "Instalaciones", captaciones: "Captaciones", anomalias: "Zona con señal" };
    v.innerHTML = `
      <div class="page-head"><div><h1>Mapa de la cuenca</h1><p>El río baja desde la cordillera (arriba a la derecha) hacia la ciudad. Toca una estación para ver sus datos. Esquema ilustrativo, no son coordenadas reales.</p></div></div>
      <div class="filter-bar">${Object.keys(LN).map((k) => `<label class="chip" style="cursor:pointer"><input type="checkbox" data-layer="${k}" ${mapUI.layers[k] ? "checked" : ""}/> ${LN[k]}</label>`).join("")}</div>
      <div class="grid g-map">
        <div class="card"><div class="map-wrap" id="bigMap"></div>${mapLegend()}</div>
        <div class="card" id="stPanel"></div>
      </div>`;
    const draw = () => {
      $("#bigMap").innerHTML = mapSVG({ selected: mapUI.selected, layers: mapUI.layers }) + `<div class="map-tag">Escenario demo · flujo de NE a SO</div>`;
      bindMap($("#bigMap"), (id) => { mapUI.selected = id; draw(); });
      panel();
    };
    function panel() {
      const st = S(mapUI.selected), lv = stationLevel(st.id);
      const al = activeAlerts().filter((a) => a.station === st.id);
      const ds = downstream(st.id).filter((d) => d.receptor);
      $("#stPanel").innerHTML = `
        <div class="card-head"><div><div class="muted small">${st.id} · ${esc(st.role)}</div><h2 style="font-size:18px">${esc(st.name)}</h2></div>${lvChip(lv)}</div>
        <div class="row small muted" style="margin-bottom:10px">
          <span>Estado: <strong style="color:var(--ink)">${st.status}</strong></span>·<span>Batería ${st.battery}%</span>·<span>Señal: ${esc(st.signal)}</span>·<span>Calibración ${rel(D.ago(-st.lastCal * 24))}</span>
        </div>
        ${al.length ? `<div class="stack" style="gap:6px;margin-bottom:12px">${al.map((a) => `<a href="#/alertas" data-alert="${a.id}" class="row" style="text-decoration:none;color:inherit">${lvChip(a.level)}<span class="small"><strong>${a.id}</strong> ${esc(a.title)}</span></a>`).join("")}</div>` : ""}
        <div class="param-grid">${D.PARAMS.map((p) => {
          const l = D.latest(st.id, p.id), plv = D.levelFor(p.id, l && l.v, st.id);
          return `<div class="param-cell"><div class="row" style="justify-content:space-between"><span class="muted small">${p.name}</span><span class="lv lv-${plv}" title="${LV_NAME[plv]}" style="padding:0 6px">${plv === "gris" ? "—" : ""}</span></div>
            <div class="v">${l ? fmt(l.v, p.dec) : "—"} <span class="muted small">${p.unit}</span></div></div>`;
        }).join("")}</div>
        <div style="margin-top:14px"><div class="row" style="justify-content:space-between"><h3>Manganeso · últimas 24 h</h3><a href="#/analisis" class="small" id="goAn">Ver análisis →</a></div><div id="stChart"></div></div>
        ${ds.length ? `<div class="divider"></div><h3 style="margin-bottom:6px">Receptores aguas abajo</h3>
          <div class="table-wrap"><table><thead><tr><th>Receptor</th><th class="r">Distancia</th><th class="r">Tiempo ref.</th></tr></thead><tbody>
          ${ds.map((d) => { const [a, b] = eta(d.km); return `<tr><td><strong>${d.id}</strong> <span class="muted small">${esc(d.name)}</span></td><td class="r num">${fmt(d.km, 1)} km</td><td class="r num">${fmtH(a)}–${fmtH(b)}</td></tr>`; }).join("")}
          </tbody></table></div><div class="caution">ⓘ Estimación referencial con caudal medio supuesto; no considera dilución ni geometría real del cauce.</div>` : ""}
      `;
      const p = P("mn"), b = D.baselineFor(st.id, "mn"), data = lastHours(st.id, "mn", 24);
      C.lineChart($("#stChart"), { data, unit: p.unit, dec: p.dec, band: { lo: b.mean - 2 * b.sd, hi: b.mean + 2 * b.sd }, thr: p.thr.max, thrLabel: "Umbral prev.", height: 170, label: "Manganeso 24 h" });
      $("#goAn").addEventListener("click", () => { an.station = st.id; an.param = "mn"; });
      $$("[data-alert]", $("#stPanel")).forEach((a) => a.addEventListener("click", () => (alertsUI.open = a.dataset.alert)));
    }
    $$("[data-layer]", v).forEach((c) => c.addEventListener("change", () => { mapUI.layers[c.dataset.layer] = c.checked; draw(); }));
    draw();
    v._resize = panel;
  };

  /* ----- Alertas ----- */
  const alertsUI = { level: "todas", open: null, showClosed: false };
  views.alertas = function (v) {
    const levels = ["todas", "rojo", "naranja", "amarillo", "verde"];
    const list = activeAlerts().filter((a) => alertsUI.level === "todas" || a.level === alertsUI.level)
      .sort((a, b) => (!!a.dataQuality - !!b.dataQuality) || (a.level === "verde") - (b.level === "verde") || LV_RANK[b.level] - LV_RANK[a.level] || b.time - a.time);
    const openId = alertsUI.open || (list[0] && list[0].id);
    const closed = [...D.CLOSED_ALERTS, ...D.ALERTS.filter((a) => /Cerrada/.test(alertStatus(a))).map((a) => Object.assign({}, a, { closedNote: "Cerrada desde la bitácora (demo)." }))];
    v.innerHTML = `
      <div class="page-head"><div><h1>Alertas</h1><p>Señales que conviene revisar. Ninguna confirma contaminación por sí sola: eso lo define el equipo con verificación en terreno y laboratorio.</p></div></div>
      <div class="filter-bar">
        <div class="seg" role="group" aria-label="Filtrar por nivel">${levels.map((l) => `<button data-l="${l}" class="${alertsUI.level === l ? "on" : ""}">${l === "todas" ? "Todas" : LV_NAME[l]}</button>`).join("")}</div>
      </div>
      <div id="alertList">${list.length ? list.map((a) => alertCard(a, a.id === openId)).join("") : `<div class="card muted">No hay alertas activas con este filtro.</div>`}</div>
      <details class="more" style="margin-top:22px"><summary>Alertas cerradas (${closed.length})</summary><div class="more-body card">
        <div class="table-wrap"><table><thead><tr><th>Alerta</th><th>Nivel</th><th>Lugar</th><th>Fecha</th><th>Cómo se cerró</th></tr></thead><tbody>
          ${closed.map((a) => `<tr><td>${esc(a.title)}</td><td>${lvChip(a.level)}</td><td>${a.station}</td><td>${dmy(a.time)}</td><td class="muted small">${esc(a.closedNote)}</td></tr>`).join("")}
        </tbody></table></div></div></details>`;
    $$(".seg button[data-l]", v).forEach((b) => b.addEventListener("click", () => { alertsUI.level = b.dataset.l; render(); }));
    $$("[data-decide]", v).forEach((b) => b.addEventListener("click", () => decisionModal(b.dataset.decide)));
    $$("[data-map]", v).forEach((b) => b.addEventListener("click", () => { mapUI.selected = b.dataset.map; location.hash = "#/mapa"; }));
    $$("[data-an]", v).forEach((b) => b.addEventListener("click", () => { const a = D.ALERTS.find((x) => x.id === b.dataset.an); an.station = a.station; an.param = a.param; location.hash = "#/analisis"; }));
    if (alertsUI.open) {
      const card = $(`[data-card="${alertsUI.open}"]`, v);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
      alertsUI.open = null;
    }
  };
  function alertCard(a, open) {
    const p = P(a.param), st = S(a.station);
    const ds = a.dataQuality || a.level === "verde" ? [] : downstream(a.station).filter((d) => d.receptor);
    const what = a.dataQuality ? "Problema del instrumento, no del agua" : a.level === "verde" ? "Aviso informativo" : `${p.name}: ${fmtV(a.param, a.value)}`;
    return `<article class="alert-card" data-card="${a.id}" style="--ac:${LV_COLOR[a.level]}">
      <div class="row" style="justify-content:space-between">
        <div class="row">${lvChip(a.level)}<span class="muted small">${esc(alertStatus(a))}</span></div>
        <span class="muted small">${rel(a.time)}</span>
      </div>
      <h2 style="margin-top:8px">${esc(a.title)}</h2>
      <p class="alert-line"><strong>${what}</strong> · ${esc(st.name)} (${a.station}) · ${hhmm(a.time)}</p>
      <div class="row" style="margin-top:12px">
        ${a.level !== "verde" ? `<button class="btn btn-accent" data-decide="${a.id}">Registrar decisión</button>` : ""}
        <button class="btn" data-map="${a.station}">Ver en mapa</button>
        ${a.value != null ? `<button class="btn" data-an="${a.id}">Ver datos</button>` : ""}
      </div>
      <details class="more" ${open ? "open" : ""}><summary>Por qué apareció y qué se recomienda</summary><div class="more-body">
        <div class="grid g-2">
          <div class="explain"><div class="strong" style="margin-bottom:4px">Por qué apareció</div>${esc(a.explanation)}<div class="muted small" style="margin-top:6px">Confianza: ${esc(a.confidence)}</div></div>
          <div class="recommend"><div class="strong" style="margin-bottom:4px">Qué se recomienda revisar</div>${esc(a.recommended)}</div>
        </div>
        ${ds.length ? `<div style="margin-top:14px"><div class="strong" style="margin-bottom:6px">Quiénes están aguas abajo</div>
          <div class="receivers">${ds.map((d, i) => { const [x, y] = eta(d.km); return `<div class="receiver"><strong>${esc(d.name)}</strong><span>${esc(d.use)}${d.pop ? ` · ${d.pop.toLocaleString("es-CL")} personas` : ""}</span><span class="eta">Podría llegar en ${fmtH(x)} a ${fmtH(y)}</span></div>`; }).join("")}</div>
          <div class="caution">Tiempos de referencia con caudal medio supuesto, sin considerar dilución.</div></div>` : ""}
      </div></details>
    </article>`;
  }

  /* ----- Análisis ----- */
  const an = { station: "EM-03", param: "mn", range: 168, flow: "medio" };
  views.analisis = function (v) {
    v.innerHTML = `
      <div class="page-head"><div><h1>Análisis</h1><p>Mira cómo ha cambiado un parámetro, compáralo con lo normal de esa estación y entiende por qué el sistema levantó una señal.</p></div></div>
      <div class="filter-bar">
        <select id="anSt" aria-label="Estación">${D.STATIONS.map((s) => `<option value="${s.id}" ${s.id === an.station ? "selected" : ""}>${s.id} · ${esc(s.name)}</option>`).join("")}</select>
        <select id="anP" aria-label="Parámetro">${D.PARAMS.map((p) => `<option value="${p.id}" ${p.id === an.param ? "selected" : ""}>${p.name}</option>`).join("")}</select>
        <div class="seg" role="group" aria-label="Rango">${[[24, "24 h"], [168, "7 días"], [720, "30 días"]].map(([h, l]) => `<button data-h="${h}" class="${an.range === h ? "on" : ""}">${l}</button>`).join("")}</div>
      </div>
      <div class="grid g-main">
        <div class="card">
          <div class="card-head"><div><h2 id="anTitle"></h2><div class="sub">La franja verde es el rango normal de esta estación</div></div></div>
          <div id="anChart"></div>
          <div class="legend"><span><i class="sw"></i>Lectura horaria</span><span><i class="sw sw-band"></i>Línea de base</span><span><i class="sw sw-thr"></i>Umbral preventivo</span><span><i class="sw-anom"></i>Anomalía detectada</span></div>
        </div>
        <div class="card" id="anStats"></div>
      </div>
      <div class="grid g-2" style="margin-top:16px">
        <div class="card" id="anWhy"></div>
        <div class="card" id="anEta"></div>
      </div>
      <details class="more" style="margin-top:18px"><summary>Comparar con las demás estaciones</summary><div class="more-body card">
        <div class="card-head"><div><h2>Comparación entre estaciones</h2><div class="sub" id="cmpSub"></div></div></div>
        <div class="table-wrap" id="anCmp"></div>
      </div></details>`;
    const draw = () => {
      const p = P(an.param), st = S(an.station), b = D.baselineFor(st.id, p.id);
      const data = lastHours(st.id, p.id, an.range);
      const anom = anomaliesIdx(data, b, 3);
      $("#anTitle").textContent = `${p.name} · ${st.id} ${st.name}`;
      C.lineChart($("#anChart"), { data, unit: p.unit, dec: p.dec, band: { lo: b.mean - 2 * b.sd, hi: b.mean + 2 * b.sd }, thr: p.thr.max, anomalies: anom, height: 280, label: `${p.name} en ${st.id}` });
      const l = D.latest(st.id, p.id);
      const z = l ? (l.v - b.mean) / b.sd : null;
      const last6 = lastHours(st.id, p.id, 6).filter((d) => d.v != null);
      const slope = last6.length > 1 ? (last6[last6.length - 1].v - last6[0].v) / (last6.length - 1) : 0;
      const lv = D.levelFor(p.id, l && l.v, st.id);
      $("#anStats").innerHTML = `
        <div class="card-head"><h2>Ahora vs. lo normal</h2></div>
        <div style="font-size:30px;font-weight:700" class="num">${l ? fmtV(p.id, l.v) : "Sin datos"}</div>
        <div class="row" style="margin:4px 0 12px">${lvChip(lv)}<span class="muted small">${l ? dt(l.t) : ""}</span></div>
        <table><tbody>
          <tr><td class="muted">Valor normal (promedio)</td><td class="r num">${fmtV(p.id, b.mean)}</td></tr>
                    <tr><td class="muted">Cuánto se aleja de lo normal</td><td class="r num"><strong>${l ? fmt(l.v / b.mean, 1) + " veces" : "—"}</strong></td></tr>
          <tr><td class="muted">Tendencia últimas 6 h</td><td class="r num">${slope >= 0 ? "+" : ""}${fmt(slope, p.dec)} ${p.unit}/h</td></tr>
          <tr><td class="muted">Umbral preventivo (ilustrativo)</td><td class="r num">${p.thr.max != null ? fmtV(p.id, p.thr.max) : `${p.thr.min}–${p.thr.max}`}</td></tr>
          <tr><td class="muted">Anomalías en el período</td><td class="r num">${anom.length}</td></tr>
        </tbody></table>
        <div class="caution">ⓘ Una desviación estadística indica un cambio inusual respecto del historial de la propia estación, no un daño ambiental.</div>`;
      // ¿Por qué?
      const isScenario = st.id === "EM-03" && p.id === "mn";
      const factors = isScenario ? [
        ["ok", "Supera el umbral preventivo configurado (0,10 mg/L, v3)"],
        ["ok", "Está muy por sobre lo normal para esta estación en esta época del año"],
        ["ok", "Alza sostenida por ~7 h (no es una lectura aislada)"],
        ["ok", "Coherente con alza de conductividad y baja leve de pH en el mismo punto"],
        ["ok", "No se observa en la estación de referencia aguas arriba (EM-01)"],
        ["warn", "EM-02 (descarga D-1) tuvo variación menor y señal intermitente: no permite descartar ni atribuir origen"],
        ["warn", "Sensor calibrado hace 9 días: aun así se recomienda verificación y muestra de contraste"]
      ] : anom.length ? [
        ["ok", `${anom.length} lecturas se apartan más de 3σ de la línea de base`],
        ["warn", "Revisar si coincide con eventos de caudal, deshielo o mantención"]
      ] : [["ok", "Sin anomalías relevantes en el período seleccionado"]];
      $("#anWhy").innerHTML = `
        <div class="card-head"><div><h2>Por qué apareció la señal</h2><div class="sub">Lo que el sistema tomó en cuenta</div></div></div>
        <div class="list">${factors.map(([k, t]) => `<div class="list-item"><span style="color:${k === "ok" ? "var(--g600)" : "var(--lv-naranja)"};font-weight:700">${k === "ok" ? "✓" : "!"}</span><div class="grow">${esc(t)}</div></div>`).join("")}</div>
        ${isScenario ? `<div class="explain" style="margin-top:10px"><strong>Lectura del sistema:</strong> cambio inusual y consistente en EM-03 que justifica revisión prioritaria. El origen no está determinado; la plataforma no atribuye causa ni confirma contaminación.</div>` : ""}`;
      drawEta();
      // comparación
      $("#cmpSub").textContent = `${p.name} · última lectura por estación, ordenadas de aguas arriba a aguas abajo`;
      const maxV = Math.max(...D.STATIONS.map((s) => (D.latest(s.id, p.id) || {}).v || 0), p.thr.max || 0);
      $("#anCmp").innerHTML = `<table><thead><tr><th>Estación</th><th class="r">Lectura</th><th style="width:40%">Relativo al umbral</th><th class="r">Línea de base</th><th class="r">z</th><th>Nivel</th></tr></thead><tbody>
        ${D.STATIONS.map((s) => { const l2 = D.latest(s.id, p.id), b2 = D.baselineFor(s.id, p.id), z2 = l2 ? (l2.v - b2.mean) / b2.sd : null, stale = s.status === "mantención";
          return `<tr><td><strong>${s.id}</strong> <span class="muted">${esc(s.name)}</span></td><td class="r num">${l2 ? fmt(l2.v, p.dec) : "—"}${stale ? ' <span class="muted small">(hace 18 h)</span>' : ""}</td>
          <td><div class="progress" title="${l2 ? fmt(l2.v, p.dec) : ""}"><div style="width:${l2 ? Math.min(100, (l2.v / maxV) * 100) : 0}%;${p.thr.max && l2 && l2.v > p.thr.max ? "background:var(--b600)" : ""}"></div></div></td>
          <td class="r num">${fmt(b2.mean, p.dec)}</td><td class="r num">${z2 == null ? "—" : fmt(z2, 1)}</td><td>${lvChip(stale ? "gris" : D.levelFor(p.id, l2 && l2.v, s.id))}</td></tr>`; }).join("")}
      </tbody></table>`;
    };
    function drawEta() {
      const st = S(an.station);
      const ds = downstream(st.id);
      $("#anEta").innerHTML = `
        <div class="card-head"><div><h2>¿Cuándo podría llegar aguas abajo?</h2><div class="sub">Desde ${st.id} ${esc(st.name)} · estimación referencial en rango</div></div>
          <div class="seg" role="group" aria-label="Escenario de caudal">${["bajo", "medio", "alto"].map((f) => `<button data-f="${f}" class="${an.flow === f ? "on" : ""}">Caudal ${f}</button>`).join("")}</div></div>
        ${ds.length ? `<div class="table-wrap"><table><thead><tr><th>Punto</th><th class="r">Distancia</th><th class="r">Llegada estimada</th><th class="r">Ventana horaria</th></tr></thead><tbody>
          ${ds.map((d) => { const [a, b] = eta(d.km, an.flow); const t1 = new Date(D.ago(7).getTime() + a * 3600e3), t2 = new Date(D.ago(7).getTime() + b * 3600e3);
            return `<tr><td>${d.receptor ? '<span style="color:var(--teal)">◆</span> ' : ""}<strong>${d.id}</strong> <span class="muted small">${esc(d.name)}</span></td><td class="r num">${fmt(d.km, 1)} km</td><td class="r num">${fmtH(a)} – ${fmtH(b)}</td><td class="r num">${hhmm(t1)} – ${hhmm(t2)}</td></tr>`; }).join("")}
          </tbody></table></div>
          <div class="caution">ⓘ Velocidad supuesta ${FLOW[an.flow].join("–")} m/s según escenario de caudal. La ventana horaria se cuenta desde el inicio de la señal (hace ~7 h). No modela dilución, retención ni geometría real del cauce: úsese como referencia para priorizar, no como pronóstico.</div>`
          : `<p class="muted">Esta estación no está sobre el cauce principal o no tiene puntos aguas abajo configurados.</p>`}`;
      $$("[data-f]", $("#anEta")).forEach((b) => b.addEventListener("click", () => { an.flow = b.dataset.f; drawEta(); }));
    }
    $("#anSt").addEventListener("change", (e) => { an.station = e.target.value; draw(); });
    $("#anP").addEventListener("change", (e) => { an.param = e.target.value; draw(); });
    $$("[data-h]", v).forEach((b) => b.addEventListener("click", () => { an.range = +b.dataset.h; $$("[data-h]", v).forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
    draw();
    v._resize = draw;
  };

  /* ----- Cumplimiento ----- */
  views.cumplimiento = function (v) {
    const completeness = (stId) => {
      const arr = D.series[stId].mn.slice(-720);
      let pct = (arr.filter((d) => d.v != null).length / arr.length) * 100;
      if (stId === "EM-02") pct -= 2.4; // cortes de señal
      return pct;
    };
    const exceed = D.STATIONS.reduce((n, s) => n + D.PARAMS.reduce((m, p) => m + D.series[s.id][p.id].slice(-720).filter((d) => d.v != null && ((p.thr.max != null && d.v > p.thr.max) || (p.thr.min != null && d.v < p.thr.min))).length, 0), 0);
    const avgComp = D.STATIONS.reduce((a, s) => a + completeness(s.id), 0) / D.STATIONS.length;
    const openInc = D.INCIDENTS.filter((i) => incStatus(i) !== "Cerrado").length;
    const versions = [...state.thrVersions, ...D.THRESHOLD_VERSIONS].sort((a, b) => b.from - a.from);
    v.innerHTML = `
      <div class="page-head"><div><h1>Reportes y cumplimiento</h1><p>Todo lo necesario para responder a una auditoría o fiscalización: informes, umbrales vigentes y la historia de cada incidente. Los umbrales son ilustrativos, no límites normativos.</p></div>
        <div class="row"><button class="btn" id="expCsv">⤓ Exportar datos (CSV)</button><button class="btn btn-primary" id="expRpt">⤓ Generar informe</button></div></div>
      <div class="grid g-3">
        <div class="card"><div class="muted small">Datos recibidos (30 días)</div><div class="big" style="font-size:34px;margin:6px 0 10px">${fmt(avgComp, 1)}%</div><div class="progress"><div style="width:${avgComp}%"></div></div></div>
        <div class="card"><div class="muted small">Incidentes abiertos</div><div class="big" style="font-size:34px">${openInc}</div><div class="muted small">de ${D.INCIDENTS.length} en el período</div></div>
        <div class="card"><div class="muted small">Tiempo hasta asignar responsable</div><div class="big" style="font-size:34px">12 min</div><div class="muted small">en la alerta AL-0142</div></div>
      </div>

      <div class="grid g-2" style="margin-top:16px">
        <div class="card">
          <div class="card-head"><h2>Informes</h2></div>
          <div class="list">${D.REPORTS.map((r) => `<div class="list-item"><div class="grow"><div class="title">${esc(r.name)}</div><div class="muted small">${r.id} · ${dmy(r.date)} · ${esc(r.by)}</div></div><span class="status ${r.status === "Aprobado" ? "st-cerrado" : "st-curso"}">${r.status}</span><button class="btn btn-sm" data-rpt="${r.id}">Descargar</button></div>`).join("")}</div>
          <div class="note" style="margin-top:10px">Los borradores para la autoridad deben ser revisados y aprobados por el responsable ambiental antes de enviarse. ConfIA aporta evidencia; el cumplimiento sigue siendo responsabilidad de la empresa.</div>
        </div>
        <div class="card">
          <div class="card-head"><h2>Incidentes y medidas preventivas</h2><a class="btn btn-sm" href="#/bitacora">Bitácora</a></div>
          <div class="list">${D.INCIDENTS.map((i) => { const st = incStatus(i); const n = allLog().filter((e) => e.inc === i.id && (e.type === "accion" || e.type === "decision")).length;
            return `<div class="list-item">${lvChip(i.severity)}<div class="grow"><div class="title">${i.id} · ${esc(i.title)}</div><div class="muted small">Responsable: ${esc(person(i.owner).name)} · ${n} acciones/decisiones registradas</div></div><span class="status ${st === "Cerrado" ? "st-cerrado" : st === "En curso" ? "st-curso" : "st-abierto"}">${st}</span></div>`; }).join("")}</div>
        </div>
      </div>

      <details class="more" style="margin-top:20px"><summary>Umbrales, historial y evidencia para auditoría</summary><div class="more-body">
      <div class="grid g-2" style="margin-top:16px">
        <div class="card">
          <div class="card-head"><div><h2>Parámetros y umbrales configurados</h2><div class="sub">Preventivos e ilustrativos · versionados</div></div><a class="btn btn-sm" href="#/configuracion">Editar</a></div>
          <div class="table-wrap"><table><thead><tr><th>Parámetro</th><th class="r">Alerta temprana</th><th class="r">Umbral preventivo</th><th>Fuente del dato</th></tr></thead><tbody>
          ${D.PARAMS.map((p) => `<tr><td><strong>${p.name}</strong></td><td class="r num">${p.warn.max != null ? "> " + fmt(p.warn.max, p.dec) : ""}${p.warn.min != null ? " / < " + fmt(p.warn.min, p.dec) : ""} ${p.unit}</td><td class="r num">${p.thr.max != null ? "> " + fmt(p.thr.max, p.dec) : ""}${p.thr.min != null ? " / < " + fmt(p.thr.min, p.dec) : ""} ${p.unit}</td><td class="muted small">${p.source}</td></tr>`).join("")}
          </tbody></table></div>
        </div>
        <div class="card">
          <div class="card-head"><div><h2>Historial de versiones de umbral</h2><div class="sub">Registro de qué umbral regía en cada momento</div></div></div>
          <div class="table-wrap"><table><thead><tr><th>Parámetro</th><th>Versión</th><th>Valor</th><th>Vigente desde</th><th>Responsable</th><th>Motivo</th></tr></thead><tbody>
          ${versions.map((t) => `<tr><td>${P(t.param).name}</td><td class="mono">v${t.version}</td><td class="num">${esc(t.value)}</td><td>${dmy(t.from)}</td><td>${esc(t.by)}</td><td class="muted small">${esc(t.reason)}</td></tr>`).join("")}
          </tbody></table></div>
        </div>
      </div>
      <div class="grid g-2" style="margin-top:16px">
        <div class="card">
          <div class="card-head"><h2>Historial de monitoreo por estación</h2></div>
          <div class="table-wrap"><table><thead><tr><th>Estación</th><th class="r">Completitud 30 d</th><th>Última calibración</th><th>Muestras lab. (30 d)</th></tr></thead><tbody>
          ${D.STATIONS.map((s, i) => `<tr><td><strong>${s.id}</strong> <span class="muted">${esc(s.name)}</span></td><td class="r num">${fmt(completeness(s.id), 1)}%</td><td>${dmy(D.ago(-s.lastCal * 24))}</td><td class="num">${[8, 12, 9, 8, 6, 4][i]}</td></tr>`).join("")}
          </tbody></table></div>
        </div>
        <div class="card">
          <div class="card-head"><div><h2>Evidencia y trazabilidad</h2><div class="sub">Cadena de registros con sello de tiempo (ilustrativa)</div></div></div>
          <div class="list" id="evid"></div>
        </div>
      </div>
      </div></details>`;
    chainHashes();
    $("#evid").innerHTML = allLog().slice(0, 6).map((e) => `<div class="list-item"><span class="mono muted" style="white-space:nowrap">${dt(e.t)}</span><div class="grow"><div class="small">${esc(e.text)}</div><div class="hash">huella: ${e.hash.slice(0, 32)}</div></div></div>`).join("");
    $("#expCsv").addEventListener("click", exportCsv);
    $("#expRpt").addEventListener("click", () => exportReport("RPT-INC-031"));
    $$("[data-rpt]", v).forEach((b) => b.addEventListener("click", () => exportReport(b.dataset.rpt)));
  };
  function exportCsv() {
    const rows = [["# DATOS FICTICIOS DE DEMOSTRACIÓN - ConfIA - no son mediciones reales"], ["fecha_hora", "estacion", "parametro", "valor", "unidad"]];
    D.STATIONS.forEach((s) => D.PARAMS.forEach((p) => D.series[s.id][p.id].slice(-168).forEach((d) => rows.push([d.t.toISOString(), s.id, p.name, d.v == null ? "" : d.v.toFixed(p.dec), p.unit]))));
    download("confia-demo-lecturas-7d.csv", rows.map((r) => r.join(";")).join("\n"), "text/csv");
    toast("CSV de demostración descargado");
  }
  function exportReport(id) {
    const r = D.REPORTS.find((x) => x.id === id);
    chainHashes();
    const a = D.ALERTS[0];
    const lines = [
      `CONFIA · ${r.name.toUpperCase()}`,
      `Identificador: ${r.id} · Estado: ${r.status} · Generado: ${new Date().toLocaleString("es-CL")}`,
      "",
      "*** DOCUMENTO DE DEMOSTRACIÓN · DATOS, UBICACIONES, TIEMPOS Y UMBRALES FICTICIOS O ILUSTRATIVOS ***",
      "*** No constituye un reporte a la autoridad ni confirma daño ambiental. ***",
      "",
      "1. Operación y cuenca: Los Bronces / cuenca del río Mapocho (escenario ilustrativo)",
      `2. Señal principal: ${a.id} · ${a.title}`,
      `   Parámetro: ${P(a.param).name} · Lectura: ${fmtV(a.param, a.value)} · Estación: ${a.station} ${S(a.station).name} · ${dt(a.time)}`,
      `   Explicación: ${a.explanation}`,
      `   Acción recomendada: ${a.recommended}`,
      "",
      "3. Receptores aguas abajo evaluados (tiempos referenciales, caudal medio):",
      ...downstream(a.station).filter((d) => d.receptor).map((d) => { const [x, y] = eta(d.km); return `   - ${d.id} ${d.name}: ${fmt(d.km, 1)} km, ${fmtH(x)} a ${fmtH(y)}`; }),
      "",
      "4. Cronología de bitácora:",
      ...allLog().filter((e) => !e.inc || e.inc === "INC-2026-031" || e.inc === "INC-2026-030").slice().reverse().map((e) => `   [${e.t.toLocaleString("es-CL")}] ${e.by}: ${e.text}  (huella ${e.hash.slice(0, 16)})`),
      "",
      "5. Umbrales vigentes (preventivos, ilustrativos):",
      ...D.PARAMS.map((p) => `   - ${p.name}: ${p.thr.max != null ? "> " + p.thr.max : ""}${p.thr.min != null ? " / < " + p.thr.min : ""} ${p.unit}`),
      "",
      "Revisión y aprobación: ______________________  (responsable ambiental de la faena)",
      "Las decisiones operacionales corresponden al equipo responsable y deben apoyarse en verificación y análisis especializados."
    ];
    download(`confia-${r.id.toLowerCase()}-demo.txt`, lines.join("\n"));
    toast("Informe de demostración descargado");
  }

  /* ----- Bitácora ----- */
  const logUI = { inc: "todos" };
  views.bitacora = function (v) {
    chainHashes();
    const TYPE = { alerta: ["Alerta", "#e0701f"], incidente: ["Incidente", "#7a1f3d"], accion: ["Acción", "#068176"], decision: ["Decisión", "#475d2e"], info: ["Información", "#9aa7a1"], config: ["Configuración", "#697431"] };
    const entries = allLog().filter((e) => logUI.inc === "todos" || e.inc === logUI.inc);
    v.innerHTML = `
      <div class="page-head"><div><h1>Bitácora</h1><p>Qué pasó, quién lo revisó y qué se decidió, en orden. Cada registro queda con fecha, hora y responsable (en esta demo se guarda solo en tu navegador).</p></div>
        <div class="row"><button class="btn btn-accent" id="newDec">+ Registrar decisión</button></div></div>
      <div class="card">
        <div class="card-head"><h2>Incidentes</h2></div>
        <div class="table-wrap"><table><thead><tr><th>ID</th><th>Incidente</th><th>Nivel</th><th>Responsable</th><th>Abierto</th><th>Alertas</th><th>Estado</th></tr></thead><tbody>
        ${D.INCIDENTS.map((i) => `<tr><td class="mono">${i.id}</td><td><strong>${esc(i.title)}</strong></td><td>${lvChip(i.severity)}</td><td>${esc(person(i.owner).name)}</td><td>${dt(i.opened)}</td><td class="mono small">${i.alerts.join(", ")}</td>
          <td><select data-inc="${i.id}" aria-label="Estado de ${i.id}">${["Abierto", "En curso", "Cerrado"].map((s) => `<option ${incStatus(i) === s ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`).join("")}
        </tbody></table></div>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-head"><h2>Cronología</h2>
          <select id="logInc" aria-label="Filtrar por incidente"><option value="todos">Todos los registros</option>${D.INCIDENTS.map((i) => `<option value="${i.id}" ${logUI.inc === i.id ? "selected" : ""}>${i.id} · ${esc(i.title)}</option>`).join("")}</select></div>
        <div class="timeline">${entries.map((e) => `<div class="tl-item" style="--tc:${TYPE[e.type][1]}">
          <div class="row"><span class="tl-time">${e.t.toLocaleString("es-CL", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</span><span class="chip">${TYPE[e.type][0]}</span>${e.inc ? `<span class="chip">${e.inc}</span>` : ""}${state.log.includes(e) ? `<span class="chip chip-ok">Registrado en esta sesión</span>` : ""}</div>
          <div class="tl-body">${esc(e.text)}</div>
          <div class="muted small">Por ${esc(e.by)}</div>
          <div class="hash">huella ${e.hash.slice(0, 32)}</div></div>`).join("")}</div>
      </div>`;
    $("#newDec").addEventListener("click", () => decisionModal("AL-0142"));
    $("#logInc").addEventListener("change", (e) => { logUI.inc = e.target.value; render(); });
    $$("[data-inc]", v).forEach((s) => s.addEventListener("change", () => {
      const inc = D.INCIDENTS.find((i) => i.id === s.dataset.inc);
      const prev = incStatus(inc);
      state.incStatus[inc.id] = s.value;
      if (s.value === "Cerrado") inc.alerts.forEach((id) => (state.alertStatus[id] = "Cerrada"));
      else inc.alerts.forEach((id) => delete state.alertStatus[id]);
      state.log.push({ t: new Date(), type: "incidente", text: `Estado del incidente ${inc.id} cambiado de "${prev}" a "${s.value}".`, by: "Valentina Rojas", inc: inc.id });
      save(); toast("Estado del incidente actualizado"); render();
    }));
  };

  /* ----- Configuración ----- */
  const cfg = { tab: "estaciones" };
  views.configuracion = function (v) {
    const tabs = { estaciones: "Estaciones", sensores: "Sensores", usuarios: "Usuarios y permisos", umbrales: "Parámetros y umbrales" };
    v.innerHTML = `
      <div class="page-head"><div><h1>Configuración</h1><p>Gestión de estaciones, sensores, usuarios, permisos, parámetros y umbrales preventivos. En esta demo los cambios se guardan solo en tu navegador.</p></div>
        <button class="btn" id="resetDemo">↺ Restablecer demo</button></div>
      <div class="tabs" role="tablist">${Object.entries(tabs).map(([k, l]) => `<button role="tab" data-tab="${k}" class="${cfg.tab === k ? "on" : ""}" aria-selected="${cfg.tab === k}">${l}</button>`).join("")}</div>
      <div id="cfgBody"></div>`;
    const body = $("#cfgBody");
    if (cfg.tab === "estaciones") {
      body.innerHTML = `<div class="card"><div class="card-head"><h2>Estaciones de monitoreo</h2><button class="btn btn-sm btn-primary" data-demo>+ Agregar estación</button></div>
        <div class="table-wrap"><table><thead><tr><th>ID</th><th>Nombre</th><th>Rol</th><th class="r">Km cauce</th><th>Estado</th><th class="r">Batería</th><th>Señal</th><th>Calibración</th></tr></thead><tbody>
        ${D.STATIONS.map((s) => `<tr><td class="mono">${s.id}</td><td><strong>${esc(s.name)}</strong></td><td>${esc(s.role)}</td><td class="r num">${s.km == null ? "afluente" : fmt(s.km, 1)}</td><td class="${s.status === "operativa" ? "st-ok" : "st-mant"}">${s.status}</td><td class="r num">${s.battery}%</td><td>${esc(s.signal)}</td><td>${dmy(D.ago(-s.lastCal * 24))}</td></tr>`).join("")}
        </tbody></table></div><div class="caution">ⓘ Estaciones y kilometrajes ficticios. ConfIA no se conecta a sensores reales en esta demostración.</div></div>`;
    } else if (cfg.tab === "sensores") {
      body.innerHTML = `<div class="card"><div class="card-head"><h2>Sensores por estación</h2></div><div class="table-wrap"><table><thead><tr><th>Estación</th>${D.PARAMS.map((p) => `<th>${p.short || p.name}</th>`).join("")}</tr></thead><tbody>
        ${D.STATIONS.map((s) => `<tr><td><strong>${s.id}</strong></td>${D.PARAMS.map((p) => { const off = s.status === "mantención"; const flaky = s.id === "EM-02" && (p.id === "cond"); return `<td class="${off ? "st-mant" : flaky ? "st-off" : "st-ok"}">${off ? "◐ Mant." : flaky ? "◌ Intermit." : "● OK"}</td>`; }).join("")}</tr>`).join("")}
        </tbody></table></div><div class="note" style="margin-top:10px">Fuentes en una implementación real: sensores de la faena vía lectura de solo lectura del SCADA (OPC UA/MQTT), estaciones públicas y laboratorios externos. <strong>Nada de esto está conectado en la demo.</strong></div></div>`;
    } else if (cfg.tab === "usuarios") {
      const perms = ["Ver dashboard y mapa", "Gestionar alertas", "Registrar decisiones", "Aprobar informes", "Editar umbrales", "Gestionar usuarios"];
      const matrix = { "Solo lectura": [1, 0, 0, 0, 0, 0], Operador: [1, 1, 1, 0, 0, 0], Editor: [1, 1, 1, 0, 1, 0], Aprobador: [1, 1, 1, 1, 1, 1] };
      body.innerHTML = `<div class="grid g-2"><div class="card"><div class="card-head"><h2>Usuarios</h2><button class="btn btn-sm btn-primary" data-demo>+ Invitar usuario</button></div>
        <div class="table-wrap"><table><thead><tr><th>Nombre</th><th>Cargo</th><th>Rol</th></tr></thead><tbody>${D.PEOPLE.map((p) => `<tr><td><strong>${esc(p.name)}</strong></td><td>${esc(p.role)}</td><td><span class="chip">${p.perm}</span></td></tr>`).join("")}</tbody></table></div><div class="caution">ⓘ Personas ficticias.</div></div>
        <div class="card"><div class="card-head"><h2>Permisos por rol</h2></div><div class="table-wrap"><table><thead><tr><th>Permiso</th>${Object.keys(matrix).map((r) => `<th>${r}</th>`).join("")}</tr></thead><tbody>
        ${perms.map((pm, i) => `<tr><td>${pm}</td>${Object.values(matrix).map((m) => `<td class="${m[i] ? "st-ok" : "muted"}">${m[i] ? "✓" : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div></div>`;
    } else {
      body.innerHTML = `<div class="card"><div class="card-head"><div><h2>Parámetros y umbrales preventivos</h2><div class="sub">Valores ilustrativos. Cada cambio crea una nueva versión y queda en la bitácora.</div></div></div>
        <form id="thrForm"><div class="table-wrap"><table><thead><tr><th>Parámetro</th><th>Unidad</th><th>Alerta temprana (amarillo)</th><th>Umbral preventivo (naranja)</th><th>Fuente</th></tr></thead><tbody>
        ${D.PARAMS.map((p) => `<tr><td><strong>${p.name}</strong></td><td>${p.unit || "—"}</td>
          <td>${p.warn.min != null ? `<input type="number" step="any" name="${p.id}-wmin" value="${p.warn.min}" style="width:80px" aria-label="${p.name} alerta mínimo"/> – ` : ""}<input type="number" step="any" name="${p.id}-wmax" value="${p.warn.max}" style="width:90px" aria-label="${p.name} alerta máximo"/></td>
          <td>${p.thr.min != null ? `<input type="number" step="any" name="${p.id}-tmin" value="${p.thr.min}" style="width:80px" aria-label="${p.name} umbral mínimo"/> – ` : ""}<input type="number" step="any" name="${p.id}-tmax" value="${p.thr.max}" style="width:90px" aria-label="${p.name} umbral máximo"/></td>
          <td class="muted small">${p.source}</td></tr>`).join("")}
        </tbody></table></div>
        <div class="row" style="margin-top:12px"><input type="text" name="reason" placeholder="Motivo del cambio (obligatorio)" style="flex:1;min-width:220px" required/><button class="btn btn-primary" type="submit">Guardar nueva versión</button></div></form>
        <div class="caution">ⓘ Estos umbrales no son límites normativos validados. En una implementación real deben definirse con el equipo de cumplimiento y la normativa aplicable.</div></div>`;
      $("#thrForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const changed = [];
        D.PARAMS.forEach((p) => {
          const get = (k) => (f.get(`${p.id}-${k}`) === null || f.get(`${p.id}-${k}`) === "" ? undefined : parseFloat(f.get(`${p.id}-${k}`)));
          const nt = { max: get("tmax") }, nw = { max: get("wmax") };
          if (p.thr.min != null) nt.min = get("tmin");
          if (p.warn.min != null) nw.min = get("wmin");
          if (nt.max !== p.thr.max || nt.min !== p.thr.min || nw.max !== p.warn.max || nw.min !== p.warn.min) {
            Object.assign(p.thr, nt); Object.assign(p.warn, nw);
            state.thresholds[p.id] = { thr: Object.assign({}, p.thr), warn: Object.assign({}, p.warn) };
            const prevV = Math.max(0, ...[...state.thrVersions, ...D.THRESHOLD_VERSIONS].filter((t) => t.param === p.id).map((t) => t.version));
            state.thrVersions.push({ param: p.id, version: prevV + 1, value: `${p.thr.min != null ? p.thr.min + "–" : ""}${p.thr.max} ${p.unit}`, from: new Date(), by: "Valentina Rojas", reason: f.get("reason") });
            changed.push(p.name);
          }
        });
        if (!changed.length) { toast("No hay cambios que guardar"); return; }
        state.log.push({ t: new Date(), type: "config", text: `Umbrales actualizados (${changed.join(", ")}). Motivo: ${f.get("reason")}`, by: "Valentina Rojas", inc: null });
        save(); toast("Nueva versión de umbrales guardada"); render();
      });
    }
    $$("[data-tab]", v).forEach((b) => b.addEventListener("click", () => { cfg.tab = b.dataset.tab; render(); }));
    $$("[data-demo]", v).forEach((b) => b.addEventListener("click", () => toast("Función ilustrativa en esta demostración")));
    $("#resetDemo").addEventListener("click", () => { localStorage.removeItem(KEY); location.reload(); });
  };

  /* ---------- router ---------- */
  const TITLES = { inicio: "Inicio", propuesta: "Inicio", dashboard: "Hoy", mapa: "Mapa de cuenca", alertas: "Alertas", analisis: "Análisis e IA", cumplimiento: "Cumplimiento y reportes", bitacora: "Bitácora e incidentes", configuracion: "Configuración" };
  let current = null;
  function render() {
    const route = (location.hash.replace(/^#\/?/, "") || "inicio").split("?")[0];
    const name = views[route] ? route : "inicio";
    const v = $("#view");
    const sameView = current === name;
    current = name;
    v._resize = null;
    C.hideTip();
    views[name](v);
    $$("#nav a").forEach((a) => a.classList.toggle("active", a.dataset.route === name || (name === "propuesta" && a.dataset.route === "inicio")));
    document.body.classList.toggle("on-cover", name === "inicio" || name === "propuesta");
    $("#pageTitle").textContent = TITLES[name];
    document.title = `${TITLES[name]} · ConfIA (demo)`;
    $("#navAlertCount").textContent = activeAlerts().filter((a) => a.level !== "verde").length || "";
    $("#sidebar").classList.remove("open");
    if (!sameView && !alertsUI.open) window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  $("#menuBtn").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  document.addEventListener("click", (e) => { const sb = $("#sidebar"); if (sb.classList.contains("open") && !sb.contains(e.target) && e.target.id !== "menuBtn") sb.classList.remove("open"); });
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { const v = $("#view"); v._resize && v._resize(); }, 150); });
  const tick = () => ($("#clock").textContent = new Date().toLocaleString("es-CL", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }));
  tick(); setInterval(tick, 30000);
  const op = $("#opSelect");
  op && op.addEventListener("change", () => { if (op.value !== "lb") { toast("En esta demo solo el caso Los Bronces tiene datos. Las demás faenas son ejemplos."); op.value = "lb"; } });
  /* ---------- app instalable (PWA) ---------- */
  let deferredPrompt = null;
  const instBtn = $("#installBtn");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if ("serviceWorker" in navigator && /^https:|^http:\/\/localhost/.test(location.href)) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; if (!standalone) instBtn.hidden = false; });
  addEventListener("appinstalled", () => { instBtn.hidden = true; deferredPrompt = null; toast("ConfIA quedó instalada como app"); });
  instBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null; instBtn.hidden = true;
  });
  window.confiaInstall = () => {
    if (deferredPrompt) return instBtn.click();
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    openModal("Instalar ConfIA como app", ios
      ? `<p>En iPhone o iPad, abre ConfIA en <strong>Safari</strong>, toca <strong>Compartir</strong> y elige <strong>Agregar a pantalla de inicio</strong>.</p>`
      : `<p>Abre ConfIA desde su dirección web en <strong>Chrome</strong> o <strong>Edge</strong>.</p><ul class="nolist"><li><strong>Computador:</strong> ícono de instalar en la barra de direcciones, o menú ⋮ → <em>Instalar ConfIA</em>.</li><li><strong>Android:</strong> menú ⋮ → <em>Instalar app</em> o <em>Agregar a pantalla de inicio</em>.</li></ul>${standalone ? '<p class="muted">Ya estás usando ConfIA como app.</p>' : ""}`);
  };
  render();
})();
