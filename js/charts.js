/* ConfIA · gráficos SVG livianos (sin dependencias) */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const fmt = (v, dec) => v == null ? "—" : Number(v).toLocaleString("es-CL", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const tip = () => document.getElementById("tooltip");

  function showTip(html, x, y) {
    const t = tip();
    t.innerHTML = html;
    t.classList.add("show");
    const r = t.getBoundingClientRect();
    let left = x + 14, top = y - r.height - 10;
    if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
    if (top < 8) top = y + 16;
    t.style.left = left + "px";
    t.style.top = top + "px";
  }
  function hideTip() { tip().classList.remove("show"); }

  function niceTicks(min, max, n = 4) {
    const span = max - min || 1;
    const step0 = span / n;
    const mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n) || 10 * mag;
    const out = [];
    for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(+v.toFixed(10));
    return { ticks: out, step };
  }

  /**
   * Gráfico de línea con banda de línea de base, umbral y marcas de anomalía.
   * opts: { data:[{t,v}], unit, dec, band:{lo,hi}, thr, thrLabel, anomalies:[idx], height, xfmt, label }
   */
  function lineChart(container, opts) {
    container.innerHTML = "";
    container.classList.add("chart");
    const W = Math.max(container.clientWidth || 600, 280);
    const H = opts.height || 220;
    const m = { t: 12, r: 14, b: 26, l: 48 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const data = opts.data;
    const vals = data.map((d) => d.v).filter((v) => v != null);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (opts.band) { lo = Math.min(lo, opts.band.lo); hi = Math.max(hi, opts.band.hi); }
    if (opts.thr != null) { hi = Math.max(hi, opts.thr * 1.08); lo = Math.min(lo, opts.thr * 0.95); }
    const pad = (hi - lo) * 0.1 || Math.abs(hi) * 0.1 || 1;
    lo -= pad; hi += pad;
    if (opts.zeroBase && lo > 0) lo = 0;
    const { ticks, step } = niceTicks(lo, hi, 4);
    const autoDec = Math.min(opts.dec, Math.max(0, -Math.floor(Math.log10(step) + 1e-9)));
    lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
    const t0 = data[0].t.getTime(), t1 = data[data.length - 1].t.getTime();
    const X = (t) => m.l + ((t - t0) / (t1 - t0 || 1)) * iw;
    const Y = (v) => m.t + ih - ((v - lo) / (hi - lo)) * ih;

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": opts.label || "Gráfico" });
    ticks.forEach((tv) => {
      el("line", { x1: m.l, x2: W - m.r, y1: Y(tv), y2: Y(tv), class: "grid-line" }, svg);
      const tx = el("text", { x: m.l - 8, y: Y(tv) + 4, "text-anchor": "end", class: "axis-text" }, svg);
      tx.textContent = fmt(tv, opts.tickDec != null ? opts.tickDec : autoDec);
    });
    // eje x
    const nx = W < 420 ? 3 : 6;
    for (let i = 0; i <= nx; i++) {
      const t = t0 + ((t1 - t0) * i) / nx;
      const tx = el("text", { x: X(t), y: H - 6, "text-anchor": i === 0 ? "start" : i === nx ? "end" : "middle", class: "axis-text" }, svg);
      tx.textContent = (opts.xfmt || defaultX(t1 - t0))(new Date(t));
    }
    if (opts.band) {
      el("rect", { x: m.l, width: iw, y: Y(opts.band.hi), height: Math.max(1, Y(opts.band.lo) - Y(opts.band.hi)), class: "band" }, svg);
    }
    if (opts.thr != null && opts.thr <= hi) {
      el("line", { x1: m.l, x2: W - m.r, y1: Y(opts.thr), y2: Y(opts.thr), class: "thr" }, svg);
      const tt = el("text", { x: m.l + 6, y: Y(opts.thr) - 6, "text-anchor": "start", class: "thr-text" }, svg);
      tt.textContent = opts.thrLabel || "Umbral preventivo";
    }
    // línea (con cortes por datos faltantes)
    let d = "", pen = false;
    data.forEach((p) => {
      if (p.v == null) { pen = false; return; }
      d += (pen ? "L" : "M") + X(p.t.getTime()).toFixed(1) + "," + Y(p.v).toFixed(1);
      pen = true;
    });
    el("path", { d, class: "series", style: opts.color ? `stroke:${opts.color}` : "" }, svg);
    (opts.anomalies || []).forEach((i) => {
      const p = data[i];
      if (p && p.v != null) el("circle", { cx: X(p.t.getTime()), cy: Y(p.v), r: 4.5, class: "anom" }, svg);
    });

    // capa de interacción
    const cross = el("line", { y1: m.t, y2: m.t + ih, class: "cross", visibility: "hidden" }, svg);
    const dot = el("circle", { r: 4.5, class: "dot", visibility: "hidden" }, svg);
    const hit = el("rect", { x: m.l, y: m.t, width: iw, height: ih, fill: "transparent" }, svg);
    const move = (ev) => {
      const pt = svg.getBoundingClientRect();
      const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;
      const sx = ((cx - pt.left) / pt.width) * W;
      const t = t0 + ((sx - m.l) / iw) * (t1 - t0);
      let best = 0, bd = Infinity;
      data.forEach((p, i) => { const dd = Math.abs(p.t.getTime() - t); if (dd < bd) { bd = dd; best = i; } });
      const p = data[best];
      const px = X(p.t.getTime());
      cross.setAttribute("x1", px); cross.setAttribute("x2", px); cross.setAttribute("visibility", "visible");
      if (p.v != null) { dot.setAttribute("cx", px); dot.setAttribute("cy", Y(p.v)); dot.setAttribute("visibility", "visible"); }
      else dot.setAttribute("visibility", "hidden");
      let extra = "";
      if (opts.band && p.v != null) {
        const inBand = p.v >= opts.band.lo && p.v <= opts.band.hi;
        extra += `<div>${inBand ? "Dentro" : "Fuera"} de la línea de base</div>`;
      }
      showTip(`<div class="t-head">${fullDate(p.t)}</div><div class="t-val">${fmt(p.v, opts.dec)} ${opts.unit || ""}</div>${p.v == null ? "<div>Sin datos</div>" : ""}${extra}`, cx, cy);
    };
    const leave = () => { cross.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); hideTip(); };
    hit.addEventListener("mousemove", move);
    hit.addEventListener("touchstart", move, { passive: true });
    hit.addEventListener("touchmove", move, { passive: true });
    hit.addEventListener("mouseleave", leave);
    hit.addEventListener("touchend", () => setTimeout(leave, 1200));
    container.appendChild(svg);
  }

  function defaultX(span) {
    const day = 24 * 3600 * 1000;
    if (span <= day * 1.1) return (d) => d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false });
    if (span <= day * 4.1) return (d) => d.toLocaleDateString("es-CL", { day: "2-digit", month: "short" }).replace(".", "") + " " + d.toLocaleTimeString("es-CL", { hour: "2-digit", hour12: false }) + "h";
    return (d) => d.toLocaleDateString("es-CL", { day: "2-digit", month: "short" }).replace(".", "");
  }
  function fullDate(d) {
    return d.toLocaleString("es-CL", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
  }

  function sparkline(data, color) {
    const W = 120, H = 26;
    const vals = data.map((d) => d.v).filter((v) => v != null);
    if (!vals.length) return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"></svg>`;
    const lo = Math.min(...vals), hi = Math.max(...vals);
    const X = (i) => (i / (data.length - 1)) * W;
    const Y = (v) => H - 3 - ((v - lo) / (hi - lo || 1)) * (H - 6);
    let d = "", pen = false;
    data.forEach((p, i) => { if (p.v == null) { pen = false; return; } d += (pen ? "L" : "M") + X(i).toFixed(1) + "," + Y(p.v).toFixed(1); pen = true; });
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="${color || "#165a43"}" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  }

  // Indicador semicircular de riesgo (0-100)
  function gauge(score, label) {
    const r = 56, cx = 70, cy = 70;
    const segs = [
      { from: 0, to: 25, c: "#3d8a4f" }, { from: 25, to: 50, c: "#c99a06" },
      { from: 50, to: 75, c: "#e0701f" }, { from: 75, to: 100, c: "#c62828" }
    ];
    const pt = (pct) => { const a = Math.PI * (1 - pct / 100); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
    let arcs = "";
    segs.forEach((s) => {
      const [x1, y1] = pt(s.from + 0.8), [x2, y2] = pt(s.to - 0.8);
      arcs += `<path d="M${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2}" stroke="${s.c}" stroke-width="12" fill="none" opacity=".9"/>`;
    });
    const [nx, ny] = pt(score);
    return `<svg viewBox="0 0 140 84" width="140" role="img" aria-label="Indicador de riesgo ${score} de 100: ${label}">${arcs}
      <line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="5" fill="currentColor"/>
      <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7" >${score}/100</text></svg>`;
  }


  /* Barras simples (p. ej. lluvia horaria) con tooltip por barra */
  function barChart(container, opts) {
    container.innerHTML = "";
    container.classList.add("chart");
    const W = Math.max(container.clientWidth || 600, 280), H = opts.height || 180;
    const m = { t: 12, r: 14, b: 26, l: 44 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const data = opts.data;
    const hi0 = Math.max(...data.map((d) => d.v), 1);
    const { ticks } = niceTicks(0, hi0 * 1.1, 4);
    const hi = ticks[ticks.length - 1] || hi0;
    const bw = iw / data.length;
    const Y = (v) => m.t + ih - (v / hi) * ih;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": opts.label || "Gráfico de barras" });
    ticks.forEach((tv) => {
      el("line", { x1: m.l, x2: W - m.r, y1: Y(tv), y2: Y(tv), class: "grid-line" }, svg);
      const tx = el("text", { x: m.l - 8, y: Y(tv) + 4, "text-anchor": "end", class: "axis-text" }, svg);
      tx.textContent = fmt(tv, 0);
    });
    const t0 = data[0].t.getTime(), t1 = data[data.length - 1].t.getTime();
    for (let i = 0; i <= 4; i++) {
      const idx = Math.round(((data.length - 1) * i) / 4);
      const tx = el("text", { x: m.l + bw * idx + bw / 2, y: H - 6, "text-anchor": i === 0 ? "start" : i === 4 ? "end" : "middle", class: "axis-text" }, svg);
      tx.textContent = defaultX(t1 - t0)(data[idx].t) + (t1 - t0 > 86400000 ? " " + data[idx].t.toLocaleTimeString("es-CL", { hour: "2-digit", hour12: false }) + "h" : "");
    }
    data.forEach((d, i) => {
      const x = m.l + bw * i + 1, h = Math.max(0, m.t + ih - Y(d.v));
      if (h > 0) el("rect", { x, y: Y(d.v), width: Math.max(1, bw - 2), height: h, rx: Math.min(3, bw / 3), class: "bar" }, svg);
      const hit = el("rect", { x: m.l + bw * i, y: m.t, width: bw, height: ih, fill: "transparent" }, svg);
      const show = (ev) => showTip(`<div class="t-head">${fullDate(d.t)}</div><div class="t-val">${fmt(d.v, opts.dec || 1)} ${opts.unit || ""}</div>`, ev.clientX, ev.clientY);
      hit.addEventListener("mousemove", show);
      hit.addEventListener("mouseleave", hideTip);
    });
    container.appendChild(svg);
  }

  window.Charts = { lineChart, barChart, sparkline, gauge, fmt, showTip, hideTip, fullDate };
})();
