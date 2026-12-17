/* ConfIA · vistas */
(function () {
  "use strict";
  const A = window.App, CF = window.CONFIA, C = window.Charts;
  const { $, $$, esc, fmt, ic } = A;
  const V = (A.views = {});
  const D = () => A.D();
  const q = (o) => "?" + new URLSearchParams(o).toString();

  /* =================== PÚBLICO =================== */
  V.inicio = function (v) {
    const moments = [
      ["img/rio.jpg", "Observa", "Reúne lo que miden los sensores, los laboratorios y las estaciones de la faena, y lo compara con lo normal de cada punto."],
      ["img/rajo-aereo.jpg", "Avisa", "Cuando algo cambia de forma inusual, muestra qué cambió, dónde y en cuánto tiempo podría llegar a quienes usan el agua."],
      ["img/invierno-faena.jpg", "Respalda", "Cada revisión, decisión y medida queda en una bitácora que no se borra, lista para auditorías y la comunidad."]
    ];
    v.innerHTML = `
      <section class="cover bleed">
        <img src="img/cordillera-faena.jpg" alt="Cerros de la cordillera con faena minera e instalaciones en las laderas" />
        <div class="cover-text">
          <img class="cover-logo" src="img/logo-confia-blanco.svg" alt="ConfIA" />
          <p class="cover-kicker">Inteligencia hídrica para la gran minería</p>
          <h1>Saber a tiempo qué le pasa al agua.</h1>
          <p>ConfIA ayuda a operadores, jefes de turno y responsables ambientales a notar cambios en la calidad del agua antes de que se conviertan en incidentes, actuar a tiempo y dejar evidencia clara de cómo respondieron.</p>
          <div class="row"><a class="btn btn-accent btn-lg" href="#/empresa">Entrar a la demo</a></div>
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
          <div><h3>Nos diferencia la fiabilidad</h3><p>Por eso nos eligen frente a entidades sanitarias: datos verificados, umbrales explicables y un registro que no se borra.</p></div>
          <div><h3>Nuestras palancas</h3><p><strong>Personas éticas</strong>, <strong>recursos</strong> y <strong>tecnología de vanguardia</strong>.</p></div>
        </div>
      </section>
      <section class="honest">
        <div><h2>Una alerta es una señal para revisar, no un veredicto.</h2>
        <p>ConfIA no afirma que haya contaminación, no reemplaza al laboratorio ni a los especialistas, y nunca opera equipos de la faena. La decisión siempre es del equipo responsable.</p></div>
        <div class="honest-side"><p>La demo trae cuatro mineras reales con contexto público citado (Anglo American, Codelco Andina, Codelco Distrito Norte y Los Pelambres), cada una con una realidad distinta. Las lecturas y alertas son simuladas.</p>
        <button class="btn" onclick="confiaInstall()">Instalar como app</button></div>
      </section>`;
  };

  V.empresa = function (v) {
    v.innerHTML = `
      <section class="pick">
        <div class="pick-head">
          <h1>¿De qué empresa minera eres?</h1>
          <p>Elige tu empresa para entrar. Cada una tiene su propia faena, cuenca y prioridades, así que verás funciones distintas.</p>
        </div>
        <div class="pick-grid">
          ${CF.COMPANIES.map((c) => `
            <button class="co-card" data-co="${c.id}" aria-label="Entrar como ${esc(c.name)}">
              <img src="${c.photo}" alt="" loading="lazy"/>
              <div class="co-body">
                ${c.real ? `<span class="co-real">Caso real · contexto público al 17 dic 2026</span>` : ""}<span class="co-region">${esc(c.region)}</span>
                <h2>${esc(c.name)}</h2>
                <p class="co-faena">${esc(c.faena)} · cuenca ${esc(c.cuenca)}</p>
                <p>${esc(c.tagline)}</p>
                <ul>${c.needs.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
                <span class="co-go">Elegir ${ic("flecha")}</span>
              </div>
            </button>`).join("")}
        </div>
        <p class="pick-note">Cada espacio usa noticias y comunicados públicos con sus fuentes, con corte al 17 dic 2026. Las lecturas de sensores, las alertas y los usuarios son un ejercicio simulado. ConfIA no está conectada a sistemas de estas empresas ni está afiliada a ellas.</p>
      </section>`;
    $$(".co-card", v).forEach((b) => b.addEventListener("click", () => {
      A.pickedCompany = b.dataset.co;
      localStorage.setItem("confia-picked", b.dataset.co);
      location.hash = "#/login";
    }));
  };

  V.login = function (v) {
    const c = A.company(A.pickedCompany);
    if (!c) { location.hash = "#/empresa"; return; }
    v.innerHTML = `
      <section class="login">
        <div class="login-art">
          <img src="${c.photo}" alt=""/>
          <div class="login-art-text"><span>${esc(c.region)}</span><h2>${esc(c.name)}</h2><p>${esc(c.faena)} · cuenca ${esc(c.cuenca)}</p></div>
        </div>
        <form class="login-form" id="loginForm" novalidate>
          <a class="back-link" href="#/empresa">${ic("atras")} Cambiar empresa</a>
          <h1>Iniciar sesión</h1>
          <p class="muted">Es una demo: escribe cualquier usuario y contraseña. No uses tu contraseña real; no se guarda ni se envía a ningún lado.</p>${c.real ? `<p class="note">Espacio de demostración preparado por ConfIA con contexto público. No es un sistema de ${esc(c.name)} ni da acceso a nada de la empresa.</p>` : ""}
          <label class="field">Correo o usuario<input name="user" type="text" autocomplete="off" placeholder="nombre@empresa.cl"/></label>
          <label class="field">Contraseña<input name="pass" type="password" autocomplete="off" placeholder="cualquier cosa"/></label>
          <fieldset class="roles"><legend>Entrar con el rol de</legend>
            ${Object.entries(CF.ROLES).map(([k, r], i) => `<label class="role-opt"><input type="radio" name="role" value="${k}" ${i === 2 ? "checked" : ""}/><span><strong>${r.name}</strong><small>${r.desc}</small></span></label>`).join("")}
          </fieldset>
          <button class="btn btn-accent btn-lg btn-block">Ingresar</button>
        </form>
      </section>`;
    $("#loginForm", v).addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      let u = f.user.value.trim();
      let name = u ? (u.includes("@") ? u.split("@")[0] : u) : "Usuario demo";
      name = name.replace(/[._-]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()).slice(0, 40);
      f.pass.value = "";
      A.session = { co: c.id, name, user: u || "demo", role: $("input[name=role]:checked", f).value, at: new Date().toISOString() };
      A.saveSession();
      A.load(c.id);
      location.hash = "#/resumen";
    });
  };

  /* =================== OPERACIÓN =================== */
  function alertRow(a, compact) {
    const cp = A.nextCheckpoint(a);
    const l = A.latest(a.station, a.param);
    const thr = A.thrText(A.thrFor(a.station, a.param).thr, a.param);
    const inst = A.instState(a.station, a.param);
    if (compact) return `<a class="arow compact ${a.kind === "instrumental" ? "is-inst" : "bd-" + a.level}" href="#/alerta/${a.id}">
      <div class="arow-sev">${A.alertBadge(a)}<span class="arow-id">${a.id}</span></div>
      <div class="arow-main"><strong>${esc(a.title)}</strong>
        <span class="arow-sub">${a.station} · ${esc(A.pName(a.param))} · ${a.value != null ? `<b>${A.fmtV(a.param, a.value)}</b> (${thr})` : "sin lectura"} · detectada ${A.rel(a.time)}${cp.rc ? ` · ${cp.rc.id} a ${A.etaText(cp.rc.dist)}` : ""}</span></div>
      <div class="arow-mg">${A.mgChip(a.status)}<span class="${a.assignee ? "" : "unassigned"}">${a.assignee ? esc(A.whoName(a.assignee)) : "Sin asignar"}</span></div>
    </a>`;
    return `<a class="arow ${a.kind === "instrumental" ? "is-inst" : "bd-" + a.level}" href="#/alerta/${a.id}">
      <div class="arow-sev">${A.alertBadge(a)}<span class="arow-id">${a.id}</span></div>
      <div class="arow-main">
        <strong>${esc(a.title)}</strong>
        <span class="arow-sub">${a.station} · ${esc(A.S(a.station).name)} · ${esc(A.pName(a.param))}</span>
      </div>
      <div class="arow-val"><span class="k">Valor / umbral</span>${a.value != null ? `<b>${A.fmtV(a.param, a.value)}</b>` : `<b>Sin lectura</b>`}<span class="muted">${thr}</span></div>
      <div class="arow-time"><span class="k">Detectada</span>${A.hhmm(a.time)} · ${A.rel(a.time)}<span class="${inst === "ok" ? "muted" : "warn-t"}">Última lectura: ${l && inst !== "mant" ? A.rel(l.t) : "sin datos"}</span></div>
      <div class="arow-mg">${A.mgChip(a.status)}<span class="${a.assignee ? "" : "unassigned"}">${a.assignee ? esc(A.whoName(a.assignee)) : "Sin asignar"}</span></div>
      ${compact ? "" : `<div class="arow-next"><span class="k">Próximo control</span>${cp.st ? `${cp.st.id} · ${A.etaText(cp.st.dist)}` : "—"}${cp.rc ? `<span class="muted">${cp.rc.id}: ${A.etaText(cp.rc.dist)}</span>` : ""}</div>`}
    </a>`;
  }
  A.alertRow = alertRow;

  V.resumen = function (v) {
    const d = D();
    const fr = A.freshness();
    const act = A.sortAlerts(A.alerts().filter(A.isActive));
    const unassigned = act.filter((a) => !a.assignee);
    const instIssues = [];
    d.STATIONS.forEach((s) => s.params.forEach((p) => { const st = A.instState(s.id, p); if (st !== "ok") instIssues.push({ s, p, st }); }));
    const instStations = [...new Set(instIssues.map((x) => x.s.id))];
    const pendActs = A.actions().filter((x) => x.status === "pendiente" || x.status === "completada");
    const mine = [...act.filter((a) => a.assignee === "yo").map((a) => ({ t: "alerta", a })), ...A.actions().filter((x) => x.owner === "yo" && x.status === "pendiente").map((x) => ({ t: "accion", x }))];
    const pendRpt = A.reports().filter((r) => r.status === "pendiente");
    const top = act.find((a) => a.kind === "ambiental");
    const hr = new Date().getHours();
    const greet = hr < 12 ? "Buenos días" : hr < 20 ? "Buenas tardes" : "Buenas noches";
    const counters = [
      ["Alertas activas", act.length, "#/alertas" + q({ vista: "activas" }), act.filter((a) => a.kind === "ambiental" && A.LV[a.level].rank >= 3).length + " de severidad alta o crítica"],
      ["Sin asignar", unassigned.length, "#/alertas" + q({ vista: "activas", resp: "sin" }), unassigned.length ? "necesitan responsable" : "todo tiene responsable"],
      ["Instrumentos con problemas", instStations.length, "#/instrumentos" + q({ estado: "problema" }), `${instIssues.length} sensores sin datos o sospechosos`],
      ["Acciones por cerrar", pendActs.length, "#/bitacora" + q({ tab: "acciones" }), `${pendActs.filter((x) => x.status === "completada").length} esperan verificación`],
      [A.can("approve") ? "Informes por aprobar" : "Informes en aprobación", pendRpt.length, "#/aprobaciones", A.can("approve") ? "requieren tu aprobación" : "los aprueba Responsable ambiental"]
    ];
    v.innerHTML = `
      <div class="page-top">
        <div><p class="hello-sm">${greet}, ${esc(A.session.name.split(" ")[0])}.</p><h1>¿Qué requiere atención ahora?</h1></div>
        <div class="fresh-box ${fr.delayed ? "bad" : ""}">${ic("reloj")}<div><strong>Datos al ${fr.newest ? A.hhmm(fr.newest) : "—"}</strong><span>${fr.newest ? A.rel(fr.newest) : ""} · lecturas simuladas</span></div></div>
      </div>
      ${fr.late.length ? `<div class="banner warn">${ic("sindatos")}<span><strong>${fr.late.length} ${fr.late.length === 1 ? "punto tiene" : "puntos tienen"} datos demorados o ausentes</strong> (${fr.late.join(", ")}). Ahí la falta de alerta no significa que el agua esté normal.</span><a href="#/instrumentos${q({ estado: "problema" })}">Ver instrumentos</a></div>` : ""}
      <div class="counters">${counters.map(([k, n, href, sub]) => `<a class="counter ${n ? "" : "zero"}" href="${href}"><span class="c-k">${k}</span><span class="c-n">${n}</span><span class="c-s">${sub}</span></a>`).join("")}</div>
      <div class="sum-grid">
        <section class="card">
          <div class="card-head"><div><h2>Alertas priorizadas</h2><div class="sub">Ordenadas por severidad, cercanía a receptores y antigüedad.</div></div><a class="btn btn-sm" href="#/alertas">Abrir centro de alertas</a></div>
          <div class="alist">${act.slice(0, 5).map((a) => alertRow(a, true)).join("") || A.empty("No hay alertas activas", "Cuando ConfIA detecte algo inusual aparecerá aquí.")}</div>
        </section>
        <section class="card map-card">
          <div class="card-head"><div><h2>Cuenca ${esc(d.co.cuenca)}</h2><div class="sub">Contexto rápido. Toca un punto para ver su detalle.</div></div><a class="btn btn-sm" href="#/mapa">Mapa completo</a></div>
          <div class="map-wrap" id="miniMap">${A.mapSVG({ highlight: top && top.station, layers: { etiquetas: true } })}</div>
        </section>
      </div>
      <div class="sum-grid3">
        <section class="card">
          <div class="card-head"><h2>Instrumentos con problemas</h2><a class="link" href="#/instrumentos${q({ estado: "problema" })}">Ver todos</a></div>
          ${instStations.length ? `<ul class="plain">${instStations.map((id) => { const s = A.S(id); const st = A.stationInst(id); const ps = instIssues.filter((x) => x.s.id === id).map((x) => A.pName(x.p)); return `<li><a href="#/punto/${id}">${A.instChip(st)} <strong>${id}</strong> ${esc(s.name)}</a><span class="muted small">${esc(ps.join(", "))}</span></li>`; }).join("")}</ul>` : A.empty("Todo funcionando", "Ningún sensor sin datos ni con valores sospechosos.")}
        </section>
        <section class="card">
          <div class="card-head"><h2>Mis pendientes</h2><a class="link" href="#/alertas${q({ vista: "mias" })}">Asignadas a mí</a></div>
          ${mine.length ? `<ul class="plain">${mine.map((m) => m.t === "alerta" ? `<li><a href="#/alerta/${m.a.id}">${A.alertBadge(m.a)} <strong>${m.a.id}</strong> ${esc(m.a.title)}</a></li>` : `<li><a href="#/alerta/${m.x.alert}"><span class="mg mg-asignada">Acción</span> <strong>${m.x.id}</strong> ${esc(m.x.text)}</a>${m.x.due ? `<span class="muted small">Plazo ${A.dt(m.x.due)}</span>` : ""}</li>`).join("")}</ul>` : A.empty("Nada asignado a ti", "Puedes asignarte una alerta desde su detalle.")}
        </section>
        <section class="card co-focus">
          <div class="card-head"><h2>Lo propio de esta faena</h2></div>
          <p>${esc(d.co.tagline)}</p>
          <ul class="ticks">${d.co.needs.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
          <a class="btn btn-primary" href="#/${d.co.module.route}">${ic("gota")} ${esc(d.co.module.name)}</a>
        </section>
      </div>`;
    A.bindMap($("#miniMap", v), (id) => (location.hash = "#/punto/" + id));
  };

  V.mapa = function (v, arg, query) {
    const d = D();
    const ui = (V.mapa.ui = V.mapa.ui || { sel: d.STATIONS[2].id, layers: { puntos: true, instalaciones: true, receptores: true, flujo: true, etiquetas: true } });
    if (!A.S(ui.sel)) ui.sel = d.STATIONS[0].id;
    const top = A.sortAlerts(A.alerts().filter(A.isActive)).find((a) => a.kind === "ambiental");
    const draw = () => {
      $("#bigMap", v).innerHTML = A.mapSVG({ selected: ui.sel, layers: ui.layers, highlight: top && top.station });
      A.bindMap($("#bigMap", v), (id) => { ui.sel = id; draw(); panel(); });
    };
    const panel = () => {
      const s = A.S(ui.sel), inst = A.stationInst(s.id), lv = A.stationEnv(s.id);
      const ds = A.downstream(s.id).slice(0, 4);
      const al = A.alerts().filter((a) => A.isActive(a) && a.station === s.id);
      $("#mapPanel", v).innerHTML = `
        <div class="row between"><h2>${s.id} · ${esc(s.name)}</h2></div>
        <p class="muted">${esc(s.role)}</p>
        <div class="row">${inst === "ok" || lv ? A.sevChip(lv || "verde") : ""} ${inst !== "ok" ? A.instChip(inst) : ""}</div>
        <table class="mini"><tbody>${s.params.map((p) => { const l = A.latest(s.id, p), st = A.instState(s.id, p); return `<tr><td>${esc(A.pName(p))}</td><td class="r num">${st === "ok" || st === "sospechoso" ? A.fmtV(p, l.v) : "—"}</td><td>${st === "ok" ? A.sevChip(A.levelFor(s.id, p, l.v)) : A.instChip(st)}</td></tr>`; }).join("")}</tbody></table>
        ${al.length ? `<h3>Alertas activas</h3><ul class="plain">${al.map((a) => `<li><a href="#/alerta/${a.id}">${A.alertBadge(a)} ${a.id}</a></li>`).join("")}</ul>` : ""}
        <h3>Aguas abajo</h3>
        ${ds.length ? `<ul class="plain">${ds.map((p) => `<li><span>${p.kind === "receptor" ? "Receptor" : "Punto"} <strong>${p.id}</strong> · ${fmt(p.dist, 1)} km</span><span class="muted small">${A.etaText(p.dist)}</span></li>`).join("")}</ul>` : `<p class="muted small">${s.line === "none" ? "Piezómetro de agua subterránea: no aplica traslado superficial." : "No hay puntos aguas abajo en el mapa."}</p>`}
        <a class="btn btn-primary btn-block" href="#/punto/${s.id}">Abrir detalle del punto</a>`;
    };
    v.innerHTML = `
      <div class="page-top"><div><h1>Mapa de cuenca</h1><p class="lead">Faena, puntos de monitoreo, receptores aguas abajo y sentido del flujo. Esquema ilustrativo, no georreferenciado.</p></div></div>
      <div class="map-layout">
        <section class="card"><div class="row layer-row">${Object.entries({ puntos: "Puntos", instalaciones: "Instalaciones", receptores: "Receptores", flujo: "Flujo", etiquetas: "Etiquetas" }).map(([k, t]) => `<label class="chip-tg"><input type="checkbox" data-l="${k}" ${ui.layers[k] ? "checked" : ""}/> ${t}</label>`).join("")}</div>
          <div class="map-wrap" id="bigMap"></div>${A.mapLegend()}</section>
        <aside class="card map-panel" id="mapPanel" aria-live="polite"></aside>
      </div>`;
    $$("[data-l]", v).forEach((c) => c.addEventListener("change", () => { ui.layers[c.dataset.l] = c.checked; draw(); }));
    draw(); panel();
  };

  V.puntos = function (v) {
    const d = D();
    v.innerHTML = `
      <div class="page-top"><div><h1>Puntos de monitoreo</h1><p class="lead">${d.STATIONS.length} puntos en la cuenca ${esc(d.co.cuenca)}. Un punto sin datos se muestra como tal, nunca como normal.</p></div></div>
      <div class="pt-grid">${d.STATIONS.map((s) => {
        const inst = A.stationInst(s.id), lv = A.stationEnv(s.id), t = A.lastReading(s.id);
        const show = s.params.filter((p) => ["ph", "cond", "turb", "caudal", "nivel"].includes(p)).slice(0, 4);
        return `<a class="pt-card" href="#/punto/${s.id}">
          <div class="row between"><strong class="pt-id">${s.id}</strong><span class="row">${lv ? A.sevChip(lv) : ""}${inst !== "ok" ? A.instChip(inst) : ""}</span></div>
          <h2>${esc(s.name)}</h2><p class="muted small">${esc(s.role)}</p>
          <dl>${show.map((p) => { const st = A.instState(s.id, p), l = A.latest(s.id, p); return `<div><dt>${esc(A.P(p).short || A.pName(p))}</dt><dd>${st === "ok" || st === "sospechoso" ? A.fmtV(p, l.v) : "—"}</dd></div>`; }).join("")}</dl>
          <p class="small ${inst === "ok" ? "muted" : "warn-t"}">${ic("reloj")} Última lectura ${t ? A.rel(t) : "—"}</p>
        </a>`;
      }).join("")}</div>`;
  };

  V.punto = function (v, id) {
    const d = D();
    const s = A.S(id);
    if (!s) { v.innerHTML = A.empty("Punto no encontrado", `No existe el punto ${esc(id)} en esta faena.`, `<a class="btn" href="#/puntos">Volver a puntos</a>`); return; }
    const ui = (V.punto.ui = V.punto.ui && V.punto.ui.st === id ? V.punto.ui : { st: id, p: s.params.includes("nivel") ? "nivel" : s.params.find((p) => A.levelFor(id, p, (A.latest(id, p) || {}).v) !== "verde" && A.instState(id, p) === "ok") || s.params[0], h: d.co.evidenceHours || 72 });
    const inst = A.stationInst(id), lv = A.stationEnv(id);
    const ref = d.STATIONS.find((x) => x.km === 0 && x.line === "main");
    const al = A.alerts().filter((a) => A.isActive(a) && a.station === id);
    const ds = A.downstream(id);
    v.innerHTML = `
      <a class="back-link" href="#/puntos">${ic("atras")} Puntos de monitoreo</a>
      <div class="page-top"><div><h1>${s.id} · ${esc(s.name)}</h1><p class="lead">${esc(s.role)} · cuenca ${esc(d.co.cuenca)}</p></div><div class="row">${lv ? A.sevChip(lv) : ""}${A.instChip(inst)}</div></div>
      ${inst !== "ok" ? `<div class="banner ${inst === "sospechoso" ? "warn" : "info"}">${ic(A.INST[inst].icon)}<span>${inst === "mant" ? "Punto en mantención: no hay lecturas nuevas. No se puede afirmar que el agua esté normal." : inst === "sin_datos" ? "Uno o más sensores no entregan datos. Las celdas sin lectura no se evalúan como normales." : "Un sensor entrega valores sospechosos. No uses esa lectura para decidir hasta verificarla."}</span></div>` : ""}
      <div class="vals">${s.params.map((p) => { const l = A.latest(id, p), st = A.instState(id, p); const okv = st === "ok" || st === "sospechoso"; return `<button class="val ${ui.p === p ? "on" : ""}" data-p="${p}">
        <span class="val-k">${esc(A.pName(p))}</span><span class="val-v num">${okv ? fmt(l.v, A.P(p).dec) : "—"}<small>${esc(A.P(p).unit)}</small></span>
        <span class="val-s">${st === "ok" ? A.sevChip(A.levelFor(id, p, l.v)) : A.instChip(st)}</span><span class="val-t">${l ? A.hhmm(l.t) + " · " + A.rel(l.t) : "sin lecturas"}</span></button>`; }).join("")}</div>
      <div class="pt-layout">
        <section class="card">
          <div class="card-head"><div><h2>${esc(A.pName(ui.p))} en ${s.id}</h2><div class="sub">Unidad: ${esc(A.P(ui.p).unit || "sin unidad")} · umbral preventivo ${A.thrText(A.thrFor(id, ui.p).thr, ui.p)} · advertencia ${A.thrText(A.thrFor(id, ui.p).warn, ui.p)} · fuente: ${esc(A.P(ui.p).source)}</div></div>
            <div class="seg">${[[24, "24 h"], [72, "3 días"], [168, "7 días"], [720, "30 días"]].map(([h, t]) => `<button data-h="${h}" class="${ui.h === h ? "on" : ""}">${t}</button>`).join("")}</div></div>
          <div id="ptChart"></div>${A.legend()}
          ${ref && ref.id !== id && ref.params.includes(ui.p) ? `<p class="small muted">Referencia aguas arriba ${ref.id}: ${A.fmtV(ui.p, (A.latest(ref.id, ui.p) || {}).v)} (ahora) frente a ${A.fmtV(ui.p, (A.latest(id, ui.p) || {}).v)} en este punto.</p>` : ""}
        </section>
        <aside class="stack">
          <section class="card"><h2>Último laboratorio</h2><p>${esc(d.LAST_LAB[id] || "Sin resultados de laboratorio registrados para este punto.")}</p>
            ${A.labs().filter((x) => x.station === id).map((x) => `<p class="small">${x.id}: ${esc(x.status)}${x.result ? " · " + esc(x.result) : ""}</p>`).join("")}</section>
          <section class="card"><h2>Alertas activas</h2>${al.length ? `<ul class="plain">${al.map((a) => `<li><a href="#/alerta/${a.id}">${A.alertBadge(a)} ${a.id} · ${esc(a.title)}</a></li>`).join("")}</ul>` : `<p class="muted">Sin alertas activas en este punto.</p>`}</section>
          <section class="card"><h2>Instrumento</h2><table class="mini"><tbody>
            <tr><td>Batería</td><td class="r">${s.battery}%</td></tr><tr><td>Señal</td><td class="r">${esc(s.signal)}</td></tr><tr><td>Última calibración</td><td class="r">hace ${s.lastCal} días</td></tr></tbody></table></section>
          <section class="card"><h2>Aguas abajo</h2>${ds.length ? `<ul class="plain">${ds.slice(0, 5).map((p) => `<li><span>${p.kind === "receptor" ? "Receptor" : "Punto"} <strong>${p.id}</strong> · ${fmt(p.dist, 1)} km</span><span class="muted small">${A.etaText(p.dist)} (rango estimado)</span></li>`).join("")}</ul>` : `<p class="muted">${s.line === "none" ? "Piezómetro: no aplica traslado superficial." : "Sin puntos aguas abajo."}</p>`}</section>
        </aside>
      </div>`;
    const draw = () => A.chartFor($("#ptChart", v), id, ui.p, ui.h, 260);
    draw();
    v._resize = draw;
    $$("[data-p]", v).forEach((b) => b.addEventListener("click", () => { ui.p = b.dataset.p; V.punto(v, id); }));
    $$("[data-h]", v).forEach((b) => b.addEventListener("click", () => { ui.h = +b.dataset.h; V.punto(v, id); }));
  };

  V.instrumentos = function (v, arg, query) {
    const d = D();
    const f = (V.instrumentos.f = query.estado ? { estado: query.estado } : V.instrumentos.f || { estado: "todos" });
    const rows = [];
    d.STATIONS.forEach((s) => s.params.forEach((p) => rows.push({ s, p, st: A.instState(s.id, p), l: A.latest(s.id, p) })));
    const match = (r) => f.estado === "todos" || (f.estado === "problema" ? r.st !== "ok" : r.st === f.estado);
    const list = rows.filter(match).sort((a, b) => (a.st === "ok") - (b.st === "ok"));
    const cnt = (k) => rows.filter((r) => (k === "problema" ? r.st !== "ok" : r.st === k)).length;
    const alertFor = (r) => A.alerts().find((a) => A.isActive(a) && a.kind === "instrumental" && a.station === r.s.id);
    v.innerHTML = `
      <div class="page-top"><div><h1>Estado de instrumentos</h1><p class="lead">Separado de la calidad del agua: un sensor sin datos o con valores sospechosos es un problema del instrumento y no dice que el agua esté bien ni mal.</p></div></div>
      <div class="tabs" role="tablist">${[["todos", "Todos", rows.length], ["problema", "Con problemas", cnt("problema")], ["sin_datos", "Sin datos", cnt("sin_datos")], ["sospechoso", "Valor sospechoso", cnt("sospechoso")], ["mant", "En mantención", cnt("mant")], ["ok", "Funcionando", cnt("ok")]].map(([k, t, n]) => `<button role="tab" aria-selected="${f.estado === k}" class="${f.estado === k ? "on" : ""}" data-e="${k}">${t} <span class="tab-n">${n}</span></button>`).join("")}</div>
      <section class="card"><div class="table-wrap"><table class="tbl">
        <thead><tr><th>Punto</th><th>Sensor</th><th>Estado</th><th>Última lectura</th><th class="r">Valor</th><th>Batería</th><th>Señal</th><th>Calibración</th><th></th></tr></thead>
        <tbody>${list.map((r) => { const al = r.st !== "ok" && alertFor(r); return `<tr class="${r.st !== "ok" ? "row-warn" : ""}"><td><a href="#/punto/${r.s.id}"><strong>${r.s.id}</strong></a> ${esc(r.s.name)}</td><td>${esc(A.pName(r.p))}</td><td>${A.instChip(r.st)}</td><td>${r.l ? A.dt(r.l.t) + ` <span class="muted small">(${A.rel(r.l.t)})</span>` : "—"}</td><td class="r num">${r.st === "ok" || r.st === "sospechoso" ? A.fmtV(r.p, r.l.v) : "—"}</td><td>${r.s.battery}%</td><td>${esc(r.s.signal)}</td><td>hace ${r.s.lastCal} d</td><td>${al ? `<a href="#/alerta/${al.id}">${al.id}</a>` : ""}</td></tr>`; }).join("") || `<tr><td colspan="9">${A.empty("Sin sensores en este filtro", "Prueba con otro estado.")}</td></tr>`}</tbody></table></div></section>`;
    $$("[data-e]", v).forEach((b) => b.addEventListener("click", () => { V.instrumentos.f = { estado: b.dataset.e }; history.replaceState(null, "", "#/instrumentos"); V.instrumentos(v, null, {}); }));
  };

  /* ----- contexto público real (con fuentes) para el módulo de cada empresa ----- */
  function publicCtx(co) {
    if (!co.ctx) return "";
    const S = co.sources, x = co.ctx;
    const tl = A.log().filter((e) => e.by === "fuente").reverse();
    return `
      <div class="banner info">${ic("advertencia")}<span>Contexto público al ${esc(co.cutoff)}: las cifras de esta sección vienen de las noticias y comunicados enlazados. <strong>Las lecturas, alertas y usuarios del resto de la app son un ejercicio simulado</strong>, no mediciones de ${esc(co.name)} ni de una autoridad. ConfIA no está conectada a la empresa ni afiliada a ella.</span></div>
      <div class="facts-grid">${x.facts.map(([n, t, k]) => `<div class="fact"><span class="fact-n">${esc(n)}</span><p>${esc(t)}</p>${A.srcLink(S[k])}</div>`).join("")}</div>
      <div class="sum-grid">
        <section class="card"><h2>Cronología pública</h2>
          <ol class="timeline">${tl.map((e) => `<li class="tl"><span class="tl-time">${A.dt(e.t)}</span><div>${esc(e.text)}<div class="small">${A.srcLink(e.src)}</div></div></li>`).join("")}</ol></section>
        <section class="stack">
          <section class="card"><h2>Pendiente al corte</h2><ul class="ticks">${x.pending.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
            <p class="small">${x.pendingSrc.map((k) => A.srcLink(S[k])).join(" · ")}</p></section>
          <section class="card"><h2>Antecedentes</h2>${x.background.map(([t, k]) => `<p>${esc(t)}</p><p class="small">${A.srcLink(S[k])}</p>`).join("")}
            <p class="note">${esc(x.fit)}</p></section>
        </section>
      </div>
      <h2 class="sec-sim">Ejercicio simulado</h2>`;
  }
  const modHead = (co, fallbackT, fallbackL) => `<div class="page-top"><div><h1>${esc(co.module.name || fallbackT)}</h1><p class="lead">${esc(co.module.lead || fallbackL)}</p></div></div>${publicCtx(co)}`;

  /* ----- módulo propio de cada empresa ----- */
  V.captaciones = function (v) {
    const d = D();
    const top = A.sortAlerts(A.alerts().filter(A.isActive)).find((a) => a.kind === "ambiental");
    const ds = top ? A.downstream(top.station).filter((p) => p.kind === "receptor") : [];
    const avisos = A.state().module.avisos || {};
    v.innerHTML = `
      ${modHead(d.co, "Captaciones aguas abajo", "En alta cordillera lo más sensible está aguas abajo: agua potable, riego y tomas urbanas. Aquí ves cuánto tardaría en llegar una señal y el estado de los avisos preventivos.")}
      <div class="banner info">${ic("advertencia")}<span>ConfIA <strong>no envía avisos</strong>: prepara un borrador para que el equipo lo revise y lo comunique por los canales oficiales. Los tiempos son rangos estimados con velocidades referenciales.</span></div>
      <section class="card">
        <div class="card-head"><div><h2>Receptores</h2><div class="sub">${top ? `Tiempos calculados desde ${top.station} (alerta ${top.id}, ${esc(A.LV[top.level].name.toLowerCase())}).` : "Sin alerta ambiental activa."}</div></div></div>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Receptor</th><th>Uso</th><th class="r">Distancia</th><th>Llegada estimada</th><th>Aviso preventivo</th><th></th></tr></thead>
        <tbody>${d.RECEPTORS.map((r) => { const p = ds.find((x) => x.id === r.id); const av = avisos[r.id]; return `<tr><td><strong>${r.id}</strong> ${esc(r.name)}<div class="muted small">${esc(r.type)}${r.pop ? " · " + fmt(r.pop, 0) + " personas" : ""}</div></td><td>${esc(r.use)}</td><td class="r">${p ? fmt(p.dist, 1) + " km" : "—"}</td><td>${p ? A.etaText(p.dist) : "—"}</td><td>${av ? `<span class="mg mg-seguimiento">Borrador preparado</span><div class="muted small">${esc(av.by)} · ${A.dt(new Date(av.t))} · no enviado por ConfIA</div>` : `<span class="muted">Sin borrador</span>`}</td>
          <td>${A.can("aviso") ? `<button class="btn btn-sm" data-aviso="${r.id}" ${top ? "" : "disabled"}>Preparar borrador</button>` : `<span class="muted small">${ic("candado")} Jefe de turno o Responsable</span>`}</td></tr>`; }).join("")}</tbody></table></div>
      </section>
      <section class="card"><div class="card-head"><div><h2>Ciclo de deshielo en la confluencia</h2><div class="sub">Turbidez en EM-04, últimos 3 días. El alza de cada tarde es normal por deshielo; ConfIA la compara con su línea base para no alertar de más.</div></div></div><div id="melt"></div>${A.legend()}</section>`;
    const draw = () => A.chartFor($("#melt", v), "EM-04", "turb", 72, 220);
    draw(); v._resize = draw;
    $$("[data-aviso]", v).forEach((b) => b.addEventListener("click", () => {
      const r = A.R(b.dataset.aviso);
      const p = ds.find((x) => x.id === r.id);
      const txt = `Aviso preventivo (BORRADOR, no enviado)\nPara: ${r.contact}\n\nLes informamos que la red de monitoreo de ${d.co.faena} detectó una variación de ${A.pName(top.param).toLowerCase()} en el punto ${top.station} (${A.S(top.station).name}). La señal está en verificación y no confirma contaminación.\nSi la variación continuara aguas abajo, el tiempo estimado de llegada a ${r.name} es de ${p ? A.etaText(p.dist) : "—"}.\nLes mantendremos informados.`;
      A.openModal("Borrador de aviso preventivo", `<form id="f" class="form-grid"><label class="field full">Texto del aviso<textarea name="t" rows="9">${esc(txt)}</textarea></label><p class="full note">Se registra en la bitácora como borrador. El envío real se hace fuera de ConfIA.</p><div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button type="button" class="btn" id="dl">Descargar .txt</button><button class="btn btn-primary">Guardar borrador</button></div></form>`, (root) => {
        $("#dl", root).addEventListener("click", () => A.download(`aviso-${r.id}-borrador.txt`, $("textarea", root).value));
        $("#f", root).addEventListener("submit", (e) => {
          e.preventDefault();
          const m = A.state().module; m.avisos = m.avisos || {}; m.avisos[r.id] = { by: A.session.name, t: new Date().toISOString() }; A.save();
          A.addLog({ action: "Borrador de aviso", text: `Borrador de aviso preventivo para ${r.id} (${r.name}) preparado. No enviado por ConfIA.`, alert: top.id, station: top.station });
          A.closeModal(); A.toast("Borrador de aviso guardado"); A.render();
        });
      });
    }));
  };

  V.pozos = function (v) {
    const d = D();
    v.innerHTML = `
      ${modHead(d.co, "Pozos y bofedales", "En el desierto el agua es escasa: se vigila cuánto se extrae y si baja el nivel bajo el humedal.")}
      <div class="sum-grid">
        <section class="card"><div class="card-head"><div><h2>Extracción por pozo</h2><div class="sub">Caudal actual frente al autorizado (cifras ilustrativas).</div></div></div>
          <div class="wells">${d.WELLS.map((w) => { const pct = w.auth ? (w.rate / w.auth) * 100 : 0; const cls = pct >= 98 ? "hi" : pct >= 90 ? "mid" : ""; return `<div class="well"><div class="row between"><strong>${w.name}</strong><span class="muted small">${esc(w.state)}</span></div><div class="meter ${cls}" role="img" aria-label="${w.name}: ${fmt(w.rate, 1)} de ${w.auth} L/s"><i style="width:${Math.min(100, pct)}%"></i></div><div class="row between small"><span>${fmt(w.rate, 1)} L/s</span><span class="muted">autorizado ${w.auth} L/s · ${fmt(pct, 0)}%</span></div></div>`; }).join("")}</div>
          <button class="btn" id="manual">Registrar medición manual</button></section>
        <section class="card"><div class="card-head"><div><h2>Nivel bajo el humedal (PZ-03)</h2><div class="sub">Metros bajo la superficie, 7 días. Más alto = agua más profunda.</div></div><a class="link" href="#/punto/PZ-03">Detalle</a></div><div id="pz3"></div>${A.legend()}</section>
      </div>
      <section class="card"><div class="card-head"><div><h2>Piezómetro de control (PZ-04)</h2><div class="sub">Si el control se mantiene estable mientras PZ-03 baja, el efecto es local.</div></div></div><div id="pz4"></div></section>`;
    const draw = () => { A.chartFor($("#pz3", v), "PZ-03", "nivel", 168, 230); A.chartFor($("#pz4", v), "PZ-04", "nivel", 168, 180); };
    draw(); v._resize = draw;
    $("#manual", v).addEventListener("click", () => A.act.entry());
  };

  V.tranque = function (v) {
    const d = D();
    const total = d.rain.reduce((s, x) => s + x.v, 0);
    const items = ["Muro sin grietas ni filtraciones visibles", "Canal de contorno despejado", "Drenes del muro operando", "Piezómetros del muro leídos", "Vertedero de emergencia sin rebalse"];
    const ck = A.state().module.check || {};
    v.innerHTML = `
      ${modHead(d.co, "Tranque y lluvias", "Lo crítico es el tranque de relaves: después de cada lluvia se revisan los drenes, el sulfato y la turbidez aguas abajo, y se hace la inspección post-lluvia.")}
      <div class="sum-grid">
        <section class="card"><div class="card-head"><div><h2>Lluvia registrada en la faena</h2><div class="sub">${esc(d.co.rainNote || "Pluviómetro de la faena, últimas 72 horas.")} No es un pronóstico.</div></div><div class="big-n">${fmt(total, 0)}<small> mm</small></div></div><div id="rain"></div></section>
        <section class="card"><div class="card-head"><div><h2>Inspección post-lluvia</h2><div class="sub">${ck.t ? `Última: ${esc(ck.by)} · ${A.dt(new Date(ck.t))}` : "Pendiente desde la última lluvia"}</div></div></div>
          <form id="chk" class="checks">${items.map((t, i) => `<label><input type="checkbox" name="c" value="${esc(t)}" ${(ck.items || []).includes(t) ? "checked" : ""}/> ${esc(t)}</label>`).join("")}
          <label class="field">Observaciones<textarea name="obs" placeholder="Ej.: dren 3 con caudal mayor al habitual."></textarea></label>
          <button class="btn btn-primary">Registrar inspección</button></form></section>
      </div>
      <section class="card"><div class="card-head"><div><h2>Sulfato en las piscinas colectoras (VV-02)</h2><div class="sub">Siete días. Un alza sostenida con baja de pH puede ser señal temprana de drenaje ácido.</div></div><a class="link" href="#/punto/VV-02">Detalle</a></div><div id="so4"></div>${A.legend()}</section>`;
    const draw = () => { C.barChart($("#rain", v), { data: d.rain, unit: "mm", dec: 1, label: "Lluvia horaria, últimas 72 horas" }); A.chartFor($("#so4", v), "VV-02", "so4", 168, 220); };
    draw(); v._resize = draw;
    $("#chk", v).addEventListener("submit", (e) => {
      e.preventDefault();
      const sel = $$("input[name=c]:checked", e.target).map((x) => x.value);
      const miss = items.filter((x) => !sel.includes(x));
      A.state().module.check = { by: A.session.name, t: new Date().toISOString(), items: sel }; A.save();
      A.addLog({ action: "Inspección post-lluvia", text: `Inspección registrada. Conforme: ${sel.length}/${items.length}.${miss.length ? " Sin confirmar: " + miss.join("; ") + "." : ""}`, reason: e.target.obs.value.trim(), station: "VV-02" });
      A.toast("Inspección registrada en la bitácora"); A.render();
    });
  };

  V.contingencia = function (v) {
    const d = D(), co = d.co, S = co.sources;
    const facts = [
      ["pH 3,81", "en el río San Francisco, bajo el mínimo de 5,5 para riego (muestras del 26 nov, estudio municipal)", S.cnn],
      ["54,5 veces", "el límite de riego para manganeso en el río San Francisco; cobre 42,1 veces (mismo estudio)", S.cnn],
      ["7,7 veces", "el límite de riego para manganeso en el Mapocho, Camino El Bajo; siete metales sobre la norma", S.cnn],
      ["6 de 8", "plantas de Aguas Cordillera detenidas preventivamente desde el 1 dic; suministro con traspasos desde el Maipo", S.bb1],
      ["≈17 mg/L", "manganeso reportado por Aguas Andinas el 14 dic, frente a 0,74 mg/L antes de la contingencia", S.df14],
      ["7 y 2", "fiscalizaciones en terreno de la SMA y sets de medidas urgentes y transitorias (MUT)", S.bb16]
    ];
    const tl = A.log().filter((e) => e.by === "fuente").reverse();
    const mut = [
      ["Reportes diarios de caudal y caracterización fisicoquímica en la planta de neutralización y en 5 puntos del río San Francisco", "Diario, hasta al menos 7 días después del cese total de descargas", "Puntos SF-1 a SF-5 con frescura de datos visible; borrador de reporte con aprobación", "#/puntos"],
      ["Programa de Vigilancia Operacional del sistema de conducción de flujos (botadero, planta de cátodos, neutralización y yesos)", "3 días hábiles desde la notificación", "Acciones con responsable, plazo y evidencia en la bitácora", "#/bitacora?tab=acciones"],
      ["Plan de Manejo y Control con medidas preventivas ante clima y fallas operacionales", "5 días hábiles desde la notificación", "Umbrales versionados y alertas que no se cierran sin condición verificable", "#/umbrales"]
    ];
    v.innerHTML = `
      <div class="page-top"><div><h1>Contingencia Los Bronces</h1><p class="lead">Lo que se sabe públicamente al ${esc(co.cutoff)}, con su fuente, y cómo ConfIA podría apoyar el seguimiento.</p></div>
        ${A.can("report") ? `<button class="btn btn-primary" id="rptDaily">Preparar borrador de reporte diario</button>` : ""}</div>
      <div class="banner info">${ic("advertencia")}<span>Las cifras de esta página vienen de las noticias y comunicados enlazados. <strong>Las lecturas de los puntos SF-1 a MP-1, las alertas y los usuarios del resto de la app son simulados</strong> a partir de esa cronología; no son mediciones de Anglo American ni de una autoridad. ConfIA no está conectada a la empresa.</span></div>
      <div class="facts-grid">${facts.map(([n, t, src]) => `<div class="fact"><span class="fact-n">${n}</span><p>${esc(t)}</p>${A.srcLink(src)}</div>`).join("")}</div>
      <div class="sum-grid">
        <section class="card"><h2>Cronología pública</h2>
          <ol class="timeline">${tl.map((e) => `<li class="tl"><span class="tl-time">${A.dt(e.t)}</span><div>${esc(e.text)}<div class="small">${A.srcLink(e.src)}</div></div></li>`).join("")}</ol></section>
        <section class="stack">
          <section class="card"><h2>Pendiente al corte</h2><ul class="ticks">
            <li>La SMA anunció una conferencia para hoy, 17 dic, a las 12:30, con los resultados de su investigación. No está incluida aquí.</li>
            <li>El Gobierno anunció que la SMA formulará cargos; si son graves o gravísimos, la ley contempla revocación de la RCA, clausura o multas de hasta 10.000 UTA.</li>
            <li>Los antecedentes fueron enviados al Ministerio Público el 7 dic; los municipios de Lo Barnechea, Vitacura y Las Condes evalúan acciones legales.</li>
            <li>Las plantas de agua potable del Mapocho siguen detenidas hasta que el río recupere su calidad.</li></ul>
            <p class="small">${A.srcLink(S.df14)} · ${A.srcLink(S.tc16)}</p></section>
          <section class="card"><h2>Antecedentes</h2>
            <p>En diciembre de 2024 la SMA ya había formulado cuatro cargos a Los Bronces: drenajes ácidos del depósito de estériles Donoso, restitución de aguas ácidas, infiltraciones en el tranque Las Tórtolas y <strong>no transmitir a tiempo ni completos los datos de vigilancia del agua</strong>.</p><p class="small">${A.srcLink(S.sma24)}</p>
            <p>En septiembre de 2026 comenzó el suministro de agua desalada a Los Bronces (acuerdo de hasta 500 L/s, más del 45 % de sus necesidades), con la meta de dejar de usar agua fresca en 2030.</p><p class="small">${A.srcLink(S.aa928)}</p></section>
        </section>
      </div>
      <section class="card"><h2>Lo que exige la autoridad y cómo lo apoya ConfIA</h2>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Medida urgente y transitoria (SMA)</th><th>Plazo</th><th>Apoyo en ConfIA</th></tr></thead>
        <tbody>${mut.map(([m, p, c, href]) => `<tr><td>${esc(m)}</td><td>${esc(p)}</td><td><a href="${href}">${esc(c)}</a></td></tr>`).join("")}</tbody></table></div>
        <p class="small">${A.srcLink(S.sma7)}</p></section>`;
    $("#rptDaily", v) && $("#rptDaily", v).addEventListener("click", () => A.act.newReport("AL-A11"));
  };

  /* =================== RESPUESTA =================== */
  const AF = (A.AF = { vista: "activas", st: "", param: "", lvl: "", status: "", resp: "", from: "", scroll: 0 });
  V.alertas = function (v, arg, query) {
    const d = D();
    if (Object.keys(query).length) { Object.assign(AF, { vista: "activas", st: "", param: "", lvl: "", status: "", resp: "", from: "" }, query); AF.scroll = 0; history.replaceState(null, "", "#/alertas"); }
    const all = A.alerts();
    const views = {
      activas: { t: "Activas", f: (a) => A.isActive(a) },
      mias: { t: "Asignadas a mí", f: (a) => A.isActive(a) && a.assignee === "yo" },
      seguimiento: { t: "En seguimiento", f: (a) => a.status === "seguimiento" },
      descartadas: { t: "Descartadas", f: (a) => a.status === "descartada" },
      historial: { t: "Historial", f: () => true }
    };
    const filt = (a) => views[AF.vista].f(a) && (!AF.st || a.station === AF.st) && (!AF.param || a.param === AF.param) &&
      (!AF.lvl || (AF.lvl === "inst" ? a.kind === "instrumental" : a.level === AF.lvl)) && (!AF.status || a.status === AF.status) &&
      (!AF.resp || (AF.resp === "sin" ? !a.assignee : a.assignee === AF.resp)) && (!AF.from || a.time >= new Date(AF.from));
    const list = A.sortAlerts(all.filter(filt));
    const opt = (val, cur, text) => `<option value="${val}" ${val === cur ? "selected" : ""}>${esc(text)}</option>`;
    const anyF = AF.st || AF.param || AF.lvl || AF.status || AF.resp || AF.from;
    v.innerHTML = `
      <div class="page-top"><div><h1>Centro de alertas</h1><p class="lead">Bandeja de trabajo: severidad primero, luego cercanía a receptores aguas abajo y antigüedad.</p></div></div>
      <div class="tabs" role="tablist">${Object.entries(views).map(([k, x]) => `<button role="tab" aria-selected="${AF.vista === k}" class="${AF.vista === k ? "on" : ""}" data-v="${k}">${x.t} <span class="tab-n">${all.filter(x.f).length}</span></button>`).join("")}</div>
      <form class="filters" id="filters" aria-label="Filtros de alertas">
        <label>Faena / cuenca<select disabled><option>${esc(d.co.faena)} · ${esc(d.co.cuenca)}</option></select></label>
        <label>Punto<select name="st">${opt("", AF.st, "Todos")}${d.STATIONS.map((s) => opt(s.id, AF.st, s.id + " · " + s.name)).join("")}</select></label>
        <label>Parámetro<select name="param">${opt("", AF.param, "Todos")}${d.PARAMS.map((p) => opt(p.id, AF.param, p.name)).join("")}</select></label>
        <label>Nivel<select name="lvl">${opt("", AF.lvl, "Todos")}${["rojo", "naranja", "amarillo", "verde"].map((l) => opt(l, AF.lvl, A.LV[l].name)).join("")}${opt("inst", AF.lvl, "Instrumental")}</select></label>
        <label>Estado<select name="status">${opt("", AF.status, "Todos")}${Object.entries(A.MG).map(([k, t]) => opt(k, AF.status, t)).join("")}</select></label>
        <label>Responsable<select name="resp">${opt("", AF.resp, "Todos")}${opt("sin", AF.resp, "Sin asignar")}${A.assignable().map((p) => opt(p.id, AF.resp, p.id === "yo" ? p.name + " (tú)" : p.name)).join("")}</select></label>
        <label>Desde<input type="date" name="from" value="${AF.from}"/></label>
        ${anyF ? `<button type="button" class="btn btn-sm" id="clearF">Limpiar filtros</button>` : ""}
      </form>
      <div class="alist big" id="alist">${list.map((a) => alertRow(a)).join("") || A.empty("No hay alertas con estos filtros", AF.vista === "mias" ? "No tienes alertas asignadas. Puedes asignarte una desde su detalle." : "Cambia o limpia los filtros para ver más.", anyF ? `<button class="btn btn-sm" id="clearF2">Limpiar filtros</button>` : "")}</div>`;
    $$("[data-v]", v).forEach((b) => b.addEventListener("click", () => { AF.vista = b.dataset.v; V.alertas(v, null, {}); }));
    $("#filters", v).addEventListener("change", (e) => { if (e.target.name) { AF[e.target.name] = e.target.value; V.alertas(v, null, {}); } });
    const clr = () => { Object.assign(AF, { st: "", param: "", lvl: "", status: "", resp: "", from: "" }); V.alertas(v, null, {}); };
    $("#clearF", v) && $("#clearF", v).addEventListener("click", clr);
    $("#clearF2", v) && $("#clearF2", v).addEventListener("click", clr);
    $$(".arow", v).forEach((r) => r.addEventListener("click", () => { AF.scroll = window.scrollY; }));
    if (AF.scroll) { const y = AF.scroll; requestAnimationFrame(() => window.scrollTo(0, y)); AF.scroll = 0; A.keepScroll = true; }
  };

  V.alerta = function (v, id) {
    const d = D();
    const a = A.alert(id);
    if (!a) { v.innerHTML = A.empty("Alerta no encontrada", `No existe la alerta ${esc(id)} en esta faena.`, `<a class="btn" href="#/alertas">Volver al centro de alertas</a>`); return; }
    const s = A.S(a.station);
    const inst = A.instState(a.station, a.param);
    const l = A.latest(a.station, a.param);
    const ds = A.downstream(a.station);
    const cp = A.nextCheckpoint(a);
    const entries = A.log().filter((e) => e.alert === a.id).reverse();
    const labs = A.labs().filter((x) => x.alert === a.id);
    const acts = A.actions().filter((x) => x.alert === a.id);
    const rpts = A.reports().filter((r) => r.alert === a.id);
    const active = A.isActive(a);
    const envLevel = a.kind === "ambiental" ? a.level : A.stationEnv(a.station);
    const btn = (k, label, cls, cond, why) => {
      if (!A.can(k)) return `<div class="actw"><button class="btn btn-block" disabled aria-describedby="why-${k}">${ic("candado")} ${label}</button><p class="why" id="why-${k}">${esc(A.denyText(k))}</p></div>`;
      if (!cond) return `<div class="actw"><button class="btn btn-block" disabled aria-describedby="why-${k}">${label}</button><p class="why" id="why-${k}">${esc(why)}</p></div>`;
      return `<div class="actw"><button class="btn btn-block ${cls}" data-act="${k}">${label}</button></div>`;
    };
    const ackText = a.ackBy ? `Reconocida por ${a.ackBy}` : "";
    v.innerHTML = `
      <a class="back-link" href="#/alertas">${ic("atras")} Centro de alertas</a>
      <div class="al-head ${a.kind === "instrumental" ? "is-inst" : "bd-" + a.level}">
        <div class="row">${A.alertBadge(a)}<span class="arow-id">${a.id}</span>${A.mgChip(a.status)}</div>
        <h1>${esc(a.title)}</h1>
        <p class="lead">${a.station} · ${esc(s.name)} · ${esc(A.pName(a.param))} · detectada ${A.dt(a.time)} (${A.rel(a.time)}) · ${a.assignee ? "responsable " + esc(A.whoName(a.assignee)) : '<span class="unassigned">Sin asignar</span>'}${ackText ? " · " + esc(ackText) : ""}</p>
      </div>
      <div class="dims">
        <div><span class="k">Severidad ambiental</span>${a.kind === "ambiental" ? A.sevChip(a.level) : envLevel ? A.sevChip(envLevel) + '<span class="muted small">del punto, otros sensores</span>' : '<span class="muted">No evaluable sin datos</span>'}</div>
        <div><span class="k">Estado del instrumento</span>${A.instChip(inst)}</div>
        <div><span class="k">Estado de gestión</span>${A.mgChip(a.status)}</div>
      </div>
      <div class="al-layout">
        <div class="stack">
          <section class="card"><h2 class="sec-n">1. Resumen</h2>
            <p>${esc(a.summary || a.closure || "")}</p>
            <dl class="facts">
              <div><dt>Valor medido</dt><dd>${a.value != null ? A.fmtV(a.param, a.value) : "Sin lectura válida"}</dd></div>
              <div><dt>Umbral preventivo</dt><dd>${A.thrText(A.thrFor(a.station, a.param).thr, a.param)}</dd></div>
              <div><dt>Última lectura</dt><dd>${l && inst !== "mant" ? `${inst === "ok" ? A.fmtV(a.param, l.v) : "—"} · ${A.rel(l.t)}` : "Sin datos"}</dd></div>
              <div><dt>Próximo punto de control</dt><dd>${cp.st ? `${cp.st.id} · llegada estimada ${A.etaText(cp.st.dist)}` : "—"}</dd></div>
            </dl>
            ${a.recommendation ? `<div class="recommend"><strong>Qué revisar.</strong> ${esc(a.recommendation)}</div>` : ""}
            ${a.confidence ? `<p class="small muted">Confianza de la señal: ${esc(a.confidence)}</p>` : ""}
            ${a.closure ? `<div class="note"><strong>Cierre:</strong> ${esc(a.closure)}${a.closedBy ? " — " + esc(a.closedBy) : ""}</div>` : ""}
            <p class="small caution">Una alerta es una señal para revisar. No confirma contaminación ni reemplaza el laboratorio.</p>
          </section>
          <section class="card"><div class="card-head"><div><h2 class="sec-n">2. Evidencia</h2><div class="sub">${esc(A.pName(a.param))} en ${a.station}, últimos ${d.co.evidenceHours ? "30" : "3"} días${d.co.real ? " · serie SIMULADA según la cronología pública" : ""} · ${esc(A.P(a.param).unit || "sin unidad")} · fechas en hora local</div></div></div>
            <div id="evChart"></div>${A.legend()}
            ${inst !== "ok" ? `<p class="small warn-t">${ic(A.INST[inst].icon)} ${inst === "sospechoso" ? "Las últimas lecturas son sospechosas (valor fijo). No las uses para decidir." : "Los tramos sin línea son períodos sin datos."}</p>` : ""}</section>
          <section class="card"><h2 class="sec-n">3. Contexto</h2>
            <div class="ctx-grid"><div class="map-wrap" id="alMap">${A.mapSVG({ selected: a.station, highlight: a.kind === "ambiental" ? a.station : null, layers: { etiquetas: true } })}</div>
            <div><h3>Aguas abajo de ${a.station}</h3>${ds.length ? `<ol class="dslist">${ds.map((p) => `<li class="ds-${p.kind}"><span><strong>${p.id}</strong> ${esc(p.name)}${p.kind === "receptor" ? `<em>${esc(p.use)}</em>` : ""}</span><span class="num">${fmt(p.dist, 1)} km · ${A.etaText(p.dist)}</span></li>`).join("")}</ol><p class="small muted">Rangos estimados con velocidades referenciales; dependen del caudal real.</p>` : `<p class="muted">${s.line === "none" ? "Piezómetro de agua subterránea: no aplica traslado superficial. Receptor asociado: humedal." : "No hay puntos aguas abajo."}</p>`}</div></div></section>
          <section class="card"><div class="card-head"><h2 class="sec-n">4. Actividad</h2><a class="link" href="#/bitacora?alerta=${a.id}">Ver en bitácora</a></div>
            ${labs.length ? `<h3>Muestras de laboratorio</h3><ul class="items">${labs.map((x) => labItem(x)).join("")}</ul>` : ""}
            ${acts.length ? `<h3>Decisiones y acciones</h3><ul class="items">${acts.map((x) => actItem(x)).join("")}</ul>` : ""}
            ${rpts.length ? `<h3>Informes</h3><ul class="items">${rpts.map((r) => `<li><a href="#/reporte/${r.id}">${r.id}</a> ${A.rptChip(r.status)}</li>`).join("")}</ul>` : ""}
            <h3>Línea de tiempo</h3>
            <ol class="timeline">${entries.map((e) => tlItem(e)).join("") || "<li>Sin actividad registrada.</li>"}</ol></section>
        </div>
        <aside class="al-actions card" aria-label="Acciones de la alerta">
          <h2 class="sec-n">5. Acciones</h2>
          ${active ? `
            ${btn("ack", "Reconocer", "btn-primary", a.status === "nueva", "Ya fue reconocida.")}
            ${btn("assign", a.assignee ? "Reasignar" : "Asignar", "", true, "")}
            ${btn("lab", "Solicitar muestra de laboratorio", "", true, "")}
            ${btn("action", "Registrar decisión o acción", "", true, "")}
            ${btn("report", "Preparar borrador de informe", "", true, "")}
            <hr/>
            ${btn("close", "Resolver y cerrar", "", true, "")}
            ${btn("discard", "Descartar", "btn-danger-o", true, "")}
            <p class="why">Reconocer solo indica que alguien la vio. Cerrar exige una condición verificable; descartar exige motivo. Ninguna alerta se borra.</p>`
          : `<p>Esta alerta está <strong>${A.MG[a.status].toLowerCase()}</strong> y queda en el historial.</p>${btn("report", "Preparar borrador de informe", "", true, "")}${btn("entry", "Agregar entrada a la bitácora", "", true, "")}`}
        </aside>
      </div>`;
    const draw = () => A.chartFor($("#evChart", v), a.station, a.param, d.co.evidenceHours || 72, 240);
    draw(); v._resize = draw;
    A.bindMap($("#alMap", v), (sid) => (location.hash = "#/punto/" + sid));
    const map = { ack: () => A.act.ack(a), assign: () => A.act.assign(a), lab: () => A.act.lab(a), action: () => A.act.decision(a), report: () => A.act.newReport(a.id), close: () => A.act.close(a), discard: () => A.act.discard(a), entry: () => A.act.entry() };
    $$("[data-act]", v).forEach((b) => b.addEventListener("click", () => map[b.dataset.act]()));
    bindItems(v);
  };

  function labItem(x) {
    const st = { solicitada: "Solicitada", tomada: "Muestra tomada", resultado: "Resultado recibido" }[x.status];
    const next = x.status === "solicitada" ? "Registrar toma" : x.status === "tomada" ? "Adjuntar resultado" : "";
    return `<li><div><strong>${x.id}</strong> · ${x.station} · ${x.params.map(A.pName).join(", ")} · prioridad ${esc(String(x.priority).toLowerCase())} <span class="mg mg-${x.status === "resultado" ? "resuelta" : "seguimiento"}">${st}</span>
      <div class="muted small">Responsable ${esc(A.whoName(x.owner))} · solicitada ${A.dt(x.t)}${x.instr ? " · " + esc(x.instr) : ""}</div>
      ${x.takenNote ? `<div class="small">Toma: ${esc(x.takenNote)}</div>` : ""}${x.result ? `<div class="small"><strong>Resultado:</strong> ${esc(x.result)}</div>` : ""}${x.files && x.files.length ? `<div class="small muted">${ic("archivo")} ${esc(x.files.join(", "))}</div>` : ""}</div>
      ${next ? `<button class="btn btn-sm" data-lab="${x.id}">${next}</button>` : ""}</li>`;
  }
  function actItem(x) {
    const stt = { pendiente: "Pendiente", completada: "Completada, por verificar", verificada: "Verificada" }[x.status];
    const cls = { pendiente: "nueva", completada: "seguimiento", verificada: "resuelta" }[x.status];
    let b = "";
    if (x.status === "pendiente") b = A.can("complete") ? `<button class="btn btn-sm" data-done="${x.id}">Marcar completada</button>` : "";
    if (x.status === "completada") b = A.can("verify") ? `<button class="btn btn-sm btn-primary" data-ver="${x.id}">Verificar</button>` : `<span class="muted small">${ic("candado")} Verifica Jefe de turno o Responsable</span>`;
    return `<li><div><strong>${x.id}</strong>${x.kind ? " · " + esc(x.kind) : ""} · ${esc(x.text)} <span class="mg mg-${cls}">${stt}</span>
      <div class="muted small">Responsable ${esc(A.whoName(x.owner))}${x.due ? ` · plazo ${A.dt(x.due)}${x.status === "pendiente" && x.due < new Date() ? ' <b class="warn-t">vencido</b>' : ""}` : ""}${x.doneBy ? ` · completada por ${esc(x.doneBy)}` : ""}${x.verBy ? ` · verificada por ${esc(x.verBy)}` : ""}</div>
      ${x.doneNote ? `<div class="small">${esc(x.doneNote)}</div>` : ""}${x.evidence ? `<div class="small muted">${ic("archivo")} ${esc(x.evidence)}</div>` : ""}</div>${b}</li>`;
  }
  function tlItem(e) {
    const role = A.entryRole(e);
    return `<li class="tl"><span class="tl-time">${A.dt(e.t)}</span><div><strong>${esc(e.action)}</strong> · ${esc(A.entryWho(e))}${role ? ` <span class="muted">(${CF.ROLES[role].name})</span>` : ""}<div>${esc(e.text)}</div>${e.reason ? `<div class="small muted">Motivo: ${esc(e.reason)}</div>` : ""}${e.evidence && e.evidence.length ? `<div class="small muted">${ic("archivo")} ${esc(e.evidence.join(", "))}</div>` : ""}${e.src ? `<div class="small">${A.srcLink(e.src)}</div>` : ""}</div></li>`;
  }
  function bindItems(v) {
    $$("[data-lab]", v).forEach((b) => b.addEventListener("click", () => { if (!A.can("lab") && !A.can("complete")) return; A.act.labStep(A.labs().find((x) => x.id === b.dataset.lab)); }));
    $$("[data-done]", v).forEach((b) => b.addEventListener("click", () => A.act.complete(A.actions().find((x) => x.id === b.dataset.done))));
    $$("[data-ver]", v).forEach((b) => b.addEventListener("click", () => A.act.verify(A.actions().find((x) => x.id === b.dataset.ver))));
  }

  const BF = (A.BF = { tab: "registro", from: "", to: "", st: "", alerta: "", autor: "" });
  V.bitacora = function (v, arg, query) {
    const d = D();
    if (Object.keys(query).length) { Object.assign(BF, { tab: "registro", from: "", to: "", st: "", alerta: "", autor: "" }, query); history.replaceState(null, "", "#/bitacora"); }
    const log = A.log();
    const corrected = {};
    log.forEach((e) => e.corrects && (corrected[e.corrects] = e.id));
    const authors = [...new Set(log.map((e) => e.by))];
    const list = log.filter((e) => (!BF.from || e.t >= new Date(BF.from)) && (!BF.to || e.t <= new Date(BF.to + "T23:59:59")) && (!BF.st || e.station === BF.st) && (!BF.alerta || e.alert === BF.alerta) && (!BF.autor || e.by === BF.autor)).reverse();
    const acts = A.actions().filter((x) => x.status !== "verificada");
    const labs = A.labs();
    const opt = (val, cur, text) => `<option value="${val}" ${val === cur ? "selected" : ""}>${esc(text)}</option>`;
    v.innerHTML = `
      <div class="page-top"><div><h1>Bitácora</h1><p class="lead">Registro cronológico de todo lo que se hizo. Las entradas no se editan ni se borran: una corrección es una entrada nueva vinculada.</p></div>
        <div class="row"><button class="btn" id="csv">Exportar CSV</button><button class="btn btn-primary" id="newE">Nueva entrada</button></div></div>
      <div class="tabs" role="tablist">${[["registro", "Registro", log.length], ["acciones", "Acciones abiertas", acts.length], ["muestras", "Muestras de laboratorio", labs.length]].map(([k, t, n]) => `<button role="tab" aria-selected="${BF.tab === k}" class="${BF.tab === k ? "on" : ""}" data-t="${k}">${t} <span class="tab-n">${n}</span></button>`).join("")}</div>
      ${BF.tab === "registro" ? `
      <form class="filters" id="bf">
        <label>Desde<input type="date" name="from" value="${BF.from}"/></label><label>Hasta<input type="date" name="to" value="${BF.to}"/></label>
        <label>Punto<select name="st">${opt("", BF.st, "Todos")}${d.STATIONS.map((s) => opt(s.id, BF.st, s.id)).join("")}</select></label>
        <label>Alerta<select name="alerta">${opt("", BF.alerta, "Todas")}${A.alerts().map((a) => opt(a.id, BF.alerta, a.id)).join("")}</select></label>
        <label>Autor<select name="autor">${opt("", BF.autor, "Todos")}${authors.map((x) => opt(x, BF.autor, x === "yo" ? A.session.name + " (tú)" : A.who(x).name)).join("")}</select></label>
      </form>
      <section class="card"><div class="table-wrap"><table class="tbl log">
        <thead><tr><th>N.º</th><th>Fecha y hora</th><th>Usuario y rol</th><th>Acción o decisión</th><th>Referencias</th><th>Huella</th><th></th></tr></thead>
        <tbody>${list.map((e) => { const role = A.entryRole(e); return `<tr><td class="mono">${e.id}</td><td class="nowrap">${A.dt(e.t)}</td><td>${esc(A.entryWho(e))}${role ? `<div class="muted small">${CF.ROLES[role].name}</div>` : ""}</td>
          <td><strong>${esc(e.action)}</strong><div>${esc(e.text)}</div>${e.reason ? `<div class="small muted">Motivo: ${esc(e.reason)}</div>` : ""}${e.evidence && e.evidence.length ? `<div class="small muted">${ic("archivo")} ${esc(e.evidence.join(", "))}</div>` : ""}${corrected[e.id] ? `<div class="small warn-t">Corregida por ${corrected[e.id]}</div>` : ""}${e.src ? `<div class="small">${A.srcLink(e.src)}</div>` : ""}</td>
          <td class="small">${e.alert ? `<a href="#/alerta/${e.alert}">${e.alert}</a>` : ""}${e.station ? `<div><a href="#/punto/${e.station}">${e.station}</a></div>` : ""}${e.corrects ? `<div>Corrige ${e.corrects}</div>` : ""}</td>
          <td class="mono small" title="Huella encadenada ilustrativa">${e.hash.slice(0, 8)}</td>
          <td class="nowrap">${e.by !== "sistema" && e.by !== "fuente" ? `<button class="btn btn-sm" data-cor="${e.id}">Corregir</button>` : ""}${e.alert && A.can("report") ? ` <button class="btn btn-sm" data-rpt="${e.alert}">Informe</button>` : ""}</td></tr>`; }).join("") || `<tr><td colspan="7">${A.empty("Sin entradas con estos filtros", "Cambia las fechas o filtros.")}</td></tr>`}</tbody></table></div>
        <p class="small muted">La huella encadena cada entrada con la anterior para mostrar que no se alteraron. Es ilustrativa: en producción se usaría un registro inalterable real.</p></section>` : ""}
      ${BF.tab === "acciones" ? `<section class="card">${acts.length ? `<ul class="items">${acts.map((x) => actItem(x).replace("<li>", `<li><a class="small" href="#/alerta/${x.alert}">${x.alert}</a> `)).join("")}</ul>` : A.empty("Sin acciones abiertas", "Todas las acciones están verificadas.")}</section>` : ""}
      ${BF.tab === "muestras" ? `<section class="card">${labs.length ? `<ul class="items">${labs.map((x) => labItem(x).replace("<li>", `<li><a class="small" href="#/alerta/${x.alert}">${x.alert}</a> `)).join("")}</ul>` : A.empty("Sin muestras registradas", "Las muestras se solicitan desde el detalle de una alerta.")}</section>` : ""}`;
    $$("[data-t]", v).forEach((b) => b.addEventListener("click", () => { BF.tab = b.dataset.t; V.bitacora(v, null, {}); }));
    $("#bf", v) && $("#bf", v).addEventListener("change", (e) => { BF[e.target.name] = e.target.value; V.bitacora(v, null, {}); });
    $("#newE", v).addEventListener("click", () => A.act.entry());
    $$("[data-cor]", v).forEach((b) => b.addEventListener("click", () => { const e = log.find((x) => x.id === b.dataset.cor); A.act.entry({ corrects: e.id, alert: e.alert, station: e.station }); }));
    $$("[data-rpt]", v).forEach((b) => b.addEventListener("click", () => A.act.newReport(b.dataset.rpt)));
    $("#csv", v).addEventListener("click", () => {
      const rows = [["N", "Fecha", "Usuario", "Rol", "Acción", "Detalle", "Motivo", "Evidencia", "Alerta", "Punto", "Corrige", "Huella"]].concat(list.map((e) => [e.id, e.t.toISOString(), A.entryWho(e), A.entryRole(e) ? CF.ROLES[A.entryRole(e)].name : "", e.action, e.text, e.reason || "", (e.evidence || []).join(" | "), e.alert || "", e.station || "", e.corrects || "", e.hash]));
      A.download(`bitacora-${d.co.id}-demo.csv`, rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n"), "text/csv");
    });
    bindItems(v);
  };

  /* =================== CUMPLIMIENTO =================== */
  V.reportes = function (v) {
    const list = A.reports().sort((a, b) => b.t - a.t);
    const act = A.alerts();
    v.innerHTML = `
      <div class="page-top"><div><h1>Reportes</h1><p class="lead">Los informes nacen como borrador desde una alerta o la bitácora, quedan vinculados a sus datos y evidencia, y solo el Responsable ambiental los aprueba.</p></div>
      ${A.can("report") ? `<button class="btn btn-primary" id="newR">Nuevo borrador desde una alerta</button>` : ""}</div>
      ${A.can("report") ? "" : A.locked("report")}
      <div class="steps-legend">${["borrador", "pendiente", "aprobado", "exportado"].map((s) => A.rptChip(s)).join(`<span class="arrow">${ic("flecha")}</span>`)}</div>
      <section class="card"><div class="table-wrap"><table class="tbl"><thead><tr><th>Informe</th><th>Estado</th><th>Origen</th><th>Preparado por</th><th>Fecha</th><th>Aprobado por</th></tr></thead>
      <tbody>${list.map((r) => `<tr><td><a href="#/reporte/${r.id}"><strong>${r.id}</strong></a><div>${esc(r.title)}</div></td><td>${A.rptChip(r.status)}</td><td>${r.alert ? `<a href="#/alerta/${r.alert}">${r.alert}</a>` : "Periódico"}</td><td>${esc(r.byName || A.whoName(r.by))}</td><td class="nowrap">${A.dmy(r.t)}</td><td>${r.approvedByName || (r.approvedBy ? A.whoName(r.approvedBy) : "—")}</td></tr>`).join("")}</tbody></table></div></section>`;
    $("#newR", v) && $("#newR", v).addEventListener("click", () => {
      A.openModal("Nuevo borrador de informe", `<form id="f" class="form-grid"><label class="field full">Alerta de origen<select name="a">${act.map((a) => `<option value="${a.id}">${a.id} · ${esc(a.title)} (${A.MG[a.status]})</option>`).join("")}</select></label><p class="full muted small">El borrador incluye el resumen, valores, umbral, acciones, muestras y las entradas de bitácora de la alerta.</p><div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn btn-primary">Crear borrador</button></div></form>`, (r) => {
        $("#f", r).addEventListener("submit", (e) => { e.preventDefault(); const id = e.target.a.value; A.closeModal(); A.act.newReport(id); });
      });
    });
  };

  V.reporte = function (v, id) {
    const d = D();
    const r = A.reports().find((x) => x.id === id);
    if (!r) { v.innerHTML = A.empty("Informe no encontrado", "Puede que pertenezca a otra empresa.", `<a class="btn" href="#/reportes">Volver a reportes</a>`); return; }
    const draft = r.status === "borrador" || r.status === "pendiente";
    const sn = r.snap;
    const log = A.log();
    const steps = ["borrador", "pendiente", "aprobado", "exportado"];
    const idx = steps.indexOf(r.status);
    v.innerHTML = `
      <a class="back-link" href="#/reportes">${ic("atras")} Reportes</a>
      ${draft ? `<div class="draft-band" role="status">BORRADOR — PENDIENTE DE APROBACIÓN</div>` : ""}
      <div class="rpt-layout">
        <article class="card rpt-doc ${draft ? "is-draft" : ""}">
          <header><img src="img/logo-confia.svg" alt="ConfIA" class="rpt-logo"/><div><h1>${esc(r.title)}</h1><p class="muted">${r.id} · ${esc(d.co.name)} · ${esc(d.co.faena)} · cuenca ${esc(d.co.cuenca)}</p></div></header>
          ${sn ? `
            <h2>Resumen</h2><p>${esc(sn.summary)}</p>
            <table class="mini"><tbody>
              <tr><td>Punto</td><td>${esc(sn.station)}</td></tr><tr><td>Parámetro</td><td>${esc(sn.param)}</td></tr>
              <tr><td>Valor que generó la alerta</td><td>${esc(sn.value)}</td></tr><tr><td>Umbral preventivo vigente</td><td>${esc(sn.threshold)}</td></tr>
              <tr><td>Última lectura al preparar</td><td>${esc(sn.last)}</td></tr><tr><td>Detección</td><td>${A.dt(new Date(sn.detected))}</td></tr>
              <tr><td>Estado de gestión al preparar</td><td>${esc(sn.status)} · ${esc(sn.assignee)}</td></tr></tbody></table>
            <h2>Acciones y decisiones</h2>${sn.actions.length ? `<ul>${sn.actions.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "<p class='muted'>Sin acciones registradas al preparar.</p>"}
            <h2>Muestras de laboratorio</h2>${sn.labs.length ? `<ul>${sn.labs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "<p class='muted'>Sin muestras registradas al preparar.</p>"}
            <h2>Trazabilidad (entradas de bitácora)</h2>
            <ol class="timeline">${sn.entries.map((eid) => log.find((e) => e.id === eid)).filter(Boolean).map((e) => tlItem(e)).join("")}</ol>
            <p class="small muted">Datos de origen: series de ${esc(sn.station)} y bitácora de la alerta <a href="#/alerta/${r.alert}">${r.alert}</a>. Los datos son simulados de demostración.</p>`
          : `<p>Informe periódico de demostración. Contiene el resumen mensual de monitoreo, alertas del período y acciones verificadas.</p><p class="muted small">Contenido de ejemplo: en esta demo no se generó el documento completo.</p>`}
          <footer class="rpt-foot">ConfIA apoya decisiones humanas: no reemplaza análisis de laboratorio ni el criterio de especialistas. ${r.status === "aprobado" || r.status === "exportado" ? `Aprobado por ${esc(r.approvedByName || A.whoName(r.approvedBy))}${r.approvedAt ? " el " + A.dt(r.approvedAt) : ""}.` : "Documento no aprobado."}</footer>
        </article>
        <aside class="stack">
          <section class="card"><h2>Estado</h2><ol class="rsteps">${steps.map((s, i) => `<li class="${i < idx ? "done" : i === idx ? "cur" : ""}">${A.RPT[s]}</li>`).join("")}</ol>
            <div class="stack-sm">
              ${r.status === "borrador" ? (A.can("report") ? `<button class="btn btn-primary btn-block" data-r="send">Enviar a aprobación</button>` : A.locked("report")) : ""}
              ${r.status === "pendiente" ? (A.can("approve") ? `<button class="btn btn-primary btn-block" data-r="approve">Aprobar informe</button><button class="btn btn-block" data-r="back">Devolver a borrador</button>` : A.locked("approve")) : ""}
              ${r.status === "aprobado" || r.status === "exportado" ? `<button class="btn btn-primary btn-block" data-r="pdf">Exportar PDF (imprimir)</button><button class="btn btn-block" data-r="txt">Descargar texto</button>` : `<button class="btn btn-block" data-r="txt">Descargar borrador en texto</button>`}
            </div>
            <p class="why">ConfIA no envía informes a la autoridad: no existe esa integración. El envío se hace por los canales oficiales.</p></section>
          <section class="card"><h2>Historial</h2><ul class="plain">${(r.history || [{ t: r.t, by: r.byName || A.whoName(r.by), action: "Creado" }]).map((h) => `<li><span><strong>${esc(h.action)}</strong> · ${esc(h.by)}</span><span class="muted small">${A.dt(new Date(h.t))}${h.note ? " · " + esc(h.note) : ""}</span></li>`).join("")}</ul></section>
        </aside>
      </div>`;
    const txt = () => `${draft ? "BORRADOR — PENDIENTE DE APROBACIÓN\n\n" : ""}${r.title}\n${r.id} · ${d.co.name} · ${d.co.faena}\nEstado: ${A.RPT[r.status]}\n\n${sn ? `Resumen: ${sn.summary}\nPunto: ${sn.station}\nParámetro: ${sn.param}\nValor: ${sn.value}\nUmbral: ${sn.threshold}\n\nAcciones:\n${sn.actions.join("\n") || "—"}\n\nMuestras:\n${sn.labs.join("\n") || "—"}\n\nBitácora: ${sn.entries.join(", ")}` : "Informe periódico de demostración."}\n\nDatos simulados de demostración.`;
    const act = {
      send: () => { A.rptStep(r, "pendiente", "Enviado a aprobación"); A.toast("Informe enviado a aprobación"); A.render(); },
      approve: () => A.openModal("Aprobar informe", `<p>Al aprobar, el informe deja de ser borrador y queda listo para exportar. Tu aprobación queda en la bitácora.</p><div class="row end"><button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="ok">Aprobar</button></div>`, (m) => $("#ok", m).addEventListener("click", () => { A.rptStep(r, "aprobado", "Aprobado"); A.closeModal(); A.toast("Informe aprobado"); A.render(); })),
      back: () => A.openModal("Devolver a borrador", `<form id="f" class="form-grid"><label class="field full">Qué debe corregirse<textarea name="n"></textarea><span class="err" data-err="n"></span></label><div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn btn-primary">Devolver</button></div></form>`, (m) => $("#f", m).addEventListener("submit", (e) => { e.preventDefault(); if (!e.target.n.value.trim()) { $("[data-err=n]", m).textContent = "Indica qué corregir."; return; } A.rptStep(r, "borrador", "Devuelto a borrador", e.target.n.value.trim()); A.closeModal(); A.toast("Informe devuelto a borrador"); A.render(); })),
      pdf: () => { document.body.classList.add("print-report"); window.print(); document.body.classList.remove("print-report"); if (r.status === "aprobado") { A.rptStep(r, "exportado", "Exportado a PDF"); A.render(); } },
      txt: () => A.download(`${r.id}${draft ? "-BORRADOR" : ""}.txt`, txt())
    };
    $$("[data-r]", v).forEach((b) => b.addEventListener("click", () => act[b.dataset.r]()));
  };

  V.aprobaciones = function (v) {
    const pend = A.reports().filter((r) => r.status === "pendiente");
    const done = A.reports().filter((r) => r.status === "aprobado" || r.status === "exportado");
    v.innerHTML = `
      <div class="page-top"><div><h1>Aprobaciones</h1><p class="lead">Solo el rol Responsable ambiental puede aprobar informes.</p></div></div>
      ${A.can("approve") ? "" : A.locked("approve")}
      <section class="card"><h2>Pendientes de aprobación</h2>${pend.length ? `<ul class="items">${pend.map((r) => `<li><div><a href="#/reporte/${r.id}"><strong>${r.id}</strong></a> · ${esc(r.title)}<div class="muted small">Preparado por ${esc(r.byName || A.whoName(r.by))} · ${A.dt(r.t)}</div></div><a class="btn btn-sm ${A.can("approve") ? "btn-primary" : ""}" href="#/reporte/${r.id}">${A.can("approve") ? "Revisar y aprobar" : "Ver"}</a></li>`).join("")}</ul>` : A.empty("No hay informes pendientes", "Los borradores enviados a aprobación aparecerán aquí.")}</section>
      <section class="card"><h2>Aprobados recientemente</h2>${done.length ? `<ul class="items">${done.map((r) => `<li><div><a href="#/reporte/${r.id}"><strong>${r.id}</strong></a> · ${esc(r.title)}</div>${A.rptChip(r.status)}</li>`).join("")}</ul>` : "<p class='muted'>Sin informes aprobados.</p>"}</section>`;
  };

  /* =================== ADMINISTRACIÓN =================== */
  V.umbrales = function (v) {
    const d = D();
    const vers = A.thrVersions();
    v.innerHTML = `
      <div class="page-top"><div><h1>Umbrales</h1><p class="lead">Niveles de advertencia y umbral preventivo por punto y parámetro. Cada cambio crea una versión nueva con autor, fecha y motivo; la configuración anterior no se sobrescribe.</p></div></div>
      ${A.can("threshold") ? "" : A.locked("threshold")}
      <p class="note">Valores ilustrativos de demostración, no límites normativos validados.</p>
      <section class="card"><div class="table-wrap"><table class="tbl"><thead><tr><th>Punto</th><th>Parámetro</th><th>Advertencia</th><th>Umbral preventivo</th><th>Versión</th><th></th></tr></thead>
      <tbody>${d.STATIONS.map((s) => s.params.map((p) => { const t = A.thrFor(s.id, p); const ver = vers.find((x) => x.param === p && (x.st === s.id || x.st === "*")); return `<tr><td><strong>${s.id}</strong> ${esc(s.name)}</td><td>${esc(A.pName(p))}</td><td>${A.thrText(t.warn, p)}</td><td>${A.thrText(t.thr, p)}</td><td>${ver ? `v${ver.v} · ${A.dmy(ver.t)}` : "v1 · inicial"}</td><td>${A.can("threshold") ? `<button class="btn btn-sm" data-th="${s.id}|${p}">Cambiar</button>` : ""}</td></tr>`; }).join("")).join("")}</tbody></table></div></section>
      <section class="card"><h2>Historial de versiones</h2><div class="table-wrap"><table class="tbl"><thead><tr><th>Fecha</th><th>Alcance</th><th>Parámetro</th><th>Versión</th><th>Nuevo valor</th><th>Quién</th><th>Motivo</th></tr></thead>
      <tbody>${vers.map((x) => `<tr><td class="nowrap">${A.dt(x.t)}</td><td>${x.st === "*" ? "Todos los puntos" : x.st}</td><td>${esc(A.pName(x.param))}</td><td>v${x.v}</td><td>${esc(x.value)}</td><td>${esc(x.byName || A.whoName(x.by))}</td><td>${esc(x.reason)}</td></tr>`).join("")}</tbody></table></div></section>`;
    $$("[data-th]", v).forEach((b) => b.addEventListener("click", () => {
      const [st, p] = b.dataset.th.split("|");
      const t = A.thrFor(st, p), P = A.P(p);
      const num = (n, val) => `<input type="number" step="any" name="${n}" value="${val != null ? val : ""}"/>`;
      A.openModal(`Cambiar umbral · ${A.pName(p)}`, `<form id="f" class="form-grid">
        <label class="field full">Aplicar a<select name="scope"><option value="${st}">Solo ${st} · ${esc(A.S(st).name)}</option><option value="*">Todos los puntos</option></select></label>
        <label class="field">Advertencia mínima ${esc(P.unit)}${num("wmin", t.warn.min)}</label><label class="field">Advertencia máxima ${esc(P.unit)}${num("wmax", t.warn.max)}</label>
        <label class="field">Umbral mínimo ${esc(P.unit)}${num("tmin", t.thr.min)}</label><label class="field">Umbral máximo ${esc(P.unit)}${num("tmax", t.thr.max)}</label>
        <label class="field full">Motivo del cambio<textarea name="why" placeholder="Ej.: actualización de línea base estacional aprobada en comité."></textarea><span class="err" data-err="why"></span></label>
        <p class="full muted small">Actual: advertencia ${A.thrText(t.warn, p)}, umbral ${A.thrText(t.thr, p)}. La versión anterior queda en el historial.</p>
        <div class="full row end"><button type="button" class="btn" data-close>Cancelar</button><button class="btn btn-primary">Guardar nueva versión</button></div></form>`, (m) => {
        $("#f", m).addEventListener("submit", (e) => {
          e.preventDefault();
          const f = e.target;
          if (!f.why.value.trim()) { $("[data-err=why]", m).textContent = "El motivo es obligatorio."; return; }
          const n = (x) => (x.value === "" ? undefined : +x.value);
          const nw = { warn: { min: n(f.wmin), max: n(f.wmax) }, thr: { min: n(f.tmin), max: n(f.tmax) } };
          const key = f.scope.value + "|" + p;
          A.state().thr[key] = nw;
          const prevV = Math.max(1, ...vers.filter((x) => x.param === p && x.st === f.scope.value).map((x) => x.v));
          const text = `advertencia ${A.thrText(nw.warn, p)}, umbral ${A.thrText(nw.thr, p)}`;
          A.state().thrVersions.push({ st: f.scope.value, param: p, v: prevV + 1, value: text, t: new Date(), by: "yo", byName: A.session.name, reason: f.why.value.trim() });
          A.save();
          A.addLog({ action: "Umbral modificado", text: `${A.pName(p)} en ${f.scope.value === "*" ? "todos los puntos" : f.scope.value}: antes advertencia ${A.thrText(t.warn, p)}, umbral ${A.thrText(t.thr, p)}; ahora ${text} (versión ${prevV + 1}).`, reason: f.why.value.trim(), station: f.scope.value === "*" ? null : f.scope.value });
          A.closeModal(); A.toast("Nueva versión de umbral guardada"); A.render();
        });
      });
    }));
  };

  V.usuarios = function (v) {
    const d = D();
    const me = A.me();
    v.innerHTML = `
      <div class="page-top"><div><h1>Usuarios y roles</h1><p class="lead">Tres roles con permisos diferenciados. Si una acción no está disponible para tu rol, la app lo explica junto al botón.</p></div></div>
      <div class="sum-grid">
        <section class="card"><h2>Personas de ${esc(d.co.faena)}</h2><div class="table-wrap"><table class="tbl"><thead><tr><th>Nombre</th><th>Cargo</th><th>Rol</th></tr></thead><tbody>
          <tr class="me"><td><strong>${esc(me.name)}</strong> (tú)</td><td>Usuario de demostración</td><td>${CF.ROLES[me.role].name}</td></tr>
          ${d.PEOPLE.map((p) => `<tr><td>${esc(p.name)}</td><td>${esc(p.title)}</td><td>${CF.ROLES[p.role].name}</td></tr>`).join("")}
          ${d.TEAMS.map((t) => `<tr><td>${esc(t.name)}</td><td>Equipo</td><td class="muted">Recibe asignaciones</td></tr>`).join("")}</tbody></table></div>
          <p class="small muted">Usuarios de demostración, no son personas reales.</p></section>
        <section class="card"><h2>Probar otro rol</h2><p>Solo para la demo: cambia tu rol para ver cómo cambian los permisos.</p>
          <div class="roles">${Object.entries(CF.ROLES).map(([k, r]) => `<label class="role-opt"><input type="radio" name="r" value="${k}" ${k === me.role ? "checked" : ""}/><span><strong>${r.name}</strong><small>${r.desc}</small></span></label>`).join("")}</div>
          <hr/><p class="small muted">Los datos que registras en la demo se guardan solo en este navegador.</p><button class="btn btn-danger-o" id="reset">Reiniciar datos de esta empresa</button></section>
      </div>
      <section class="card"><h2>Permisos por rol</h2><div class="table-wrap"><table class="tbl perm"><thead><tr><th>Permiso</th>${Object.values(CF.ROLES).map((r) => `<th class="c">${r.name}</th>`).join("")}</tr></thead>
        <tbody><tr><td>Ver resumen, mapa, puntos, alertas, bitácora y reportes</td>${Object.keys(CF.ROLES).map(() => `<td class="c yes">${ic("ok")}<span class="sr">Sí</span></td>`).join("")}</tr>
        ${Object.entries(A.PERM_LABEL).map(([k, t]) => `<tr><td>${esc(t)}</td>${Object.keys(CF.ROLES).map((r) => A.PERM[k].includes(r) ? `<td class="c yes">${ic("ok")}<span class="sr">Sí</span></td>` : `<td class="c no">${ic("candado")}<span class="sr">No</span></td>`).join("")}</tr>`).join("")}</tbody></table></div></section>`;
    $$("input[name=r]", v).forEach((r) => r.addEventListener("change", () => {
      A.session.role = r.value; A.saveSession();
      A.addLog({ action: "Cambio de rol (demo)", text: `${A.session.name} cambió su rol de demostración a ${CF.ROLES[r.value].name}.` });
      A.toast("Ahora usas el rol " + CF.ROLES[r.value].name); A.render();
    }));
    $("#reset", v).addEventListener("click", () => A.openModal("Reiniciar datos de esta empresa", `<p>Se borrarán de este navegador las acciones, entradas e informes que registraste en ${esc(d.co.name)}. Los datos de ejemplo vuelven a su estado inicial.</p><div class="row end"><button class="btn" data-close>Cancelar</button><button class="btn btn-danger" id="ok">Reiniciar</button></div>`, (m) => $("#ok", m).addEventListener("click", () => { A.resetDemo(); A.closeModal(); A.toast("Demo reiniciada"); location.hash = "#/resumen"; A.render(); }), { danger: true }));
  };
})();
