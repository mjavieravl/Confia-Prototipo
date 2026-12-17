/* ConfIA · núcleo: sesión, estado local, cálculos, componentes y acciones */
(function () {
  "use strict";
  const CF = window.CONFIA;
  const C = window.Charts;
  const A = (window.App = {});
  const $ = (A.$ = (s, r = document) => r.querySelector(s));
  const $$ = (A.$$ = (s, r = document) => Array.from(r.querySelectorAll(s)));
  const esc = (A.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const fmt = (A.fmt = C.fmt);
  A.hhmm = (d) => d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false });
  A.dt = (d) => d.toLocaleString("es-CL", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).replace(".", "");
  A.dmy = (d) => d.toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" }).replace(".", "");
  A.rel = (d) => {
    const m = Math.round((Date.now() - d.getTime()) / 60000);
    if (m < 0) { const f = -m; return f < 60 ? `en ${f} min` : f < 2880 ? `en ${Math.round(f / 60)} h` : `en ${Math.round(f / 1440)} días`; }
    if (m < 60) return `hace ${Math.max(m, 1)} min`;
    const h = Math.round(m / 60);
    if (h < 48) return `hace ${h} h`;
    return `hace ${Math.round(h / 24)} días`;
  };
  const rel = A.rel;

  /* ---------- íconos (trazo simple) ---------- */
  const IC = {
    resumen: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    mapa: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    puntos: '<path d="M12 21s-6-5.5-6-11a6 6 0 1 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
    instrumentos: '<path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4-5"/><circle cx="12" cy="15" r="1.4"/><path d="M4 19h16"/>',
    gota: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    alertas: '<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2z"/><path d="M10 21h4"/>',
    bitacora: '<path d="M5 3h11l3 3v15H5z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    reportes: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 14h6M9 17h4"/>',
    aprobaciones: '<path d="M4 12.5 9 17l11-11"/>',
    umbrales: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    usuarios: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c2.8.3 5 2.7 5 5.8"/>',
    salir: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>',
    atras: '<path d="M15 5l-7 7 7 7"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    critica: '<path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2z"/><path d="M12 7.5v5.5M12 16.2v.3"/>',
    alta: '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 9.5v4.5M12 16.8v.3"/>',
    advertencia: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16v.3"/>',
    normal: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16 9.6"/>',
    sindatos: '<path d="M4 9a12 12 0 0 1 16 0M7 12.5a7.5 7.5 0 0 1 10 0M10 16a3 3 0 0 1 4 0"/><path d="M3 3l18 18"/>',
    sospechoso: '<path d="M3 12h4l2-6 3 12 2-6h7"/><path d="M18 3l3 3"/>',
    mant: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5.2L4 17l3 3 5.3-5.2a4 4 0 0 0 5.2-5.3l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    ok: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16 9.6"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    archivo: '<path d="M14 3v5h5M6 3h8l5 5v13H6z"/>',
    filtro: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>'
  };
  const ic = (A.ic = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ""}</svg>`);

  /* ---------- vocabulario de estados (tres dimensiones separadas) ---------- */
  A.LV = {
    rojo: { name: "Crítica", icon: "critica", rank: 4 },
    naranja: { name: "Alta", icon: "alta", rank: 3 },
    amarillo: { name: "Advertencia", icon: "advertencia", rank: 2 },
    verde: { name: "Normal", icon: "normal", rank: 1 }
  };
  A.INST = {
    ok: { name: "Funcionando", icon: "ok" },
    sin_datos: { name: "Sin datos", icon: "sindatos" },
    sospechoso: { name: "Valor sospechoso", icon: "sospechoso" },
    mant: { name: "En mantención", icon: "mant" }
  };
  A.MG = {
    nueva: "Nueva", reconocida: "Reconocida", asignada: "Asignada", seguimiento: "En seguimiento", resuelta: "Resuelta", descartada: "Descartada"
  };
  A.RPT = { borrador: "Borrador", pendiente: "Pendiente de aprobación", aprobado: "Aprobado", exportado: "Exportado" };
  A.sevChip = (lv) => lv ? `<span class="sev sev-${lv}">${ic(A.LV[lv].icon)}${A.LV[lv].name}</span>` : `<span class="sev sev-none">${ic("sindatos")}Sin lectura</span>`;
  A.instChip = (s) => `<span class="inst inst-${s}">${ic(A.INST[s].icon)}${A.INST[s].name}</span>`;
  A.mgChip = (s) => `<span class="mg mg-${s}">${A.MG[s]}</span>`;
  A.rptChip = (s) => `<span class="rpt rpt-${s}">${A.RPT[s]}</span>`;
  A.alertBadge = (a) => (a.kind === "instrumental" ? A.instChip(a.inst) : A.sevChip(a.level));

  /* ---------- sesión ---------- */
  const SKEY = "confia-session-v3";
  A.session = JSON.parse(localStorage.getItem(SKEY) || "null");
  A.pickedCompany = A.session ? A.session.co : localStorage.getItem("confia-picked") || null;
  A.saveSession = () => (A.session ? localStorage.setItem(SKEY, JSON.stringify(A.session)) : localStorage.removeItem(SKEY));
  A.company = (id) => CF.COMPANIES.find((c) => c.id === id);
  A.ROLES = CF.ROLES;

  /* ---------- permisos por rol ---------- */
  const PERM = {
    ack: ["operador", "jefe", "resp"], action: ["operador", "jefe", "resp"], entry: ["operador", "jefe", "resp"], correct: ["operador", "jefe", "resp"], complete: ["operador", "jefe", "resp"],
    assign: ["jefe", "resp"], lab: ["jefe", "resp"], discard: ["jefe", "resp"], verify: ["jefe", "resp"], report: ["jefe", "resp"], aviso: ["jefe", "resp"],
    close: ["resp"], approve: ["resp"], threshold: ["resp"]
  };
  A.PERM = PERM;
  A.PERM_LABEL = {
    ack: "Reconocer alertas", action: "Registrar decisiones y acciones", entry: "Agregar entradas y correcciones a la bitácora", complete: "Marcar acciones como completadas",
    assign: "Asignar y reasignar alertas", lab: "Solicitar muestras de laboratorio", discard: "Descartar alertas (con motivo)", verify: "Verificar acciones completadas", report: "Preparar borradores de informe y enviarlos a aprobación", aviso: "Preparar borradores de aviso a receptores",
    close: "Resolver y cerrar alertas", approve: "Aprobar informes", threshold: "Cambiar umbrales"
  };
  A.can = (k) => !!A.session && PERM[k].includes(A.session.role);
  A.whoCan = (k) => PERM[k].map((r) => CF.ROLES[r].name).join(" o ");
  A.denyText = (k) => `Tu rol (${CF.ROLES[A.session.role].name}) no puede hacer esto. Lo puede hacer: ${A.whoCan(k)}.`;

  /* ---------- datos y estado local por empresa ---------- */
  let D = null, state = null;
  A.D = () => D;
  A.state = () => state;
  const KEY = () => "confia-v3-" + D.co.id;
  function emptyState() { return { alerts: {}, log: [], labs: [], actions: [], reports: [], thr: {}, thrVersions: [], module: {} }; }
  A.load = function (coId) {
    D = CF.build(A.company(coId));
    state = Object.assign(emptyState(), JSON.parse(localStorage.getItem("confia-v3-" + coId) || "{}"));
    const dates = (arr, ks) => arr.forEach((x) => ks.forEach((k) => x[k] && (x[k] = new Date(x[k]))));
    dates(state.log, ["t"]); dates(state.labs, ["t", "takenAt", "resultAt"]); dates(state.actions, ["t", "due", "doneAt", "verAt"]);
    dates(state.reports, ["t", "approvedAt"]); dates(state.thrVersions, ["t"]);
    state.reports.forEach((r) => (r.history || []).forEach((h) => (h.t = new Date(h.t))));
    Object.values(state.module).forEach((m) => m && m.t && (m.t = new Date(m.t)));
  };
  A.save = () => localStorage.setItem(KEY(), JSON.stringify(state));
  A.resetDemo = () => { localStorage.removeItem(KEY()); A.load(D.co.id); };

  A.P = (id) => D.PARAMS.find((p) => p.id === id);
  A.S = (id) => D.STATIONS.find((s) => s.id === id);
  A.R = (id) => D.RECEPTORS.find((r) => r.id === id);
  A.latest = (st, pid) => CF.latestOf(D.series, st, pid);
  A.fmtV = (pid, v) => (v == null ? "—" : fmt(v, A.P(pid).dec) + (A.P(pid).unit ? " " + A.P(pid).unit : ""));
  A.pName = (pid) => A.P(pid).name;

  /* personas */
  A.me = () => ({ id: "yo", name: A.session.name, role: A.session.role, title: "Usuario de demostración" });
  A.who = (id) => {
    if (!id) return null;
    if (id === "yo") return A.me();
    if (id === "sistema") return { id, name: "ConfIA (sistema)", role: null, title: "Generación automática" };
    if (id === "fuente") return { id, name: "Fuente pública", role: null, title: "Noticia o comunicado citado" };
    return D.person(id) || { id, name: id };
  };
  A.whoName = (id) => (id === "yo" ? `${A.session.name} (tú)` : (A.who(id) || { name: "—" }).name);
  A.assignable = () => [A.me(), ...D.PEOPLE, ...D.TEAMS.map((t) => Object.assign({ team: true }, t))];
  A.personOptions = (sel) => A.assignable().map((p) => `<option value="${p.id}" ${p.id === sel ? "selected" : ""}>${esc(p.id === "yo" ? p.name + " (tú)" : p.name)}${p.role ? " · " + CF.ROLES[p.role].name : p.team ? " · equipo" : ""}</option>`).join("");

  /* umbrales con versiones */
  A.thrFor = (st, pid) => {
    const o = state.thr[st + "|" + pid] || state.thr["*|" + pid];
    const p = A.P(pid);
    return o ? { thr: o.thr, warn: o.warn } : { thr: p.thr, warn: p.warn };
  };
  A.thrText = (lim, pid) => {
    const u = A.P(pid).unit ? " " + A.P(pid).unit : "";
    const d = A.P(pid).dec;
    if (lim.min != null && lim.max != null) return `${fmt(lim.min, d)} a ${fmt(lim.max, d)}${u}`;
    if (lim.max != null) return `máx. ${fmt(lim.max, d)}${u}`;
    if (lim.min != null) return `mín. ${fmt(lim.min, d)}${u}`;
    return "sin umbral";
  };
  A.thrLine = (st, pid) => { const t = A.thrFor(st, pid).thr; return t.max != null ? t.max : t.min != null ? t.min : null; };

  const baseCache = {};
  A.baseline = (st, pid) => {
    const k = D.co.id + st + pid;
    if (baseCache[k]) return baseCache[k];
    const end = D.co.baselineEnd ? new Date(D.co.baselineEnd) : null;
    const src = end ? D.series[st][pid].filter((d) => d.t < end) : D.series[st][pid].slice(0, D.HOURS - 24 * 7);
    const arr = src.map((d) => d.v).filter((v) => v != null);
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const sd = Math.sqrt(arr.reduce((a, b) => a + (b - mean) ** 2, 0) / arr.length);
    return (baseCache[k] = { mean, sd, lo: mean - 2 * sd, hi: mean + 2 * sd });
  };
  A.levelFor = (st, pid, v) => {
    if (v == null) return null;
    const { thr, warn } = A.thrFor(st, pid);
    const over = (l) => (l.max != null && v > l.max) || (l.min != null && v < l.min);
    if (over(thr)) return thr.max != null && v / thr.max >= 2.5 ? "rojo" : "naranja";
    if (over(warn)) return "amarillo";
    const b = A.baseline(st, pid);
    if (Math.abs((v - b.mean) / (b.sd || 1)) > 4) return "amarillo";
    return "verde";
  };
  const DELAY_MIN = 90;
  A.instState = (st, pid) => {
    const S = A.S(st);
    if (S.maintenance) return "mant";
    const l = A.latest(st, pid);
    if (!l || Date.now() - l.t.getTime() > DELAY_MIN * 60000) return "sin_datos";
    const last = D.series[st][pid].slice(-6).map((d) => d.v);
    if (last.every((v) => v != null && v === last[0])) return "sospechoso";
    return "ok";
  };
  const INST_RANK = { ok: 0, sospechoso: 1, sin_datos: 2, mant: 3 };
  A.stationInst = (st) => A.S(st).params.map((p) => A.instState(st, p)).reduce((w, s) => (INST_RANK[s] > INST_RANK[w] ? s : w), "ok");
  A.stationEnv = (st) => {
    let lv = null;
    A.S(st).params.forEach((p) => {
      if (A.instState(st, p) !== "ok") return;
      const x = A.levelFor(st, p, A.latest(st, p).v);
      if (x && (!lv || A.LV[x].rank > A.LV[lv].rank)) lv = x;
    });
    return lv;
  };
  A.lastReading = (st) => {
    let t = null;
    A.S(st).params.forEach((p) => { const l = A.latest(st, p); if (l && (!t || l.t > t)) t = l.t; });
    return t;
  };
  A.freshness = () => {
    let newest = null;
    const late = [];
    D.STATIONS.forEach((s) => {
      const t = A.lastReading(s.id);
      if (t && (!newest || t > newest)) newest = t;
      if (A.S(s.id).params.some((p) => A.instState(s.id, p) === "sin_datos" || A.instState(s.id, p) === "mant")) late.push(s.id);
    });
    const age = newest ? (Date.now() - newest.getTime()) / 60000 : Infinity;
    return { newest, late, delayed: age > DELAY_MIN };
  };

  /* traslado aguas abajo (velocidades referenciales por cuenca) */
  const FLOWV = { andes: [0.5, 1.0], norte: [0.3, 0.6], sur: [0.6, 1.2], anglo: [0.5, 1.0] };
  A.eta = (km) => { const [a, b] = FLOWV[D.co.id]; return [(km * 1000) / b / 3600, (km * 1000) / a / 3600]; };
  A.fmtH = (h) => (h < 1 ? `${Math.round(h * 60)} min` : `${fmt(h, h < 10 ? 1 : 0)} h`);
  A.etaText = (km) => { const [a, b] = A.eta(km); return `${A.fmtH(a)} a ${A.fmtH(b)}`; };
  A.downstream = (stId) => {
    const st = A.S(stId);
    if (!st || st.line === "none") return [];
    const tr = D.co.trib;
    const pts = [...D.STATIONS.map((s) => Object.assign({ kind: "station" }, s)), ...D.RECEPTORS.map((r) => Object.assign({ kind: "receptor" }, r))];
    const out = [];
    pts.forEach((p) => {
      if (p.id === stId || p.line === "none") return;
      let d = null;
      if (st.line === "main" && p.line === "main" && p.km > st.km) d = p.km - st.km;
      if (st.line === "trib" && p.line === "trib" && p.km > st.km) d = p.km - st.km;
      if (st.line === "trib" && p.line === "main" && tr && p.km > tr.joinKm) d = tr.len - st.km + (p.km - tr.joinKm);
      if (d != null) out.push(Object.assign({}, p, { dist: d }));
    });
    return out.sort((a, b) => a.dist - b.dist);
  };
  A.nextCheckpoint = (a) => {
    const ds = A.downstream(a.station);
    const st = ds.find((p) => p.kind === "station" && !p.maintenance);
    const rc = ds.find((p) => p.kind === "receptor");
    return { st, rc };
  };

  /* ---------- alertas con estado de gestión ---------- */
  A.alerts = () => D.ALERTS.map((a) => Object.assign({}, a, state.alerts[a.id] || {}));
  A.alert = (id) => A.alerts().find((a) => a.id === id);
  A.isActive = (a) => a.status !== "resuelta" && a.status !== "descartada";
  A.alertRank = (a) => (a.kind === "instrumental" ? 2 : A.LV[a.level].rank);
  A.sortAlerts = (arr) => arr.slice().sort((a, b) => {
    const r = A.alertRank(b) - A.alertRank(a);
    if (r) return r;
    if (a.kind !== b.kind) return a.kind === "ambiental" ? -1 : 1;
    const ea = A.nextCheckpoint(a).rc, eb = A.nextCheckpoint(b).rc;
    const da = ea ? ea.dist : Infinity, db = eb ? eb.dist : Infinity;
    if (da !== db && (da < 25 || db < 25)) return da - db;
    return a.time - b.time;
  });
  A.setAlert = (id, patch) => { state.alerts[id] = Object.assign({}, state.alerts[id] || {}, patch); A.save(); };

  /* ---------- bitácora inmutable ---------- */
  A.log = () => {
    const all = [...D.LOG, ...state.log].sort((a, b) => a.t - b.t);
    let prev = "0".repeat(16);
    all.forEach((e) => { e.hash = hashStr(prev + e.id + e.t.toISOString() + e.text + e.by); prev = e.hash; });
    return all;
  };
  function hashStr(s) {
    let h1 = 0x811c9dc5, h2 = 0x1234567;
    for (let i = 0; i < s.length; i++) { h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619); h2 = Math.imul(h2 ^ s.charCodeAt(i), 2246822507); }
    return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
  }
  A.addLog = (e) => {
    const n = D.LOG.length + state.log.length + 1;
    const entry = Object.assign({ id: "B-" + String(n).padStart(4, "0"), t: new Date(), by: "yo", byName: A.session.name, role: A.session.role, reason: "", alert: null, station: null, evidence: [] }, e);
    state.log.push(entry);
    A.save();
    return entry;
  };
  A.entryRole = (e) => (e.by === "yo" ? e.role : (A.who(e.by) || {}).role);
  A.entryWho = (e) => (e.by === "yo" ? e.byName : (A.who(e.by) || { name: e.by }).name);

  A.labs = () => [...D.LABS, ...state.labs].map((l) => Object.assign({}, l, (state.module.labs || {})[l.id] || {}));
  A.actions = () => [...D.ACTIONS, ...state.actions].map((x) => Object.assign({}, x, (state.module.acts || {})[x.id] || {}));
  A.reports = () => [...D.REPORTS, ...state.reports].map((r) => Object.assign({}, r, (state.module.rpts || {})[r.id] || {}));
  A.patch = (bucket, id, p) => {
    state.module[bucket] = state.module[bucket] || {};
    state.module[bucket][id] = Object.assign({}, state.module[bucket][id] || {}, p);
    A.save();
  };
  A.thrVersions = () => [...D.THR_VERSIONS, ...state.thrVersions].sort((a, b) => b.t - a.t);
  const nextId = (prefix, list) => prefix + String(list.length + 1 + Math.floor(Math.random() * 0) + 900).padStart(4, "0");
  A.nextId = (prefix, list) => { let i = list.length + 1; let id; do { id = prefix + String(900 + i).padStart(4, "0"); i++; } while (list.some((x) => x.id === id)); return id; };

  /* ---------- componentes ---------- */
  A.toast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(A.toast._t);
    A.toast._t = setTimeout(() => t.classList.remove("show"), 3200);
  };
  let lastFocus = null;
  A.openModal = (title, html, onMount, opts = {}) => {
    lastFocus = document.activeElement;
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = html;
    $("#modal").hidden = false;
    $("#modal .modal").classList.toggle("danger", !!opts.danger);
    onMount && onMount($("#modalBody"));
    const f = $("#modalBody select, #modalBody input:not([type=hidden]), #modalBody textarea, #modalBody button");
    f && f.focus();
  };
  A.closeModal = () => { $("#modal").hidden = true; lastFocus && lastFocus.focus && lastFocus.focus(); };
  A.fileNames = (input) => Array.from((input && input.files) || []).map((f) => `${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB)`);
  A.download = (name, content, type = "text/plain") => {
    const blob = new Blob(["\ufeff" + content], { type: type + ";charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  A.srcLink = (src) => (src ? `<a class="src" href="${esc(src.url)}" target="_blank" rel="noopener">Fuente: ${esc(src.name)}</a>` : "");
  A.empty = (title, text, action = "") => `<div class="empty">${ic("filtro")}<div><strong>${esc(title)}</strong><p>${text}</p>${action}</div></div>`;
  A.locked = (k) => `<p class="locked">${ic("candado")}<span>${esc(A.denyText(k))}</span></p>`;
  A.legend = () => `<div class="legend"><span><i class="sw"></i>Medición</span><span><i class="sw sw-band"></i>${D && D.co.baselineEnd ? "Línea base previa al 25 nov (±2σ, simulada)" : "Línea base estacional (±2σ, ilustrativa)"}</span><span><i class="sw sw-thr"></i>Umbral preventivo</span></div>`;
  A.chartFor = (el, st, pid, hours, h = 220) => {
    const data = D.series[st][pid].slice(-hours - 1);
    const b = A.baseline(st, pid);
    const p = A.P(pid);
    C.lineChart(el, { data, unit: p.unit, dec: p.dec, band: { lo: b.lo, hi: b.hi }, thr: A.thrLine(st, pid), thrLabel: "Umbral preventivo " + A.thrText(A.thrFor(st, pid).thr, pid), height: h, label: `${p.name} en ${st}, últimas ${hours} horas` });
  };

  /* ---------- mapa esquemático ---------- */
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
  A.LVC = { verde: "#3d8a4f", amarillo: "#c99a06", naranja: "#e0701f", rojo: "#c62828" };
  A.mapSVG = (opts = {}) => {
    const M = D.co.map;
    const L = Object.assign({ puntos: true, instalaciones: true, receptores: true, flujo: true, etiquetas: true }, opts.layers || {});
    const sel = opts.selected;
    const hi = opts.highlight;
    let s = `<svg viewBox="0 0 1000 620" role="img" aria-label="Mapa esquemático e ilustrativo de la cuenca ${esc(D.co.cuenca)}">
    <defs>
      <linearGradient id="terrain" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.terrain[0]}"/><stop offset=".45" stop-color="${M.terrain[1]}"/><stop offset="1" stop-color="${M.terrain[2]}"/></linearGradient>
      <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#e0701f" stroke-width="2" opacity=".35"/></pattern>
      <pattern id="fields" width="46" height="30" patternUnits="userSpaceOnUse"><rect width="46" height="30" fill="#e3e9d3"/><rect x="2" y="2" width="20" height="12" fill="#d6e0c0"/><rect x="24" y="16" width="20" height="12" fill="#d6e0c0"/></pattern>
      <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#2f6f80"/></marker>
    </defs>
    <rect width="1000" height="620" fill="url(#terrain)"/>
    <g fill="none" stroke="#c5ccbc" stroke-width="1" opacity=".8">
      <path d="M620,0 C700,60 760,40 1000,10"/><path d="M700,0 C760,90 850,60 1000,90"/><path d="M780,0 C820,120 900,140 1000,170"/>
      <path d="M560,0 C640,120 760,110 1000,250"/><path d="M640,620 C700,520 820,470 1000,450"/>
    </g>
    <text x="975" y="${D.co.id === "sur" ? 580 : 300}" class="map-label it" text-anchor="end" style="letter-spacing:.3em">${esc(M.relief)}</text>`;
    (M.areas || []).forEach((ar) => {
      s += `<path d="${ar.d}" fill="${ar.fill}" stroke="${ar.stroke || "none"}" stroke-width="1.2" opacity=".95"/>`;
      if (ar.label) s += `<text x="${ar.lx}" y="${ar.ly}" class="map-label sm">${esc(ar.label)}</text>`;
    });
    if (hi) {
      const st = A.S(hi);
      if (st) s += `<ellipse cx="${st.x - 20}" cy="${st.y + 18}" rx="88" ry="34" transform="rotate(-25 ${st.x - 20} ${st.y + 18})" fill="url(#hatch)" stroke="#e0701f" stroke-dasharray="4 4" stroke-width="1.5"/>`;
    }
    if (M.dry) s += `<path d="${smooth(M.dry)}" stroke="#b8b2a0" stroke-width="2.5" stroke-dasharray="6 5" fill="none"/>`;
    if (M.trib) s += `<path d="${smooth(M.trib)}" stroke="#7fb8c4" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="${smooth(M.main)}" stroke="#5aa3b4" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    if (L.flujo) {
      s += `<path d="${smooth(M.main)}" stroke="#fff" stroke-width="2" fill="none" class="flow" opacity=".9"/>`;
      if (M.trib) s += `<path d="${smooth(M.trib)}" stroke="#fff" stroke-width="1.5" fill="none" class="flow" opacity=".8"/>`;
      const a = M.main[Math.floor(M.main.length * 0.62)], b = M.main[Math.floor(M.main.length * 0.62) + 1];
      s += `<line x1="${a[0]}" y1="${a[1] + 26}" x2="${b[0]}" y2="${b[1] + 26}" stroke="#2f6f80" stroke-width="1.6" marker-end="url(#arrow)"/><text x="${b[0] - 6}" y="${b[1] + 46}" class="map-label sm" style="fill:#2f6f80">sentido del flujo</text>`;
    }
    M.labels.forEach(([t, x, y, r]) => (s += `<text x="${x}" y="${y}" class="map-label it" style="fill:#2f6f80" transform="rotate(${r} ${x} ${y})">${esc(t)}</text>`));
    if (L.instalaciones) {
      D.FACILITIES.forEach((f) => {
        if (f.type === "operacion") s += `<g><rect x="${f.x - 40}" y="${f.y - 30}" width="80" height="60" rx="10" fill="#697431" opacity=".22" stroke="#697431"/><rect x="${f.x - 9}" y="${f.y - 9}" width="18" height="18" rx="3" fill="#475d2e"/>${L.etiquetas ? `<text x="${f.x}" y="${f.y + 46}" text-anchor="middle" class="map-label">${esc(f.name.split(" (")[0])}</text>` : ""}<title>${esc(f.name)} (ubicación ilustrativa)</title></g>`;
        else if (f.type === "descarga") s += `<g><path d="M${f.x},${f.y - 9} L${f.x + 9},${f.y + 7} L${f.x - 9},${f.y + 7} Z" fill="#7a1f3d" stroke="#fff" stroke-width="1.5"/>${L.etiquetas ? `<text x="${f.x + 12}" y="${f.y - 6}" class="map-label sm">${f.id}</text>` : ""}<title>${esc(f.name)}</title></g>`;
        else if (f.type === "pozo") s += `<g><circle cx="${f.x}" cy="${f.y}" r="8" fill="${f.off ? "#b5bca9" : "#114643"}" stroke="#fff" stroke-width="2"/><path d="M${f.x},${f.y - 4} v8 M${f.x - 4},${f.y} h8" stroke="#fff" stroke-width="1.6"/>${L.etiquetas ? `<text x="${f.x + 12}" y="${f.y + 4}" class="map-label sm">${f.id}</text>` : ""}<title>${esc(f.name)}</title></g>`;
        else if (f.type === "tranque") s += `<g><path d="M${f.x - 85},${f.y - 18} L${f.x + 90},${f.y - 16}" stroke="#475d2e" stroke-width="5" stroke-linecap="round" opacity=".7"/><title>${esc(f.name)}</title></g>`;
        else s += `<g><rect x="${f.x - 7}" y="${f.y - 7}" width="14" height="14" rx="2" fill="#697431" stroke="#fff" stroke-width="1.5"/>${L.etiquetas ? `<text x="${f.x + 12}" y="${f.y + 4}" class="map-label sm">${esc(f.name.split(" ")[0])}</text>` : ""}<title>${esc(f.name)}</title></g>`;
      });
    }
    if (L.receptores) {
      D.RECEPTORS.forEach((r) => {
        s += `<g><path d="M${r.x},${r.y - 11} C${r.x + 7},${r.y - 2} ${r.x + 8},${r.y + 2} ${r.x + 8},${r.y + 4} A8,8 0 0 1 ${r.x - 8},${r.y + 4} C${r.x - 8},${r.y + 2} ${r.x - 7},${r.y - 2} ${r.x},${r.y - 11} Z" fill="#068176" stroke="#fff" stroke-width="1.5"/>${L.etiquetas ? `<text x="${r.x}" y="${r.y + 26}" text-anchor="middle" class="map-label sm">${r.id}</text>` : ""}<title>${esc(r.type)}: ${esc(r.name)}</title></g>`;
      });
    }
    if (L.puntos) {
      D.STATIONS.forEach((st) => {
        const inst = A.stationInst(st.id);
        const lv = A.stationEnv(st.id);
        const noData = inst === "mant" || (inst === "sin_datos" && !lv);
        const c = noData ? "#8a958f" : A.LVC[lv || "verde"];
        const pulse = lv && A.LV[lv].rank >= 3 ? `<circle cx="${st.x}" cy="${st.y}" r="12" fill="${c}" class="pulse"/>` : "";
        const shape = st.line === "none"
          ? `<rect x="${st.x - 10}" y="${st.y - 10}" width="20" height="20" rx="3" fill="#fff" class="st-ring" stroke="${c}" stroke-width="2.5"/><rect x="${st.x - 5}" y="${st.y - 5}" width="10" height="10" fill="${c}"/>`
          : `<circle cx="${st.x}" cy="${st.y}" r="11" fill="#fff" class="st-ring" stroke="${c}" stroke-width="2.5" ${noData ? 'stroke-dasharray="3 2.5"' : ""}/><circle cx="${st.x}" cy="${st.y}" r="${noData ? 3.5 : 6}" fill="${c}"/>`;
        const state = noData ? A.INST[inst].name : (lv ? A.LV[lv].name : "Normal") + (inst !== "ok" ? ", con un sensor " + A.INST[inst].name.toLowerCase() : "");
        s += `<g class="map-st ${sel === st.id ? "sel" : ""}" data-st="${st.id}" tabindex="0" role="button" aria-label="Punto ${st.id} ${esc(st.name)}: ${esc(state)}">
          ${pulse}<circle cx="${st.x}" cy="${st.y}" r="22" fill="transparent"/>${shape}
          ${inst !== "ok" && !noData ? `<circle cx="${st.x + 9}" cy="${st.y - 9}" r="5" fill="#fff" stroke="#6f776d" stroke-width="1.5"/><text x="${st.x + 9}" y="${st.y - 6.5}" text-anchor="middle" font-size="8" font-weight="700" fill="#3c4a4c">!</text>` : ""}
          ${L.etiquetas ? `<text x="${st.x + 16}" y="${st.y + 4}" class="map-label">${st.id}</text>` : ""}
        </g>`;
      });
    }
    s += `<g transform="translate(940,${D.co.id === "sur" ? 500 : 560})"><circle r="20" fill="#fff" opacity=".85"/><path d="M0,-14 L5,4 L0,0 L-5,4 Z" fill="#15282f"/><text y="16" text-anchor="middle" font-size="9" font-weight="700" fill="#15282f">N</text></g></svg>`;
    return s;
  };
  A.bindMap = (root, onSelect) => {
    $$(".map-st", root).forEach((g) => {
      const go = () => onSelect(g.dataset.st);
      g.addEventListener("click", go);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      g.addEventListener("mousemove", (e) => {
        const st = A.S(g.dataset.st);
        C.showTip(`<div class="t-head">${st.id} · ${esc(st.role)}</div><div class="t-val">${esc(st.name)}</div><div>${esc(g.getAttribute("aria-label").split(": ")[1])}</div>`, e.clientX, e.clientY);
      });
      g.addEventListener("mouseleave", C.hideTip);
    });
  };
  A.mapLegend = () => `<div class="map-legend">
    <span><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill="#3d8a4f"/></svg>Punto de monitoreo (color = severidad)</span>
    <span><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill="#fff" stroke="#8a958f" stroke-width="2" stroke-dasharray="2 2"/></svg>Sin datos o en mantención</span>
    ${D.STATIONS.some((s) => s.line === "none") ? `<span><svg width="14" height="14"><rect x="2" y="2" width="10" height="10" rx="2" fill="#fff" stroke="#3d8a4f" stroke-width="2"/></svg>Piezómetro (agua subterránea)</span>` : ""}
    <span><svg width="14" height="14"><rect x="2" y="2" width="10" height="10" rx="2" fill="#475d2e"/></svg>Operación e instalaciones</span>
    <span><svg width="14" height="14"><circle cx="7" cy="8" r="5" fill="#068176"/></svg>Receptor aguas abajo</span>
    <span><svg width="22" height="10"><line x1="0" y1="5" x2="22" y2="5" stroke="#5aa3b4" stroke-width="4"/></svg>Cauce y sentido del flujo</span>
  </div>`;

  /* ================= ACCIONES (todas dejan entrada en la bitácora) ================= */
  const after = (msg) => { A.closeModal(); A.toast(msg); A.render(); };
  const req = (form, name, msg) => {
    const el = form.elements[name];
    const ok = el && String(el.value || "").trim();
    const box = form.querySelector(`[data-err="${name}"]`);
    if (box) box.textContent = ok ? "" : msg;
    if (!ok && el) el.setAttribute("aria-invalid", "true"), el.focus();
    return !!ok;
  };
  const errSlot = (name) => `<span class="err" data-err="${name}" role="alert"></span>`;
  const alertCtx = (a) => `<p class="modal-ctx">${A.alertBadge(a)} <strong>${a.id}</strong> · ${esc(a.title)}</p>`;

  A.act = {};
  A.act.ack = (a) => {
    if (!A.can("ack")) return A.toast(A.denyText("ack"));
    A.setAlert(a.id, { status: "reconocida", ackBy: A.session.name, ackAt: new Date().toISOString() });
    A.addLog({ action: "Alerta reconocida", text: `Reconocida por ${A.session.name}. Reconocer no resuelve ni cierra la alerta.`, alert: a.id, station: a.station });
    A.toast("Alerta reconocida y registrada en la bitácora");
    A.render();
  };
  A.act.assign = (a) => {
    A.openModal(a.assignee ? "Reasignar alerta" : "Asignar alerta", `${alertCtx(a)}
      <form id="f" class="form-grid">
        <label class="field full">Persona o equipo responsable<select name="who">${A.personOptions(a.assignee || "")}</select></label>
        <label class="field full">Nota para quien recibe (opcional)<textarea name="note" placeholder="Ej.: revisar sensor antes de las 11:00 y avisar por radio."></textarea></label>
        ${a.assignee ? `<p class="full muted small">Responsable actual: ${esc(A.whoName(a.assignee))}. El cambio queda en el historial.</p>` : ""}
        <div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn btn-primary">Guardar asignación</button></div>
      </form>`, (r) => {
      $("#f", r).addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target;
        const who = f.who.value;
        if (who === a.assignee) { A.closeModal(); return; }
        const status = ["nueva", "reconocida"].includes(a.status) ? "asignada" : a.status;
        const prev = a.assignee ? A.whoName(a.assignee) : "sin asignar";
        A.setAlert(a.id, { assignee: who, status });
        A.addLog({ action: a.assignee ? "Reasignación" : "Asignación", text: `Asignada a ${A.whoName(who)} (antes: ${prev}).`, reason: f.note.value.trim(), alert: a.id, station: a.station });
        after("Asignación registrada");
      });
    });
  };
  A.act.lab = (a) => {
    const st = A.S(a.station);
    A.openModal("Solicitar muestra de laboratorio", `${alertCtx(a)}
      <form id="f" class="form-grid">
        <label class="field">Punto de muestreo<select name="st">${D.STATIONS.map((s) => `<option value="${s.id}" ${s.id === st.id ? "selected" : ""}>${s.id} · ${esc(s.name)}</option>`).join("")}</select></label>
        <label class="field">Prioridad<select name="prio"><option>Alta</option><option selected>Media</option><option>Baja</option></select></label>
        <div class="field full">Parámetros a analizar<div class="checks" id="pchecks"></div>${errSlot("params")}</div>
        <label class="field">Responsable del muestreo<select name="owner">${A.personOptions(D.TEAMS.find((t) => t.id === "t-lab") ? "t-lab" : "")}</select></label>
        <label class="field">Para cuándo<input type="datetime-local" name="due"/></label>
        <label class="field full">Instrucciones<textarea name="instr" placeholder="Ej.: muestra junto a la sonda, cadena de custodia, preservante para metales."></textarea></label>
        <p class="full note">El resultado y la evidencia de muestreo se adjuntan después desde la actividad de la alerta o desde Bitácora → Muestras.</p>
        <div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn btn-primary">Registrar solicitud</button></div>
      </form>`, (r) => {
      const f = $("#f", r);
      const paint = () => { const s = A.S(f.st.value); $("#pchecks", r).innerHTML = s.params.map((p) => `<label><input type="checkbox" name="p" value="${p}" ${p === a.param ? "checked" : ""}/> ${esc(A.pName(p))}</label>`).join(""); };
      paint();
      f.st.addEventListener("change", paint);
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        const ps = $$("input[name=p]:checked", f).map((x) => x.value);
        if (!ps.length) { $("[data-err=params]", f).textContent = "Elige al menos un parámetro."; return; }
        const id = A.nextId("LAB-", A.labs());
        state.labs.push({ id, alert: a.id, station: f.st.value, params: ps, priority: f.prio.value, owner: f.owner.value, instr: f.instr.value.trim(), due: f.due.value, status: "solicitada", t: new Date(), by: "yo" });
        A.addLog({ action: "Muestra solicitada", text: `${id}: muestra en ${f.st.value} (${ps.map(A.pName).join(", ")}), prioridad ${f.prio.value.toLowerCase()}, responsable ${A.whoName(f.owner.value)}.`, reason: f.instr.value.trim(), alert: a.id, station: f.st.value });
        after("Solicitud de muestra registrada");
      });
    });
  };
  A.act.labStep = (lab) => {
    const taking = lab.status === "solicitada";
    A.openModal(taking ? "Registrar toma de muestra" : "Adjuntar resultado de laboratorio", `<p class="modal-ctx"><strong>${lab.id}</strong> · ${lab.station} · ${lab.params.map(A.pName).join(", ")}</p>
      <form id="f" class="form-grid">
        <label class="field full">${taking ? "Observaciones de la toma (hora, condiciones, cadena de custodia)" : "Resultado informado por el laboratorio"}<textarea name="txt" placeholder="${taking ? "Ej.: tomada 10:40 junto a la sonda, frasco con preservante, código de custodia CC-118." : "Ej.: Mn 0,182 mg/L; Cu 0,026 mg/L (informe LAB-xxxx)."}"></textarea>${errSlot("txt")}</label>
        <label class="field full">Evidencia (archivo)<input type="file" name="file" multiple/></label>
        <p class="full muted small">En esta demo solo se registra el nombre del archivo; no se sube a ningún servidor.</p>
        <div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn btn-primary">${taking ? "Registrar toma" : "Adjuntar resultado"}</button></div>
      </form>`, (r) => {
      $("#f", r).addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target;
        if (!req(f, "txt", "Este campo es obligatorio.")) return;
        const files = A.fileNames(f.file);
        A.patch("labs", lab.id, taking ? { status: "tomada", takenAt: new Date(), takenNote: f.txt.value.trim(), files } : { status: "resultado", resultAt: new Date(), result: f.txt.value.trim(), files: [...(lab.files || []), ...files] });
        A.addLog({ action: taking ? "Muestra tomada" : "Resultado de laboratorio", text: `${lab.id}: ${f.txt.value.trim()}`, alert: lab.alert, station: lab.station, evidence: files });
        after(taking ? "Toma de muestra registrada" : "Resultado adjuntado");
      });
    });
  };
  A.act.decision = (a) => {
    A.openModal("Registrar decisión o acción", `${alertCtx(a)}
      <form id="f" class="form-grid">
        <div class="field full">Tipo de registro<div class="seg" role="radiogroup"><label><input type="radio" name="kind" value="Decisión" checked/> Decisión</label><label><input type="radio" name="kind" value="Acción"/> Acción</label></div></div>
        <label class="field full">¿Qué se decidió o qué se hará?<textarea name="txt" placeholder="Ej.: Verificar sensor y mantener operación normal mientras llega el resultado de laboratorio."></textarea>${errSlot("txt")}</label>
        <label class="field">Responsable de ejecutar<select name="owner">${A.personOptions("yo")}</select></label>
        <label class="field">Debe ejecutarse antes de<input type="datetime-local" name="due"/></label>
        <label class="field">Estado<select name="st"><option value="pendiente">Pendiente</option><option value="completada">Ya completada</option></select></label>
        <label class="field">Evidencia (archivo, opcional)<input type="file" name="file" multiple/></label>
        <label class="field full">Fundamento (opcional)<textarea name="why" placeholder="Ej.: señal coherente en tres parámetros, no observada aguas arriba."></textarea></label>
        ${["reconocida", "asignada", "nueva"].includes(a.status) ? `<label class="full chk"><input type="checkbox" name="follow" checked/> Pasar la alerta a <strong>En seguimiento</strong></label>` : ""}
        <p class="full muted small">Una acción completada queda pendiente de verificación por Jefe de turno o Responsable ambiental.</p>
        <div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn btn-primary">Registrar en bitácora</button></div>
      </form>`, (r) => {
      $("#f", r).addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target;
        if (!req(f, "txt", "Describe la decisión o acción.")) return;
        const kind = $("input[name=kind]:checked", f).value;
        const files = A.fileNames(f.file);
        const id = A.nextId("AC-", A.actions());
        state.actions.push({ id, alert: a.id, kind, text: f.txt.value.trim(), owner: f.owner.value, due: f.due.value ? new Date(f.due.value) : null, status: f.st.value, t: new Date(), by: "yo", evidence: files.join(", ") });
        if (f.follow && f.follow.checked) A.setAlert(a.id, { status: "seguimiento" });
        A.addLog({ action: kind === "Decisión" ? "Decisión registrada" : "Acción registrada", text: `${id}: ${f.txt.value.trim()} Responsable: ${A.whoName(f.owner.value)}${f.due.value ? ", plazo " + A.dt(new Date(f.due.value)) : ""}. Estado: ${f.st.value}.`, reason: f.why.value.trim(), alert: a.id, station: a.station, evidence: files });
        after(kind + " registrada");
      });
    });
  };
  A.act.complete = (ac) => {
    A.openModal("Marcar acción como completada", `<p class="modal-ctx"><strong>${ac.id}</strong> · ${esc(ac.text)}</p>
      <form id="f" class="form-grid">
        <label class="field full">¿Qué se hizo?<textarea name="txt" placeholder="Ej.: sensor limpiado y verificado con patrón; lectura coincide."></textarea>${errSlot("txt")}</label>
        <label class="field full">Evidencia (archivo, opcional)<input type="file" name="file" multiple/></label>
        <div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn btn-primary">Marcar completada</button></div>
      </form>`, (r) => {
      $("#f", r).addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target;
        if (!req(f, "txt", "Describe brevemente lo realizado.")) return;
        const files = A.fileNames(f.file);
        A.patch("acts", ac.id, { status: "completada", doneAt: new Date(), doneBy: A.session.name, doneNote: f.txt.value.trim(), evidence: [ac.evidence, ...files].filter(Boolean).join(", ") });
        A.addLog({ action: "Acción completada", text: `${ac.id} completada: ${f.txt.value.trim()}`, alert: ac.alert, station: (A.alert(ac.alert) || {}).station, evidence: files });
        after("Acción marcada como completada");
      });
    });
  };
  A.act.verify = (ac) => {
    if (!A.can("verify")) return A.toast(A.denyText("verify"));
    A.patch("acts", ac.id, { status: "verificada", verAt: new Date(), verBy: A.session.name });
    A.addLog({ action: "Acción verificada", text: `${ac.id} verificada por ${A.session.name}.`, alert: ac.alert, station: (A.alert(ac.alert) || {}).station });
    A.toast("Acción verificada");
    A.render();
  };
  A.act.discard = (a) => {
    A.openModal("Descartar alerta", `${alertCtx(a)}
      <form id="f" class="form-grid">
        <label class="field full">Motivo<select name="why"><option value="">Elige un motivo…</option><option>Falla o interferencia del instrumento</option><option>Duplicada de otra alerta</option><option>Causa conocida sin efecto ambiental</option><option>Trabajo programado en el punto</option><option>Otro</option></select>${errSlot("why")}</label>
        <label class="field full">Explicación y evidencia<textarea name="det" placeholder="Ej.: sensor intervenido por mantención entre 09:10 y 09:40, ver orden OT-332."></textarea>${errSlot("det")}</label>
        <label class="full chk"><input type="checkbox" name="ok"/> Entiendo que la alerta no se borra: queda en el historial como descartada.</label>${errSlot("ok")}
        <div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn btn-danger">Descartar alerta</button></div>
      </form>`, (r) => {
      $("#f", r).addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target;
        if (!req(f, "why", "Elige un motivo.") || !req(f, "det", "La explicación es obligatoria.")) return;
        if (!f.ok.checked) { $("[data-err=ok]", f).textContent = "Confirma para continuar."; return; }
        A.setAlert(a.id, { status: "descartada", closedBy: A.session.name, closedAt: new Date().toISOString(), closure: `${f.why.value}: ${f.det.value.trim()}` });
        A.addLog({ action: "Alerta descartada", text: `Descartada por ${A.session.name} (${A.ROLES[A.session.role].name}).`, reason: `${f.why.value}. ${f.det.value.trim()}`, alert: a.id, station: a.station });
        after("Alerta descartada; sigue disponible en el historial");
      });
    }, { danger: true });
  };
  A.act.close = (a) => {
    const noData = A.instState(a.station, a.param) !== "ok";
    A.openModal("Resolver y cerrar alerta", `${alertCtx(a)}
      <form id="f" class="form-grid">
        <label class="field full">Condición de cierre verificable<select name="cond"><option value="">Elige la condición…</option>
          <option value="lecturas" ${noData ? "disabled" : ""}>Lecturas de nuevo bajo advertencia durante al menos 6 horas${noData ? " (no disponible: el sensor no tiene datos válidos)" : ""}</option>
          <option value="lab">Resultado de laboratorio adjunto confirma la condición</option>
          <option value="inst">Falla del instrumento corregida y verificada en terreno</option>
          <option value="otra">Otra condición verificable (descríbela)</option></select>${errSlot("cond")}</label>
        <label class="field full">Motivo del cierre y evidencia que lo respalda<textarea name="why" placeholder="Ej.: laboratorio LAB-0091 informa Mn 0,052 mg/L; lecturas bajo 0,07 desde las 06:00."></textarea>${errSlot("why")}</label>
        <label class="full chk"><input type="checkbox" name="ok"/> Verifiqué la condición. La alerta no se cierra solo porque dejaron de llegar lecturas.</label>${errSlot("ok")}
        <div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn btn-primary">Resolver y cerrar</button></div>
      </form>`, (r) => {
      $("#f", r).addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target;
        if (!req(f, "cond", "Elige una condición de cierre.") || !req(f, "why", "El motivo es obligatorio.")) return;
        if (!f.ok.checked) { $("[data-err=ok]", f).textContent = "Confirma que la condición fue verificada."; return; }
        const condText = f.cond.options[f.cond.selectedIndex].text;
        A.setAlert(a.id, { status: "resuelta", closedBy: A.session.name, closedAt: new Date().toISOString(), closure: f.why.value.trim() });
        A.addLog({ action: "Alerta resuelta", text: `Resuelta y cerrada por ${A.session.name}. Condición: ${condText}.`, reason: f.why.value.trim(), alert: a.id, station: a.station });
        after("Alerta resuelta y cerrada");
      });
    }, { danger: false });
  };
  A.act.entry = (pre = {}) => {
    A.openModal(pre.corrects ? `Corregir entrada ${pre.corrects}` : "Nueva entrada en la bitácora", `
      ${pre.corrects ? `<p class="note">Las entradas no se editan ni se borran. La corrección queda como una entrada nueva vinculada a ${pre.corrects}.</p>` : ""}
      <form id="f" class="form-grid">
        ${pre.corrects ? "" : `<label class="field">Tipo<select name="type"><option>Observación de terreno</option><option>Comunicación</option><option>Medición manual</option><option>Otra</option></select></label>`}
        ${pre.corrects ? "" : `<label class="field">Punto (opcional)<select name="st"><option value="">—</option>${D.STATIONS.map((s) => `<option value="${s.id}">${s.id} · ${esc(s.name)}</option>`).join("")}</select></label>`}
        ${pre.corrects ? "" : `<label class="field full">Alerta relacionada (opcional)<select name="al"><option value="">—</option>${A.alerts().map((a) => `<option value="${a.id}">${a.id} · ${esc(a.title)}</option>`).join("")}</select></label>`}
        <label class="field full">${pre.corrects ? "Texto de la corrección" : "Descripción"}<textarea name="txt"></textarea>${errSlot("txt")}</label>
        <label class="field full">Evidencia (archivo, opcional)<input type="file" name="file" multiple/></label>
        <div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn btn-primary">Agregar a la bitácora</button></div>
      </form>`, (r) => {
      $("#f", r).addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target;
        if (!req(f, "txt", "Escribe el contenido de la entrada.")) return;
        const files = A.fileNames(f.file);
        if (pre.corrects) {
          A.addLog({ action: "Corrección", text: `Corrige ${pre.corrects}: ${f.txt.value.trim()}`, corrects: pre.corrects, alert: pre.alert || null, station: pre.station || null, evidence: files });
        } else {
          A.addLog({ action: f.type.value, text: f.txt.value.trim(), alert: f.al.value || null, station: f.st.value || (f.al.value ? A.alert(f.al.value).station : null), evidence: files });
        }
        after("Entrada agregada a la bitácora");
      });
    });
  };

  /* informes */
  A.act.newReport = (alertId) => {
    if (!A.can("report")) return A.toast(A.denyText("report"));
    const a = A.alert(alertId);
    const entries = A.log().filter((e) => e.alert === a.id);
    const id = A.nextId("RPT-", A.reports());
    const l = A.latest(a.station, a.param);
    const snap = {
      summary: a.summary, recommendation: a.recommendation, station: `${a.station} · ${A.S(a.station).name}`, param: A.pName(a.param),
      value: a.value != null ? A.fmtV(a.param, a.value) : "Sin lectura válida", threshold: A.thrText(A.thrFor(a.station, a.param).thr, a.param),
      last: l ? `${A.fmtV(a.param, l.v)} a las ${A.hhmm(l.t)}` : "Sin datos", detected: a.time.toISOString(), status: A.MG[a.status], assignee: a.assignee ? A.whoName(a.assignee) : "Sin asignar",
      entries: entries.map((e) => e.id), labs: A.labs().filter((x) => x.alert === a.id).map((x) => `${x.id} (${x.status})`), actions: A.actions().filter((x) => x.alert === a.id).map((x) => `${x.id}: ${x.text} (${x.status})`)
    };
    state.reports.push({ id, title: `Informe de alerta ${a.id} · ${a.title}`, alert: a.id, status: "borrador", by: "yo", byName: A.session.name, t: new Date(), snap, history: [{ t: new Date(), by: A.session.name, action: "Borrador creado" }] });
    A.addLog({ action: "Borrador de informe", text: `${id} creado como borrador desde la alerta ${a.id}. Incluye ${entries.length} entradas de bitácora.`, alert: a.id, station: a.station });
    A.save();
    A.toast("Borrador de informe creado");
    location.hash = "#/reporte/" + id;
  };
  A.rptStep = (r, status, action, note = "") => {
    const local = state.reports.find((x) => x.id === r.id);
    const h = { t: new Date(), by: A.session.name, action, note };
    if (local) { local.status = status; local.history.push(h); if (status === "aprobado") { local.approvedBy = "yo"; local.approvedByName = A.session.name; local.approvedAt = new Date(); } A.save(); }
    else A.patch("rpts", r.id, { status, history: [...(r.history || []), h] });
    A.addLog({ action: "Informe: " + action, text: `${r.id} → ${A.RPT[status]}.${note ? " " + note : ""}`, alert: r.alert || null, station: r.alert && A.alert(r.alert) ? A.alert(r.alert).station : null });
  };
})();
