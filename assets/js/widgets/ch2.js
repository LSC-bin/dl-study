// 2장 위젯: 손실 함수, 과적합, 데이터 나누기, 표현 학습
(function () {
  const { register, h, s, svg, slider, stat, msg, num, title, scaler, COLORS } = window.DLW;
  const staticSvg = (name, caption, markup) => register(name, (el) => { if (caption) title(el, caption); el.insertAdjacentHTML("beforeend", markup); });

  // 2-1 평균제곱오차를 정사각형으로
  register("mse-squares", (el) => {
    title(el, "기울기 a를 바꿔 보세요: 각 점의 제곱 오차가 정사각형 넓이로 그려집니다");
    const D = [[1, 2.1], [2, 3.9], [3, 6.2], [4, 7.8], [5, 10.3]];
    const X = (v) => 80 + v * 60, Y = (v) => 340 - v * 18.75;
    const root = svg(680, 380, "평균제곱오차");
    root.append(s("line", { x1: 80, y1: 340, x2: 460, y2: 340, class: "axis" }), s("line", { x1: 80, y1: 340, x2: 80, y2: 30, class: "axis" }), s("text", { class: "ts", x: 460, y: 372, "text-anchor": "end" }, "공부 시간 x"), s("text", { class: "ts", x: 88, y: 24 }, "점수 y"));
    for (let i = 1; i <= 6; i++) root.append(s("text", { class: "ts", x: X(i), y: 358, "text-anchor": "middle" }, String(i)));
    [4, 8, 12, 16].forEach((v) => root.append(s("text", { class: "ts", x: 70, y: Y(v), "text-anchor": "end", "dominant-baseline": "central" }, String(v))));
    const sq = s("g"), ln = s("line", { stroke: COLORS.teal, "stroke-width": 2.5 }), pts = s("g"), lst = s("g");
    D.forEach((d) => pts.append(s("circle", { cx: X(d[0]), cy: Y(d[1]), r: 6, fill: COLORS.blue })));
    const fa = s("text", { class: "th", x: 500, y: 60 }), mse = s("text", { class: "th", x: 500, y: 326, style: "font-size:20px" });
    root.append(sq, ln, pts, fa, s("text", { class: "ts", x: 500, y: 96 }, "각 점의 제곱 오차"), lst, s("text", { class: "th", x: 500, y: 300 }, "평균제곱오차"), mse);
    el.append(root);
    let sx = 0, sxx = 0; D.forEach((d) => { sx += d[0] * d[1]; sxx += d[0] * d[0]; }); const best = sx / sxx;
    const m = msg();
    const draw = (a) => {
      const xe = Math.min(6, 16.5 / a); ln.setAttribute("x1", X(0)); ln.setAttribute("y1", Y(0)); ln.setAttribute("x2", X(xe)); ln.setAttribute("y2", Y(a * xe));
      sq.innerHTML = ""; lst.innerHTML = ""; let tot = 0;
      D.forEach((d, i) => { const p = a * d[0], r = d[1] - p, side = Math.abs(r) * 18.75; tot += r * r; sq.append(s("rect", { x: X(d[0]), y: Math.min(Y(d[1]), Y(p)), width: side, height: side, fill: COLORS.coral, "fill-opacity": 0.18, stroke: COLORS.coral, "stroke-width": 0.8 }), s("line", { x1: X(d[0]), y1: Y(d[1]), x2: X(d[0]), y2: Y(p), stroke: COLORS.coral, "stroke-width": 1.5 })); lst.append(s("text", { class: "ts", x: 500, y: 122 + i * 24 }, "x=" + d[0] + ": (" + d[1] + " − " + num(p, 2) + ")² = " + num(r * r, 2))); });
      fa.textContent = "f(x) = " + num(a, 2) + " · x"; mse.textContent = num(tot / D.length, 3);
      m.set(Math.abs(a - best) < 0.03 ? "거의 최솟값입니다(a ≈ " + num(best, 2) + "). 정사각형들이 가장 작아졌습니다. 학습이란 이 지점을 찾는 일입니다." : "직선이 " + (a < best ? "너무 낮아" : "너무 높아") + " 오른쪽 점일수록 오차가 커집니다. 오차가 2배면 정사각형 넓이(벌점)는 4배입니다.");
    };
    el.append(slider("기울기 a", 0.5, 3.5, 0.05, 1.2, draw), m);
    draw(1.2);
  });

  // 2-1 교차 엔트로피 -log p
  register("cross-entropy", (el) => {
    title(el, "정답 클래스에 준 확률 p → 손실 −log p");
    const X = (p) => 80 + p * 400, Y = (l) => 290 - (l / 5) * 250;
    const root = svg(680, 330, "교차 엔트로피 곡선");
    root.append(s("line", { x1: 80, y1: 290, x2: 500, y2: 290, class: "axis" }), s("line", { x1: 80, y1: 290, x2: 80, y2: 30, class: "axis" }), s("text", { class: "ts", x: 510, y: 294 }, "p"), s("text", { class: "ts", x: 88, y: 24 }, "손실 −log p"));
    [0.25, 0.5, 0.75, 1].forEach((v) => root.append(s("text", { class: "ts", x: X(v), y: 308, "text-anchor": "middle" }, String(v))));
    [1, 2, 3, 4].forEach((v) => root.append(s("text", { class: "ts", x: 70, y: Y(v), "text-anchor": "end", "dominant-baseline": "central" }, String(v))));
    let d = ""; for (let i = 1; i <= 100; i++) { const p = i / 100; d += (i === 1 ? "M" : "L") + X(p) + " " + Y(-Math.log(p)); }
    const vl = s("line", { stroke: COLORS.coral, "stroke-dasharray": "4 3" }), hl = s("line", { stroke: COLORS.coral, "stroke-dasharray": "4 3" }), dot = s("circle", { r: 7, fill: COLORS.coral });
    const L = s("text", { class: "th", x: 530, y: 108, style: "font-size:20px" }), c1 = s("text", { class: "ts", x: 530, y: 150 }), c2 = s("text", { class: "ts", x: 530, y: 172 });
    root.append(s("path", { d, fill: "none", stroke: COLORS.purple, "stroke-width": 2.5 }), vl, hl, dot, s("text", { class: "th", x: 530, y: 80 }, "손실"), L, c1, c2);
    const m = msg();
    const draw = (p) => {
      const l = -Math.log(p); dot.setAttribute("cx", X(p)); dot.setAttribute("cy", Y(l));
      vl.setAttribute("x1", X(p)); vl.setAttribute("x2", X(p)); vl.setAttribute("y1", 290); vl.setAttribute("y2", Y(l));
      hl.setAttribute("x1", 80); hl.setAttribute("x2", X(p)); hl.setAttribute("y1", Y(l)); hl.setAttribute("y2", Y(l));
      L.textContent = num(l, 3); c1.textContent = "정답에 " + Math.round(p * 100) + "% 확신"; c2.textContent = "나머지 클래스에 " + Math.round((1 - p) * 100) + "%";
      m.set(p >= 0.99 ? "정답을 100% 확신하면 손실은 0입니다." : p >= 0.6 ? "정답 쪽으로 꽤 확신해 손실이 작습니다. 곡선도 완만해서 더 올려도 조금씩만 줄어듭니다." : p >= 0.2 ? "애매한 상태입니다. 정답 확률을 올리면 손실이 눈에 띄게 줄어듭니다." : "정답에 아주 낮은 확률을 줬습니다. p가 0에 가까울수록 손실이 끝없이 커집니다. 확신에 찬 오답에 가장 큰 벌점을 줍니다.");
    };
    const sl = slider("정답 확률 p", 0.01, 1, 0.001, 0.3, draw, (v) => num(v, 3));
    el.append(sl, root, h("div", { class: "w-row" },
      h("button", { onclick: () => { sl.set(0.297); draw(0.297); } }, "3장 예: 학습 전 (p = 0.297)"),
      h("button", { onclick: () => { sl.set(0.656); draw(0.656); } }, "3장 예: 한 번 학습 후 (p = 0.656)"),
      h("button", { onclick: () => { sl.set(0.333); draw(0.333); } }, "무작위 3지선다 (p = 1/3)")), m);
    draw(0.3);
  });

  // 2-2 다항식 차수와 과적합
  register("overfit-poly", (el) => {
    title(el, "곡선의 차수(손잡이 개수)를 바꿔 보세요");
    const C = [[-0.028], [0.94115, -0.028], [0.75819, 0.94115, -0.30785], [-2.31544, 0.75819, 2.45163, -0.30785], [2.71723, -2.31544, -1.72741, 2.45163, -0.04467], [-0.71869, 2.71723, -1.48835, -1.72741, 2.27134, -0.04467], [8.87409, -0.71869, -9.38741, -1.48835, 2.2295, 2.27134, -0.22793], [-6.0744, 8.87409, 8.65063, -9.38741, -5.44391, 2.2295, 2.6686, -0.22793], [75.5012, -6.0744, -118.58605, 8.65063, 54.78914, -5.44391, -7.61532, 2.6686, -0.00067], [84.93999, 75.5012, -157.97726, -118.58605, 93.97364, 54.78914, -22.05996, -7.61532, 3.48072, -0.00067]];
    const XT = [-0.95, -0.74, -0.53, -0.32, -0.11, 0.11, 0.32, 0.53, 0.74, 0.95], YT = [0.35, -1.37, -0.89, -0.98, -0.44, 0.27, 0.33, 0.94, 0.52, 0.99];
    const XS = [-0.84, -0.58, -0.33, -0.07, 0.19, 0.45, 0.7, 0.96], YS = [-0.43, -1.06, -0.93, -0.39, 0.3, 0.89, 0.93, 0.07];
    const pv = (c, x) => c.reduce((a, k) => a * x + k, 0), mse = (c, X, Y) => X.reduce((a, x, i) => a + (pv(c, x) - Y[i]) ** 2, 0) / X.length;
    const TR = C.map((c) => mse(c, XT, YT)), TE = C.map((c) => mse(c, XS, YS));
    const PX = (x) => 220 + x * 170, PY = (y) => 190 - y * 70, EX = (d) => 455 + d * 21.5, EY = (e) => 285 - (Math.min(e, 0.65) / 0.65) * 235;
    const root = svg(680, 340, "과적합");
    const cid = "cp" + Math.random().toString(36).slice(2, 7); const defs = s("defs"); const cp = s("clipPath", { id: cid }); cp.append(s("rect", { x: 40, y: 40, width: 360, height: 300 })); defs.append(cp);
    root.append(defs, s("rect", { x: 40, y: 40, width: 360, height: 290, class: "frame" }), s("line", { x1: 40, y1: 190, x2: 400, y2: 190, class: "grid" }), s("rect", { x: 440, y: 40, width: 220, height: 250, class: "frame" }));
    const cv = s("polyline", { fill: "none", stroke: COLORS.teal, "stroke-width": 2.5, "clip-path": "url(#" + cid + ")" });
    root.append(cv);
    XT.forEach((x, i) => root.append(s("circle", { cx: PX(x), cy: PY(YT[i]), r: 6, fill: COLORS.blue })));
    XS.forEach((x, i) => root.append(s("circle", { cx: PX(x), cy: PY(YS[i]), r: 6, fill: "none", stroke: COLORS.coral, "stroke-width": 2 })));
    root.append(s("polyline", { points: TR.map((e, d) => EX(d) + "," + EY(e)).join(" "), fill: "none", stroke: COLORS.blue, "stroke-width": 2 }), s("polyline", { points: TE.map((e, d) => EX(d) + "," + EY(e)).join(" "), fill: "none", stroke: COLORS.coral, "stroke-width": 2 }));
    [0, 3, 6, 9].forEach((d) => root.append(s("text", { class: "ts", x: EX(d), y: 304, "text-anchor": "middle" }, String(d))));
    [0.2, 0.4, 0.6].forEach((v) => root.append(s("text", { class: "ts", x: 434, y: EY(v), "text-anchor": "end", "dominant-baseline": "central" }, String(v))));
    root.append(s("text", { class: "ts", x: 550, y: 324, "text-anchor": "middle" }, "차수"), s("text", { class: "ts", x: 440, y: 30 }, "평균제곱오차"));
    const cur = s("line", { stroke: "var(--text-2)", "stroke-dasharray": "3 3", y1: 40, y2: 290 }), d1 = s("circle", { r: 5, fill: COLORS.blue }), d2 = s("circle", { r: 5, fill: COLORS.coral });
    root.append(cur, d1, d2);
    const s1 = stat("학습 오차 R̂"), s2 = stat("새 데이터 오차"), s3 = stat("차이 (일반화 오차)"); const m = msg();
    el.append(h("div", { class: "w-legend" }, h("span", {}, h("i", { style: { background: COLORS.blue } }), "학습 데이터 10개 (기출)"), h("span", {}, h("i", { style: { border: "2px solid " + COLORS.coral, boxSizing: "border-box" } }), "새 데이터 8개 (진짜 시험)")));
    const draw = (d) => {
      let p = ""; for (let i = 0; i <= 240; i++) { const x = -1.05 + (i * 2.1) / 240; p += PX(x) + "," + PY(Math.max(-5, Math.min(5, pv(C[d], x)))) + " "; }
      cv.setAttribute("points", p); cur.setAttribute("x1", EX(d)); cur.setAttribute("x2", EX(d));
      d1.setAttribute("cx", EX(d)); d1.setAttribute("cy", EY(TR[d])); d2.setAttribute("cx", EX(d)); d2.setAttribute("cy", EY(TE[d]));
      s1.set(num(TR[d], 3)); s2.set(num(TE[d], 3)); s3.set(num(TE[d] - TR[d], 3));
      m.set(d <= 1 ? "곡선이 너무 단순해 기출도 새 문제도 잘 못 맞힙니다(과소적합)." : d === 3 ? "새 데이터 오차가 가장 작은 지점입니다. 데이터의 진짜 모양(물결)을 잡았습니다." : d >= 8 ? "기출 10개를 거의 정확히 지나가 학습 오차가 0에 가깝지만, 점 사이와 양 끝에서 크게 휘어 새 데이터를 망칩니다(과적합)." : "차수를 올릴수록 학습 오차(파랑)는 계속 줄지만, 새 데이터 오차(주황)는 3차 이후 다시 늘어납니다.");
    };
    el.append(slider("차수", 0, 9, 1, 1, draw, (v) => v + "차"), root, h("div", { class: "w-grid" }, s1, s2, s3), m);
    draw(1);
  });

  staticSvg("split-flow", "데이터 세 몫의 쓰임", `<svg viewBox="0 0 680 280" role="img"><title>학습 검증 테스트</title>
<defs><marker id="asf" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5"/></marker></defs>
<g class="c-teal"><rect x="40" y="40" width="320" height="40" rx="4" stroke-width="0.5"/><text class="th" x="200" y="60" text-anchor="middle" dominant-baseline="central">학습 데이터 (약 60~80%)</text></g>
<g class="c-purple"><rect x="360" y="40" width="160" height="40" rx="4" stroke-width="0.5"/><text class="th" x="440" y="60" text-anchor="middle" dominant-baseline="central">검증 데이터</text></g>
<g class="c-coral"><rect x="520" y="40" width="120" height="40" rx="4" stroke-width="0.5"/><text class="th" x="580" y="60" text-anchor="middle" dominant-baseline="central">테스트 데이터</text></g>
<line x1="190" y1="82" x2="190" y2="126" class="arr" marker-end="url(#asf)"/><line x1="440" y1="82" x2="440" y2="126" class="arr" marker-end="url(#asf)"/><line x1="590" y1="82" x2="590" y2="126" class="arr" marker-end="url(#asf)"/>
<g class="c-teal"><rect x="40" y="130" width="300" height="56" rx="8" stroke-width="0.5"/><text class="th" x="190" y="148" text-anchor="middle" dominant-baseline="central">매개변수 θ 학습</text><text class="ts" x="190" y="168" text-anchor="middle" dominant-baseline="central">가중치·편향 맞추기</text></g>
<g class="c-purple"><rect x="355" y="130" width="170" height="56" rx="8" stroke-width="0.5"/><text class="th" x="440" y="148" text-anchor="middle" dominant-baseline="central">하이퍼파라미터</text><text class="ts" x="440" y="168" text-anchor="middle" dominant-baseline="central">차수·학습률 고르기</text></g>
<g class="c-coral"><rect x="540" y="130" width="100" height="56" rx="8" stroke-width="0.5"/><text class="th" x="590" y="148" text-anchor="middle" dominant-baseline="central">최종 보고</text><text class="ts" x="590" y="168" text-anchor="middle" dominant-baseline="central">딱 한 번</text></g>
<path d="M440 186 L440 226 L190 226 L190 190" class="arr" marker-end="url(#asf)"/><text class="ts" x="315" y="246" text-anchor="middle">설정을 바꿔 다시 학습 (여러 번 반복)</text></svg>`);

  // 2-3 테스트 데이터로 고르면 점수가 부풀려진다
  register("coin-models", (el) => {
    title(el, "동전 던지기로 O/X를 찍는 모델들 중 테스트 점수 1등을 고르면?");
    const X = (k) => 70 + k * 27.5;
    const root = svg(680, 250, "무작위 모델 점수 분포");
    root.append(s("line", { x1: 60, y1: 200, x2: 640, y2: 200, class: "axis" }), s("text", { class: "ts", x: 350, y: 240, "text-anchor": "middle" }, "테스트 20문제 중 맞힌 개수"), s("text", { class: "ts", x: 60, y: 20 }, "모델 수"));
    [0, 5, 10, 15, 20].forEach((k) => root.append(s("text", { class: "ts", x: X(k), y: 218, "text-anchor": "middle" }, String(k))));
    const bars = s("g"); root.append(bars);
    const s0 = stat("만든 모델 수"), s1 = stat("1등 모델의 테스트 점수"), s2 = stat("같은 모델, 새 문제 1,000개");
    const m = msg("버튼을 눌러 보세요. 여러 번 눌러도 됩니다.");
    const ans = Array.from({ length: 20 }, () => Math.random() < 0.5);
    const run = (n) => {
      const cnt = new Array(21).fill(0); let best = -1;
      for (let k = 0; k < n; k++) { let c = 0; for (let q = 0; q < 20; q++) if ((Math.random() < 0.5) === ans[q]) c++; cnt[c]++; if (c > best) best = c; }
      const mx = Math.max(...cnt); bars.innerHTML = "";
      cnt.forEach((v, k) => { if (!v) return; const hgt = (v / mx) * 160; bars.append(s("rect", { x: X(k) - 11, y: 200 - hgt, width: 22, height: hgt, rx: 2, fill: k === best ? COLORS.coral : "#B4B2A9" })); });
      let fresh = 0; for (let q = 0; q < 1000; q++) if (Math.random() < 0.5) fresh++;
      s0.set(n.toLocaleString()); s1.set(best + "/20 (" + Math.round((best / 20) * 100) + "%)"); s2.set((fresh / 10).toFixed(1) + "%");
      m.set(n === 1 ? "모델이 하나뿐이면 테스트 점수가 대체로 50% 근처로, 진짜 실력과 비슷합니다." : n.toLocaleString() + "개 중 테스트 1등(주황)을 골랐더니 " + Math.round((best / 20) * 100) + "%. 하지만 새 문제에서는 다시 50% 근처입니다. 많이 고를수록 '운 좋게 이 20문제를 잘 찍은 모델'이 뽑힐 뿐입니다.");
    };
    el.append(h("div", { class: "w-row" }, ...[1, 10, 100, 1000].map((n) => h("button", { onclick: () => run(n) }, "모델 " + n.toLocaleString() + "개"))), root, h("div", { class: "w-grid" }, s0, s1, s2), m);
    run(1);
  });

  staticSvg("shallow-deep", "얕은 학습과 딥러닝의 처리 과정", `<svg viewBox="0 0 680 290" role="img"><title>얕은 학습과 딥러닝</title>
<defs><marker id="asd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5"/></marker></defs>
<text class="th" x="40" y="34">얕은 학습</text>
<g class="c-gray"><rect x="40" y="50" width="110" height="56" rx="8" stroke-width="0.5"/><text class="th" x="95" y="68" text-anchor="middle" dominant-baseline="central">입력</text><text class="ts" x="95" y="88" text-anchor="middle" dominant-baseline="central">픽셀</text></g>
<line x1="150" y1="78" x2="186" y2="78" class="arr" marker-end="url(#asd)"/>
<g class="c-gray"><rect x="190" y="50" width="250" height="56" rx="8" stroke-width="0.5" stroke-dasharray="4 3"/><text class="th" x="315" y="68" text-anchor="middle" dominant-baseline="central">사람이 설계한 특징</text><text class="ts" x="315" y="88" text-anchor="middle" dominant-baseline="central">특징 공학: 귀 모양, 털 무늬 공식</text></g>
<line x1="440" y1="78" x2="476" y2="78" class="arr" marker-end="url(#asd)"/>
<g class="c-teal"><rect x="480" y="50" width="160" height="56" rx="8" stroke-width="0.5"/><text class="th" x="560" y="68" text-anchor="middle" dominant-baseline="central">분류기</text><text class="ts" x="560" y="88" text-anchor="middle" dominant-baseline="central">SVM, 결정 트리</text></g>
<text class="th" x="40" y="160">딥러닝</text>
<g class="c-gray"><rect x="40" y="176" width="110" height="56" rx="8" stroke-width="0.5"/><text class="th" x="95" y="194" text-anchor="middle" dominant-baseline="central">입력</text><text class="ts" x="95" y="214" text-anchor="middle" dominant-baseline="central">픽셀</text></g>
<line x1="150" y1="204" x2="176" y2="204" class="arr" marker-end="url(#asd)"/>
<g class="c-teal"><rect x="180" y="176" width="100" height="56" rx="8" stroke-width="0.5"/><text class="th" x="230" y="194" text-anchor="middle" dominant-baseline="central">층 1</text><text class="ts" x="230" y="214" text-anchor="middle" dominant-baseline="central">선</text></g>
<line x1="280" y1="204" x2="306" y2="204" class="arr" marker-end="url(#asd)"/>
<g class="c-teal"><rect x="310" y="176" width="100" height="56" rx="8" stroke-width="0.5"/><text class="th" x="360" y="194" text-anchor="middle" dominant-baseline="central">층 2</text><text class="ts" x="360" y="214" text-anchor="middle" dominant-baseline="central">모양</text></g>
<line x1="410" y1="204" x2="436" y2="204" class="arr" marker-end="url(#asd)"/>
<g class="c-teal"><rect x="440" y="176" width="100" height="56" rx="8" stroke-width="0.5"/><text class="th" x="490" y="194" text-anchor="middle" dominant-baseline="central">층 3</text><text class="ts" x="490" y="214" text-anchor="middle" dominant-baseline="central">물체</text></g>
<line x1="540" y1="204" x2="566" y2="204" class="arr" marker-end="url(#asd)"/>
<g class="c-teal"><rect x="570" y="176" width="70" height="56" rx="8" stroke-width="0.5"/><text class="th" x="605" y="204" text-anchor="middle" dominant-baseline="central">분류</text></g>
<rect x="40" y="258" width="14" height="14" rx="3" fill="#E1F5EE" stroke="#0F6E56" stroke-width="0.5"/><text class="ts" x="62" y="265" dominant-baseline="central">데이터로 학습하는 부분</text>
<rect x="240" y="258" width="14" height="14" rx="3" fill="#F1EFE8" stroke="#5F5E5A" stroke-width="0.5" stroke-dasharray="3 2"/><text class="ts" x="262" y="265" dominant-baseline="central">사람이 설계하는 부분</text></svg>`);

  staticSvg("feature-hierarchy", "층이 깊어질수록 표현이 추상적으로 (단순화한 그림)", `<svg viewBox="0 0 680 240" role="img"><title>픽셀에서 얼굴까지</title>
<defs><marker id="afh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5"/></marker></defs>
<rect x="30" y="30" width="130" height="130" rx="8" class="frame"/><rect x="195" y="30" width="130" height="130" rx="8" class="frame"/><rect x="360" y="30" width="130" height="130" rx="8" class="frame"/><rect x="525" y="30" width="130" height="130" rx="8" class="frame"/>
<g fill="var(--text-2)"><rect x="57" y="38" width="18" height="18"/><rect x="76" y="38" width="18" height="18"/><rect x="95" y="38" width="18" height="18"/><rect x="114" y="38" width="18" height="18"/><rect x="38" y="57" width="18" height="18"/><rect x="133" y="57" width="18" height="18"/><rect x="38" y="76" width="18" height="18"/><rect x="57" y="76" width="18" height="18"/><rect x="114" y="76" width="18" height="18"/><rect x="133" y="76" width="18" height="18"/><rect x="38" y="95" width="18" height="18"/><rect x="133" y="95" width="18" height="18"/><rect x="38" y="114" width="18" height="18"/><rect x="76" y="114" width="18" height="18"/><rect x="95" y="114" width="18" height="18"/><rect x="133" y="114" width="18" height="18"/><rect x="57" y="133" width="18" height="18"/><rect x="76" y="133" width="18" height="18"/><rect x="95" y="133" width="18" height="18"/><rect x="114" y="133" width="18" height="18"/></g>
<g stroke="#7F77DD" stroke-width="3" stroke-linecap="round"><line x1="215" y1="52" x2="245" y2="52"/><line x1="270" y1="45" x2="300" y2="65"/><line x1="290" y1="85" x2="290" y2="115"/><line x1="215" y1="90" x2="215" y2="120"/><line x1="240" y1="140" x2="265" y2="120"/><line x1="280" y1="140" x2="310" y2="140"/></g>
<g fill="none" stroke="#1D9E75" stroke-width="3" stroke-linecap="round"><circle cx="395" cy="68" r="9"/><circle cx="455" cy="68" r="9"/><path d="M395 115 Q425 138 455 115"/><path d="M372 110 A55 55 0 0 1 400 46"/></g>
<g fill="none" stroke="#D85A30" stroke-width="3" stroke-linecap="round"><circle cx="590" cy="95" r="52"/><circle cx="572" cy="82" r="6"/><circle cx="608" cy="82" r="6"/><path d="M568 110 Q590 128 612 110"/></g>
<line x1="164" y1="95" x2="191" y2="95" class="arr" marker-end="url(#afh)"/><line x1="329" y1="95" x2="356" y2="95" class="arr" marker-end="url(#afh)"/><line x1="494" y1="95" x2="521" y2="95" class="arr" marker-end="url(#afh)"/>
<text class="th" x="95" y="184" text-anchor="middle">입력: 픽셀</text><text class="ts" x="95" y="204" text-anchor="middle">밝기 숫자들</text><text class="th" x="260" y="184" text-anchor="middle">층 1: 선</text><text class="ts" x="260" y="204" text-anchor="middle">모서리와 방향</text><text class="th" x="425" y="184" text-anchor="middle">층 2: 부분</text><text class="ts" x="425" y="204" text-anchor="middle">눈, 입, 윤곽</text><text class="th" x="590" y="184" text-anchor="middle">층 3: 물체</text><text class="ts" x="590" y="204" text-anchor="middle">얼굴</text></svg>`);

  // 2-4 더 알아보기: 좋은 특징 하나가 문제를 바꾼다
  register("feature-xor", (el) => {
    title(el, "특징 s = (x₁ − x₂)² 하나로 본 XOR: 수직선 위에서 한 점(0.5)으로 나뉜다");
    const root = svg(680, 150, "특징 공학으로 XOR 풀기");
    const X = scaler(-0.2, 1.2, 60, 620);
    root.append(s("line", { x1: 60, y1: 80, x2: 620, y2: 80, class: "axis" }), s("line", { x1: X(0.5), y1: 40, x2: X(0.5), y2: 120, stroke: COLORS.teal, "stroke-width": 2.5, "stroke-dasharray": "6 4" }), s("text", { class: "ts", x: X(0.5) + 6, y: 36 }, "s = 0.5 경계"));
    [[0, "(0,0), (1,1)", COLORS.blue, -1], [1, "(0,1), (1,0)", COLORS.coral, 1]].forEach(([v, t, c]) => { root.append(s("circle", { cx: X(v) - 8, cy: 80, r: 10, fill: c, opacity: 0.85 }), s("circle", { cx: X(v) + 8, cy: 80, r: 10, fill: c, opacity: 0.85 }), s("text", { class: "ts", x: X(v), y: 114, "text-anchor": "middle" }, "s = " + v + " ← " + t)); });
    el.append(root, msg("평면에서는 엇갈려 있던 네 점이, 사람이 고른 특징 하나로 바꾸면 수직선 위 두 무더기로 나뉩니다. 이렇게 특징을 사람이 궁리하는 것이 특징 공학이고, 딥러닝은 이 일을 은닉층이 데이터로 배웁니다."));
  });
})();
