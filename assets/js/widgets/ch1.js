// 1장 위젯: 뉴런, 논리 게이트, XOR, 은닉층, 퍼셉트론 학습, 활성화 함수
(function () {
  const { register, h, s, svg, arrowDefs, slider, stat, msg, num, title, scaler, plane, COLORS } = window.DLW;
  const staticSvg = (name, caption, markup) => register(name, (el) => { if (caption) title(el, caption); el.insertAdjacentHTML("beforeend", markup); });
  const step = (z) => (z >= 0 ? 1 : 0);
  const CORNERS = [[0, 0], [0, 1], [1, 0], [1, 1]];

  // 1-1 뉴런 하나 계산기
  register("neuron-calc", (el) => {
    title(el, "뉴런 하나: z = w₁x₁ + w₂x₂ + b, 출력 y = 계단(z)");
    const st = { x1: 0.8, x2: 0.3, w1: 1, w2: 1, b: -1 };
    const root = svg(680, 330, "뉴런의 결정 직선과 입력 점");
    const P = plane(root, { lo: -0.5, hi: 1.5, px: 60, py: 20, size: 280 });
    const dot = s("circle", { r: 9, stroke: "var(--text)", "stroke-width": 2 });
    root.append(dot);
    const formula = s("text", { class: "th", x: 380, y: 60 });
    const zt = s("text", { class: "t", x: 380, y: 100 });
    const yt = s("text", { class: "th", x: 380, y: 140 });
    root.append(formula, zt, yt,
      s("text", { class: "ts", x: 380, y: 200 }, "주황 영역: z ≥ 0 → 출력 1"),
      s("text", { class: "ts", x: 380, y: 222 }, "흰 영역: z < 0 → 출력 0"),
      s("text", { class: "ts", x: 380, y: 244 }, "초록 직선: z = 0 (결정 경계)"),
      s("text", { class: "ts", x: 380, y: 266 }, "w는 직선의 기울기, b는 위치를 바꿉니다"));
    el.append(root);
    const m = msg();
    const draw = () => {
      const z = st.w1 * st.x1 + st.w2 * st.x2 + st.b, y = step(z);
      P.setLine(st.w1, st.w2, st.b);
      dot.setAttribute("cx", P.X(st.x1)); dot.setAttribute("cy", P.Y(st.x2)); dot.setAttribute("fill", y ? COLORS.coral : COLORS.blue);
      formula.textContent = "z = " + num(st.w1, 1) + "·" + num(st.x1, 1) + " + " + num(st.w2, 1) + "·" + num(st.x2, 1) + " + (" + num(st.b, 1) + ")";
      zt.textContent = "= " + num(z, 2);
      yt.textContent = "출력 y = " + y + (z >= 0 ? "  (z ≥ 0이라 켜짐)" : "  (z < 0이라 꺼짐)");
      m.set(y ? "입력 점이 직선의 주황색 쪽에 있어서 뉴런이 켜졌습니다." : "입력 점이 직선의 흰색 쪽에 있어서 뉴런이 꺼져 있습니다. b를 올리면 직선이 물러나 켜지기 쉬워집니다.");
    };
    el.append(
      slider("입력 x₁", -0.5, 1.5, 0.1, st.x1, (v) => { st.x1 = v; draw(); }),
      slider("입력 x₂", -0.5, 1.5, 0.1, st.x2, (v) => { st.x2 = v; draw(); }),
      slider("가중치 w₁", -2, 2, 0.1, st.w1, (v) => { st.w1 = v; draw(); }),
      slider("가중치 w₂", -2, 2, 0.1, st.w2, (v) => { st.w2 = v; draw(); }),
      slider("편향 b", -3, 3, 0.1, st.b, (v) => { st.b = v; draw(); }), m);
    draw();
  });

  // 1-2 논리 게이트 만들기
  register("gate-explorer", (el) => {
    title(el, "가중치와 편향을 바꿔 논리 게이트 만들기");
    const PRE = { AND: [1, 1, -1.5], OR: [1, 1, -0.5], NAND: [-1, -1, 1.5], "NOT(x₁)": [-1, 0, 0.5] };
    const TARGET = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], NAND: [1, 1, 1, 0], "NOT(x₁)": [1, 1, 0, 0] };
    let goal = "AND";
    const st = { w1: 0.5, w2: 0.5, b: 0 };
    const btns = h("div", { class: "w-row" }, "목표 게이트:");
    const sliders = {};
    Object.keys(PRE).forEach((k) => btns.append(h("button", { onclick: () => { goal = k; draw(); } }, k)));
    const fill = h("button", { onclick: () => { [st.w1, st.w2, st.b] = PRE[goal]; sliders.w1.set(st.w1); sliders.w2.set(st.w2); sliders.b.set(st.b); draw(); } }, "노트의 정답 값 넣기");
    btns.append(fill);
    const root = svg(680, 300, "논리 게이트의 결정 직선");
    const P = plane(root, { lo: -0.5, hi: 1.5, px: 50, py: 10, size: 260 });
    el.append(btns, root);
    const tbl = h("table", { class: "w-table" });
    const m = msg();
    sliders.w1 = slider("w₁", -2, 2, 0.1, st.w1, (v) => { st.w1 = v; draw(); });
    sliders.w2 = slider("w₂", -2, 2, 0.1, st.w2, (v) => { st.w2 = v; draw(); });
    sliders.b = slider("b", -3, 3, 0.1, st.b, (v) => { st.b = v; draw(); });
    el.append(sliders.w1, sliders.w2, sliders.b, tbl, m);
    const draw = () => {
      P.setLine(st.w1, st.w2, st.b);
      P.pts.innerHTML = "";
      let ok = 0;
      const rows = CORNERS.map((c, i) => {
        const z = st.w1 * c[0] + st.w2 * c[1] + st.b, y = step(z), t = TARGET[goal][i];
        if (y === t) ok++;
        P.pts.append(s("circle", { cx: P.X(c[0]), cy: P.Y(c[1]), r: 10, fill: t ? COLORS.coral : COLORS.blue, stroke: y === t ? "none" : "var(--text)", "stroke-width": 3 }));
        return "<tr><td>(" + c[0] + ", " + c[1] + ")</td><td>" + num(z, 1) + "</td><td>" + y + "</td><td>" + t + '</td><td class="' + (y === t ? "ok" : "bad") + '">' + (y === t ? "맞음" : "틀림") + "</td></tr>";
      });
      tbl.innerHTML = "<tr><th>입력</th><th>z</th><th>출력</th><th>" + goal + " 레이블</th><th>결과</th></tr>" + rows.join("");
      m.set(ok === 4 ? goal + " 완성! 네 입력 모두 맞혔습니다. 정답 직선은 하나가 아니라 여러 개입니다." : goal + "까지 " + (4 - ok) + "개 남았습니다. 점 색깔은 레이블(주황 1, 파랑 0), 검은 테두리는 틀린 점입니다.");
    };
    draw();
  });

  // 1-3 XOR 직선 하나로 나누기 도전
  register("xor-challenge", (el) => {
    title(el, "직선 하나로 XOR 네 점을 나눠 보세요");
    const T = [0, 1, 1, 0];
    const st = { w1: 1, w2: 1, b: -0.5 };
    const root = svg(680, 300, "XOR 네 점과 직선");
    const P = plane(root, { lo: -0.5, hi: 1.5, px: 50, py: 10, size: 260 });
    const X = P.X, Y = P.Y;
    root.append(s("line", { x1: X(0), y1: Y(1), x2: X(1), y2: Y(0), stroke: COLORS.coral, "stroke-dasharray": "5 4", "stroke-width": 1.2 }), s("line", { x1: X(0), y1: Y(0), x2: X(1), y2: Y(1), stroke: COLORS.gray, "stroke-dasharray": "5 4", "stroke-width": 1.2 }));
    root.append(s("text", { class: "ts", x: 350, y: 40 }, "주황 점선: 레이블 1끼리 이은 선"), s("text", { class: "ts", x: 350, y: 62 }, "회색 점선: 레이블 0끼리 이은 선"), s("text", { class: "ts", x: 350, y: 84 }, "두 점선이 X자로 엇갈립니다"));
    const score = s("text", { class: "th", x: 350, y: 140 });
    const best = s("text", { class: "t", x: 350, y: 170 });
    root.append(score, best);
    el.append(root);
    const sl = {
      w1: slider("w₁", -3, 3, 0.1, st.w1, (v) => { st.w1 = v; draw(); }),
      w2: slider("w₂", -3, 3, 0.1, st.w2, (v) => { st.w2 = v; draw(); }),
      b: slider("b", -3, 3, 0.1, st.b, (v) => { st.b = v; draw(); }),
    };
    const m = msg("무작위 시도는 가중치와 편향을 −3~3 사이에서 1,000번 뽑아 가장 잘 맞힌 경우를 찾습니다.");
    const count = (w1, w2, b) => CORNERS.reduce((a, c, i) => a + (step(w1 * c[0] + w2 * c[1] + b) === T[i] ? 1 : 0), 0);
    const btn = h("button", { onclick: () => {
      let top = -1, arg = null; const hist = [0, 0, 0, 0, 0];
      for (let i = 0; i < 1000; i++) { const w1 = Math.random() * 6 - 3, w2 = Math.random() * 6 - 3, b = Math.random() * 6 - 3; const c = count(w1, w2, b); hist[c]++; if (c > top) { top = c; arg = [w1, w2, b]; } }
      [st.w1, st.w2, st.b] = arg.map((v) => Math.round(v * 10) / 10); sl.w1.set(st.w1); sl.w2.set(st.w2); sl.b.set(st.b); draw();
      best.textContent = "1,000번 중 최고 " + top + "/4 · 4/4는 " + hist[4] + "번";
      m.set("1,000번 시도 중 4개를 모두 맞힌 경우는 0번입니다. 최고 기록은 3개이고, 가장 잘 된 직선을 화면에 그렸습니다.");
    } }, "무작위로 1,000번 시도");
    el.append(sl.w1, sl.w2, sl.b, h("div", { class: "w-row" }, btn, h("button", { onclick: () => { [st.w1, st.w2, st.b] = [1, 1, -0.5]; sl.w1.set(1); sl.w2.set(1); sl.b.set(-0.5); draw(); } }, "OR로 되돌리기")), m);
    const draw = () => {
      P.setLine(st.w1, st.w2, st.b);
      P.pts.innerHTML = "";
      CORNERS.forEach((c, i) => { const y = step(st.w1 * c[0] + st.w2 * c[1] + st.b); P.pts.append(s("circle", { cx: X(c[0]), cy: Y(c[1]), r: 10, fill: T[i] ? COLORS.coral : COLORS.blue, stroke: y === T[i] ? "none" : "var(--text)", "stroke-width": 3 })); });
      score.textContent = "맞힌 개수: " + count(st.w1, st.w2, st.b) + " / 4";
    };
    draw();
  });

  staticSvg("xor-proof", "XOR이 뉴런 하나로 불가능한 이유 (증명 흐름)", `<svg viewBox="0 0 680 430" role="img"><title>XOR 불가능 증명 흐름</title>
<defs><marker id="ap" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5"/></marker></defs>
<g class="c-purple"><rect x="30" y="40" width="140" height="56" rx="8" stroke-width="0.5"/><text class="th" x="100" y="60" text-anchor="middle" dominant-baseline="central">① b &lt; 0</text><text class="ts" x="100" y="80" text-anchor="middle" dominant-baseline="central">(0,0) → 0</text></g>
<g class="c-purple"><rect x="190" y="40" width="140" height="56" rx="8" stroke-width="0.5"/><text class="th" x="260" y="60" text-anchor="middle" dominant-baseline="central">② w₂ + b ≥ 0</text><text class="ts" x="260" y="80" text-anchor="middle" dominant-baseline="central">(0,1) → 1</text></g>
<g class="c-purple"><rect x="350" y="40" width="140" height="56" rx="8" stroke-width="0.5"/><text class="th" x="420" y="60" text-anchor="middle" dominant-baseline="central">③ w₁ + b ≥ 0</text><text class="ts" x="420" y="80" text-anchor="middle" dominant-baseline="central">(1,0) → 1</text></g>
<g class="c-purple"><rect x="510" y="40" width="140" height="56" rx="8" stroke-width="0.5"/><text class="th" x="580" y="60" text-anchor="middle" dominant-baseline="central">④ w₁+w₂+b &lt; 0</text><text class="ts" x="580" y="80" text-anchor="middle" dominant-baseline="central">(1,1) → 0</text></g>
<line x1="260" y1="96" x2="260" y2="138" class="arr" marker-end="url(#ap)"/><line x1="420" y1="96" x2="420" y2="138" class="arr" marker-end="url(#ap)"/>
<g class="c-gray"><rect x="200" y="140" width="280" height="56" rx="8" stroke-width="0.5"/><text class="th" x="340" y="160" text-anchor="middle" dominant-baseline="central">②와 ③을 더하기</text><text class="ts" x="340" y="180" text-anchor="middle" dominant-baseline="central">w₁ + w₂ + 2b ≥ 0</text></g>
<line x1="340" y1="196" x2="340" y2="238" class="arr" marker-end="url(#ap)"/><path d="M100 96 L100 268 L198 268" class="arr" marker-end="url(#ap)"/>
<g class="c-gray"><rect x="200" y="240" width="280" height="56" rx="8" stroke-width="0.5"/><text class="th" x="340" y="260" text-anchor="middle" dominant-baseline="central">w₁ + w₂ + b ≥ −b &gt; 0</text><text class="ts" x="340" y="280" text-anchor="middle" dominant-baseline="central">①에서 b가 음수라 −b는 양수</text></g>
<line x1="340" y1="296" x2="340" y2="348" class="arr" marker-end="url(#ap)"/><path d="M580 96 L580 378 L482 378" class="arr" marker-end="url(#ap)"/>
<g class="c-red"><rect x="200" y="350" width="280" height="56" rx="8" stroke-width="0.5"/><text class="th" x="340" y="370" text-anchor="middle" dominant-baseline="central">양수인데 음수여야 함: 모순</text><text class="ts" x="340" y="390" text-anchor="middle" dominant-baseline="central">그런 w₁, w₂, b는 없다</text></g></svg>`);

  staticSvg("xor-network", "XOR을 만드는 2층 신경망", `<svg viewBox="0 0 680 310" role="img"><title>XOR 2층 신경망</title>
<defs><marker id="an" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5"/></marker></defs>
<line x1="140" y1="82" x2="246" y2="82" class="arr" marker-end="url(#an)"/><line x1="140" y1="92" x2="246" y2="206" class="arr" marker-end="url(#an)"/><line x1="140" y1="208" x2="246" y2="94" class="arr" marker-end="url(#an)"/><line x1="140" y1="218" x2="246" y2="218" class="arr" marker-end="url(#an)"/><line x1="430" y1="82" x2="496" y2="138" class="arr" marker-end="url(#an)"/><line x1="430" y1="218" x2="496" y2="162" class="arr" marker-end="url(#an)"/>
<g class="c-gray"><rect x="40" y="60" width="100" height="44" rx="8" stroke-width="0.5"/><text class="th" x="90" y="82" text-anchor="middle" dominant-baseline="central">x₁</text></g>
<g class="c-gray"><rect x="40" y="196" width="100" height="44" rx="8" stroke-width="0.5"/><text class="th" x="90" y="218" text-anchor="middle" dominant-baseline="central">x₂</text></g>
<g class="c-purple"><rect x="250" y="54" width="180" height="56" rx="8" stroke-width="0.5"/><text class="th" x="340" y="72" text-anchor="middle" dominant-baseline="central">h₁ = OR</text><text class="ts" x="340" y="92" text-anchor="middle" dominant-baseline="central">w = (1, 1), b = −0.5</text></g>
<g class="c-purple"><rect x="250" y="190" width="180" height="56" rx="8" stroke-width="0.5"/><text class="th" x="340" y="208" text-anchor="middle" dominant-baseline="central">h₂ = NAND</text><text class="ts" x="340" y="228" text-anchor="middle" dominant-baseline="central">w = (−1, −1), b = 1.5</text></g>
<g class="c-teal"><rect x="500" y="122" width="150" height="56" rx="8" stroke-width="0.5"/><text class="th" x="575" y="140" text-anchor="middle" dominant-baseline="central">y = AND</text><text class="ts" x="575" y="160" text-anchor="middle" dominant-baseline="central">w = (1, 1), b = −1.5</text></g>
<text class="ts" x="90" y="280" text-anchor="middle">입력층</text><text class="ts" x="340" y="280" text-anchor="middle">은닉층</text><text class="ts" x="575" y="280" text-anchor="middle">출력층</text></svg>`);

  // 1-4 은닉층이 공간을 바꾸는 모습
  register("hidden-morph", (el) => {
    title(el, "슬라이더를 밀어 입력 공간 → 은닉층 공간으로 이동");
    const P = [{ x: [0, 0], h: [0, 1], lab: 0, n: "(0,0)", dx: -14, dy: 20 }, { x: [0, 1], h: [1, 1], lab: 1, n: "(0,1)", dx: -16, dy: -14 }, { x: [1, 0], h: [1, 1], lab: 1, n: "(1,0)", dx: 16, dy: 22 }, { x: [1, 1], h: [1, 0], lab: 0, n: "(1,1)", dx: 16, dy: -14 }];
    const X = (v) => 152 + v * 240, Y = (v) => 320 - v * 240;
    const root = svg(680, 370, "은닉층 공간 변환");
    root.append(s("line", { x1: 120, y1: 320, x2: 480, y2: 320, class: "axis" }), s("line", { x1: 152, y1: 352, x2: 152, y2: 20, class: "axis" }),
      s("text", { class: "ts", x: 152, y: 340, "text-anchor": "middle" }, "0"), s("text", { class: "ts", x: 392, y: 340, "text-anchor": "middle" }, "1"), s("text", { class: "ts", x: 138, y: 80, "text-anchor": "end", "dominant-baseline": "central" }, "1"));
    const xl = s("text", { class: "th", x: 490, y: 320, "dominant-baseline": "central" }), yl = s("text", { class: "th", x: 162, y: 28, "dominant-baseline": "central" });
    const reg = s("polygon", { fill: COLORS.coral, opacity: 0 }), sep = s("line", { x1: X(0.35), y1: Y(1.15), x2: X(1.15), y2: Y(0.35), stroke: COLORS.teal, "stroke-width": 2.5, "stroke-dasharray": "6 4", opacity: 0 });
    reg.setAttribute("points", [[0.35, 1.15], [1.25, 1.15], [1.25, 0.25], [1.15, 0.35]].map((q) => X(q[0]) + "," + Y(q[1])).join(" "));
    const sepl = s("text", { class: "ts", x: 500, y: 96, opacity: 0 }, "h₁ + h₂ = 1.5 (AND 경계)");
    root.append(xl, yl, reg, sep, sepl);
    const C = P.map((p) => { const c = s("circle", { r: 11, fill: p.lab ? COLORS.coral : COLORS.blue, stroke: "var(--surface)", "stroke-width": 2 }); const t = s("text", { class: "ts" }, "입력 " + p.n); root.append(c, t); return [c, t]; });
    el.append(root);
    const m = msg();
    const draw = (t) => {
      P.forEach((p, i) => { const u = p.x[0] + (p.h[0] - p.x[0]) * t, v = p.x[1] + (p.h[1] - p.x[1]) * t; C[i][0].setAttribute("cx", X(u)); C[i][0].setAttribute("cy", Y(v)); C[i][1].setAttribute("x", X(u) + p.dx); C[i][1].setAttribute("y", Y(v) + p.dy); C[i][1].setAttribute("text-anchor", p.dx < 0 ? "end" : "start"); });
      const o = Math.max(0, (t - 0.7) / 0.3); sep.setAttribute("opacity", o); reg.setAttribute("opacity", o * 0.13); sepl.setAttribute("opacity", o);
      xl.textContent = t < 0.5 ? "x₁" : "h₁ (OR)"; yl.textContent = t < 0.5 ? "x₂" : "h₂ (NAND)";
      m.set(t < 0.05 ? "원래 공간: 같은 레이블끼리 대각선으로 엇갈려 있어서 직선 하나로는 나눌 수 없습니다." : t < 0.95 ? "이동 중: (0,1)과 (1,0)이 같은 자리로 모이고, (0,0)과 (1,1)은 서로 다른 구석으로 갑니다." : "은닉층 공간: 레이블 1인 두 입력이 (1,1) 한 점으로 겹쳤습니다. AND와 같은 모양이라 직선 하나로 나뉩니다.");
    };
    const sl = slider("원래 → 은닉", 0, 1, 0.01, 0, draw, (v) => Math.round(v * 100) + "%");
    let anim = null;
    const go = (target) => { cancelAnimationFrame(anim); const start = +sl.input.value, t0 = performance.now(); const f = (now) => { const k = Math.min(1, (now - t0) / 900), v = start + (target - start) * k; sl.set(v); draw(v); if (k < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); };
    el.append(sl, h("div", { class: "w-row" }, h("button", { onclick: () => go(0) }, "원래 공간 보기"), h("button", { onclick: () => go(1) }, "은닉층 공간 보기")), m);
    draw(0);
  });

  // 1-5 퍼셉트론 학습 규칙 단계별 실행
  register("perceptron-stepper", (el) => {
    title(el, "퍼셉트론 학습 규칙: 틀릴 때만 w ← w + η(t − y)x, b ← b + η(t − y)");
    const SETS = { and: [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]], or: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]], xor: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]] };
    let D, w, b, idx, ep, err, nu, done, cur, timer = null, logs, eta = 0.5;
    const root = svg(680, 330, "퍼셉트론 학습");
    const P = plane(root, { lo: -0.4, hi: 1.4, px: 170, py: 15, size: 290 });
    const info = s("g"); root.append(info);
    const lab = (y, k) => { const t = s("text", { class: k || "th", x: 500, y }); info.append(t); return t; };
    const tw1 = lab(50), tw2 = lab(76), tb = lab(102), teta = lab(132, "ts"), tep = lab(156, "ts"), tnu = lab(180, "ts");
    [["주황 영역: 출력 1", 50], ["흰 영역: 출력 0", 72], ["초록 선: z = 0", 94], ["테두리 점: 지금 보는 입력", 116]].forEach(([t, y]) => root.append(s("text", { class: "ts", x: 20, y }, t)));
    const sel = h("select", { onchange: () => reset() }, h("option", { value: "and" }, "AND"), h("option", { value: "or" }, "OR"), h("option", { value: "xor" }, "XOR"));
    const etaSel = h("select", { onchange: () => { eta = +etaSel.value; reset(); } }, h("option", { value: "0.1" }, "0.1"), h("option", { value: "0.5", selected: "selected" }, "0.5"), h("option", { value: "1" }, "1"));
    const pb = h("button", { onclick: () => play() }, "자동 재생");
    const m = msg(); const log = h("div", { class: "w-mono" });
    el.append(h("div", { class: "w-row" }, h("button", { onclick: () => stepOnce() }, "한 단계"), pb, h("button", { onclick: () => reset() }, "처음부터"), h("span", { style: { flex: 1 } }), "데이터", sel, "학습률 η", etaSel), root, m, h("div", { class: "w-title", style: { marginTop: "10px" } }, "최근 기록"), log);
    const f = (v) => num(v, 2);
    const draw = () => {
      P.setLine(w[0], w[1], b); P.pts.innerHTML = "";
      D.forEach((d, i) => { P.pts.append(s("circle", { cx: P.X(d[0]), cy: P.Y(d[1]), r: 10, fill: d[2] ? COLORS.coral : COLORS.blue, stroke: cur === i ? "var(--text)" : "none", "stroke-width": 3 })); P.pts.append(s("text", { class: "ts", x: P.X(d[0]) + 13, y: P.Y(d[1]) - 12 }, "(" + d[0] + "," + d[1] + ") 정답 " + d[2])); });
      tw1.textContent = "w₁ = " + f(w[0]); tw2.textContent = "w₂ = " + f(w[1]); tb.textContent = "b = " + f(b); teta.textContent = "η = " + eta; tep.textContent = "에포크 " + ep; tnu.textContent = "고친 횟수 " + nu;
      log.innerHTML = logs.slice(-6).join("<br>") || "아직 기록이 없습니다.";
    };
    function reset() { stop(); D = SETS[sel.value]; w = [0, 0]; b = 0; idx = 0; ep = 1; err = 0; nu = 0; done = false; cur = null; logs = []; m.set("\"한 단계\"를 누르면 입력 (0, 0)부터 차례로 확인합니다. 시작값은 w = (0, 0), b = 0입니다."); draw(); }
    function stepOnce() {
      if (done) { stop(); return; }
      const [x1, x2, t] = D[idx]; cur = idx;
      const z = w[0] * x1 + w[1] * x2 + b, y = step(z), e = t - y; let text;
      if (e === 0) { text = "입력 (" + x1 + "," + x2 + "): z = " + f(z) + " → 출력 " + y + ", 정답 " + t + ". 맞았으니 그대로 둡니다."; logs.push("에포크 " + ep + " (" + x1 + "," + x2 + ") 맞음"); }
      else {
        const ow = w.slice(), ob = b; w = [w[0] + eta * e * x1, w[1] + eta * e * x2]; b += eta * e; err++; nu++;
        text = "입력 (" + x1 + "," + x2 + "): z = " + f(z) + " → 출력 " + y + ", 정답 " + t + ". 오차 t − y = " + (e > 0 ? "+1" : "−1") + ". " + (e > 0 ? "1이어야 하는데 0을 냈으니 입력 방향으로 당깁니다." : "0이어야 하는데 1을 냈으니 입력 반대 방향으로 밉니다.") + " w: (" + f(ow[0]) + ", " + f(ow[1]) + ") → (" + f(w[0]) + ", " + f(w[1]) + "), b: " + f(ob) + " → " + f(b);
        logs.push("에포크 " + ep + " (" + x1 + "," + x2 + ") 틀림 → w=(" + f(w[0]) + "," + f(w[1]) + ") b=" + f(b));
      }
      idx++;
      if (idx === 4) {
        if (err === 0) { done = true; text += " 이번 에포크에서 네 개를 모두 맞혔습니다. 학습 끝(수렴)!"; stop(); }
        else if (ep >= 30) { done = true; text += " 30 에포크가 지나도 계속 틀립니다. 직선 하나로 나눌 수 없는 데이터라 영원히 수렴하지 않습니다."; stop(); }
        else { ep++; idx = 0; err = 0; }
      }
      m.set(text); draw();
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } pb.textContent = "자동 재생"; }
    function play() { if (timer) { stop(); return; } if (done) reset(); timer = setInterval(stepOnce, 600); pb.textContent = "멈춤"; }
    reset();
  });

  staticSvg("stairs-slope", "계단 위와 비탈 위: 내려갈 방향을 알 수 있을까?", `<svg viewBox="0 0 680 290" role="img"><title>계단과 비탈 비교</title>
<defs><marker id="as" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5"/></marker></defs>
<path d="M40 70 L110 70 L110 120 L180 120 L180 170 L250 170 L250 220 L310 220" fill="none" stroke="var(--text-2)" stroke-width="2"/>
<circle cx="145" cy="108" r="11" fill="#378ADD"/><line x1="128" y1="108" x2="96" y2="108" stroke="#888780" stroke-width="1.5" stroke-dasharray="4 3"/><line x1="162" y1="108" x2="194" y2="108" stroke="#888780" stroke-width="1.5" stroke-dasharray="4 3"/>
<text class="th" x="145" y="80" text-anchor="middle">?</text><text class="th" x="175" y="254" text-anchor="middle">계단 함수</text><text class="ts" x="175" y="274" text-anchor="middle">발밑 기울기 0: 방향을 모름</text>
<path d="M370 70 C 440 72, 470 120, 510 160 S 590 220, 640 222" fill="none" stroke="var(--text-2)" stroke-width="2"/>
<circle cx="470" cy="108" r="11" fill="#D85A30"/><line x1="484" y1="122" x2="512" y2="150" stroke="#D85A30" stroke-width="2" marker-end="url(#as)"/>
<text class="th" x="505" y="254" text-anchor="middle">매끄러운 함수</text><text class="ts" x="505" y="274" text-anchor="middle">어디서나 기울기가 있음: 내리막 방향을 앎</text></svg>`);

  // 1-6 활성화 함수와 미분
  register("activation-explorer", (el) => {
    title(el, "활성화 함수(왼쪽)와 그 미분 = 기울기(오른쪽) · 노트 그림 1-2");
    const sg = (z) => 1 / (1 + Math.exp(-z));
    const F = { step: { n: "계단", f: (z) => (z >= 0 ? 1 : 0), d: () => 0, r: "0 또는 1" }, sig: { n: "시그모이드", f: sg, d: (z) => sg(z) * (1 - sg(z)), r: "0 ~ 1" }, tanh: { n: "tanh", f: Math.tanh, d: (z) => 1 - Math.tanh(z) ** 2, r: "−1 ~ 1" }, relu: { n: "ReLU", f: (z) => Math.max(0, z), d: (z) => (z > 0 ? 1 : 0), r: "0 ~ ∞" }, leaky: { n: "Leaky ReLU", f: (z) => (z > 0 ? z : 0.1 * z), d: (z) => (z > 0 ? 1 : 0.1), r: "−∞ ~ ∞" } };
    let cur = "sig", z = 1;
    const X1 = scaler(-4, 4, 40, 320), Y1 = scaler(-1.5, 2.5, 260, 40), X2 = scaler(-4, 4, 360, 640), Y2 = scaler(-0.2, 1.2, 260, 40);
    const root = svg(680, 300, "활성화 함수와 미분");
    const cid = "cl" + Math.random().toString(36).slice(2, 7);
    const defs = s("defs"); const cp = s("clipPath", { id: cid }); cp.append(s("rect", { x: 40, y: 40, width: 280, height: 220 })); defs.append(cp); root.append(defs);
    root.append(s("rect", { x: 40, y: 40, width: 280, height: 220, class: "frame" }), s("rect", { x: 360, y: 40, width: 280, height: 220, class: "frame" }),
      s("line", { x1: 40, y1: Y1(0), x2: 320, y2: Y1(0), class: "axis" }), s("line", { x1: X1(0), y1: 40, x2: X1(0), y2: 260, class: "axis" }),
      s("line", { x1: 360, y1: Y2(0), x2: 640, y2: Y2(0), class: "axis" }), s("line", { x1: X2(0), y1: 40, x2: X2(0), y2: 260, class: "axis" }),
      s("text", { class: "th", x: 180, y: 26, "text-anchor": "middle" }, "함수 f(z)"), s("text", { class: "th", x: 500, y: 26, "text-anchor": "middle" }, "미분 f′(z) = 기울기"),
      s("text", { class: "ts", x: 180, y: 284, "text-anchor": "middle" }, "z"), s("text", { class: "ts", x: 500, y: 284, "text-anchor": "middle" }, "z"));
    [1, -1, 2].forEach((v) => root.append(s("text", { class: "ts", x: X1(0) - 6, y: Y1(v), "text-anchor": "end", "dominant-baseline": "central" }, num(v, 0))));
    [0.25, 0.5, 1].forEach((v) => root.append(s("line", { x1: X2(0) - 4, y1: Y2(v), x2: X2(0) + 4, y2: Y2(v), class: "axis" }), s("text", { class: "ts", x: X2(0) - 7, y: Y2(v), "text-anchor": "end", "dominant-baseline": "central" }, String(v))));
    const g = s("g", { "clip-path": "url(#" + cid + ")" });
    const fc = s("path", { fill: "none", stroke: COLORS.purple, "stroke-width": 2.5 }), tan = s("line", { stroke: COLORS.coral, "stroke-width": 1.5 });
    g.append(fc, tan); root.append(g);
    const dc = s("path", { fill: "none", stroke: COLORS.teal, "stroke-width": 2.5 }), fp = s("circle", { r: 6, fill: COLORS.coral }), dp = s("circle", { r: 6, fill: COLORS.coral });
    root.append(dc, fp, dp);
    const btns = h("div", { class: "w-row" });
    Object.keys(F).forEach((k) => btns.append(h("button", { "data-k": k, onclick: () => { cur = k; draw(); } }, F[k].n)));
    const st1 = stat("f(z) 출력"), st2 = stat("f′(z) 기울기"), st3 = stat("출력 범위");
    const m = msg();
    el.append(btns, slider("z", -4, 4, 0.1, z, (v) => { z = v; draw(); }), root, h("div", { class: "w-grid" }, st1, st2, st3), m);
    const draw = () => {
      const fn = F[cur]; let p1 = "", p2 = "";
      for (let i = 0; i <= 200; i++) { const zz = -4 + i * 0.04; const jump = cur === "step" && i > 0 && Math.abs(zz) < 0.021; p1 += (i === 0 || jump ? "M" : "L") + X1(zz) + " " + Y1(fn.f(zz)); p2 += (i === 0 || ((cur === "step" || cur === "relu" || cur === "leaky") && Math.abs(zz) < 0.021) ? "M" : "L") + X2(zz) + " " + Y2(fn.d(zz)); }
      fc.setAttribute("d", p1); dc.setAttribute("d", p2);
      const v = fn.f(z), d = fn.d(z);
      tan.setAttribute("x1", X1(z - 1.2)); tan.setAttribute("y1", Y1(v - d * 1.2)); tan.setAttribute("x2", X1(z + 1.2)); tan.setAttribute("y2", Y1(v + d * 1.2));
      fp.setAttribute("cx", X1(z)); fp.setAttribute("cy", Y1(v)); dp.setAttribute("cx", X2(z)); dp.setAttribute("cy", Y2(d));
      st1.set(num(v, 3)); st2.set(cur === "step" && Math.abs(z) < 0.05 ? "정의 안 됨" : num(d, 3)); st3.set(fn.r);
      btns.querySelectorAll("button").forEach((b) => (b.style.borderColor = b.dataset.k === cur ? "var(--accent)" : ""));
      let t;
      if (cur === "step") t = Math.abs(z) < 0.05 ? "z = 0에서는 값이 0에서 1로 뚝 끊겨 기울기를 정할 수 없습니다." : "접선이 완전히 평평합니다. 기울기 0이라 \"어느 쪽으로 고칠지\" 신호가 전달되지 않습니다.";
      else if (cur === "relu") t = z > 0 ? "양수 구간에서는 기울기가 언제나 1입니다. 층을 거쳐도 신호가 줄지 않습니다." : "음수 구간에서는 출력도 기울기도 0입니다. 이 뉴런은 지금 꺼져 있습니다. 계속 꺼져 있으면 '죽은 ReLU'가 됩니다.";
      else if (cur === "leaky") t = "음수 쪽에도 0.1의 작은 기울기를 남겨, 꺼진 뉴런도 다시 살아날 수 있게 한 ReLU의 변형입니다.";
      else if (d < 0.05) t = "그래프 끝부분이라 거의 평평합니다. 기울기가 " + num(d, 3) + "로 아주 작아 학습이 느려집니다(기울기 소실).";
      else t = "어디서든 기울기가 있어 고칠 방향을 알려 줍니다. " + (cur === "sig" ? "가장 가파른 z = 0에서도 최대 0.25입니다." : "가장 가파른 z = 0에서 기울기는 1입니다.");
      m.set(t);
    };
    draw();
  });

  // 1-6 더 알아보기: 층이 깊어질 때 기울기가 얼마나 남는가
  register("vanishing-gradient", (el) => {
    title(el, "층을 거슬러 갈 때마다 활성화 함수의 기울기가 곱해진다 (각 층에서 가장 좋은 경우)");
    const root = svg(680, 270, "층 수에 따른 기울기 크기");
    const items = [{ n: "시그모이드 (최대 0.25)", g: 0.25, c: COLORS.purple }, { n: "tanh (최대 1, 보통 더 작음 0.6 가정)", g: 0.6, c: COLORS.amber }, { n: "ReLU (양수 쪽 1)", g: 1, c: COLORS.teal }];
    const bars = items.map((it, i) => { const y = 40 + i * 70; root.append(s("text", { class: "t", x: 20, y: y - 8 }, it.n)); const bg = s("rect", { x: 20, y, width: 520, height: 26, rx: 4, fill: "var(--surface-2)" }); const r = s("rect", { x: 20, y, height: 26, rx: 4, fill: it.c }); const t = s("text", { class: "th", x: 552, y: y + 13, "dominant-baseline": "central" }); root.append(bg, r, t); return { r, t, g: it.g }; });
    root.append(s("text", { class: "ts", x: 20, y: 250 }, "막대 길이는 로그 눈금: 끝까지 = 1, 한 칸 줄 때마다 10배 작아짐 (최소 10⁻¹²)"));
    el.append(root);
    const m = msg();
    const draw = (n) => {
      bars.forEach((b) => { const v = Math.pow(b.g, n); const L = Math.max(0, 1 + Math.log10(v) / 12); b.r.setAttribute("width", 520 * L); b.t.textContent = v >= 0.001 ? num(v, 4) : v.toExponential(1).replace("-", "−"); });
      m.set("층 " + n + "개를 거슬러 오면 시그모이드는 기울기가 " + Math.pow(0.25, n).toExponential(1).replace("-", "−") + "배로 줄어듭니다. 앞쪽 층에는 고칠 신호가 거의 도착하지 않습니다. ReLU는 양수 구간이면 몇 층이든 1이 유지됩니다.");
    };
    el.append(slider("층 수", 1, 20, 1, 4, draw), m);
    draw(4);
  });
})();
