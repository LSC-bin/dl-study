// 3장 위젯: 2층 신경망 계산, ReLU 접기, 매개변수 세기
(function () {
  const { register, h, s, svg, slider, stat, msg, num, title, COLORS } = window.DLW;
  // 3장 공통 예제 (3장 내내 같은 숫자를 씀)
  const EX = { Wh: [[1, -1], [0.5, 1]], bh: [0.5, -1], Wy: [[1, 0.2], [-0.5, 1], [0.3, 0.6]], by: [0, 0, 0] };
  window.DLW.EX3 = EX;
  const forward = (x) => {
    const z = EX.Wh.map((r, i) => r[0] * x[0] + r[1] * x[1] + EX.bh[i]);
    const hh = z.map((v) => Math.max(0, v));
    const sc = EX.Wy.map((r, k) => r[0] * hh[0] + r[1] * hh[1] + EX.by[k]);
    return { z, h: hh, s: sc };
  };

  // 3-1 2층 신경망의 값 따라가기
  register("forward-net", (el) => {
    title(el, "입력 2개 → 은닉 뉴런 2개(ReLU) → 클래스 점수 3개 · 예제: x = (1, 2), 정답 레이블 클래스 3");
    const IN = [[70, 110], [70, 220]], HD = [[300, 110], [300, 220]], OUT = [[560, 70], [560, 165], [560, 260]];
    const root = svg(680, 330, "2층 신경망 계산");
    const E = s("g"), N = s("g"); root.append(E, N);
    const edges = [];
    EX.Wh.forEach((r, i) => r.forEach((w, j) => E.append(s("line", { x1: IN[j][0] + 28, y1: IN[j][1], x2: HD[i][0] - 30, y2: HD[i][1], stroke: w > 0 ? COLORS.teal : COLORS.coral, "stroke-width": 1 + Math.abs(w) * 2.5, opacity: 0.7 }))));
    EX.Wy.forEach((r, k) => r.forEach((w, i) => { const l = s("line", { x1: HD[i][0] + 30, y1: HD[i][1], x2: OUT[k][0] - 30, y2: OUT[k][1], stroke: w > 0 ? COLORS.teal : COLORS.coral, "stroke-width": 1 + Math.abs(w) * 2.5, opacity: 0.7 }); edges.push([l, i]); E.append(l); }));
    root.append(s("text", { class: "th", x: 70, y: 315, "text-anchor": "middle" }, "입력 x"), s("text", { class: "th", x: 300, y: 315, "text-anchor": "middle" }, "은닉층 h = ReLU(z)"), s("text", { class: "th", x: 560, y: 315, "text-anchor": "middle" }, "점수 s (로짓)"));
    const calc = h("div", { class: "w-mono" }); const m = msg();
    const x = [1, 2];
    const node = (c, txt, sub, dy, cls, anchor) => { const g = s("g", { class: cls }); g.append(s("circle", { cx: c[0], cy: c[1], r: 28, "stroke-width": 0.8 }), s("text", { class: "th", x: c[0], y: c[1], "text-anchor": "middle", "dominant-baseline": "central" }, txt)); N.append(g); if (sub) N.append(s("text", { class: "ts", x: c[0] + (anchor === "start" ? 36 : 0), y: c[1] + dy, "text-anchor": anchor || "middle", "dominant-baseline": "central" }, sub)); };
    const f = (v) => num(v, 2);
    const draw = () => {
      const r = forward(x); N.innerHTML = "";
      IN.forEach((c, j) => node(c, f(x[j]), j ? "x₂" : "x₁", 44, "c-gray"));
      HD.forEach((c, i) => node(c, f(r.h[i]), "z" + (i ? "₂" : "₁") + " = " + f(r.z[i]) + (r.z[i] < 0 ? " → 0으로 자름" : ""), i ? 44 : -44, r.z[i] < 0 ? "c-gray" : "c-purple"));
      const mx = r.s.indexOf(Math.max(...r.s));
      OUT.forEach((c, k) => node(c, f(r.s[k]), "클래스 " + (k + 1) + (k === mx ? " ★" : ""), 0, k === mx ? "c-teal" : "c-gray", "start"));
      edges.forEach(([l, i]) => l.setAttribute("opacity", r.h[i] === 0 ? 0.1 : 0.7));
      calc.innerHTML = "① z = W<sub>h</sub>x + b<sub>h</sub><br>&nbsp;&nbsp;z₁ = 1·" + f(x[0]) + " + (−1)·" + f(x[1]) + " + 0.5 = " + f(r.z[0]) + "<br>&nbsp;&nbsp;z₂ = 0.5·" + f(x[0]) + " + 1·" + f(x[1]) + " − 1 = " + f(r.z[1]) +
        "<br>② h = ReLU(z) = (" + f(r.h[0]) + ", " + f(r.h[1]) + ")" +
        "<br>③ s = W<sub>y</sub>h + b<sub>y</sub><br>&nbsp;&nbsp;s₁ = 1·" + f(r.h[0]) + " + 0.2·" + f(r.h[1]) + " = " + f(r.s[0]) + "<br>&nbsp;&nbsp;s₂ = (−0.5)·" + f(r.h[0]) + " + 1·" + f(r.h[1]) + " = " + f(r.s[1]) + "<br>&nbsp;&nbsp;s₃ = 0.3·" + f(r.h[0]) + " + 0.6·" + f(r.h[1]) + " = " + f(r.s[2]);
      m.set(x[0] === 1 && x[1] === 2 ? "예제 입력입니다. 점수가 가장 높은 것은 클래스 2(★)인데 정답 레이블은 클래스 3이라, 학습 전인 지금은 틀립니다. ReLU가 z₁을 잘라 첫 은닉 뉴런에서 나가는 선이 흐려졌습니다." : "입력을 바꾸면 꺼지는 은닉 뉴런이 달라지고, 그에 따라 점수 1등 클래스(★)가 바뀝니다.");
    };
    const s1 = slider("x₁", -3, 3, 0.1, 1, (v) => { x[0] = Math.round(v * 10) / 10; draw(); }), s2 = slider("x₂", -3, 3, 0.1, 2, (v) => { x[1] = Math.round(v * 10) / 10; draw(); });
    el.append(s1, s2, root, h("div", { class: "w-legend" }, h("span", {}, h("i", { style: { background: COLORS.teal, borderRadius: "2px", height: "4px", verticalAlign: "3px" } }), "양수 가중치"), h("span", {}, h("i", { style: { background: COLORS.coral, borderRadius: "2px", height: "4px", verticalAlign: "3px" } }), "음수 가중치"), h("span", {}, "선 굵기 = 가중치 크기")), calc, h("div", { class: "w-row" }, h("button", { onclick: () => { x[0] = 1; x[1] = 2; s1.set(1); s2.set(2); draw(); } }, "예제 x = (1, 2)로 되돌리기")), m);
    draw();
  });

  // 3-1 ReLU가 평면을 접는 모습
  register("relu-fold", (el) => {
    title(el, "입력 평면의 점들을 z = W_h x + b_h로 옮긴 뒤 ReLU 적용");
    const PX = (v) => 250 + v * 30, PY = (v) => 160 - v * 30;
    const root = svg(680, 350, "ReLU 접기");
    root.append(s("line", { x1: PX(-6), y1: PY(0), x2: PX(7), y2: PY(0), class: "axis" }), s("line", { x1: PX(0), y1: PY(-6), x2: PX(0), y2: PY(4), class: "axis" }));
    const col = (z) => (z[0] >= 0 && z[1] >= 0 ? COLORS.teal : z[0] < 0 && z[1] >= 0 ? COLORS.coral : z[0] >= 0 ? COLORS.purple : COLORS.gray);
    const P = []; for (let a = -3; a <= 3.001; a += 0.5) for (let b = -3; b <= 3.001; b += 0.5) P.push([EX.Wh[0][0] * a + EX.Wh[0][1] * b + EX.bh[0], EX.Wh[1][0] * a + EX.Wh[1][1] * b + EX.bh[1]]);
    const C = P.map((z) => { const c = s("circle", { r: 4, fill: col(z), opacity: 0.8 }); root.append(c); return c; });
    const ex = s("circle", { r: 9, fill: "none", stroke: "var(--text)", "stroke-width": 2.5 }), exl = s("text", { class: "ts", x: 520, y: 196 });
    const xl = s("text", { class: "ts", x: 520, y: 240 });
    root.append(s("circle", { cx: 526, cy: 172, r: 7, fill: "none", stroke: "var(--text)", "stroke-width": 2 }), s("text", { class: "ts", x: 540, y: 172, "dominant-baseline": "central" }, "예제 점"));
    root.append(ex, exl, xl);
    [["둘 다 양수", COLORS.teal], ["z₁만 음수", COLORS.coral], ["z₂만 음수", COLORS.purple], ["둘 다 음수", COLORS.gray]].forEach(([t, c], i) => root.append(s("circle", { cx: 526, cy: 60 + i * 24, r: 6, fill: c }), s("text", { class: "ts", x: 540, y: 60 + i * 24, "dominant-baseline": "central" }, t)));
    root.append(s("text", { class: "ts", x: 520, y: 36 }, "점 색깔 = z의 부호"));
    const m = msg();
    const draw = (t) => {
      P.forEach((z, i) => { C[i].setAttribute("cx", PX(z[0] + (Math.max(0, z[0]) - z[0]) * t)); C[i].setAttribute("cy", PY(z[1] + (Math.max(0, z[1]) - z[1]) * t)); });
      const eu = -0.5 + 0.5 * t; ex.setAttribute("cx", PX(eu)); ex.setAttribute("cy", PY(1.5)); exl.textContent = t < 0.5 ? "z = (−0.5, 1.5)" : "h = (0, 1.5)";
      xl.textContent = t < 0.5 ? "가로축 z₁, 세로축 z₂" : "가로축 h₁, 세로축 h₂";
      m.set(t < 0.05 ? "행렬 곱만 한 상태입니다. 격자가 기울고 늘어났지만 여전히 반듯한 격자이고, 직선은 직선 그대로입니다." : t < 0.95 ? "음수 좌표가 0 쪽으로 밀려나는 중입니다. 주황 점은 세로축으로, 보라 점은 가로축으로, 회색 점은 원점으로 모입니다." : "평면이 접혔습니다. 퍼져 있던 점들이 1사분면과 두 축 위로 포개졌습니다. 이 접기 덕분에 다음 층이 꺾인 경계를 만들 수 있습니다.");
    };
    el.append(slider("z → ReLU(z)", 0, 1, 0.01, 0, draw, (v) => Math.round(v * 100) + "%"), root, m);
    draw(0);
  });

  // 3-1 더 알아보기: 매개변수 개수 세기
  register("param-count", (el) => {
    title(el, "완전연결 2층 신경망의 매개변수 개수 = (n·d + d) + (d·K + K)");
    const st = { n: 2, d: 100, K: 3 };
    const a = stat("은닉층 W_h, b_h"), b = stat("출력층 W_y, b_y"), c = stat("합계");
    const m = msg();
    const draw = () => {
      const p1 = st.n * st.d + st.d, p2 = st.d * st.K + st.K;
      a.set(p1.toLocaleString()); b.set(p2.toLocaleString()); c.set((p1 + p2).toLocaleString());
      m.set("W_h는 " + st.d + "×" + st.n + " 행렬(줄 = 뉴런 수, 칸 = 입력 수), W_y는 " + st.K + "×" + st.d + " 행렬입니다. " + (st.n === 2 && st.d === 100 && st.K === 3 ? "노트의 나선 분류 신경망은 매개변수 603개로 세 갈래 나선을 나눕니다." : st.n === 784 ? "28×28 손글씨 사진(784픽셀)을 넣으면 입력 쪽 가중치가 대부분을 차지합니다." : ""));
    };
    el.append(slider("입력 수 n", 1, 784, 1, 2, (v) => { st.n = v; draw(); }), slider("은닉 뉴런 d", 1, 512, 1, 100, (v) => { st.d = v; draw(); }), slider("클래스 수 K", 2, 20, 1, 3, (v) => { st.K = v; draw(); }), h("div", { class: "w-grid" }, a, b, c), m);
    draw();
  });
})();
