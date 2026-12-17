/* ConfIA · datos de demostración por empresa.
 * Las cuatro empresas son reales, pero ConfIA NO está conectada a ninguna ni afiliada a ellas.
 * Lo único real es el "contexto público": hechos de noticias y comunicados citados con su enlace
 * (corte: 17 dic 2026, 10:00 hora de Chile). Estaciones, lecturas, umbrales, alertas, tiempos de
 * traslado y personas son SIMULADOS o ILUSTRATIVOS y no representan mediciones reales ni el
 * estado ambiental de ninguna operación.
 */
(function () {
  "use strict";

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const NOW = new Date();
  NOW.setMinutes(0, 0, 0);
  const HOUR = 3600 * 1000;
  const HOURS = 24 * 30;
  const ago = (h, m = 0) => new Date(NOW.getTime() - h * HOUR - m * 60000);
  const gaussBell = (h, c, s) => Math.exp(-((h - c) ** 2) / (2 * s * s));

  /* Catálogo de parámetros (cada empresa define base y umbrales propios) */
  const CAT = {
    ph: { name: "pH", unit: "", dec: 2 },
    cond: { name: "Conductividad", unit: "µS/cm", dec: 0 },
    turb: { name: "Turbidez", unit: "NTU", dec: 1 },
    caudal: { name: "Caudal", unit: "m³/s", dec: 2 },
    temp: { name: "Temperatura", unit: "°C", dec: 1 },
    mn: { name: "Manganeso", short: "Mn", unit: "mg/L", dec: 3 },
    cu: { name: "Cobre", short: "Cu", unit: "mg/L", dec: 3 },
    as: { name: "Arsénico", short: "As", unit: "mg/L", dec: 3 },
    so4: { name: "Sulfato", short: "SO₄", unit: "mg/L", dec: 0 },
    nivel: { name: "Nivel freático", unit: "m bajo superficie", short: "Nivel", dec: 2 }
  };
  const ROLES = {
    operador: { name: "Operador", desc: "Ve todo, reconoce alertas y registra observaciones y acciones de terreno." },
    jefe: { name: "Jefe de turno", desc: "Además asigna, solicita muestras, descarta con motivo, verifica acciones y prepara informes." },
    resp: { name: "Responsable ambiental", desc: "Además resuelve y cierra alertas, aprueba informes y cambia umbrales." }
  };

  const hAt = (iso) => (NOW.getTime() - new Date(iso).getTime()) / HOUR;
  const CUTOFF = "17 dic 2026, 10:00 (hora de Chile)";
  const DEMO_PEOPLE = (extra) => [
    { id: "u-resp", name: "Responsable ambiental (usuario demo)", role: "resp", title: "Cargo de ejemplo, no es una persona real" },
    { id: "u-resp2", name: "Gerencia de medio ambiente (usuario demo)", role: "resp", title: "Cargo de ejemplo, no es una persona real" },
    { id: "u-jefe", name: "Jefe de turno (usuario demo)", role: "jefe", title: "Cargo de ejemplo, no es una persona real" },
    { id: "u-op", name: "Operador de sala de control (usuario demo)", role: "operador", title: "Cargo de ejemplo, no es una persona real" },
    { id: "u-op2", name: extra || "Técnico de terreno (usuario demo)", role: "operador", title: "Cargo de ejemplo, no es una persona real" }
  ];

  /* ================== CODELCO · DIVISIÓN ANDINA (contexto público real) ================== */
  const SRC_AND = {
    ed5: { name: "El Desconcierto, 5 nov 2026", url: "https://eldesconcierto.cl/medio-ambiente/codelco-confirma-derrame-relaves-y-esval-cierra-captacion-agua-rio-aconcagua-n5463801" },
    em5: { name: "Emol, 5 nov 2026", url: "https://www.emol.com/noticias/Nacional/2026/11/05/1216228/medio-ambiente-sma-codelco-relave.html" },
    rm5: { name: "Reporte Minero, 5 nov 2026 (SMA)", url: "https://reporteminero.cl/noticia/noticias/2026/11/sma-fiscaliza-division-andina-codelco-derrame-relaves" },
    mch6: { name: "MCH, Cogrid Los Andes (6 nov 2026)", url: "https://www.mch.cl/codelco-andina-informa-en-cogrid-provincial-de-los-andes-resultados-de-monitoreos-a-rios-blanco-y-aconcagua/" },
    rm7: { name: "Reporte Minero, 7 nov 2026", url: "https://www.reporteminero.cl/noticia/noticias/2026/11/codelco-andina-normalidad-rios-incidente-relaves-noviembre" },
    cnn19: { name: "CNN Chile, ene 2019 (incidente anterior)", url: "https://www.cnnchile.com/pais/derrame-de-relave-minero-en-rio-blanco-obligo-a-suspender-produccion-en-planta-de-esval-en-los-andes/" }
  };
  const andes = {
    id: "andes",
    real: true,
    name: "Codelco · División Andina",
    faena: "División Andina (cajón del río Blanco)",
    region: "Región de Valparaíso · Los Andes, alta cordillera",
    cuenca: "Río Blanco y río Aconcagua",
    photo: "img/invierno-faena.jpg",
    tagline: "Caso con contexto público real: derrame parcial de relaves al río Blanco el 5 de noviembre de 2026, con cierre preventivo de captaciones aguas abajo.",
    needs: ["Avisar a tiempo a captaciones de agua potable y riego del Aconcagua", "Sistema de transporte de relaves junto al río", "Turbidez por deshielo diario"],
    module: { route: "captaciones", name: "Captaciones del Aconcagua",
      lead: "Lo más sensible está aguas abajo: la captación de agua potable de Esval en Los Andes y las bocatomas de riego del Aconcagua. El 5 de noviembre ambas cerraron de forma preventiva tras el derrame de relaves. Aquí ves cuánto tardaría en llegar una señal y el estado de los avisos preventivos." },
    cutoff: CUTOFF,
    sources: SRC_AND,
    ctx: {
      facts: [
        ["5 nov", "derrame parcial de relaves en el sector Rápido RV4, con posible llegada al río Blanco; detención total de la concentradora", "ed5"],
        ["1 a 5 m³", "volumen preliminar de material que llegó al río Blanco, según la empresa en el Cogrid de Los Andes", "mch6"],
        ["2 y 5", "días hábiles que dio la SMA para entregar datos del derrame y luego un informe técnico consolidado", "rm5"],
        ["Sin cambios", "en pH, conductividad, temperatura y apariencia del agua en los ríos Blanco y Aconcagua, según la empresa, Esval y la Junta de Vigilancia", "rm7"]
      ],
      pending: [
        "La investigación de la SMA sigue abierta; el informe técnico consolidado debía incluir causas e impactos en agua, suelo, flora, fauna y medio humano.",
        "La Municipalidad de Hijuelas presentó una denuncia ante el Servicio de Salud y la DGA."
      ],
      pendingSrc: ["rm5", "ed5"],
      background: [["En enero de 2019 otro derrame de relaves en el río Blanco obligó a Esval a suspender de forma preventiva su planta de Los Andes.", "cnn19"]],
      fit: "Esta faena muestra para qué sirve avisar con tiempo: la Junta de Vigilancia valoró el aviso oportuno, que permitió cerrar compuertas de forma preventiva."
    },
    seed: 20261217,
    params: {
      ph: { base: 7.45, sd: 0.06, thr: { min: 6.5, max: 8.5 }, warn: { min: 6.8, max: 8.2 }, source: "Sensor en línea" },
      cond: { base: 460, sd: 12, thr: { max: 900 }, warn: { max: 700 }, source: "Sensor en línea" },
      turb: { base: 7.5, sd: 0.9, thr: { max: 25 }, warn: { max: 15 }, source: "Sensor en línea" },
      caudal: { base: 1.9, sd: 0.06, thr: {}, warn: {}, source: "Sensor de nivel + curva de descarga" },
      temp: { base: 7.2, sd: 0.25, thr: { max: 15 }, warn: { max: 12 }, source: "Sensor en línea" },
      mn: { base: 0.038, sd: 0.004, thr: { max: 0.1 }, warn: { max: 0.07 }, source: "Analizador en línea + laboratorio" },
      cu: { base: 0.021, sd: 0.003, thr: { max: 0.2 }, warn: { max: 0.12 }, source: "Analizador en línea + laboratorio" }
    },
    trib: { len: 9, joinKm: 16.5, name: "Río Juncal" },
    stations: [
      { id: "EM-01", name: "Río Blanco alto", role: "Referencia aguas arriba", x: 845, y: 120, line: "main", km: 0, battery: 92, signal: "Buena", lastCal: 21, mult: { mn: 0.85, cu: 0.8, cond: 0.9, caudal: 0.6 } },
      { id: "EM-02", name: "Bajo canaleta de relaves (sector RV4)", role: "Control junto al sistema de relaves (ubicación ilustrativa)", x: 735, y: 205, line: "main", km: 3.2, battery: 77, signal: "Intermitente", lastCal: 12, mult: { mn: 1.1, cu: 1.3, cond: 1.15, turb: 1.1, caudal: 0.7 }, nullLast: { cond: 3, caudal: 3 } },
      { id: "EM-03", name: "Río Blanco medio", role: "Control aguas abajo de la operación", x: 620, y: 290, line: "main", km: 7.4, battery: 88, signal: "Buena", lastCal: 9, mult: { cu: 1.15, cond: 1.08, caudal: 0.8 } },
      { id: "EM-04", name: "Confluencia Blanco–Juncal", role: "Control donde nace el Aconcagua", x: 470, y: 360, line: "main", km: 16.5, battery: 81, signal: "Buena", lastCal: 30, mult: { mn: 0.95, turb: 1.25, caudal: 1.3 } },
      { id: "EM-05", name: "Aconcagua antes de Los Andes", role: "Control aguas abajo", x: 250, y: 470, line: "main", km: 30.5, battery: 95, signal: "Buena", lastCal: 6, mult: { mn: 0.8, cu: 0.85, cond: 1.05, turb: 1.4, temp: 1.3, caudal: 1.6 } },
      { id: "EM-06", name: "Río Juncal", role: "Afluente lateral (referencia)", x: 560, y: 470, line: "trib", km: 4, battery: 34, signal: "Sin señal", lastCal: 64, maintenance: true, mult: { mn: 0.7, cu: 0.6, cond: 0.85, caudal: 0.4 }, nullAll: 18 }
    ],
    receptors: [
      { id: "CAP-A", type: "Bocatomas de riego (ubicación ilustrativa)", name: "Primera sección del río Aconcagua", x: 400, y: 400, line: "main", km: 22.5, pop: null, use: "Riego. La Junta de Vigilancia cerró compuertas de forma preventiva el 5 nov (fuente pública).", contact: "Junta de Vigilancia del Río Aconcagua" },
      { id: "CAP-B", type: "Captación superficial de agua potable (ubicación ilustrativa)", name: "Captación de Esval en Los Andes", x: 180, y: 505, line: "main", km: 36, pop: null, use: "Agua potable de Los Andes. Cerrada de forma preventiva el 5 nov y luego reanudada; abasteció con fuentes subterráneas (fuente pública).", contact: "Esval" },
      { id: "CAP-C", type: "Usos aguas abajo (ilustrativo)", name: "Valle del Aconcagua (Hijuelas y otras comunas)", x: 95, y: 560, line: "main", km: 48, pop: null, use: "Riego y consumo. Hijuelas denunció ante Salud y la DGA (fuente pública).", contact: "Municipios y regantes" }
    ],
    facilities: [
      { id: "OP", name: "División Andina (mina y planta concentradora)", x: 905, y: 210, type: "operacion" },
      { id: "RV4", name: "Sistema de transporte de relaves, sector Rápido RV4 (ubicación ilustrativa)", x: 760, y: 180, type: "descarga" },
      { id: "PIU", name: "Embalse Piuquenitos, desvío preventivo de aguas (ubicación ilustrativa)", x: 820, y: 270, type: "instalacion" }
    ],
    map: {
      terrain: ["#d9ddd0", "#e6eadf", "#eef2ec"], relief: "Cordillera de los Andes",
      main: [[880, 70], [845, 120], [790, 165], [735, 205], [680, 250], [620, 290], [545, 330], [470, 360], [400, 400], [320, 440], [250, 470], [180, 505], [95, 560], [20, 600]],
      trib: [[720, 600], [640, 530], [560, 470], [510, 410], [470, 360]],
      labels: [["Río Aconcagua", 330, 425, -28], ["Río Blanco", 700, 215, -36], ["Río Juncal", 600, 540, -38]],
      areas: [{ d: "M0,470 C80,450 160,520 230,560 C260,580 300,600 320,620 L0,620 Z", fill: "#dfe3e6", label: "Los Andes (ilustrativo)", lx: 22, ly: 508 }]
    },
    people: DEMO_PEOPLE("Técnico de instrumentación (usuario demo)"),
    teams: [{ id: "t-inst", name: "Equipo de instrumentación (demo)" }, { id: "t-lab", name: "Laboratorio externo (demo)" }],
    bump(st, p, h) {
      if (p === "mn") {
        if (st === "EM-03" && h <= 7) return 0.155 * Math.pow((7 - h) / 7, 1.35);
        if (st === "EM-04" && h <= 2) return 0.018 * ((2 - h) / 2);
        if (st === "EM-02" && h <= 9 && h >= 3) return 0.012;
      }
      if (p === "cond" && st === "EM-03" && h <= 7) return 55 * ((7 - h) / 7);
      if (p === "turb" && st === "EM-04" && h <= 5) return 9 * Math.sin(((5 - h) / 5) * Math.PI * 0.85);
      if (p === "ph" && st === "EM-03" && h <= 7) return -0.18 * ((7 - h) / 7);
      if (p === "turb" && st === "EM-04" && h >= 280 && h <= 292) return 14 * Math.sin(((h - 280) / 12) * Math.PI);
      return 0;
    },
    diurnal(p, hr) {
      if (p === "temp") return 2.2 * Math.sin(((hr - 9) / 24) * 2 * Math.PI);
      if (p === "cond") return 18 * Math.sin(((hr - 15) / 24) * 2 * Math.PI);
      if (p === "turb") return 1.4 * Math.sin(((hr - 17) / 24) * 2 * Math.PI);
      if (p === "caudal") return 0.18 * Math.sin(((hr - 16) / 24) * 2 * Math.PI);
      return 0;
    },
    alerts: [
      { id: "AL-0142", kind: "ambiental", level: "naranja", param: "mn", station: "EM-03", value: "latest", det: 2.6, status: "asignada", assignee: "u-resp",
        title: "Ejercicio: alza inusual de manganeso en río Blanco medio",
        summary: "Ejercicio simulado, no es un hecho real ni una medición de Codelco. En la serie simulada el manganeso supera el umbral preventivo (0,10 mg/L, ilustrativo) y se aparta de la línea de base del punto. El alza lleva unas 7 horas, coincide con más conductividad y un pH algo más bajo, y no aparece en la referencia aguas arriba (EM-01).",
        recommendation: "Verificar el sensor en terreno y tomar muestra de contraste para laboratorio acreditado. Revisar el sistema de relaves entre 3 y 9 horas atrás. Preparar borrador de aviso a la Junta de Vigilancia y a Esval mientras se confirma, como se hizo el 5 de noviembre.",
        confidence: "Ejercicio simulado: tres parámetros coherentes y sensor calibrado hace 9 días." },
      { id: "AL-0141", kind: "instrumental", inst: "sin_datos", level: null, param: "cond", station: "EM-02", value: null, det: 3, status: "reconocida", assignee: "u-op2",
        title: "Ejercicio: punto bajo la canaleta de relaves sin datos",
        summary: "Ejercicio simulado. El enlace de EM-02 tiene cortes intermitentes y no entrega conductividad ni caudal desde hace 3 horas. Es un problema del instrumento: no dice nada sobre la calidad del agua, pero deja sin vigilancia el tramo junto al sistema de relaves.",
        recommendation: "Revisar enlace y alimentación en terreno. Activar muestreo manual de respaldo y registrar el período sin datos confiables.",
        confidence: "Alta: el diagnóstico es del instrumento, no del agua." },
      { id: "AL-0140", kind: "ambiental", level: "amarillo", param: "turb", station: "EM-04", value: "latest", det: 3.1, status: "nueva", assignee: null,
        title: "Ejercicio: turbidez sobre lo habitual en la confluencia",
        summary: "Ejercicio simulado. La turbidez se aparta de la línea de base del punto. El patrón calza con sedimentos por deshielo de la tarde y con el aporte del río Juncal, cuya estación (EM-06) está en mantención, así que no se puede contrastar.",
        recommendation: "Seguimiento: contrastar con caudal y con la próxima lectura de EM-05. Priorizar la vuelta a servicio de EM-06.",
        confidence: "Media: falta la estación de contraste EM-06." },
      { id: "AL-0139", kind: "ambiental", level: "amarillo", param: "mn", station: "EM-04", value: "latest", det: 0.6, status: "seguimiento", assignee: "u-jefe",
        title: "Ejercicio: leve aumento de manganeso en la confluencia",
        summary: "Ejercicio simulado. Variación pequeña sobre la línea de base, aún bajo el umbral preventivo. Por ubicación y tiempo podría ser la llegada atenuada de la señal de EM-03.",
        recommendation: "Revisar EM-04 con más frecuencia y comparar con el tiempo estimado de traslado.",
        confidence: "Baja-media: magnitud cercana a la variabilidad normal." },
      { id: "AL-0138", kind: "instrumental", inst: "sin_datos", level: null, param: "temp", station: "EM-06", value: null, det: 18, status: "seguimiento", assignee: "t-inst",
        title: "Ejercicio: río Juncal en mantención programada, sin datos",
        summary: "Ejercicio simulado. La estación está en mantención programada (recambio de batería y limpieza de sondas). No entrega datos desde hace 18 horas.",
        recommendation: "Confirmar fecha de vuelta a servicio con instrumentación.",
        confidence: "Alta: mantención informada." },
      { id: "AL-0131", kind: "ambiental", level: "naranja", param: "turb", station: "EM-04", value: 21.4, det: 286, status: "resuelta", assignee: "u-resp2",
        title: "Ejercicio: turbidez sobre umbral por crecida", closure: "Ejercicio simulado: atribuida a crecida; laboratorio sin hallazgos." },
      { id: "AL-0127", kind: "instrumental", inst: "sospechoso", level: null, param: "ph", station: "EM-02", value: null, det: 410, status: "descartada", assignee: "u-op2",
        title: "Ejercicio: deriva de pH bajo la canaleta", closure: "Ejercicio simulado: deriva del sensor, recalibrado en terreno." }
    ],
    log: [
      ["2026-11-05T04:00:00-03:00", "fuente", "Contexto público", "Madrugada: derrame parcial de relaves en el sistema de transporte, sector Rápido RV4, con posible llegada al río Blanco. Posible causa: caída de un objeto en la canaleta. Codelco detiene la concentradora y el transporte de relaves y desvía aguas al embalse Piuquenitos.", "", null, "EM-02", "ed5"],
      ["2026-11-05T10:00:00-03:00", "fuente", "Contexto público", "Esval cierra de forma preventiva su captación superficial del río Aconcagua y abastece Los Andes con fuentes subterráneas. La Junta de Vigilancia (primera sección) cierra compuertas. Hijuelas denuncia ante Salud y la DGA.", "", null, "EM-05", "ed5"],
      ["2026-11-05T14:00:00-03:00", "fuente", "Contexto público", "La ministra del Medio Ambiente pide a la SMA fiscalizar; la SMA investiga en terreno.", "", null, null, "em5"],
      ["2026-11-05T18:00:00-03:00", "fuente", "Contexto público", "La SMA exige en 2 días hábiles cronología, coordenadas, volumen, superficie afectada, caracterización y monitoreo de agua (pH y conductividad en línea), y en 5 días un informe técnico consolidado.", "", null, null, "rm5"],
      ["2026-11-06T12:00:00-03:00", "fuente", "Contexto público", "En el Cogrid de Los Andes, la empresa informa entre 1 y 5 m³ de material llegado al río Blanco y monitoreos sin alteraciones significativas. Esval reanuda la captación.", "", null, "EM-03", "mch6"],
      ["2026-11-07T12:00:00-03:00", "fuente", "Contexto público", "La Junta de Vigilancia del Aconcagua tampoco detecta alteraciones y valora el aviso oportuno que permitió cerrar compuertas.", "", null, null, "rm7"],
      [2.6, "sistema", "Alerta generada", "Ejercicio simulado: ConfIA generó la alerta AL-0142 (naranja) por manganeso en EM-03.", "", "AL-0142", "EM-03"],
      [2.4, "u-op", "Alerta reconocida", "Reconocida desde sala de control.", "", "AL-0142", "EM-03"],
      [2.2, "u-jefe", "Asignación", "Asignada al Responsable ambiental.", "Requiere criterio ambiental y contacto con laboratorio.", "AL-0142", "EM-03"],
      [1.9, "u-resp", "Muestra solicitada", "Muestra de contraste en EM-03 (Mn, Cu, pH), prioridad alta, a laboratorio externo (demo).", "", "AL-0142", "EM-03"],
      [3, "sistema", "Alerta generada", "Ejercicio simulado: ConfIA generó la alerta AL-0141 (instrumental · sin datos) en EM-02.", "", "AL-0141", "EM-02"],
      [2.8, "u-op2", "Alerta reconocida", "Reconocida. Se despacha revisión de enlace.", "", "AL-0141", "EM-02"],
      [18, "u-op2", "Mantención", "EM-06 pasa a mantención programada.", "Recambio de batería.", "AL-0138", "EM-06"],
      [170, "u-resp2", "Umbral modificado", "Umbral preventivo de manganeso: 0,12 → 0,10 mg/L (versión 3).", "Alinear con la referencia de agua potable NCh 409 (ilustrativo).", null, null],
      [286, "sistema", "Alerta generada", "Ejercicio simulado: alerta AL-0131 (naranja) por turbidez en EM-04.", "", "AL-0131", "EM-04"],
      [270, "u-resp2", "Alerta resuelta", "Resuelta: crecida, laboratorio sin hallazgos (ejercicio).", "Condición verificada: dos lecturas bajo umbral y laboratorio adjunto.", "AL-0131", "EM-04"]
    ],
    labs: [{ id: "LAB-0091", alert: "AL-0142", station: "EM-03", params: ["mn", "cu", "ph"], priority: "Alta", owner: "t-lab", instr: "Muestra de contraste junto a la sonda.", status: "solicitada", t: 1.9, by: "u-resp" }],
    actions: [{ id: "AC-0210", alert: "AL-0141", text: "Activar muestreo manual de respaldo en EM-02 cada 2 horas", owner: "u-op2", due: -2, status: "pendiente", t: 2.7, by: "u-jefe" }],
    reports: [
      { id: "RPT-2026-11", title: "Informe mensual de monitoreo · noviembre 2026 (ejercicio)", status: "exportado", by: "u-resp", t: 380, approvedBy: "u-resp2" },
      { id: "RPT-INC-0131", title: "Informe de alerta AL-0131 · turbidez por crecida (ejercicio)", status: "aprobado", by: "u-jefe", t: 250, approvedBy: "u-resp2", alert: "AL-0131" }
    ],
    thrVersions: [
      { st: "*", param: "mn", v: 3, value: "máx. 0,10 mg/L", t: 170, by: "u-resp2", reason: "Referencia de agua potable NCh 409 (ilustrativo)" },
      { st: "*", param: "mn", v: 2, value: "máx. 0,12 mg/L", t: 2900, by: "u-resp2", reason: "Ajuste por línea de base estacional (ilustrativo)" },
      { st: "*", param: "turb", v: 2, value: "máx. 25 NTU", t: 1500, by: "u-resp", reason: "Considerar deshielo (ilustrativo)" }
    ],
    lastLab: { "EM-03": "Dato público, no de este punto exacto: tras el derrame del 5 nov, la empresa, Esval y la Junta de Vigilancia informaron pH, conductividad, temperatura y apariencia en rangos habituales en los ríos Blanco y Aconcagua.", "EM-04": "Sin dato público de laboratorio para este punto." }
  };

  /* ================== CODELCO · DISTRITO NORTE / CHUQUICAMATA (contexto público real) ================== */
  const SRC_CHQ = {
    em19: { name: "Emol, 19 nov 2026", url: "https://www.emol.com/noticias/Economia/2026/11/19/1217584/sma-cargos-graves-codelco.html" },
    em28: { name: "Emol, 28 nov 2026", url: "https://www.emol.com/noticias/Economia/2026/11/28/1218466/mina-chuquicamata-hitos-produccion-ciere.html" },
    ene24: { name: "Energiminas, 23 ago 2024", url: "https://energiminas.com/2024/08/23/antofagasta-regulador-ambiental-chileno-formula-dos-cargos-graves-contra-codelco" },
    red22: { name: "REDIMIN, 22 jun 2026", url: "https://www.redimin.cl/codelco-concreta-bombeo-de-agua-desalinizada-a-radomiro-tomic-y-activa-tramo-clave-del-sistema-hidrico-de-160-km" },
    rm14: { name: "Reporte Minero, 14 ago 2026", url: "https://www.reporteminero.cl/noticia/noticias/2026/08/desaladora-punta-blanca-aguas-horizonte-chuquicamata-codelco" },
    rm26: { name: "Reporte Minero, 26 jun 2026", url: "https://www.reporteminero.cl/noticia/noticias/2026/06/ucn-proyecto-anillo-aqua-loa-gestion-hidrica-rio-loa-antofagasta" },
    sr23: { name: "Scientific Reports, 2023 (arsénico en Chile)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10333292" },
    bcn: { name: "Ley Chile, humedal urbano Río Loa", url: "https://www.bcn.cl/leychile/navegar?idNorma=1213489" }
  };
  const norte = {
    id: "norte",
    real: true,
    name: "Codelco · Distrito Norte",
    faena: "Chuquicamata y tranque Talabre",
    region: "Región de Antofagasta · Calama",
    cuenca: "Río Loa",
    photo: "img/rajo-aereo.jpg",
    tagline: "Caso con contexto público real: agua subterránea junto al tranque Talabre, arsénico natural del Loa y llegada de agua desalada al distrito.",
    needs: ["Agua subterránea y barrera hidráulica del tranque Talabre", "Nivel y caudal en el Loa y sus humedales", "Arsénico con fondo natural alto"],
    module: { route: "pozos", name: "Pozos y agua subterránea",
      lead: "En el desierto el agua es escasa y el riesgo está bajo tierra: se vigila cuánto se extrae, si cambia el nivel junto a los humedales y si hay señales de filtración del tranque Talabre. El arsénico del Loa tiene un fondo natural alto, por eso se compara con la línea base de cada punto y no solo con la norma." },
    cutoff: CUTOFF,
    sources: SRC_CHQ,
    ctx: {
      facts: [
        ["22 pozos", "nuevos de extracción comprometidos para reforzar la barrera hidráulica de Talabre (hoy 17 de seguimiento), en un programa de cumplimiento de 24 meses", "em19"],
        ["$66.915 mill.", "de inversión en el programa de cumplimiento del tranque Talabre aprobado por la SMA (ocho acciones)", "em19"],
        ["840 L/s", "de agua desalada para el Distrito Norte (ampliable a 1.956 L/s) por 160 km de tubería, ya bombeada hasta Radomiro Tomic", "red22"],
        ["1,2 mg/L", "de arsénico de origen natural en el río Salado al llegar al Loa, por el campo geotérmico El Tatio (estudio científico)", "sr23"]
      ],
      pending: [
        "El 19 nov la SMA formuló dos cargos graves a la División Ministro Hales por material particulado (no por agua).",
        "Codelco avanza con la desaladora Punta Blanca (99 %): faltan pruebas antes de operar en régimen.",
        "Los sindicatos dicen que se les anunció un posible cierre del rajo y de la gerencia de lixiviación para 2028; Codelco dice que no hay decisiones inmediatas."
      ],
      pendingSrc: ["em19", "rm14", "em28"],
      background: [
        ["En agosto de 2024 la SMA formuló cargos por el tranque Talabre: no ejecutar un plan de contingencia ante la alteración progresiva de aguas subterráneas y depositar relaves con menos sólidos de lo exigido. Una denuncia de 2023 advertía filtraciones hacia el acuífero del Loa y Yalquincha.", "ene24"],
        ["La UCN inició en 2026 el proyecto Aqua Loa (unos $660 millones, 3 años) para estudiar el acuífero y mejorar la calidad del agua superficial del Loa.", "rm26"]
      ],
      fit: "Aquí ConfIA apoya el seguimiento de la barrera hidráulica: nivel y conductividad en piezómetros, extracción por pozo y alertas que no se cierran sin evidencia."
    },
    seed: 7711,
    params: {
      ph: { base: 7.9, sd: 0.05, thr: { min: 6.5, max: 8.5 }, warn: { min: 6.8, max: 8.3 }, source: "Sensor en línea" },
      cond: { base: 2400, sd: 40, thr: { max: 4000 }, warn: { max: 3200 }, source: "Sensor en línea" },
      turb: { base: 3, sd: 0.4, thr: { max: 20 }, warn: { max: 10 }, source: "Sensor en línea" },
      caudal: { base: 0.62, sd: 0.012, thr: { min: 0.4 }, warn: { min: 0.48 }, source: "Estación de aforo" },
      temp: { base: 14, sd: 0.4, thr: { max: 25 }, warn: { max: 22 }, source: "Sensor en línea" },
      as: { base: 0.085, sd: 0.005, thr: { max: 0.15 }, warn: { max: 0.12 }, source: "Analizador en línea + laboratorio" },
      nivel: { base: 2.4, sd: 0.012, thr: { max: 2.9 }, warn: { max: 2.7 }, source: "Piezómetro con registrador" }
    },
    trib: null,
    stations: [
      { id: "LO-01", name: "Loa alto", role: "Referencia aguas arriba (ubicación ilustrativa)", x: 880, y: 110, line: "main", km: 0, battery: 90, signal: "Buena", lastCal: 15, params: ["ph", "cond", "turb", "caudal", "temp", "as"], mult: { as: 0.9 } },
      { id: "LO-02", name: "Loa bajo captación", role: "Control aguas abajo de una captación (ilustrativo)", x: 720, y: 230, line: "main", km: 9, battery: 84, signal: "Buena", lastCal: 11, params: ["ph", "cond", "turb", "caudal", "temp", "as"], mult: { cond: 1.05 } },
      { id: "LO-03", name: "Humedal del Loa", role: "Control del humedal (ilustrativo)", x: 650, y: 300, line: "main", km: 14, battery: 79, signal: "Buena", lastCal: 40, params: ["ph", "cond", "turb", "caudal", "temp", "as"], mult: { caudal: 0.95, as: 1.05 }, flat: { as: 10 } },
      { id: "PZ-03", name: "Piezómetro del humedal", role: "Nivel de agua bajo el humedal, cerca de los pozos (ilustrativo)", x: 590, y: 245, line: "none", km: null, battery: 88, signal: "Buena", lastCal: 20, params: ["nivel", "cond", "temp"], mult: { cond: 0.9, temp: 1 } },
      { id: "PZ-04", name: "Piezómetro de control", role: "Nivel de agua de referencia (ilustrativo)", x: 500, y: 305, line: "none", km: null, battery: 93, signal: "Buena", lastCal: 20, params: ["nivel", "cond", "temp"], mult: { nivel: 1.15, cond: 0.95 } },
      { id: "LO-04", name: "Loa en Calama", role: "Control antes del humedal urbano y el riego", x: 380, y: 420, line: "main", km: 34, battery: 86, signal: "Buena", lastCal: 8, params: ["ph", "cond", "turb", "caudal", "temp", "as"], mult: { cond: 1.12, as: 1.1, caudal: 0.9 } }
    ],
    receptors: [
      { id: "R-BOF", type: "Humedal (ubicación ilustrativa)", name: "Humedal del Loa aguas arriba de Calama", x: 615, y: 285, line: "main", km: 14.5, pop: null, use: "Ecosistema", contact: "Equipo ambiental" },
      { id: "R-COM", type: "Acuífero protegido (ubicación ilustrativa)", name: "Acuífero de Yalquincha", x: 540, y: 375, line: "main", km: 22, pop: null, use: "Agua subterránea protegida. Una denuncia de 2023 advirtió riesgo por filtraciones de Talabre (fuente pública).", contact: "DGA" },
      { id: "R-AGR", type: "Humedal urbano y riego (ubicación ilustrativa)", name: "Humedal urbano Río Loa y riego de Calama", x: 300, y: 465, line: "main", km: 41, pop: null, use: "Humedal urbano reconocido a solicitud municipal y riego agrícola", contact: "Municipalidad y regantes" }
    ],
    facilities: [
      { id: "OP", name: "Chuquicamata (mina subterránea y plantas)", x: 930, y: 230, type: "operacion" },
      { id: "P-1", name: "Pozo de barrera P-1 (ilustrativo)", x: 790, y: 270, type: "pozo" },
      { id: "P-2", name: "Pozo de barrera P-2 (ilustrativo)", x: 840, y: 315, type: "pozo" },
      { id: "P-3", name: "Pozo de barrera P-3, detenido (ilustrativo)", x: 735, y: 340, type: "pozo", off: true }
    ],
    map: {
      terrain: ["#e2e0d2", "#ebe9dd", "#f1f0e8"], relief: "Desierto de Atacama",
      main: [[930, 40], [880, 110], [800, 160], [720, 230], [650, 300], [560, 350], [470, 380], [380, 420], [300, 465], [200, 520], [90, 580], [10, 610]],
      trib: null, dry: [[700, 600], [640, 480], [560, 350]],
      labels: [["Río Loa", 430, 385, -22], ["Río Salado (arsénico natural)", 650, 520, -60]],
      areas: [
        { d: "M170,90 C240,60 380,70 430,120 C460,160 420,220 330,230 C240,240 160,200 150,150 Z", fill: "#eef0ee", stroke: "#cfd6c4", label: "Tranque Talabre (ilustrativo)", lx: 200, ly: 160 },
        { d: "M560,255 C590,235 650,250 670,275 C680,300 640,320 600,312 C570,305 550,280 560,255 Z", fill: "#cfe0b4", stroke: "#a2b568", label: "", lx: 0, ly: 0 }
      ]
    },
    people: DEMO_PEOPLE("Técnico hidrogeólogo de terreno (usuario demo)"),
    teams: [{ id: "t-hidro", name: "Equipo de hidrogeología (demo)" }, { id: "t-lab", name: "Laboratorio externo (demo)" }],
    bump(st, p, h) {
      if (st === "PZ-03" && p === "nivel" && h <= 120) return 0.52 * Math.pow((120 - h) / 120, 1.2);
      if (st === "PZ-03" && p === "cond" && h <= 120) return 600 * ((120 - h) / 120);
      if (st === "LO-02" && p === "caudal" && h <= 72) return -0.15 * ((72 - h) / 72);
      if (st === "LO-03" && p === "caudal" && h <= 60) return -0.08 * ((60 - h) / 60);
      if (st === "LO-04" && p === "as" && h >= 340 && h <= 370) return 0.05 * Math.sin(((h - 340) / 30) * Math.PI);
      return 0;
    },
    diurnal(p, hr) {
      if (p === "temp") return 4.5 * Math.sin(((hr - 9) / 24) * 2 * Math.PI);
      if (p === "caudal") return -0.02 * Math.sin(((hr - 12) / 24) * 2 * Math.PI);
      if (p === "cond") return 30 * Math.sin(((hr - 15) / 24) * 2 * Math.PI);
      return 0;
    },
    alerts: [
      { id: "AL-0311", kind: "ambiental", level: "naranja", param: "nivel", station: "PZ-03", value: "latest", det: 9, status: "asignada", assignee: "u-resp",
        title: "Ejercicio: baja sostenida del nivel de agua bajo el humedal",
        summary: "Ejercicio simulado, no es un hecho real ni una medición de Codelco. En la serie simulada el nivel freático bajó unos 50 cm en 5 días y supera el nivel de activación preventivo (2,90 m, ilustrativo), con la conductividad al alza. El piezómetro de control (PZ-04) se mantiene estable, lo que apunta a un efecto local.",
        recommendation: "Revisar los caudales extraídos en P-1 y P-2 en los últimos 5 días. Medir a mano con sonda en terreno. Contrastar con el plan de seguimiento de la barrera hidráulica.",
        confidence: "Ejercicio simulado: tendencia continua en 5 días y piezómetro de control estable." },
      { id: "AL-0310", kind: "instrumental", inst: "sospechoso", level: null, param: "as", station: "LO-03", value: "latest", det: 6, status: "nueva", assignee: null,
        title: "Ejercicio: analizador de arsénico entrega un valor fijo en el humedal",
        summary: "Ejercicio simulado. El analizador de arsénico de LO-03 entrega exactamente el mismo valor desde hace 10 horas. Un valor que no varía nada suele indicar una falla del equipo, así que esta lectura no debe usarse para decidir.",
        recommendation: "Revisar el analizador y tomar muestra manual de arsénico para laboratorio.",
        confidence: "Alta: el patrón es típico de falla de instrumento." },
      { id: "AL-0309", kind: "ambiental", level: "amarillo", param: "caudal", station: "LO-02", value: "latest", det: 14, status: "reconocida", assignee: null,
        title: "Ejercicio: caudal del Loa bajo el nivel de advertencia",
        summary: "Ejercicio simulado. El caudal en LO-02 bajó de forma gradual en 3 días y está bajo el nivel de advertencia (0,48 m³/s, ilustrativo). La referencia aguas arriba no muestra la misma baja.",
        recommendation: "Contrastar con el caudal captado y con la estación pública de la DGA más cercana. Seguimiento cada 2 horas.",
        confidence: "Media: depende de la curva de aforo del punto." },
      { id: "AL-0302", kind: "ambiental", level: "amarillo", param: "as", station: "LO-04", value: 0.131, det: 355, status: "resuelta", assignee: "u-resp",
        title: "Ejercicio: arsénico sobre advertencia en el Loa en Calama", closure: "Ejercicio simulado: dentro del fondo natural histórico del Loa." }
    ],
    log: [
      ["2026-06-22T12:00:00-04:00", "fuente", "Contexto público", "Codelco bombea agua desalada hasta Radomiro Tomic: 840 L/s iniciales (hasta 1.956 L/s), más de 160 km y 3.000 m de altura, inversión sobre US$1.000 millones. Abastecerá a Radomiro Tomic, Chuquicamata y Ministro Hales.", "", null, null, "red22"],
      ["2026-06-26T12:00:00-04:00", "fuente", "Contexto público", "La UCN lanza el proyecto Aqua Loa para estudiar el acuífero del río Loa y mejorar la calidad de sus aguas superficiales.", "", null, "LO-04", "rm26"],
      ["2026-08-14T12:00:00-04:00", "fuente", "Contexto público", "La desaladora Punta Blanca llega a 99 % de avance; en julio hizo su primera entrega de agua a Chuquicamata.", "", null, null, "rm14"],
      ["2026-11-19T12:00:00-03:00", "fuente", "Contexto público", "La SMA formula dos cargos graves a la División Ministro Hales por material particulado. La nota recuerda el programa de cumplimiento por el tranque Talabre: 22 pozos nuevos para la barrera hidráulica (hoy 17 de seguimiento), preclasificación de relaves y pruebas de captura de agua, con $66.915 millones en 24 meses.", "", null, "PZ-03", "em19"],
      ["2026-11-28T12:00:00-03:00", "fuente", "Contexto público", "Chuquicamata baja su producción 12,4 % entre enero y septiembre; sindicatos hablan de un posible cierre del rajo en 2028 y Codelco dice que no hay decisiones inmediatas.", "", null, null, "em28"],
      [9, "sistema", "Alerta generada", "Ejercicio simulado: ConfIA generó la alerta AL-0311 (naranja) por nivel freático en PZ-03.", "", "AL-0311", "PZ-03"],
      [8.5, "u-jefe", "Alerta reconocida", "Reconocida en cambio de turno.", "", "AL-0311", "PZ-03"],
      [8.2, "u-jefe", "Asignación", "Asignada al Responsable ambiental.", "Involucra el seguimiento de la barrera hidráulica.", "AL-0311", "PZ-03"],
      [14, "sistema", "Alerta generada", "Ejercicio simulado: ConfIA generó la alerta AL-0309 (amarillo) por caudal en LO-02.", "", "AL-0309", "LO-02"],
      [13, "u-op", "Alerta reconocida", "Reconocida.", "", "AL-0309", "LO-02"],
      [6, "sistema", "Alerta generada", "Ejercicio simulado: ConfIA generó la alerta AL-0310 (instrumental · valor sospechoso) en LO-03.", "", "AL-0310", "LO-03"],
      [355, "sistema", "Alerta generada", "Ejercicio simulado: alerta AL-0302 (amarillo) por arsénico en LO-04.", "", "AL-0302", "LO-04"],
      [330, "u-resp", "Alerta resuelta", "Resuelta: dentro del fondo natural histórico (ejercicio).", "Condición verificada: laboratorio adjunto (ejercicio).", "AL-0302", "LO-04"]
    ],
    labs: [],
    actions: [{ id: "AC-0120", alert: "AL-0311", text: "Medición manual con sonda en PZ-03 y PZ-04", owner: "u-op2", due: 3, status: "pendiente", t: 8, by: "u-resp" }],
    reports: [{ id: "RPT-2026-11", title: "Informe mensual de pozos y agua subterránea · noviembre 2026 (ejercicio)", status: "exportado", by: "u-resp", t: 380, approvedBy: "u-resp2" }],
    thrVersions: [
      { st: "PZ-03", param: "nivel", v: 2, value: "máx. 2,90 m", t: 2200, by: "u-resp", reason: "Nivel de activación preventivo (ilustrativo)" },
      { st: "*", param: "as", v: 1, value: "máx. 0,15 mg/L", t: 4000, by: "u-resp", reason: "Referencia según fondo natural del Loa (ilustrativo, no es norma)" }
    ],
    wells: [
      { id: "P-1", name: "Pozo de barrera P-1 (ilustrativo)", rate: 38.2, auth: 40, state: "Operando" },
      { id: "P-2", name: "Pozo de barrera P-2 (ilustrativo)", rate: 41.6, auth: 42, state: "Operando" },
      { id: "P-3", name: "Pozo de barrera P-3 (ilustrativo)", rate: 0, auth: 35, state: "Detenido por mantención" }
    ],
    lastLab: { "LO-03": "Sin dato público para este punto.", "LO-04": "Dato público de contexto: el arsénico del Loa es sobre todo natural; el río Salado llega con unos 1,2 mg/L y la desembocadura ronda 0,1 mg/L (Scientific Reports, 2023)." }
  };

  /* ================== MINERA LOS PELAMBRES · TRANQUE EL MAURO (contexto público real) ================== */
  const SRC_MLP = {
    rm23: { name: "Reporte Minero, 23 jul 2026 (SMA)", url: "https://www.reporteminero.cl/noticia/noticias/2026/07/sma-investigacion-contingencia-minera-los-pelambres-estero-pupio" },
    rm24: { name: "Reporte Minero, 24 jul 2026", url: "https://www.reporteminero.cl/noticia/noticias/2026/07/minera-los-pelambres-tranque-el-mauro-lluvias-coquimbo" },
    sg24: { name: "Reporte Minero, 24 jul 2026 (Sernageomin)", url: "https://www.reporteminero.cl/noticia/noticias/2026/07/sernageomin-detalla-desbordes-y-alertas-operativas-en-relaves-de-coquimbo-y-ohiggins-tras-sistema-frontal" },
    cam7: { name: "Cámara de Diputados, 7 oct 2026", url: "https://www.camara.cl/cms/2026/10/07/diputados-analizan-efectos-de-rebalse-de-relave-minero/" },
    rm16: { name: "Reporte Minero, 16 mar 2026", url: "https://www.reporteminero.cl/noticia/responsabilidad-social/2026/03/los-pelambres-junta-vigilancia-confirman-calidad-agua-choapa" }
  };
  const sur = {
    id: "sur",
    real: true,
    name: "Minera Los Pelambres",
    faena: "Tranque El Mauro",
    region: "Región de Coquimbo · Los Vilos (Caimanes)",
    cuenca: "Estero Pupío",
    photo: "img/cordillera-faena.jpg",
    tagline: "Caso con contexto público real: rebalse de piscinas de drenaje del tranque El Mauro hacia el estero Pupío durante el temporal de julio de 2026.",
    needs: ["Tranque de relaves, drenes y piscinas colectoras", "Turbidez y caudal después de lluvias", "Sulfato y pH (drenaje ácido)"],
    module: { route: "tranque", name: "Tranque El Mauro y lluvias",
      lead: "Lo crítico es el tranque de relaves: después de cada lluvia se revisan los drenes y piscinas colectoras, el sulfato y la turbidez aguas abajo, y se hace la inspección post-lluvia. Diciembre es seco en el Choapa, así que las lluvias y alertas de esta página son un ejercicio que repite, a menor escala, el temporal de julio." },
    rainNote: "Ejercicio: lluvia simulada, unas seis veces menor que el temporal real del 16 al 21 de julio (362 mm en Caimanes).",
    cutoff: CUTOFF,
    sources: SRC_MLP,
    ctx: {
      facts: [
        ["362 mm", "de lluvia en Caimanes entre el 16 y el 21 de julio, más del doble de lo que llueve en un año normal (media de 162 mm)", "cam7"],
        ["2 piscinas", "de drenaje aguas abajo del muro evacuadas; parte del agua llegó al estero Pupío. Las bombas de recirculación se dañaron", "rm24"],
        ["Sin exceso", "de contaminantes químicos sobre la norma de consumo humano en el muestreo final, según lo expuesto en la Cámara", "cam7"],
        ["16 · 17 · 8", "puntos de agua superficial, agua subterránea y sedimentos del programa de seguimiento con la Junta de Vigilancia del Choapa (desde 2011)", "rm16"]
      ],
      pending: [
        "La investigación de la SMA por la evacuación hacia el estero Pupío no informa sanciones ni plazos públicos.",
        "Diputados pidieron revisar las medidas de prevención porque hay una escuela básica cerca del relave."
      ],
      pendingSrc: ["rm23", "cam7"],
      background: [["En marzo de 2026 la empresa y la Junta de Vigilancia del Río Choapa presentaron 14 años de monitoreo y describieron la calidad del agua de la provincia como estable.", "rm16"]],
      fit: "Aquí ConfIA apoya el protocolo de lluvia: pluviómetro, drenes y piscinas, inspección post-lluvia registrada y alertas aguas abajo con borrador de reporte."
    },
    seed: 4242,
    params: {
      ph: { base: 7.3, sd: 0.06, thr: { min: 6.5, max: 8.5 }, warn: { min: 6.8, max: 8.2 }, source: "Sensor en línea" },
      cond: { base: 380, sd: 10, thr: { max: 1000 }, warn: { max: 750 }, source: "Sensor en línea" },
      turb: { base: 9, sd: 1.1, thr: { max: 50 }, warn: { max: 30 }, source: "Sensor en línea" },
      caudal: { base: 14, sd: 0.4, thr: {}, warn: {}, source: "Sensor de nivel + curva de descarga" },
      temp: { base: 10.5, sd: 0.3, thr: { max: 20 }, warn: { max: 17 }, source: "Sensor en línea" },
      so4: { base: 120, sd: 6, thr: { max: 500 }, warn: { max: 350 }, source: "Analizador en línea + laboratorio" }
    },
    trib: { len: 6, joinKm: 14, name: "Quebrada de drenaje (ilustrativa)" },
    stations: [
      { id: "VV-01", name: "Pupío alto", role: "Referencia aguas arriba (ilustrativo)", x: 900, y: 220, line: "main", km: 0, battery: 91, signal: "Buena", lastCal: 10, mult: {} },
      { id: "VV-02", name: "Piscinas colectoras de drenes", role: "Drenaje al pie del muro (ilustrativo)", x: 632, y: 140, line: "trib", km: 1, battery: 87, signal: "Buena", lastCal: 7, mult: { cond: 1.6, so4: 1, caudal: 0.02, turb: 0.4 } },
      { id: "VV-03", name: "Quebrada bajo el muro", role: "Control aguas abajo de las piscinas (ilustrativo)", x: 604, y: 205, line: "trib", km: 4.5, battery: 80, signal: "Buena", lastCal: 25, mult: { cond: 1.15, so4: 1.1, caudal: 0.12 } },
      { id: "VV-04", name: "Estero Pupío medio", role: "Control después de la confluencia (ilustrativo)", x: 400, y: 300, line: "main", km: 22, battery: 85, signal: "Buena", lastCal: 13, mult: { turb: 1.2, caudal: 1.15 } },
      { id: "VV-05", name: "Pupío hacia Caimanes", role: "Control antes de los usos de Caimanes (ilustrativo)", x: 230, y: 334, line: "main", km: 31, battery: 12, signal: "Sin señal", lastCal: 33, mult: { turb: 1.3, caudal: 1.2 }, nullAll: 9 }
    ],
    receptors: [
      { id: "R-APR", type: "Comunidad cercana (ubicación ilustrativa)", name: "Pupío", x: 572, y: 252, line: "trib", km: 5.6, pop: null, use: "Comunidad mencionada como afectada por el rebalse de julio (fuente pública)", contact: "Dirigentes y municipio de Los Vilos" },
      { id: "R-CAN", type: "Comunidad y riego (ubicación ilustrativa)", name: "Caimanes", x: 214, y: 352, line: "main", km: 31.6, pop: null, use: "Consumo y riego; a unos 12 km del tranque según la Cámara", contact: "Dirigentes y municipio de Los Vilos" },
      { id: "R-URB", type: "Establecimiento educacional (ubicación ilustrativa)", name: "Escuela básica cercana al relave", x: 90, y: 362, line: "main", km: 52, pop: null, use: "Mencionada por diputados el 7 oct al pedir medidas de prevención", contact: "Sostenedor y municipio" }
    ],
    facilities: [
      { id: "OP", name: "Llegada del relaveducto desde la concentradora (ilustrativo)", x: 820, y: 95, type: "operacion" },
      { id: "TR", name: "Muro del tranque El Mauro (ubicación ilustrativa)", x: 645, y: 112, type: "tranque" },
      { id: "PLU", name: "Pluviómetro (ejercicio)", x: 760, y: 160, type: "instalacion" }
    ],
    map: {
      terrain: ["#dde2d2", "#e7ebdf", "#eef2e8"], relief: "Valle de Pupío",
      main: [[990, 190], [900, 220], [800, 240], [700, 250], [600, 262], [560, 270], [480, 290], [400, 300], [300, 320], [230, 334], [150, 350], [90, 362], [10, 380]],
      trib: [[640, 112], [632, 140], [618, 175], [604, 205], [585, 240], [560, 270]],
      labels: [["Estero Pupío", 330, 300, -10], ["Quebrada de drenaje", 560, 180, -70]],
      areas: [
        { d: "M555,28 L725,28 L735,95 L645,112 L560,92 Z", fill: "#c9cfc7", stroke: "#8f9a92", label: "Tranque El Mauro (ilustrativo)", lx: 575, ly: 60 },
        { d: "M60,420 L520,420 L540,600 L40,600 Z", fill: "url(#fields)", stroke: "none", label: "Valle de Pupío y Caimanes (ilustrativo)", lx: 90, ly: 450 }
      ]
    },
    people: DEMO_PEOPLE("Operador de tranque (usuario demo)"),
    teams: [{ id: "t-inst", name: "Equipo de instrumentación (demo)" }, { id: "t-geo", name: "Equipo geotécnico del tranque (demo)" }, { id: "t-lab", name: "Laboratorio externo (demo)" }],
    bump(st, p, h) {
      if (p === "turb" && st === "VV-03" && h <= 30) return 75 * gaussBell(h, 12, 7);
      if (p === "turb" && st === "VV-04" && h <= 24) return 70 * gaussBell(h, 6, 6);
      if (p === "turb" && st === "VV-05" && h <= 24) return 60 * gaussBell(h, 3, 6);
      if (p === "so4" && st === "VV-02" && h <= 30) return 260 * Math.min(1, (30 - h) / 20);
      if (p === "ph" && st === "VV-02" && h <= 30) return -0.25 * Math.min(1, (30 - h) / 20);
      if (p === "cond" && st === "VV-02" && h <= 30) return 180 * Math.min(1, (30 - h) / 20);
      if (p === "caudal" && st === "VV-03") return h <= 30 ? 0.9 * gaussBell(h, 12, 8) : 0;
      if (p === "caudal" && st === "VV-04") return h <= 30 ? 9 * gaussBell(h, 8, 8) : 0;
      return 0;
    },
    diurnal(p, hr) {
      if (p === "temp") return 2.4 * Math.sin(((hr - 9) / 24) * 2 * Math.PI);
      return 0;
    },
    alerts: [
      { id: "AL-0521", kind: "ambiental", level: "naranja", param: "turb", station: "VV-04", value: "latest", det: 9, status: "reconocida", assignee: null,
        title: "Ejercicio: turbidez sobre umbral en el Pupío después de la lluvia",
        summary: "Ejercicio simulado, no es un hecho real ni una medición de Los Pelambres. La turbidez en VV-04 supera el umbral preventivo (50 NTU, ilustrativo) tras unos 60 mm de lluvia simulada. La referencia aguas arriba (VV-01) subió mucho menos, por lo que parte del aporte podría venir de la quebrada de drenaje.",
        recommendation: "Contrastar con VV-03 y con la inspección post-lluvia del tranque. Tomar muestra en VV-04 para sólidos suspendidos y metales. Preparar borrador de aviso a Caimanes.",
        confidence: "Ejercicio: la lluvia explica parte del alza, falta separar el aporte de la quebrada." },
      { id: "AL-0520", kind: "ambiental", level: "amarillo", param: "so4", station: "VV-02", value: "latest", det: 12, status: "asignada", assignee: "u-resp",
        title: "Ejercicio: sulfato al alza en las piscinas colectoras",
        summary: "Ejercicio simulado. El sulfato en las piscinas colectoras subió de forma sostenida desde la lluvia y pasó el nivel de advertencia (350 mg/L, ilustrativo). El pH bajó levemente en el mismo punto, algo que conviene vigilar como posible señal temprana de drenaje ácido.",
        recommendation: "Muestra a laboratorio (sulfato, pH, metales disueltos). Revisar nivel de piscinas, bombas de recirculación y piezómetros del muro con el equipo geotécnico, que fue lo que falló en julio.",
        confidence: "Ejercicio: tendencia clara, pero puede ser lavado transitorio por la lluvia." },
      { id: "AL-0519", kind: "instrumental", inst: "sin_datos", level: null, param: "turb", station: "VV-05", value: null, det: 9, status: "nueva", assignee: null,
        title: "Ejercicio: punto hacia Caimanes sin datos desde el temporal",
        summary: "Ejercicio simulado. VV-05 no envía datos desde hace 9 horas, con batería al 12%. Probable corte de energía por el temporal. Es el punto antes de los usos de Caimanes, así que no hay vigilancia en ese tramo.",
        recommendation: "Despachar técnico para recambio de batería. Muestreo manual mientras tanto.",
        confidence: "Alta: diagnóstico del instrumento, no del agua." },
      { id: "AL-0518", kind: "ambiental", level: "naranja", param: "turb", station: "VV-03", value: "peak", det: 20, status: "seguimiento", assignee: "u-jefe",
        title: "Ejercicio: turbidez alta bajo el muro durante la lluvia",
        summary: "Ejercicio simulado. Subió hasta unos 80 NTU durante la lluvia y ya está bajando. La inspección del muro no encontró problemas visibles.",
        recommendation: "Seguir la bajada hasta volver a la línea de base y adjuntar inspección post-lluvia.",
        confidence: "Media." },
      { id: "AL-0507", kind: "ambiental", level: "amarillo", param: "turb", station: "VV-04", value: 34, det: 400, status: "resuelta", assignee: "u-resp",
        title: "Ejercicio: turbidez por lluvia en el Pupío", closure: "Ejercicio simulado: volvió a línea de base en 30 horas; laboratorio sin hallazgos." }
    ],
    log: [
      ["2026-07-22T18:00:00-04:00", "fuente", "Contexto público", "Tras lluvias intensas desde el 16 de julio (unos 300 mm en el valle del Choapa y 362 mm en Caimanes), la empresa activa la evacuación controlada de dos piscinas de drenaje aguas abajo del muro de El Mauro; parte del agua llega al estero Pupío. Atribuye la contingencia al deslizamiento de material desde laderas.", "", null, "VV-02", "rm24"],
      ["2026-07-23T09:00:00-04:00", "fuente", "Contexto público", "La SMA abre una investigación tras el reporte de la empresa en el Sistema de Seguimiento Ambiental y fiscaliza en terreno junto a Sernageomin y la DGA.", "", null, "VV-04", "rm23"],
      ["2026-07-24T09:00:00-04:00", "fuente", "Contexto público", "La empresa dice que el tranque opera con normalidad y sin inestabilidad, y que el monitoreo en línea de la DGA en el estero Pupío no muestra efectos significativos, a confirmar con mediciones en terreno.", "", null, "VV-04", "rm24"],
      ["2026-07-24T17:00:00-04:00", "fuente", "Contexto público", "Sernageomin informa que El Mauro está bajo monitoreo, sin desborde reportado, con seguimiento de su balance de aguas y una fiscalización programada.", "", null, null, "sg24"],
      ["2026-10-07T12:00:00-03:00", "fuente", "Contexto público", "Diputados analizan el rebalse: las lluvias dañaron las bombas de recirculación y causaron el rebalse de dos piscinas colectoras. El muestreo final no mostró contaminantes químicos sobre la norma de consumo humano. Piden revisar la prevención por una escuela cercana.", "", null, "VV-02", "cam7"],
      [20, "sistema", "Alerta generada", "Ejercicio simulado: ConfIA generó la alerta AL-0518 (naranja) por turbidez en VV-03.", "", "AL-0518", "VV-03"],
      [19, "u-jefe", "Asignación", "Asignada al Jefe de turno.", "Coordina inspección post-lluvia.", "AL-0518", "VV-03"],
      [16, "u-op2", "Inspección", "Inspección visual del muro, piscinas y canal de contorno sin observaciones (ejercicio).", "", "AL-0518", "VV-03"],
      [12, "sistema", "Alerta generada", "Ejercicio simulado: ConfIA generó la alerta AL-0520 (amarillo) por sulfato en VV-02.", "", "AL-0520", "VV-02"],
      [11, "u-jefe", "Asignación", "Asignada al Responsable ambiental.", "Posible señal de drenaje ácido.", "AL-0520", "VV-02"],
      [9, "sistema", "Alerta generada", "Ejercicio simulado: ConfIA generó la alerta AL-0521 (naranja) por turbidez en VV-04.", "", "AL-0521", "VV-04"],
      [9, "sistema", "Alerta generada", "Ejercicio simulado: ConfIA generó la alerta AL-0519 (instrumental · sin datos) en VV-05.", "", "AL-0519", "VV-05"],
      [8.5, "u-op", "Alerta reconocida", "Reconocida desde sala de control.", "", "AL-0521", "VV-04"],
      [400, "sistema", "Alerta generada", "Ejercicio simulado: alerta AL-0507 (amarillo) por turbidez en VV-04.", "", "AL-0507", "VV-04"],
      [370, "u-resp", "Alerta resuelta", "Resuelta tras volver a la línea de base (ejercicio).", "Condición verificada: 6 lecturas seguidas bajo advertencia.", "AL-0507", "VV-04"]
    ],
    labs: [{ id: "LAB-0233", alert: "AL-0520", station: "VV-02", params: ["so4", "ph"], priority: "Media", owner: "t-lab", instr: "Botella con preservante para metales disueltos.", status: "tomada", t: 10, by: "u-resp" }],
    actions: [{ id: "AC-0301", alert: "AL-0518", text: "Inspección post-lluvia del muro, piscinas y canal de contorno", owner: "u-op2", due: -14, status: "completada", t: 18, by: "u-jefe", evidence: "inspeccion-muro.jpg (nombre registrado)" }],
    reports: [{ id: "RPT-2026-11", title: "Informe mensual de monitoreo y tranque · noviembre 2026 (ejercicio)", status: "aprobado", by: "u-jefe", t: 380, approvedBy: "u-resp" }],
    thrVersions: [
      { st: "*", param: "turb", v: 2, value: "máx. 50 NTU", t: 2600, by: "u-resp", reason: "Ajuste por eventos de lluvia (ilustrativo)" },
      { st: "VV-02", param: "so4", v: 1, value: "máx. 500 mg/L", t: 4000, by: "u-resp", reason: "Configuración inicial (ilustrativo)" }
    ],
    lastLab: { "VV-02": "Dato público de contexto: tras el rebalse de julio, el muestreo final no mostró contaminantes químicos sobre la norma de consumo humano (Cámara de Diputados, 7 oct).", "VV-04": "Dato público de contexto: según la empresa, el monitoreo en línea de la DGA en el estero Pupío no mostró efectos significativos en julio." }
  };

  /* ================== ANGLO AMERICAN · LOS BRONCES (contexto público real) ==================
   * La cronología y las cifras de "contexto público" vienen de noticias y comunicados citados con su enlace
   * (corte: 17 dic 2026, 10:00 hora de Chile). Las SERIES DE SENSORES, ALERTAS y USUARIOS son SIMULADOS:
   * imitan la cronología pública pero no son mediciones de Anglo American ni de ninguna autoridad.
   * ConfIA no está conectada a sistemas de Anglo American ni está afiliada a la empresa. */
  const shape = (h, start, rise, tau) => { const x = start - h; if (x < 0) return 0; return x < rise ? x / rise : Math.exp(-(x - rise) / tau); };
  const E1 = "2026-11-25T18:00:00-03:00", E2 = "2026-12-11T10:00:00-03:00";
  const SRC = {
    bb1: { name: "BioBioChile, 1 dic 2026", url: "https://www.biobiochile.cl/noticias/nacional/region-metropolitana/2026/12/01/anglo-american-atribuye-emergencia-en-los-bronces-a-deshielos-y-descarta-riesgo-ambiental.shtml" },
    sma7: { name: "SMA, nota oficial (MUT)", url: "https://portal.sma.gob.cl/index.php/sma-dicta-nuevas-medidas-urgentes-a-anglo-american-por-contingencia-en-los-bronces-y-avanza-con-expediente-de-investigacion/" },
    red: { name: "REDIMIN, 15 dic 2026", url: "https://www.redimin.cl/los-bronces-sma-revela-danos-en-el-sistema-de-neutralizacion-y-municipios-exigen-un-plan-de-contingencia" },
    df14: { name: "Diario Financiero, 14 dic 2026", url: "https://www.df.cl/empresas/actualidad/los-bronces-sma-detecta-nueva-descarga-y-fiscalia-abre-investigacion-penal" },
    aa12: { name: "Anglo American Chile, 12 dic 2026", url: "https://chile.angloamerican.com/es-es/medios/noticias/pr-2026/2026-12-12" },
    cnn: { name: "CNN Chile, 16 dic 2026", url: "https://www.cnnchile.com/pais/estudio-de-lo-barnechea-detecta-siete-metales-sobre-los-limites-para-riego-en-el-rio-mapocho-son-antecedentes-profundamente-preocupantes/" },
    bb16: { name: "BioBioChile, 16 dic 2026", url: "https://biobiochile.cl/noticias/nacional/region-metropolitana/2026/12/16/gobierno-confirma-cargos-contra-anglo-american-por-emergencia-en-los-bronces-que-afecto-al-rio-mapocho.shtml" },
    tc16: { name: "The Clinic, 16 dic 2026", url: "https://www.theclinic.cl/2026/12/16/gobierno-anuncia-cargos-contra-anglo-american-tras-detectar-nuevas-descargas-de-liquidos-acidos-en-afluente-del-rio-mapocho" },
    aa928: { name: "Anglo American Chile, 28 sep 2026", url: "https://chile.angloamerican.com/es-es/medios/noticias/pr-2026/2026-09-28" },
    sma24: { name: "SMA, 23 dic 2024 (cargos previos)", url: "https://portal.sma.gob.cl/index.php/sma-formula-cuatro-cargos-en-contra-de-la-empresa-anglo-american-sur-s-a-titular-del-proyecto-minero-los-bronces-por-incumplimientos-a-sus-permisos-ambientales/" }
  };
  const anglo = {
    id: "anglo",
    real: true,
    name: "Anglo American",
    faena: "Los Bronces",
    region: "Región Metropolitana · Lo Barnechea",
    cuenca: "Río Mapocho",
    photo: "img/rio.jpg",
    tagline: "Caso con contexto público real: contingencia en Los Bronces que afecta al estero San Francisco y al río Mapocho desde el 25 de noviembre de 2026.",
    needs: ["Contener descargas al estero San Francisco", "Reportes diarios exigidos por la SMA (5 puntos)", "Manganeso, cobre y pH aguas abajo, hasta las plantas de agua del Mapocho"],
    module: { route: "contingencia", name: "Contingencia Los Bronces" },
    cutoff: CUTOFF,
    evidenceHours: 720,
    baselineEnd: "2026-11-25T18:00:00-03:00",
    sources: SRC,
    seed: 2512,
    params: {
      ph: { base: 7.4, sd: 0.05, thr: { min: 5.5, max: 9 }, warn: { min: 6, max: 8.5 }, source: "Sensor en línea (simulado)" },
      cond: { base: 520, sd: 14, thr: { max: 1500 }, warn: { max: 750 }, source: "Sensor en línea (simulado)" },
      turb: { base: 8, sd: 1, thr: { max: 50 }, warn: { max: 25 }, source: "Sensor en línea (simulado)" },
      caudal: { base: 1.6, sd: 0.05, thr: {}, warn: {}, source: "Sensor de nivel (simulado)" },
      temp: { base: 8, sd: 0.25, thr: { max: 15 }, warn: { max: 12 }, source: "Sensor en línea (simulado)" },
      mn: { base: 0.05, sd: 0.005, thr: { max: 0.2 }, warn: { max: 0.15 }, source: "Analizador + laboratorio (simulado) · referencia NCh 1333 riego" },
      cu: { base: 0.03, sd: 0.004, thr: { max: 0.2 }, warn: { max: 0.15 }, source: "Analizador + laboratorio (simulado) · referencia NCh 1333 riego" }
    },
    trib: { len: 9, joinKm: 16.5, name: "Río Molina" },
    stations: [
      { id: "SF-1", name: "San Francisco alto", role: "Referencia aguas arriba de la descarga", x: 845, y: 120, line: "main", km: 0, battery: 94, signal: "Buena", lastCal: 5, k: 0, mult: { caudal: 0.6 } },
      { id: "SF-2", name: "Bajo planta de neutralización", role: "Punto de control 1 de 5 (MUT)", x: 735, y: 205, line: "main", km: 3.2, battery: 90, signal: "Buena", lastCal: 3, k: 1, mult: { caudal: 0.7 } },
      { id: "SF-3", name: "San Francisco · sector diques", role: "Punto de control 2 de 5 (MUT)", x: 680, y: 250, line: "main", km: 5.5, battery: 88, signal: "Buena", lastCal: 3, k: 0.85, mult: { caudal: 0.75 } },
      { id: "SF-4", name: "San Francisco medio", role: "Punto de control 3 de 5 (MUT)", x: 620, y: 290, line: "main", km: 7.4, battery: 91, signal: "Buena", lastCal: 4, k: 0.7, mult: { caudal: 0.8 } },
      { id: "SF-5", name: "San Francisco bajo", role: "Punto de control 4 de 5 (MUT)", x: 545, y: 330, line: "main", km: 12, battery: 86, signal: "Buena", lastCal: 4, k: 0.5, mult: { caudal: 0.9 } },
      { id: "MP-1", name: "Mapocho · Camino El Bajo", role: "Control en el Mapocho tras la confluencia con el Molina", x: 400, y: 400, line: "main", km: 22.5, battery: 92, signal: "Buena", lastCal: 6, k: 0.14, mult: { caudal: 1.8, mn: 2.4, cu: 1.6 } }
    ],
    receptors: [
      { id: "R-AC", type: "Captaciones de plantas de agua potable", name: "Plantas del Mapocho (Aguas Cordillera)", x: 320, y: 440, line: "main", km: 26, pop: null, use: "Agua potable de Lo Barnechea, Vitacura y Las Condes. 6 de 8 plantas detenidas preventivamente desde el 1 dic; suministro con traspasos desde el Maipo (fuente pública).", contact: "Sanitaria" },
      { id: "R-RIEGO", type: "Canales de riego", name: "Canales de riego del Mapocho", x: 250, y: 470, line: "main", km: 30.5, pop: null, use: "Riego. Según The Clinic (16 dic), el agua de canales aún supera la norma de riego en algunos metales.", contact: "Regantes" }
    ],
    facilities: [
      { id: "OP", name: "Los Bronces (rajo y plantas)", x: 905, y: 210, type: "operacion" },
      { id: "PN", name: "Descarga de la planta de neutralización (ubicación ilustrativa)", x: 760, y: 180, type: "descarga" },
      { id: "BSF", name: "Botadero San Francisco (ubicación ilustrativa)", x: 840, y: 265, type: "instalacion" },
      { id: "DQ", name: "Diques de contención del plan reforzado, 12 dic (ubicación ilustrativa)", x: 705, y: 236, type: "instalacion" }
    ],
    map: {
      terrain: ["#d9ddd0", "#e6eadf", "#eef2ec"], relief: "Cordillera de los Andes",
      main: andes.map.main, trib: andes.map.trib,
      labels: [["Río Mapocho", 330, 425, -28], ["Estero San Francisco", 700, 215, -36], ["Río Molina", 600, 540, -38]],
      areas: [{ d: "M0,470 C80,450 160,520 230,560 C260,580 300,600 320,620 L0,620 Z", fill: "#dfe3e6", label: "Lo Barnechea · Vitacura · Las Condes", lx: 22, ly: 508 }]
    },
    people: [
      { id: "u-resp", name: "Responsable ambiental (usuario demo)", role: "resp", title: "Cargo de ejemplo, no es una persona real" },
      { id: "u-jefe", name: "Jefe de turno (usuario demo)", role: "jefe", title: "Cargo de ejemplo, no es una persona real" },
      { id: "u-op", name: "Operador de sala de control (usuario demo)", role: "operador", title: "Cargo de ejemplo, no es una persona real" }
    ],
    teams: [{ id: "t-cont", name: "Equipo de contingencia (demo)" }, { id: "t-lab", name: "Laboratorio externo (demo)" }],
    bump(st, p, h) {
      const S = this.stations.find((x) => x.id === st);
      const k = S ? S.k : 0;
      if (!k) return 0;
      const e1 = shape(h, hAt(E1), 12, 75), e2 = shape(h, hAt(E2), 8, 90);
      if (p === "mn") return k * (10.8 * e1 + 6.5 * e2);
      if (p === "cu") return k * (8.4 * e1 + 4.5 * e2);
      if (p === "ph") return -Math.min(3.6, k * (3.6 * e1 + 1.9 * e2));
      if (p === "cond") return k * (1400 * e1 + 800 * e2);
      if (p === "turb") return k * (18 * e1 + 10 * e2);
      return 0;
    },
    diurnal: andes.diurnal,
    alerts: [
      { id: "AL-A11", kind: "ambiental", level: "rojo", param: "mn", station: "SF-2", value: "latest", detAt: "2026-12-11T10:40:00-03:00", status: "seguimiento", assignee: "u-resp",
        title: "Nuevo episodio: manganeso muy sobre la referencia de riego bajo la descarga",
        summary: "Simulación basada en el hecho público del 11 de diciembre: la SMA detectó una nueva descarga al estero San Francisco. En la serie simulada el manganeso en SF-2 sigue varias veces sobre la referencia de riego NCh 1333 (0,2 mg/L), aunque bajando. Los valores no son mediciones reales.",
        recommendation: "Mantener los reportes diarios de caudal y caracterización fisicoquímica que exige la SMA en los cinco puntos del estero. Contrastar con laboratorio acreditado y con los datos de la DGA y la sanitaria.",
        confidence: "Simulación ilustrativa. Para decidir se usan los datos oficiales y de laboratorio." },
      { id: "AL-A12", kind: "ambiental", level: "rojo", param: "cu", station: "SF-2", value: "latest", detAt: "2026-12-11T10:40:00-03:00", status: "asignada", assignee: "u-jefe",
        title: "Cobre sobre la referencia de riego en el estero San Francisco",
        summary: "Simulación basada en el estudio municipal de Lo Barnechea (muestras del 26 nov), que informó cobre 42,1 veces el límite de riego en el río San Francisco. La serie simulada muestra el cobre aún sobre 0,2 mg/L tras el episodio del 11 de diciembre.",
        recommendation: "Incluir cobre y los otros metales del estudio (Mn, Cd, Fe, Co, Al, Zn) en la muestra de laboratorio de contraste.",
        confidence: "Simulación ilustrativa." },
      { id: "AL-A13", kind: "ambiental", level: "naranja", param: "mn", station: "MP-1", value: "latest", detAt: "2026-12-11T18:00:00-03:00", status: "asignada", assignee: "u-jefe",
        title: "Manganeso sobre la referencia de riego en el Mapocho (Camino El Bajo)",
        summary: "Simulación: la señal llega atenuada al Mapocho después de la confluencia con el Molina. Dato público de referencia: el estudio municipal informó manganeso 7,7 veces el límite de riego en este sector (muestras del 26 nov). Aguas abajo están las captaciones de Aguas Cordillera, hoy detenidas preventivamente.",
        recommendation: "Coordinar con la sanitaria antes de cualquier reanudación de captaciones. Mantener el aviso a regantes.",
        confidence: "Simulación ilustrativa." },
      { id: "AL-A01", kind: "ambiental", level: "rojo", param: "mn", station: "SF-2", value: "max", detAt: "2026-11-25T19:30:00-03:00", status: "seguimiento", assignee: "u-resp",
        title: "Episodio del 25 nov: descarga al estero San Francisco tras corte de energía",
        summary: "Simulación basada en hechos públicos: según la empresa, un corte de energía provocó el rebalse de piscinas de contención y la descarga de solución de proceso al estero San Francisco. El estudio municipal (26 nov) midió pH 3,81 y manganeso 54,5 veces el límite de riego en el río San Francisco.",
        recommendation: "Mantener esta alerta en seguimiento mientras siga abierta la contingencia y las MUT de la SMA.",
        confidence: "Hechos públicos citados; valores de la serie simulados." },
      { id: "AL-A02", kind: "ambiental", level: "naranja", param: "ph", station: "SF-2", value: "min", detAt: "2026-11-25T20:00:00-03:00", status: "seguimiento", assignee: "u-resp",
        title: "pH ácido en el estero San Francisco (episodio del 25 nov)",
        summary: "Simulación basada en el estudio municipal: pH 3,81 en el río San Francisco, bajo el mínimo de 5,5 de la norma de riego. En la serie simulada el pH se recupera hacia valores neutros.",
        recommendation: "Verificar con laboratorio y registrar en la bitácora cuándo el pH se mantiene estable sobre 6,0.",
        confidence: "Simulación ilustrativa." }
    ],
    log: [
      ["2026-11-25T18:00:00-03:00", "fuente", "Contexto público", "Según la empresa, un corte de energía en Los Bronces provocó el rebalse de piscinas de contención y la descarga de solución de proceso al estero San Francisco. La empresa lo atribuyó a deshielos y a unos 12 m de nieve (6 m en promedio).", "", "AL-A01", "SF-2", "bb1"],
      ["2026-11-25T19:30:00-03:00", "sistema", "Alerta generada", "ConfIA (simulación) generó la alerta AL-A01 por manganeso en SF-2.", "", "AL-A01", "SF-2"],
      ["2026-11-27T12:00:00-03:00", "fuente", "Contexto público", "Descarga de solución neutralizada desde la planta de neutralización al estero (cronología de la SMA).", "", "AL-A01", "SF-2", "red"],
      ["2026-12-01T17:00:00-03:00", "fuente", "Contexto público", "Aguas Andinas detiene preventivamente 6 de las 8 plantas de Aguas Cordillera por la calidad del Mapocho; el suministro sigue con traspasos desde el Maipo.", "", null, "MP-1", "bb1"],
      ["2026-12-02T12:00:00-03:00", "fuente", "Contexto público", "La SMA notifica las primeras medidas urgentes y transitorias (MUT) a Anglo American Sur.", "", null, null, "red"],
      ["2026-12-07T12:00:00-03:00", "fuente", "Contexto público", "Nuevas MUT de la SMA: reportes diarios de caudal y caracterización fisicoquímica en la planta de neutralización y en 5 puntos del río San Francisco hasta 7 días después del cese; programa de vigilancia en 3 días hábiles y plan de manejo en 5. Antecedentes enviados al Ministerio Público.", "", null, null, "sma7"],
      ["2026-12-08T12:00:00-03:00", "fuente", "Contexto público", "La SMA verifica el cese de las descargas.", "", null, "SF-2", "df14"],
      ["2026-12-11T10:00:00-03:00", "fuente", "Contexto público", "En una fiscalización, la SMA detecta una nueva descarga al estero San Francisco.", "", "AL-A11", "SF-2", "df14"],
      ["2026-12-11T10:40:00-03:00", "sistema", "Alerta generada", "ConfIA (simulación) generó las alertas AL-A11 (manganeso) y AL-A12 (cobre) en SF-2.", "", "AL-A11", "SF-2"],
      ["2026-12-12T12:00:00-03:00", "fuente", "Contexto público", "Anglo American anuncia un plan reforzado: coordinación a cargo de una vicepresidencia, grupo asesor externo, 4 diques en el área San Francisco, camiones de succión, más pronósticos y monitoreo en el estero y el Mapocho, y cumplimiento de las MUT.", "", null, null, "aa12"],
      ["2026-12-14T12:00:00-03:00", "fuente", "Contexto público", "En el Senado, la SMA informa daños y roturas en el sistema de neutralización. La empresa detuvo la producción de cátodos para priorizar la contención. Aguas Andinas reportó manganeso de casi 17 mg/L (0,74 antes de la contingencia).", "", null, null, "df14"],
      ["2026-12-16T12:00:00-03:00", "fuente", "Contexto público", "Estudio encargado por la Municipalidad de Lo Barnechea (laboratorio AirTestLab, muestras del 26 nov): siete metales sobre el límite de riego NCh 1333. En el río San Francisco, Mn 54,5 veces, Cu 42,1 veces, Cd 10,1 veces y pH 3,81. En el Mapocho (Camino El Bajo), Mn 7,7 veces, Cu 9 veces, Cd 0,088 mg/L y Fe 42,07 mg/L.", "", "AL-A13", "MP-1", "cnn"],
      ["2026-12-16T13:00:00-03:00", "fuente", "Contexto público", "El Gobierno anuncia que la SMA formulará cargos. La Seremi de Salud mantiene dos sumarios y las plantas de agua del Mapocho siguen detenidas. La SMA anunció una conferencia para el 17 dic a las 12:30.", "", null, null, "bb16"]
    ],
    labs: [],
    actions: [],
    reports: [],
    thrVersions: [
      { st: "*", param: "mn", v: 1, value: "máx. 0,2 mg/L", t: 4000, by: "sistema", reason: "Referencia de la norma de riego NCh 1333" },
      { st: "*", param: "cu", v: 1, value: "máx. 0,2 mg/L", t: 4000, by: "sistema", reason: "Referencia de la norma de riego NCh 1333" },
      { st: "*", param: "ph", v: 1, value: "5,5 a 9,0", t: 4000, by: "sistema", reason: "Referencia de la norma de riego NCh 1333" }
    ],
    lastLab: {
      "SF-2": "Dato público, no de este punto exacto: estudio municipal (AirTestLab, 26 nov) en el río San Francisco con Mn 54,5 veces y Cu 42,1 veces el límite de riego, y pH 3,81 (CNN Chile, 16 dic).",
      "MP-1": "Dato público: mismo estudio en el Mapocho, Camino El Bajo, con Mn 7,7 veces, Cu 9 veces, Cd 0,088 mg/L (límite 0,01) y Fe 42,07 mg/L (límite 5)."
    }
  };

  const COMPANIES = [anglo, andes, norte, sur];

  /* ---------- construcción del conjunto de datos de una empresa ---------- */
  function build(co) {
    const rand = mulberry32(co.seed);
    const gauss = () => { let u = 0, v = 0; while (!u) u = rand(); while (!v) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const PARAMS = Object.keys(co.params).map((id) => Object.assign({ id }, CAT[id], JSON.parse(JSON.stringify(co.params[id]))));
    const P = (id) => PARAMS.find((p) => p.id === id);
    const STATIONS = co.stations.map((s) => Object.assign({ params: Object.keys(co.params).filter((p) => p !== "nivel") }, s));
    const series = {};
    STATIONS.forEach((st) => {
      series[st.id] = {};
      st.params.forEach((pid) => {
        const p = P(pid);
        const m = (st.mult && st.mult[pid]) || 1;
        const arr = [];
        let drift = 0, flatV = null;
        for (let i = HOURS - 1; i >= 0; i--) {
          const t = new Date(NOW.getTime() - i * HOUR);
          let v = p.base * m + co.diurnal(pid, t.getHours()) * (pid === "caudal" ? m : 1);
          drift = drift * 0.92 + gauss() * p.sd * 0.25;
          v += drift + gauss() * p.sd * 0.6 * (pid === "caudal" ? m : 1) + co.bump(st.id, pid, i);
          if (pid !== "ph" && pid !== "temp") v = Math.max(v, p.base * m * 0.2);
          if (st.flat && st.flat[pid] != null && i <= st.flat[pid]) { if (flatV == null) flatV = v; v = flatV; }
          if (st.nullAll && i < st.nullAll) v = null;
          if (st.nullLast && st.nullLast[pid] && i < st.nullLast[pid]) v = null;
          arr.push({ t, v });
        }
        series[st.id][pid] = arr;
      });
    });
    const rain = [];
    if (co.id === "sur") {
      for (let i = 71; i >= 0; i--) {
        const base = i >= 8 && i <= 30 ? 6 * gaussBell(i, 18, 4.5) : 0;
        rain.push({ t: new Date(NOW.getTime() - i * HOUR), v: Math.max(0, +(base * (0.75 + rand() * 0.5)).toFixed(1)) });
      }
    }
    const person = (id) => co.people.find((p) => p.id === id) || co.teams.find((t) => t.id === id);
    const val = (a) => {
      if (a.value === "latest") { const l = latestOf(series, a.station, a.param); return l ? l.v : null; }
      if (a.value === "max" || a.value === "min") { const arr = series[a.station][a.param].map((d) => d.v).filter((v) => v != null); return a.value === "max" ? Math.max(...arr) : Math.min(...arr); }
      if (a.value === "peak") { const arr = series[a.station][a.param].slice(-30).map((d) => d.v).filter((v) => v != null); return Math.max(...arr); }
      return a.value;
    };
    const ALERTS = co.alerts.map((a) => Object.assign({}, a, { value: val(a), time: a.detAt ? new Date(a.detAt) : ago(a.det) }));
    let n = 0;
    const LOG = co.log.map(([h, by, action, text, reason, alert, station, src]) => ({ id: "", t: typeof h === "string" ? new Date(h) : ago(h), by, action, text, reason, alert, station, evidence: [], src: src ? co.sources[src] : null }))
      .sort((a, b) => a.t - b.t);
    LOG.forEach((e) => (e.id = "B-" + String(++n).padStart(4, "0")));
    const T = (x) => Object.assign({}, x, { t: ago(x.t) });
    return {
      co, NOW, HOUR, HOURS, PARAMS, STATIONS, RECEPTORS: co.receptors, FACILITIES: co.facilities, series, rain,
      ALERTS, LOG, PEOPLE: co.people, TEAMS: co.teams, person,
      LABS: co.labs.map(T), ACTIONS: co.actions.map((a) => Object.assign(T(a), { due: new Date(NOW.getTime() - a.due * HOUR) })),
      REPORTS: co.reports.map(T), THR_VERSIONS: co.thrVersions.map(T), LAST_LAB: co.lastLab || {}, WELLS: co.wells || []
    };
  }
  function latestOf(series, stId, pid) {
    const arr = series[stId] && series[stId][pid];
    if (!arr) return null;
    for (let i = arr.length - 1; i >= 0; i--) if (arr[i].v != null) return arr[i];
    return null;
  }

  window.CONFIA = { NOW, HOUR, HOURS, CAT, ROLES, COMPANIES, build, latestOf, ago };
})();
