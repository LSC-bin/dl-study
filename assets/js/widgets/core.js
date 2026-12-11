// 위젯 공통 도구
// 새 위젯 추가: DLW.register("이름", (el) => { ... el 안에 그리기 ... });
// 글에서는 [[widget:이름]] 으로 넣는다.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const registry = {};
  const COLORS = { blue: "#378ADD", coral: "#D85A30", teal: "#1D9E75", purple: "#7F77DD", gray: "#888780", amber: "#EF9F27" };
  function register(name, fn) { registry[name] = fn; }
  // HTML 요소 만들기
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === "style" && typeof attrs[k] === "object") Object.assign(e.style, attrs[k]);
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), attrs[k]);
      else if (k === "html") e.innerHTML = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    kids.flat().forEach((c) => { if (c != null) e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  }
  // SVG 요소 만들기
  function s(tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(w, hgt, label) {
    const e = s("svg", { viewBox: "0 0 " + w + " " + hgt, role: "img" });
    if (label) e.append(s("title", {}, label));
    return e;
  }
  function arrowDefs(root) {
    const d = s("defs");
    const m = s("marker", { id: "arr-" + Math.random().toString(36).slice(2, 8), viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" });
    m.append(s("path", { d: "M2 1L8 5L2 9", fill: "none", stroke: "context-stroke", "stroke-width": 1.5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    d.append(m);
    root.append(d);
    return "url(#" + m.id + ")";
  }
  // 슬라이더 한 줄
  function slider(label, min, max, step, value, onInput, fmtFn) {
    const fmt = fmtFn || ((v) => num(v, step < 1 ? (step < 0.1 ? 2 : 1) : 0));
    const inp = h("input", { type: "range", min, max, step, value });
    const out = h("span", { class: "val" }, fmt(+value));
    inp.addEventListener("input", () => { out.textContent = fmt(+inp.value); onInput(+inp.value); });
    const row = h("label", { class: "w-row" }, h("span", { style: { minWidth: "64px" } }, label), inp, out);
    row.input = inp;
    row.set = (v) => { inp.value = v; out.textContent = fmt(+inp.value); };
    return row;
  }
  function stat(label) {
    const v = h("div", { class: "v" }, "-");
    const box = h("div", { class: "w-stat" }, h("div", { class: "k" }, label), v);
    box.set = (t) => (v.textContent = t);
    return box;
  }
  function msg(text) { const m = h("div", { class: "w-msg" }, text || ""); m.set = (t) => (m.textContent = t); return m; }
  function num(v, d = 2) {
    if (Math.abs(v) < Math.pow(10, -d) / 2) v = 0;
    return v.toFixed(d).replace("-", "−");
  }
  function title(el, t) { el.append(h("div", { class: "w-title" }, t)); }
  // 좌표 변환기: 수학 좌표 → 화면 좌표
  function scaler(x0, x1, px0, px1) { return (v) => px0 + ((v - x0) / (x1 - x0)) * (px1 - px0); }
  // 반평면 w·p + b >= 0 을 사각형 영역으로 잘라 다각형 꼭짓점 반환
  function halfPlane(w1, w2, b, lo, hi) {
    const poly = [[lo, lo], [hi, lo], [hi, hi], [lo, hi]];
    const val = (p) => w1 * p[0] + w2 * p[1] + b;
    const out = [], edge = [];
    for (let i = 0; i < 4; i++) {
      const a = poly[i], c = poly[(i + 1) % 4], va = val(a), vc = val(c);
      if (va >= 0) out.push(a);
      if (va !== vc && (va >= 0) !== (vc >= 0)) { const k = va / (va - vc); const p = [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k]; out.push(p); edge.push(p); }
    }
    return { poly: out, edge };
  }
  // 0~1 범위의 두 입력 평면 그리기 (1장 위젯용)
  function plane(root, opt) {
    const lo = opt.lo, hi = opt.hi;
    const X = scaler(lo, hi, opt.px, opt.px + opt.size), Y = scaler(lo, hi, opt.py + opt.size, opt.py);
    const g = s("g");
    g.append(s("rect", { x: opt.px, y: opt.py, width: opt.size, height: opt.size, class: "frame" }));
    g.append(s("line", { x1: X(lo), y1: Y(0), x2: X(hi), y2: Y(0), class: "axis" }));
    g.append(s("line", { x1: X(0), y1: Y(lo), x2: X(0), y2: Y(hi), class: "axis" }));
    [0, 1].forEach((v) => {
      g.append(s("text", { class: "ts", x: X(v), y: Y(lo) + 16, "text-anchor": "middle" }, String(v)));
      g.append(s("text", { class: "ts", x: X(lo) - 8, y: Y(v), "text-anchor": "end", "dominant-baseline": "central" }, String(v)));
    });
    g.append(s("text", { class: "ts", x: X(hi) - 4, y: Y(lo) + 16, "text-anchor": "end" }, opt.xl || "x₁"));
    g.append(s("text", { class: "ts", x: X(lo) + 6, y: Y(hi) + 14 }, opt.yl || "x₂"));
    const region = s("polygon", { fill: COLORS.coral, opacity: 0.13 });
    const line = s("line", { stroke: COLORS.teal, "stroke-width": 2.5 });
    const pts = s("g");
    root.append(region, g, line, pts);
    return {
      X, Y, pts,
      setLine(w1, w2, b) {
        const hp = halfPlane(w1, w2, b, lo, hi);
        region.setAttribute("points", hp.poly.map((p) => X(p[0]) + "," + Y(p[1])).join(" "));
        if (hp.edge.length >= 2) { line.setAttribute("x1", X(hp.edge[0][0])); line.setAttribute("y1", Y(hp.edge[0][1])); line.setAttribute("x2", X(hp.edge[1][0])); line.setAttribute("y2", Y(hp.edge[1][1])); line.setAttribute("opacity", 1); }
        else line.setAttribute("opacity", 0);
      },
    };
  }
  window.DLW = { register, registry, h, s, svg, arrowDefs, slider, stat, msg, num, title, scaler, halfPlane, plane, COLORS };
})();
