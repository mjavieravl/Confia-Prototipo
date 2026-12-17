/* ConfIA · estructura, navegación y app instalable */
(function () {
  "use strict";
  const A = window.App, CF = window.CONFIA, C = window.Charts;
  const { $, $$, esc, ic } = A;
  const V = A.views;

  const PUBLIC = ["inicio", "empresa", "login"];
  const ALIAS = { propuesta: "inicio", dashboard: "resumen", hoy: "resumen", analisis: "puntos", cumplimiento: "reportes", configuracion: "umbrales" };
  const TITLES = { inicio: "Inicio", empresa: "Elegir empresa", login: "Iniciar sesión", resumen: "Resumen operativo", mapa: "Mapa de cuenca", puntos: "Puntos de monitoreo", punto: "Detalle del punto", instrumentos: "Estado de instrumentos", alertas: "Centro de alertas", alerta: "Alerta", bitacora: "Bitácora", reportes: "Reportes", reporte: "Informe", aprobaciones: "Aprobaciones", umbrales: "Umbrales", usuarios: "Usuarios y roles", captaciones: "Captaciones aguas abajo", pozos: "Pozos y bofedales", tranque: "Tranque y lluvias", contingencia: "Contingencia Los Bronces" };
  const PARENT = { punto: "puntos", alerta: "alertas", reporte: "reportes" };

  function navHTML() {
    const D = A.D(), co = D.co;
    const act = A.alerts().filter(A.isActive).length;
    const pend = A.reports().filter((r) => r.status === "pendiente").length;
    const groups = [
      ["Operación", [["resumen", "Resumen operativo", "Resumen", "resumen"], ["mapa", "Mapa de cuenca", "Mapa", "mapa"], ["puntos", "Puntos de monitoreo", "Puntos", "puntos"], ["instrumentos", "Estado de instrumentos", "Equipos", "instrumentos"], [co.module.route, co.module.name, co.module.name.split(" ")[0], "gota"]]],
      ["Respuesta", [["alertas", "Centro de alertas", "Alertas", "alertas", act], ["bitacora", "Bitácora", "Bitácora", "bitacora"]]],
      ["Cumplimiento", [["reportes", "Reportes", "Reportes", "reportes"], ["aprobaciones", "Aprobaciones", "Aprobar", "aprobaciones", pend]]],
      ["Administración", [["umbrales", "Umbrales", "Umbrales", "umbrales"], ["usuarios", "Usuarios y roles", "Roles", "usuarios"]]]
    ];
    return groups.map(([g, items]) => `<div class="nav-group"><p class="nav-g">${g}</p>${items.map(([r, t, short, icon, badge]) => `<a href="#/${r}" data-route="${r}" title="${esc(t)}">${ic(icon)}<span class="nav-t">${esc(t)}</span><span class="nav-s" aria-hidden="true">${esc(short)}</span>${badge ? `<b class="nav-badge" aria-label="${badge} pendientes">${badge}</b>` : ""}</a>`).join("")}</div>`).join("");
  }

  function shellChrome(route) {
    const D = A.D(), co = D.co, s = A.session;
    $("#nav").innerHTML = navHTML();
    const cur = PARENT[route] || route;
    $$("#nav a").forEach((a) => { const on = a.dataset.route === cur; a.classList.toggle("active", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    $("#sideCo").innerHTML = `<strong>${esc(co.name)}</strong><span>${esc(co.faena)}</span>`;
    const fr = A.freshness();
    const initials = s.name.split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase();
    $("#ctx").innerHTML = `
      <button class="ctx-menu" id="menuBtn" aria-label="Abrir menú" aria-controls="side">${ic("menu")}</button>
      <div class="ctx-item"><span class="k">Faena</span><span class="v">${esc(co.faena)}</span></div>
      <div class="ctx-item hide-sm"><span class="k">Cuenca</span><span class="v">${esc(co.cuenca)}</span></div>
      <div class="ctx-item ctx-fresh ${fr.delayed ? "bad" : fr.late.length ? "warn" : ""}"><span class="k">Datos</span><span class="v">${ic("reloj")} ${fr.newest ? A.hhmm(fr.newest) + " · " + A.rel(fr.newest) : "sin datos"}${fr.late.length ? ` <a href="#/instrumentos?estado=problema" class="late">${fr.late.length} con demora</a>` : ""}</span></div>
      ${co.real ? `<a class="ctx-real" href="#/${co.module.route}">Contexto público real · lecturas simuladas</a>` : ""}
      <div class="ctx-user"><span class="avatar" aria-hidden="true">${esc(initials)}</span><span><span class="v">${esc(s.name)}</span><span class="role-chip">${CF.ROLES[s.role].name}</span></span></div>`;
    $("#menuBtn").addEventListener("click", (e) => { e.stopPropagation(); document.body.classList.toggle("nav-open"); });
  }

  let current = null;
  A.render = function () {
    const raw = location.hash.replace(/^#\/?/, "") || (A.session ? "resumen" : "inicio");
    const [pathPart, qs] = raw.split("?");
    let [route, arg] = pathPart.split("/");
    route = ALIAS[route] || route;
    const query = Object.fromEntries(new URLSearchParams(qs || ""));
    const isPublic = PUBLIC.includes(route);
    if (!isPublic && !A.session) { location.replace("#/empresa"); return; }
    if (!V[route]) route = A.session ? "resumen" : "inicio";
    if (A.session && !A.D()) A.load(A.session.co);
    if (A.session && ["captaciones", "pozos", "tranque", "contingencia"].includes(route) && A.D().co.module.route !== route) route = A.D().co.module.route;
    const v = $("#view");
    const same = current === route + "/" + (arg || "");
    current = route + "/" + (arg || "");
    v._resize = null;
    C.hideTip();
    document.body.classList.toggle("is-public", isPublic);
    document.body.classList.toggle("on-cover", route === "inicio");
    document.body.classList.remove("nav-open");
    if (!isPublic) shellChrome(route);
    A.keepScroll = false;
    try { V[route](v, arg ? decodeURIComponent(arg) : null, query); }
    catch (err) { console.error(err); v.innerHTML = A.empty("No se pudo mostrar esta pantalla", "Ocurrió un error al cargar los datos de la demo. Vuelve al resumen o reinicia los datos de esta empresa en Usuarios y roles.", `<a class="btn" href="#/resumen">Ir al resumen</a>`); }
    document.title = `${(!isPublic && A.D() && A.D().co.module.route === route ? A.D().co.module.name : TITLES[route]) || "ConfIA"} · ConfIA (demo)`;
    if (!same && !A.keepScroll) window.scrollTo(0, 0);
  };

  /* salir y cambiar empresa */
  $("#logoutBtn").addEventListener("click", () => {
    if (A.D()) A.addLog({ action: "Cierre de sesión", text: `${A.session.name} cerró sesión.` });
    A.session = null; A.saveSession();
    location.hash = "#/empresa";
  });
  window.addEventListener("hashchange", A.render);
  document.addEventListener("click", (e) => { if (document.body.classList.contains("nav-open") && !e.target.closest("#side") && !e.target.closest("#menuBtn")) document.body.classList.remove("nav-open"); });
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal" || e.target.closest("[data-close]")) A.closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!$("#modal").hidden) A.closeModal(); document.body.classList.remove("nav-open"); } });
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { const v = $("#view"); v._resize && v._resize(); }, 150); });
  setInterval(() => { if (A.session && !document.body.classList.contains("is-public") && $("#modal").hidden) { const f = $(".ctx-fresh .v"); if (f) shellChrome(current.split("/")[0]); } }, 60000);

  /* ---------- app instalable (PWA) ---------- */
  let deferredPrompt = null;
  const instBtn = $("#installBtn");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if ("serviceWorker" in navigator && /^https:|^http:\/\/localhost/.test(location.href)) navigator.serviceWorker.register("sw.js").catch(() => {});
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; if (!standalone) instBtn.hidden = false; });
  addEventListener("appinstalled", () => { instBtn.hidden = true; deferredPrompt = null; A.toast("ConfIA quedó instalada como app"); });
  instBtn.addEventListener("click", async () => { if (!deferredPrompt) return window.confiaInstall(); deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; instBtn.hidden = true; });
  window.confiaInstall = () => {
    if (deferredPrompt) return instBtn.click();
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    A.openModal("Instalar ConfIA como app", ios
      ? `<p>En iPhone o iPad, abre ConfIA en <strong>Safari</strong>, toca <strong>Compartir</strong> y elige <strong>Agregar a pantalla de inicio</strong>.</p>`
      : `<p>Abre ConfIA desde su dirección web en <strong>Chrome</strong> o <strong>Edge</strong>.</p><ul class="nolist"><li><strong>Computador:</strong> ícono de instalar en la barra de direcciones, o menú ⋮ → <em>Instalar ConfIA</em>.</li><li><strong>Android o tableta:</strong> menú ⋮ → <em>Instalar app</em> o <em>Agregar a pantalla de inicio</em>.</li></ul>${standalone ? '<p class="muted">Ya estás usando ConfIA como app.</p>' : ""}`);
  };

  if (A.session) A.load(A.session.co);
  A.render();
})();
