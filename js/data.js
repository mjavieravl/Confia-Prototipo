/* Confia · datos de demostración.
 * TODO lo que hay aquí es FICTICIO o ILUSTRATIVO: estaciones, coordenadas esquemáticas,
 * lecturas, umbrales, tiempos de traslado, personas y receptores. No representa mediciones
 * reales, límites normativos validados ni el estado ambiental de ninguna operación.
 */
(function () {
  "use strict";

  // PRNG con semilla para que la demo sea reproducible
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = mulberry32(20261217);
  const gauss = () => {
    let u = 0, v = 0;
    while (u === 0) u = rand();
    while (v === 0) v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  // Reloj de la demo: hora actual redondeada a la hora
  const NOW = new Date();
  NOW.setMinutes(0, 0, 0);
  const HOUR = 3600 * 1000;
  const HOURS = 24 * 30; // 30 días de historial horario

  const PARAMS = [
    { id: "ph", name: "pH", unit: "", dec: 2, base: 7.45, sd: 0.06, thr: { min: 6.5, max: 8.5 }, warn: { min: 6.8, max: 8.2 }, source: "Sensor en línea" },
    { id: "mn", name: "Manganeso", short: "Mn", unit: "mg/L", dec: 3, base: 0.038, sd: 0.004, thr: { max: 0.10 }, warn: { max: 0.07 }, source: "Analizador en línea + laboratorio" },
    { id: "cu", name: "Cobre", short: "Cu", unit: "mg/L", dec: 3, base: 0.021, sd: 0.003, thr: { max: 0.20 }, warn: { max: 0.12 }, source: "Analizador en línea + laboratorio" },
    { id: "as", name: "Arsénico", short: "As", unit: "mg/L", dec: 4, base: 0.0042, sd: 0.0004, thr: { max: 0.010 }, warn: { max: 0.007 }, source: "Laboratorio (muestreo automático)" },
    { id: "turb", name: "Turbidez", unit: "NTU", dec: 1, base: 7.5, sd: 0.9, thr: { max: 25 }, warn: { max: 15 }, source: "Sensor en línea" },
    { id: "cond", name: "Conductividad", unit: "µS/cm", dec: 0, base: 460, sd: 12, thr: { max: 900 }, warn: { max: 700 }, source: "Sensor en línea" },
    { id: "temp", name: "Temperatura", unit: "°C", dec: 1, base: 7.2, sd: 0.25, thr: { max: 15 }, warn: { max: 12 }, source: "Sensor en línea" }
  ];

  // Coordenadas en un lienzo esquemático 1000 x 620 (no geográficas)
  const STATIONS = [
    { id: "EM-01", name: "San Francisco alto", role: "Referencia aguas arriba", x: 845, y: 120, km: 0, status: "operativa", battery: 92, signal: "Buena", lastCal: -21, mult: { mn: 0.85, cu: 0.8, cond: 0.9 } },
    { id: "EM-02", name: "Descarga D-1", role: "Control de descarga", x: 735, y: 205, km: 3.2, status: "operativa", battery: 77, signal: "Intermitente", lastCal: -12, mult: { mn: 1.1, cu: 1.3, cond: 1.15, turb: 1.1 } },
    { id: "EM-03", name: "San Francisco medio", role: "Control aguas abajo de la operación", x: 620, y: 290, km: 7.4, status: "operativa", battery: 88, signal: "Buena", lastCal: -9, mult: { mn: 1.0, cu: 1.15, cond: 1.08 } },
    { id: "EM-04", name: "Confluencia", role: "Control en confluencia", x: 470, y: 360, km: 16.5, status: "operativa", battery: 81, signal: "Buena", lastCal: -30, mult: { mn: 0.95, cu: 1.0, cond: 1.0, turb: 1.25 } },
    { id: "EM-05", name: "Mapocho alto", role: "Control aguas abajo", x: 250, y: 470, km: 30.5, status: "operativa", battery: 95, signal: "Buena", lastCal: -6, mult: { mn: 0.8, cu: 0.85, cond: 1.05, turb: 1.4, temp: 1.3 } },
    { id: "EM-06", name: "Estero Molina", role: "Afluente lateral (referencia)", x: 560, y: 470, km: null, status: "mantención", battery: 34, signal: "Sin datos 18 h", lastCal: -64, mult: { mn: 0.7, cu: 0.6, cond: 0.85 } }
  ];

  const RECEPTORS = [
    { id: "CAP-A", type: "Captación agua potable rural", name: "APR Quebrada Verde (ficticia)", x: 400, y: 400, km: 22.5, pop: 3200, use: "Consumo humano" },
    { id: "CAP-B", type: "Bocatoma canal de riego", name: "Canal El Arrayán (ficticio)", x: 180, y: 505, km: 36.0, pop: null, use: "Riego · ~140 regantes" },
    { id: "CAP-C", type: "Toma agua potable urbana", name: "Toma urbana T-1 (ilustrativa)", x: 95, y: 560, km: 48.0, pop: 85000, use: "Consumo humano (con planta de tratamiento)" }
  ];

  const FACILITIES = [
    { id: "OP", name: "Operación minera (rajo y planta)", x: 905, y: 210, type: "operacion" },
    { id: "D-1", name: "Punto de descarga D-1", x: 760, y: 180, type: "descarga" },
    { id: "D-2", name: "Punto de descarga D-2 (inactivo)", x: 690, y: 255, type: "descarga" },
    { id: "PT", name: "Planta tratamiento aguas de contacto", x: 820, y: 270, type: "instalacion" },
    { id: "CM", name: "Campamento y mantención", x: 930, y: 330, type: "instalacion" }
  ];

  // Escenario: alza inusual de manganeso en EM-03 desde hace ~7 h
  function scenarioBump(stId, pid, hAgo) {
    if (pid === "mn") {
      if (stId === "EM-03" && hAgo <= 7) {
        const k = (7 - hAgo) / 7; // 0 → 1
        return 0.155 * Math.pow(k, 1.35);
      }
      if (stId === "EM-04" && hAgo <= 2) {
        return 0.018 * ((2 - hAgo) / 2); // señal atenuada que comienza a llegar
      }
      if (stId === "EM-02" && hAgo <= 9 && hAgo >= 3) return 0.012;
    }
    if (pid === "cond" && stId === "EM-03" && hAgo <= 7) return 55 * ((7 - hAgo) / 7);
    if (pid === "turb" && stId === "EM-04" && hAgo <= 5) return 9 * Math.sin(((5 - hAgo) / 5) * Math.PI * 0.85);
    if (pid === "ph" && stId === "EM-03" && hAgo <= 7) return -0.18 * ((7 - hAgo) / 7);
    // episodio histórico ya cerrado (hace 12 días) en EM-04
    if (pid === "turb" && stId === "EM-04" && hAgo >= 280 && hAgo <= 292) return 14 * Math.sin(((hAgo - 280) / 12) * Math.PI);
    return 0;
  }

  const series = {}; // series[stId][pid] = [{t, v}]
  STATIONS.forEach((st) => {
    series[st.id] = {};
    PARAMS.forEach((p) => {
      const arr = [];
      const m = (st.mult && st.mult[p.id]) || 1;
      let drift = 0;
      for (let i = HOURS - 1; i >= 0; i--) {
        const t = new Date(NOW.getTime() - i * HOUR);
        const hr = t.getHours();
        let base = p.base * m;
        if (p.id === "temp") base += 2.2 * Math.sin(((hr - 9) / 24) * 2 * Math.PI); // ciclo diario
        if (p.id === "cond") base += 18 * Math.sin(((hr - 15) / 24) * 2 * Math.PI);
        if (p.id === "turb") base += 1.2 * Math.sin(((hr - 17) / 24) * 2 * Math.PI); // deshielo vespertino
        drift = drift * 0.92 + gauss() * p.sd * 0.25;
        let v = base + drift + gauss() * p.sd * 0.6 + scenarioBump(st.id, p.id, i);
        if (p.id !== "ph" && p.id !== "temp") v = Math.max(v, p.base * 0.2);
        // EM-06 en mantención: sin datos en las últimas 18 h
        if (st.id === "EM-06" && i < 18) v = null;
        arr.push({ t, v });
      }
      series[st.id][p.id] = arr;
    });
  });

  // Línea de base: media y desviación de los días 8 a 30 (excluye la ventana reciente)
  function baselineFor(stId, pid) {
    const arr = series[stId][pid].slice(0, HOURS - 24 * 7).map((d) => d.v).filter((v) => v != null);
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const sd = Math.sqrt(arr.reduce((a, b) => a + (b - mean) ** 2, 0) / arr.length);
    return { mean, sd };
  }

  function latest(stId, pid) {
    const arr = series[stId][pid];
    for (let i = arr.length - 1; i >= 0; i--) if (arr[i].v != null) return arr[i];
    return null;
  }

  // Nivel de una lectura según umbrales preventivos ilustrativos y desviación de línea de base
  function levelFor(pid, v, stId) {
    if (v == null) return "gris";
    const p = PARAMS.find((x) => x.id === pid);
    const over = (lim) => (lim.max != null && v > lim.max) || (lim.min != null && v < lim.min);
    if (over(p.thr)) {
      const ratio = p.thr.max ? v / p.thr.max : 1;
      return ratio >= 2.5 ? "rojo" : "naranja";
    }
    if (over(p.warn)) return "amarillo";
    if (stId) {
      const b = baselineFor(stId, pid);
      const z = Math.abs((v - b.mean) / (b.sd || 1));
      if (z > 4) return "amarillo";
    }
    return "verde";
  }

  const ago = (h, m = 0) => new Date(NOW.getTime() - h * HOUR - m * 60000);

  const PEOPLE = [
    { id: "vrojas", name: "Valentina Rojas", role: "Ingeniera ambiental", perm: "Editor" },
    { id: "mfuentes", name: "Matías Fuentes", role: "Gerente de medio ambiente", perm: "Aprobador" },
    { id: "cperez", name: "Camila Pérez", role: "Jefa de turno operaciones", perm: "Operador" },
    { id: "jsoto", name: "Javier Soto", role: "Analista de cumplimiento", perm: "Editor" },
    { id: "lmunoz", name: "Lucía Muñoz", role: "Técnica de instrumentación", perm: "Operador" },
    { id: "auditor", name: "Auditoría externa (demo)", role: "Revisor", perm: "Solo lectura" }
  ];

  const mnNow = latest("EM-03", "mn").v;

  const ALERTS = [
    {
      id: "AL-0142", level: "naranja", param: "mn", station: "EM-03", value: mnNow, time: ago(0, 12), status: "En revisión",
      title: "Alza inusual de manganeso en San Francisco medio",
      explanation: "La concentración de manganeso supera el umbral preventivo configurado (0,10 mg/L, ilustrativo) y se ubica muy por sobre la línea de base estacional de la estación. El alza es sostenida durante ~7 horas, coincide con un aumento de conductividad y una leve baja de pH en el mismo punto, y no se observa en la estación de referencia aguas arriba (EM-01). La estación EM-02 (descarga D-1) mostró una variación menor entre 3 y 9 horas atrás.",
      recommended: "Verificar el sensor en terreno y tomar muestra de contraste para laboratorio acreditado. Revisar la operación de la descarga D-1 y de la planta de tratamiento en la ventana de 3 a 9 horas atrás. Evaluar aviso preventivo al operador de la captación APR Quebrada Verde mientras se confirma la señal.",
      confidence: "Media-alta: tres parámetros coherentes, sensor calibrado hace 9 días."
    },
    {
      id: "AL-0141", level: "rojo", param: "cond", station: "EM-02", value: null, time: ago(1, 40), status: "Abierta", dataQuality: true,
      title: "Pérdida intermitente de señal en control de descarga",
      explanation: "El caudalímetro y el sensor de conductividad de EM-02 registran 6 cortes de comunicación en las últimas 12 horas (señal intermitente). Mientras persista, la plataforma no puede asegurar la continuidad del registro en el punto de descarga. Se clasifica en rojo por calidad del dato, no por la calidad del agua.",
      recommended: "Despachar técnico de instrumentación para revisar enlace y alimentación. Registrar en bitácora el período sin datos confiables y activar muestreo manual de respaldo.",
      confidence: "Alta: el diagnóstico es del instrumento, no del agua."
    },
    {
      id: "AL-0140", level: "amarillo", param: "turb", station: "EM-04", value: latest("EM-04", "turb").v, time: ago(3, 5), status: "Abierta",
      title: "Turbidez elevada en confluencia",
      explanation: "La turbidez se aparta de la línea de base de la estación. El patrón es consistente con aporte de sedimentos por deshielo vespertino y por el afluente lateral, cuya estación (EM-06) está en mantención, por lo que no es posible contrastarlo.",
      recommended: "Seguimiento. Contrastar con caudal y con la próxima lectura de EM-05. Priorizar la vuelta a servicio de EM-06.",
      confidence: "Media: falta la estación de contraste EM-06."
    },
    {
      id: "AL-0139", level: "amarillo", param: "mn", station: "EM-04", value: latest("EM-04", "mn").v, time: ago(0, 35), status: "Abierta",
      title: "Leve aumento de manganeso en confluencia",
      explanation: "Variación pequeña por sobre la línea de base, aún bajo el umbral preventivo. Por la ubicación y el tiempo transcurrido, podría corresponder a la llegada atenuada de la señal observada en EM-03.",
      recommended: "Aumentar la frecuencia de revisión de EM-04 y comparar con la estimación de desplazamiento. No requiere acción operacional por sí sola.",
      confidence: "Baja-media: magnitud cercana a la variabilidad normal."
    },
    {
      id: "AL-0138", level: "verde", param: "temp", station: "EM-06", value: null, time: ago(18, 0), status: "Informativa",
      title: "Estación Estero Molina en mantención programada",
      explanation: "La estación fue puesta en mantención programada (recambio de batería y limpieza de sondas). No se reciben datos desde hace 18 horas.",
      recommended: "Sin acción. Confirmar fecha de retorno a servicio con instrumentación.",
      confidence: "—"
    }
  ];

  const CLOSED_ALERTS = [
    { id: "AL-0131", level: "naranja", param: "turb", station: "EM-04", time: ago(286), status: "Cerrada", title: "Turbidez sobre umbral preventivo por crecida", closedNote: "Atribuida a crecida por precipitación; muestras de laboratorio sin hallazgos. Cerrada por M. Fuentes." },
    { id: "AL-0127", level: "amarillo", param: "ph", station: "EM-02", time: ago(410), status: "Cerrada", title: "Deriva de pH en descarga", closedNote: "Deriva del sensor; recalibrado en terreno. Cerrada por L. Muñoz." },
    { id: "AL-0119", level: "rojo", param: "cond", station: "EM-05", time: ago(620), status: "Cerrada", title: "Sensor sin datos > 6 h", closedNote: "Falla de módem; reemplazado. Se registró período sin datos. Cerrada por J. Soto." }
  ];

  const INCIDENTS = [
    { id: "INC-2026-031", title: "Alza de manganeso en San Francisco medio", alerts: ["AL-0142", "AL-0139"], owner: "vrojas", status: "En curso", opened: ago(0, 10), severity: "naranja" },
    { id: "INC-2026-030", title: "Pérdida de señal en EM-02", alerts: ["AL-0141"], owner: "lmunoz", status: "Abierto", opened: ago(1, 30), severity: "rojo" },
    { id: "INC-2026-027", title: "Turbidez por crecida en confluencia", alerts: ["AL-0131"], owner: "mfuentes", status: "Cerrado", opened: ago(286), severity: "naranja" },
    { id: "INC-2026-024", title: "Sensor EM-05 sin datos", alerts: ["AL-0119"], owner: "jsoto", status: "Cerrado", opened: ago(620), severity: "rojo" }
  ];

  const LOG = [
    { t: ago(0, 12), type: "alerta", text: "Confia generó la alerta AL-0142 (naranja) por manganeso en EM-03.", by: "Sistema", inc: "INC-2026-031" },
    { t: ago(0, 10), type: "incidente", text: "Se abrió el incidente INC-2026-031 y se asignó a Valentina Rojas.", by: "Matías Fuentes", inc: "INC-2026-031" },
    { t: ago(0, 6), type: "accion", text: "Se solicitó al laboratorio externo (ficticio) análisis prioritario de muestra de contraste en EM-03.", by: "Valentina Rojas", inc: "INC-2026-031" },
    { t: ago(1, 40), type: "alerta", text: "Confia generó la alerta AL-0141 (rojo · calidad del dato) por cortes de señal en EM-02.", by: "Sistema", inc: "INC-2026-030" },
    { t: ago(1, 30), type: "accion", text: "Se despachó técnico de instrumentación a EM-02. Muestreo manual de respaldo activado.", by: "Lucía Muñoz", inc: "INC-2026-030" },
    { t: ago(18), type: "info", text: "EM-06 pasó a estado de mantención programada.", by: "Lucía Muñoz", inc: null },
    { t: ago(170), type: "config", text: "Umbral preventivo de manganeso actualizado a 0,10 mg/L (versión 3). Motivo: alinear con referencia interna (ilustrativa).", by: "Javier Soto", inc: null },
    { t: ago(286), type: "alerta", text: "Alerta AL-0131 (naranja) por turbidez en EM-04.", by: "Sistema", inc: "INC-2026-027" },
    { t: ago(270), type: "decision", text: "Decisión: mantener operación normal; señal atribuida a crecida. Evidencia: caudal DGA (simulado) y laboratorio sin hallazgos.", by: "Matías Fuentes", inc: "INC-2026-027" }
  ];

  const THRESHOLD_VERSIONS = [
    { param: "mn", version: 3, value: "0,10 mg/L", from: ago(170), by: "Javier Soto", reason: "Alinear con referencia interna (ilustrativa)" },
    { param: "mn", version: 2, value: "0,12 mg/L", from: ago(2900), by: "Javier Soto", reason: "Ajuste por línea de base estacional" },
    { param: "turb", version: 2, value: "25 NTU", from: ago(1500), by: "Valentina Rojas", reason: "Considerar deshielo" },
    { param: "as", version: 1, value: "0,010 mg/L", from: ago(4000), by: "Javier Soto", reason: "Configuración inicial" }
  ];

  const REPORTS = [
    { id: "RPT-2026-11", name: "Informe mensual de monitoreo · noviembre 2026", date: ago(380), status: "Aprobado", by: "Matías Fuentes" },
    { id: "RPT-2026-10", name: "Informe mensual de monitoreo · octubre 2026", date: ago(1100), status: "Aprobado", by: "Matías Fuentes" },
    { id: "RPT-INC-027", name: "Informe de incidente INC-2026-027", date: ago(250), status: "Aprobado", by: "Matías Fuentes" },
    { id: "RPT-INC-031", name: "Borrador informe de incidente INC-2026-031", date: ago(0, 5), status: "Borrador", by: "Valentina Rojas" }
  ];

  window.CONFIA = {
    NOW, HOUR, HOURS, PARAMS, STATIONS, RECEPTORS, FACILITIES, series,
    baselineFor, latest, levelFor, ALERTS, CLOSED_ALERTS, INCIDENTS, LOG, PEOPLE, THRESHOLD_VERSIONS, REPORTS, ago
  };
})();
