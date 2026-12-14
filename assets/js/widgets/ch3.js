// 3장 위젯: 2층 신경망 계산, ReLU 접기, 매개변수 세기, 특이값 분해 단계, 나선과 선형 변환, 소프트맥스와 교차 엔트로피, 온도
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

  // ---------- 3-2 특이값 분해 ----------
  // 2×2 행렬 W = [[a,b],[c,d]] 를 U Σ Vᵀ 로 나눈다.
  // V는 회전(행렬식 +1)으로 고르고, 거울 반사가 필요하면 U에 몰아 둔다. θv ∈ (−90°, 90°].
  const mul = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const rot = (t) => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
  const ap = (M, p) => [M[0][0] * p[0] + M[0][1] * p[1], M[1][0] * p[0] + M[1][1] * p[1]];
  const DEG = 180 / Math.PI;
  function svd2(W) {
    const [[a, b], [c, d]] = W;
    const m00 = a * a + c * c, m01 = a * b + c * d, m11 = b * b + d * d;
    const tv = 0.5 * Math.atan2(2 * m01, m00 - m11);
    const v1 = [Math.cos(tv), Math.sin(tv)], v2 = [-Math.sin(tv), Math.cos(tv)];
    const w1 = ap(W, v1), w2 = ap(W, v2);
    const s1 = Math.hypot(w1[0], w1[1]), s2 = Math.hypot(w2[0], w2[1]);
    const u1 = s1 > 1e-9 ? [w1[0] / s1, w1[1] / s1] : [1, 0];
    let u2 = s2 > 1e-9 ? [w2[0] / s2, w2[1] / s2] : [-u1[1], u1[0]];
    const detU = u1[0] * u2[1] - u1[1] * u2[0];
    const flip = detU < 0;
    const tu = Math.atan2(u1[1], u1[0]);
    return { s1, s2, tv, tu, flip, v1, v2, u1, u2, det: a * d - b * c };
  }
  window.DLW.svd2 = svd2;
  // 단계 t ∈ [0, 3] 에서의 변환 행렬: 0→1 Vᵀ 회전, 1→2 Σ 늘이기, 2→3 U (반사 후 회전)
  function stageMatrix(D, t) {
    const k1 = Math.min(1, Math.max(0, t)), k2 = Math.min(1, Math.max(0, t - 1)), k3 = Math.min(1, Math.max(0, t - 2));
    let M = rot(-D.tv * k1);
    M = mul([[1 + (D.s1 - 1) * k2, 0], [0, 1 + (D.s2 - 1) * k2]], M);
    if (D.flip) {
      const kf = Math.min(1, k3 * 2), kr = Math.max(0, k3 * 2 - 1);
      M = mul(rot(D.tu * kr), mul([[1, 0], [0, 1 - 2 * kf]], M));
    } else M = mul(rot(D.tu * k3), M);
    return M;
  }

  register("svd-steps", (el) => {
    title(el, "W = U Σ Vᵀ 를 오른쪽부터 한 동작씩: ① Vᵀ 돌리기 → ② Σ 늘이기 → ③ U 돌리기");
    const PRESETS = [
      ["3장 예제 W_h", [[1, -1], [0.5, 1]]],
      ["기울이기 (전단)", [[1, 1], [0, 1]]],
      ["늘이기만", [[2, 0], [0, 0.5]]],
      ["거울 반사가 섞인 행렬", [[0.5, 1.2], [1, -0.3]]],
      ["납작하게 (특이값 0)", [[1, 0.5], [2, 1]]],
    ];
    let W = PRESETS[0][1].map((r) => r.slice()), D = svd2(W), t = 0, anim = null;
    const SC = 52, CX = 250, CY = 200;
    const X = (p) => CX + p[0] * SC, Y = (p) => CY - p[1] * SC;
    const root = svg(680, 400, "특이값 분해 단계별 애니메이션");
    const defs = s("defs"); root.append(defs);
    const mk = (id, col) => { const m = s("marker", { id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto" }); m.append(s("path", { d: "M1 1L9 5L1 9z", fill: col })); defs.append(m); return "url(#" + id + ")"; };
    const uid = Math.random().toString(36).slice(2, 7);
    const mT = mk("sv-t-" + uid, COLORS.teal), mC = mk("sv-c-" + uid, COLORS.coral);
    // 배경: 원래 좌표축과 격자
    const bg = s("g");
    for (let v = -4; v <= 4; v++) { bg.append(s("line", { x1: X([v, -3.6]), y1: Y([v, -3.6]), x2: X([v, 3.6]), y2: Y([v, 3.6]), class: "grid" })); if (Math.abs(v) <= 3) bg.append(s("line", { x1: X([-4.5, v]), y1: Y([-4.5, v]), x2: X([4.5, v]), y2: Y([4.5, v]), class: "grid" })); }
    bg.append(s("line", { x1: X([-4.5, 0]), y1: Y([-4.5, 0]), x2: X([4.5, 0]), y2: Y([4.5, 0]), class: "axis" }), s("line", { x1: X([0, -3.6]), y1: Y([0, -3.6]), x2: X([0, 3.6]), y2: Y([0, 3.6]), class: "axis" }));
    root.append(s("clipPath", { id: "sv-clip-" + uid }, null));
    root.lastChild.append(s("rect", { x: 10, y: 10, width: 470, height: 380 }));
    const stage = s("g", { "clip-path": "url(#sv-clip-" + uid + ")" });
    stage.append(bg);
    const gridG = s("g"), circ = s("polygon", { fill: COLORS.purple, "fill-opacity": 0.12, stroke: COLORS.purple, "stroke-width": 2 });
    const face = s("g");
    const a1 = s("line", { stroke: COLORS.teal, "stroke-width": 3, "marker-end": mT }), a2 = s("line", { stroke: COLORS.coral, "stroke-width": 3, "marker-end": mC });
    const exPt = s("circle", { r: 6, fill: "var(--text)" }), exLb = s("text", { class: "ts" });
    stage.append(gridG, circ, face, a1, a2, exPt, exLb);
    root.append(stage, s("rect", { x: 10, y: 10, width: 470, height: 380, class: "frame" }));
    // 오른쪽 설명판
    const side = s("g");
    root.append(side);
    const GL = [];
    for (let v = -2; v <= 2; v += 0.5) { GL.push([[v, -2], [v, 2]]); GL.push([[-2, v], [2, v]]); }
    const gl = GL.map(() => { const l = s("line", { stroke: COLORS.gray, "stroke-width": 1, opacity: 0.55 }); gridG.append(l); return l; });
    const CIRC = []; for (let i = 0; i < 96; i++) { const q = (2 * Math.PI * i) / 96; CIRC.push([Math.cos(q), Math.sin(q)]); }
    // 방향을 알아보기 쉽게 원 안에 웃는 얼굴(왼쪽 눈만 크게)
    const FACE = { eyeL: [-0.35, 0.3], eyeR: [0.35, 0.3], mouth: [] };
    for (let i = 0; i <= 16; i++) { const q = Math.PI * (1.15 + (0.7 * i) / 16); FACE.mouth.push([0.55 * Math.cos(q), 0.55 * Math.sin(q) + 0.05]); }
    const eyeL = s("polygon", { fill: COLORS.purple }), eyeR = s("polygon", { fill: COLORS.purple }), mouth = s("polyline", { fill: "none", stroke: COLORS.purple, "stroke-width": 2.5, "stroke-linecap": "round" });
    face.append(eyeL, eyeR, mouth);
    const blob = (c, r) => { const p = []; for (let i = 0; i < 20; i++) { const q = (2 * Math.PI * i) / 20; p.push([c[0] + r * Math.cos(q), c[1] + r * Math.sin(q)]); } return p; };
    const pts = (M, arr) => arr.map((p) => { const q = ap(M, p); return X(q) + "," + Y(q); }).join(" ");
    const info = h("div", { class: "w-mono" });
    const sA = stat("σ₁ (긴 쪽 배수)"), sB = stat("σ₂ (짧은 쪽 배수)"), sC = stat("넓이 배수 σ₁σ₂");
    const m = msg();
    const f2 = (v) => num(v, 2), fd = (v) => num(v, 1) + "°";
    const STEP = ["처음 (아무것도 안 함)", "① Vᵀ: 돌리기", "② Σ: 축 방향으로 늘이기", "③ U: 다시 돌리기"];
    const stepLabel = s("text", { class: "th", x: 500, y: 34 });
    const stepSub = [0, 1, 2, 3].map((i) => s("text", { class: "ts", x: 500, y: 66 + i * 24 }, STEP[i]));
    const stepDot = [0, 1, 2, 3].map((i) => s("circle", { cx: 490, cy: 62 + i * 24, r: 4 }));
    side.append(stepLabel, ...stepSub, ...stepDot);
    const legend = [[COLORS.teal, "v₁ → σ₁u₁"], [COLORS.coral, "v₂ → σ₂u₂"], ["var(--text)", "예제 점 x"]];
    legend.forEach(([c, tx], i) => side.append(s("rect", { x: 492, y: 178 + i * 22, width: 14, height: 4, fill: c }), s("text", { class: "ts", x: 514, y: 180 + i * 22, "dominant-baseline": "central" }, tx)));
    const live = s("text", { class: "ts", x: 492, y: 262 }), live2 = s("text", { class: "ts", x: 492, y: 284 }), live3 = s("text", { class: "ts", x: 492, y: 306 });
    side.append(live, live2, live3);
    const exX = [1, 2];
    const draw = () => {
      const M = stageMatrix(D, t);
      GL.forEach((L, i) => { const p = ap(M, L[0]), q = ap(M, L[1]); gl[i].setAttribute("x1", X(p)); gl[i].setAttribute("y1", Y(p)); gl[i].setAttribute("x2", X(q)); gl[i].setAttribute("y2", Y(q)); });
      circ.setAttribute("points", pts(M, CIRC));
      eyeL.setAttribute("points", pts(M, blob(FACE.eyeL, 0.13))); eyeR.setAttribute("points", pts(M, blob(FACE.eyeR, 0.07)));
      mouth.setAttribute("points", pts(M, FACE.mouth));
      const p1 = ap(M, D.v1), p2 = ap(M, D.v2), o = [0, 0];
      [[a1, p1], [a2, p2]].forEach(([l, p]) => { l.setAttribute("x1", X(o)); l.setAttribute("y1", Y(o)); l.setAttribute("x2", X(p)); l.setAttribute("y2", Y(p)); });
      const e = ap(M, exX);
      exPt.setAttribute("cx", X(e)); exPt.setAttribute("cy", Y(e));
      exLb.setAttribute("x", X(e) + 9); exLb.setAttribute("y", Y(e) - 9); exLb.textContent = "(" + f2(e[0]) + ", " + f2(e[1]) + ")";
      const cur = Math.min(3, Math.floor(t + 1e-6));
      stepLabel.textContent = t >= 2.999 ? "완성: W x 와 같아졌습니다" : STEP[Math.min(3, Math.ceil(t - 1e-6))] + (t % 1 > 0.001 && t % 1 < 0.999 ? " 진행 중" : "");
      stepDot.forEach((c, i) => { c.setAttribute("fill", i <= Math.round(t) ? COLORS.purple : "none"); c.setAttribute("stroke", COLORS.purple); });
      stepSub.forEach((tx, i) => tx.setAttribute("font-weight", i === Math.round(t) ? 700 : 400));
      live.textContent = "x의 길이: " + f2(Math.hypot(e[0], e[1]));
      live2.textContent = "넓이: 원의 " + f2(Math.abs(M[0][0] * M[1][1] - M[0][1] * M[1][0])) + "배";
      live3.textContent = "Wx = (" + f2(W[0][0] * 1 + W[0][1] * 2) + ", " + f2(W[1][0] * 1 + W[1][1] * 2) + ")";
      sA.set(f2(D.s1)); sB.set(f2(D.s2)); sC.set(f2(D.s1 * D.s2));
      const U = D.flip ? mul(rot(D.tu), [[1, 0], [0, -1]]) : rot(D.tu), Vt = rot(-D.tv);
      const mat = (A) => "[" + f2(A[0][0]) + " " + f2(A[0][1]) + " ; " + f2(A[1][0]) + " " + f2(A[1][1]) + "]";
      info.innerHTML = "W = " + mat(W) + "<br>Vᵀ = " + mat(Vt) + " &nbsp;→ " + fd(-D.tv * DEG) + " 회전" +
        "<br>Σ &nbsp;= [" + f2(D.s1) + " 0 ; 0 " + f2(D.s2) + "] &nbsp;→ 가로 " + f2(D.s1) + "배, 세로 " + f2(D.s2) + "배" +
        "<br>U &nbsp;= " + mat(U) + " &nbsp;→ " + (D.flip ? "거울 반사 후 " : "") + fd(D.tu * DEG) + " 회전" +
        "<br>확인: U Σ Vᵀ = " + mat(mul(U, mul([[D.s1, 0], [0, D.s2]], Vt)));
      const ex = W[0][0] === 1 && W[0][1] === -1 && W[1][0] === 0.5 && W[1][1] === 1;
      const msgs = [
        "처음 모습입니다. 보라색 원(반지름 1)과 격자, 두 화살표 v₁(초록)·v₂(주황), 예제 점 x = (1, 2)를 준비했습니다. 단계 단추를 차례로 눌러 보세요.",
        "① Vᵀ는 회전입니다. 길이와 각도는 그대로이고 방향만 바뀝니다. 초록 화살표 v₁이 가로축에, 주황 v₂가 세로축에 놓이도록 돌렸습니다." + (ex ? " 예제 점은 (−1.34, 1.79)로, 길이 √5 ≈ 2.24는 그대로입니다." : ""),
        "② Σ는 축 방향으로만 늘이거나 줄입니다. 가로로 σ₁배, 세로로 σ₂배. 원이 타원이 되고, 격자는 직사각형 격자가 됩니다." + (ex ? " 예제는 가로만 1.5배(세로는 1배), 점은 (−2.01, 1.79)가 됩니다." : "") + (D.s2 < 0.02 ? " σ₂가 0이라 세로가 완전히 눌려 선 하나가 됐습니다. 이렇게 납작해지면 원래 점을 되찾을 수 없습니다." : ""),
        "③ U로 한 번 더 " + (D.flip ? "거울에 비춘 뒤 " : "") + "돌리면 끝입니다. 결과는 W를 한 번에 곱한 것과 똑같습니다." + (ex ? " 예제 점은 Wx = (−1, 2.5)에 도착했습니다. 여기에 b_h = (0.5, −1)을 더하면 3-1의 z = (−0.5, 1.5)입니다." : "") + " 격자선은 끝까지 곧은 선이고, 평행선은 평행선 그대로입니다.",
      ];
      m.set(msgs[cur === 3 || t >= 2.999 ? 3 : Math.min(3, Math.ceil(t - 1e-6))]);
    };
    const go = (target) => {
      if (anim) cancelAnimationFrame(anim);
      const from = t, dur = 900 * Math.abs(target - from) || 1, t0 = performance.now();
      const tick = (now) => { const k = Math.min(1, (now - t0) / dur); const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; t = from + (target - from) * e; sl.set(t); draw(); if (k < 1) anim = requestAnimationFrame(tick); else anim = null; };
      anim = requestAnimationFrame(tick);
    };
    const sl = slider("진행", 0, 3, 0.01, 0, (v) => { if (anim) cancelAnimationFrame(anim); anim = null; t = v; draw(); }, (v) => (v < 0.005 ? "처음" : v > 2.995 ? "완성" : "단계 " + num(v, 1)));
    const btns = h("div", { class: "w-row" },
      h("button", { onclick: () => go(Math.min(3, Math.floor(t + 1e-6) + 1)) }, "다음 동작 ▶"),
      h("button", { onclick: () => { t = 0; draw(); go(3); } }, "처음부터 재생"),
      h("button", { onclick: () => { if (anim) cancelAnimationFrame(anim); anim = null; t = 0; sl.set(0); draw(); } }, "↺ 처음으로"));
    const presetRow = h("div", { class: "w-row" }, h("span", {}, "행렬 고르기"), ...PRESETS.map(([name, M]) => h("button", { onclick: () => { setW(M); } }, name)));
    const ent = [];
    const setW = (M) => { W = M.map((r) => r.slice()); D = svd2(W); ent.forEach((e, i) => e.set(W[i >> 1][i & 1])); if (anim) cancelAnimationFrame(anim); anim = null; t = 0; sl.set(0); draw(); };
    ["a (1줄 1칸)", "b (1줄 2칸)", "c (2줄 1칸)", "d (2줄 2칸)"].forEach((lb, i) => ent.push(slider(lb, -2, 2, 0.1, W[i >> 1][i & 1], (v) => { W[i >> 1][i & 1] = Math.round(v * 10) / 10; D = svd2(W); t = Math.min(t, 3); draw(); })));
    const custom = h("details", {}, h("summary", { style: { cursor: "pointer", fontSize: "14px", color: "var(--text-2)" } }, "직접 만들기: W = [a b ; c d]"), ...ent);
    el.append(presetRow, custom, root, sl, btns, h("div", { class: "w-grid" }, sA, sB, sC), info, m);
    draw();
  });

  // 3-2 나선 데이터에 행렬을 곱해도 나선은 풀리지 않는다
  register("spiral-linear", (el) => {
    title(el, "세 클래스 나선 데이터에 행렬 W를 곱해 보기 (선형 변환만, ReLU 없음)");
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return (u - 3) / Math.sqrt(0.5); };
    const N = 70, K = 3, P = [];
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) { const r = (i + 1) / N, q = k * 4 + (4 * i) / N + gauss() * 0.12; P.push({ k, p: [r * Math.sin(q) * 1.6, r * Math.cos(q) * 1.6] }); }
    const CL = [COLORS.blue, COLORS.coral, COLORS.teal];
    const SC = 62, CX = 340, CY = 190, X = (p) => CX + p[0] * SC, Y = (p) => CY - p[1] * SC;
    const root = svg(680, 380, "나선 데이터 선형 변환");
    for (let v = -5; v <= 5; v++) { root.append(s("line", { x1: X([v, -3]), y1: Y([v, -3]), x2: X([v, 3]), y2: Y([v, 3]), class: "grid" })); if (Math.abs(v) <= 3) root.append(s("line", { x1: X([-5.5, v]), y1: Y([-5.5, v]), x2: X([5.5, v]), y2: Y([5.5, v]), class: "grid" })); }
    const gridG = s("g"); root.append(gridG);
    const GL = []; for (let v = -2; v <= 2; v += 0.5) { GL.push([[v, -2], [v, 2]]); GL.push([[-2, v], [2, v]]); }
    const gl = GL.map(() => { const l = s("line", { stroke: COLORS.gray, "stroke-width": 1, opacity: 0.35 }); gridG.append(l); return l; });
    const dots = P.map((d) => { const c = s("circle", { r: 3.6, fill: CL[d.k], opacity: 0.85 }); root.append(c); return c; });
    const cap = s("text", { class: "ts", x: 20, y: 30 }); root.append(cap);
    let A = [[1, 0], [0, 1]], B = A, k = 1, anim = null;
    const cur = () => [[A[0][0] + (B[0][0] - A[0][0]) * k, A[0][1] + (B[0][1] - A[0][1]) * k], [A[1][0] + (B[1][0] - A[1][0]) * k, A[1][1] + (B[1][1] - A[1][1]) * k]];
    const m = msg();
    const draw = () => {
      const M = cur();
      P.forEach((d, i) => { const q = ap(M, d.p); dots[i].setAttribute("cx", X(q)); dots[i].setAttribute("cy", Y(q)); });
      GL.forEach((L, i) => { const p = ap(M, L[0]), q = ap(M, L[1]); gl[i].setAttribute("x1", X(p)); gl[i].setAttribute("y1", Y(p)); gl[i].setAttribute("x2", X(q)); gl[i].setAttribute("y2", Y(q)); });
      const D = svd2(M);
      cap.textContent = "W = [" + num(M[0][0], 2) + " " + num(M[0][1], 2) + " ; " + num(M[1][0], 2) + " " + num(M[1][1], 2) + "]   σ₁ = " + num(D.s1, 2) + ", σ₂ = " + num(D.s2, 2);
    };
    const to = (Mn, text) => {
      if (anim) cancelAnimationFrame(anim);
      A = cur(); B = Mn; k = 0; const t0 = performance.now();
      const tick = (now) => { k = Math.min(1, (now - t0) / 900); k = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; draw(); if ((now - t0) < 900) anim = requestAnimationFrame(tick); else { k = 1; draw(); anim = null; } };
      anim = requestAnimationFrame(tick); m.set(text);
    };
    const rndM = () => { const r = () => Math.round((rnd() * 3 - 1.5) * 10) / 10; let M; do { M = [[r(), r()], [r(), r()]]; } while (Math.abs(M[0][0] * M[1][1] - M[0][1] * M[1][0]) < 0.3); return M; };
    el.append(h("div", { class: "w-row" },
      h("button", { onclick: () => to(rndM(), "무작위 행렬을 곱했습니다. 나선은 기울고 늘어나거나 뒤집혔을 뿐, 세 팔은 여전히 서로 감겨 있습니다. 어떤 직선을 그어도 세 클래스를 깔끔하게 나눌 수 없습니다. 몇 번 더 눌러 보세요.") }, "무작위 행렬 곱하기"),
      h("button", { onclick: () => to([[1, -1], [0.5, 1]], "3장 예제 W_h입니다. 원래 방향 (1, −2)로 1.5배 늘었고 전체가 돌았습니다. 감긴 모양은 그대로입니다.") }, "3장 예제 W_h"),
      h("button", { onclick: () => to([[1, 0], [0, 1]], "원래 나선입니다. 파랑·주황·초록 세 클래스가 바람개비처럼 감겨 있습니다.") }, "원래대로")), root, m);
    m.set("원래 나선입니다. 파랑·주황·초록 세 클래스가 바람개비처럼 감겨 있습니다. 단추를 눌러 행렬을 곱해 보세요.");
    draw();
  });

  // ---------- 3-3 소프트맥스와 교차 엔트로피 ----------
  const CLS = [COLORS.blue, COLORS.coral, COLORS.teal];
  const softmax = (sc, T) => { const t = T || 1, mx = Math.max(...sc.map((v) => v / t)), e = sc.map((v) => Math.exp(v / t - mx)), z = e.reduce((a, b) => a + b, 0); return e.map((v) => v / z); };
  window.DLW.softmax = softmax;

  register("softmax-flow", (el) => {
    title(el, "점수 s → e^s (양수로) → ÷ 합 (합이 1인 확률) → 손실 −log(정답 확률)");
    const st = { s: [0.3, 1.5, 0.9], c: 2 };
    const root = svg(680, 300, "소프트맥스와 교차 엔트로피");
    const P = [[20, "① 점수 s (로짓)"], [190, "② e^s"], [360, "③ 확률 p = e^s ÷ 합"], [530, "④ 손실 −log p"]];
    P.forEach(([x, t]) => root.append(s("text", { class: "th", x: x + 70, y: 22, "text-anchor": "middle" }, t)));
    [[172, "e^s"], [342, "÷ 합"], [512, "정답만"]].forEach(([x, t]) => { root.append(s("text", { class: "ts", x: x + 6, y: 150, "text-anchor": "middle" }, t), s("path", { d: "M" + (x - 6) + " 160 L" + (x + 18) + " 160", stroke: "var(--text-3)", "stroke-width": 1.5, fill: "none" }), s("path", { d: "M" + (x + 13) + " 155 L" + (x + 18) + " 160 L" + (x + 13) + " 165", stroke: "var(--text-3)", "stroke-width": 1.5, fill: "none" })); });
    const BASE = 250, H = 190;
    [20, 190, 360].forEach((x) => root.append(s("text", { class: "ts", x: x + 82, y: 292, "text-anchor": "middle" }, "클래스 (★ = 정답)")));
    const Ys = (v) => 175 - v * 26;
    root.append(s("line", { x1: 25, y1: Ys(0), x2: 165, y2: Ys(0), class: "axis" }), s("line", { x1: 195, y1: BASE, x2: 335, y2: BASE, class: "axis" }), s("line", { x1: 365, y1: BASE, x2: 505, y2: BASE, class: "axis" }));
    root.append(s("line", { x1: 365, y1: BASE - H, x2: 505, y2: BASE - H, class: "grid", "stroke-dasharray": "3 3" }), s("text", { class: "ts", x: 505, y: BASE - H - 5, "text-anchor": "end" }, "1"));
    const mkBars = (x0) => [0, 1, 2].map((k) => { const r = s("rect", { x: x0 + 12 + k * 44, width: 32, rx: 3, fill: CLS[k] }); const t = s("text", { class: "ts", x: x0 + 28 + k * 44, "text-anchor": "middle" }); const l = s("text", { class: "ts", x: x0 + 28 + k * 44, y: 272, "text-anchor": "middle" }); root.append(r, t, l); return { r, t, l }; });
    const B1 = mkBars(20), B2 = mkBars(190), B3 = mkBars(360);
    // 손실 곡선
    const LX = (p) => 540 + p * 125, LY = (l) => BASE - (Math.min(l, 4.7) / 4.7) * H;
    let d = ""; for (let i = 1; i <= 100; i++) { const p = i / 100; d += (i === 1 ? "M" : "L") + LX(p).toFixed(1) + " " + LY(-Math.log(p)).toFixed(1); }
    root.append(s("line", { x1: LX(0), y1: BASE, x2: LX(1), y2: BASE, class: "axis" }), s("line", { x1: LX(0), y1: BASE, x2: LX(0), y2: BASE - H, class: "axis" }));
    root.append(s("path", { d, fill: "none", stroke: COLORS.purple, "stroke-width": 2 }));
    root.append(s("text", { class: "ts", x: LX(0), y: 272, "text-anchor": "middle" }, "0"), s("text", { class: "ts", x: LX(1), y: 272, "text-anchor": "middle" }, "1"), s("text", { class: "ts", x: LX(0.5), y: 290, "text-anchor": "middle" }, "정답 확률 p_c"));
    const lnV = s("line", { stroke: "var(--text-3)", "stroke-dasharray": "3 3" }), lnH = s("line", { stroke: "var(--text-3)", "stroke-dasharray": "3 3" });
    const dot = s("circle", { r: 6, stroke: "var(--surface)", "stroke-width": 2 }), dl = s("text", { class: "th" });
    root.append(lnV, lnH, dot, dl);
    const calc = h("div", { class: "w-mono" });
    const sSum = stat("확률의 합"), sP = stat("정답 확률 p_c"), sL = stat("손실 L = −log p_c");
    const m = msg();
    const f = (v, k) => num(v, k == null ? 3 : k);
    const draw = () => {
      const e = st.s.map(Math.exp), Z = e.reduce((a, b) => a + b, 0), p = e.map((v) => v / Z), L = -Math.log(p[st.c]);
      const emax = Math.max(...e);
      [0, 1, 2].forEach((k) => {
        const y0 = Ys(0), y1 = Ys(st.s[k]);
        B1[k].r.setAttribute("y", Math.min(y0, y1)); B1[k].r.setAttribute("height", Math.max(1, Math.abs(y1 - y0)));
        B1[k].t.setAttribute("y", st.s[k] >= 0 ? y1 - 5 : y1 + 14); B1[k].t.textContent = f(st.s[k], 1);
        const h2 = (e[k] / emax) * H * 0.92;
        B2[k].r.setAttribute("y", BASE - h2); B2[k].r.setAttribute("height", Math.max(1, h2)); B2[k].t.setAttribute("y", BASE - h2 - 5); B2[k].t.textContent = f(e[k], 2);
        const h3 = p[k] * H;
        B3[k].r.setAttribute("y", BASE - h3); B3[k].r.setAttribute("height", Math.max(1, h3)); B3[k].t.setAttribute("y", BASE - h3 - 5); B3[k].t.textContent = f(p[k]);
        [B1, B2, B3].forEach((B) => { B[k].l.textContent = (k + 1) + (k === st.c ? "★" : ""); B[k].r.setAttribute("opacity", k === st.c ? 1 : 0.55); });
      });
      const pc = p[st.c];
      dot.setAttribute("cx", LX(pc)); dot.setAttribute("cy", LY(L)); dot.setAttribute("fill", CLS[st.c]);
      lnV.setAttribute("x1", LX(pc)); lnV.setAttribute("x2", LX(pc)); lnV.setAttribute("y1", BASE); lnV.setAttribute("y2", LY(L));
      lnH.setAttribute("x1", LX(0)); lnH.setAttribute("x2", LX(pc)); lnH.setAttribute("y1", LY(L)); lnH.setAttribute("y2", LY(L));
      const right = LX(pc) > 590; dl.setAttribute("x", right ? LX(pc) - 10 : LX(pc) + 10); dl.setAttribute("text-anchor", right ? "end" : "start"); dl.setAttribute("y", LY(L) - 8); dl.textContent = "L = " + f(L);
      sSum.set(f(p[0] + p[1] + p[2])); sP.set(f(pc)); sL.set(f(L));
      calc.innerHTML = "② e^s = (" + e.map((v) => f(v)).join(", ") + "),  합 = " + f(Z) +
        "<br>③ p = (" + e.map((v) => f(v)).join(", ") + ") ÷ " + f(Z) + " = (" + p.map((v) => f(v)).join(", ") + ")" +
        "<br>④ L = −log p" + (st.c + 1) + " = −log " + f(pc) + " = " + f(L) +
        "<br>&nbsp;&nbsp;&nbsp;또는 L = −s" + (st.c + 1) + " + log(합) = −" + f(st.s[st.c], 2).replace("−", "(−") + (st.s[st.c] < 0 ? ")" : "") + " + " + f(Math.log(Z)) + " = " + f(L);
      const top = p.indexOf(Math.max(...p));
      const ex = st.s[0] === 0.3 && st.s[1] === 1.5 && st.s[2] === 0.9 && st.c === 2;
      m.set(ex ? "3장 예제입니다. 점수 1등은 클래스 2(확률 0.541)이고, 정답 클래스 3은 0.297밖에 받지 못했습니다. 그래서 손실이 1.215입니다. 무작위로 찍을 때(1.099)보다도 조금 나쁩니다. 3-4에서 이 손실을 줄이는 방향을 구합니다."
        : Math.abs(st.s[0] - st.s[1]) < 1e-9 && Math.abs(st.s[1] - st.s[2]) < 1e-9 ? "점수가 모두 같으면 확률은 모두 1/3이고 손실은 log 3 ≈ 1.099입니다. 학습을 막 시작한 모델의 손실이 이 근처인지 보는 것으로 코드를 점검할 수 있습니다."
        : top === st.c ? (pc > 0.9 ? "정답 클래스에 확률을 " + f(pc) + "나 주었습니다. 손실이 0에 가깝습니다." : "정답 클래스가 1등입니다. 확률 " + f(pc) + ", 손실 " + f(L) + ". 정답 점수를 더 올리면 손실은 0에 다가갑니다.")
        : "정답이 아닌 클래스 " + (top + 1) + "이(가) 1등입니다. 정답 확률이 " + f(pc) + "라 손실이 " + f(L) + "입니다. 정답에 낮은 확률을 줄수록 손실은 빠르게 커집니다.");
    };
    const sl = [0, 1, 2].map((k) => slider("s" + "₁₂₃"[k] + " (클래스 " + (k + 1) + ")", -3, 4, 0.1, st.s[k], (v) => { st.s[k] = Math.round(v * 10) / 10; draw(); }));
    const set = (sc, c) => { st.s = sc.slice(); if (c != null) st.c = c; sl.forEach((r, k) => r.set(st.s[k])); cbtn.forEach((b, i) => b.classList.toggle("primary", i === st.c)); draw(); };
    const cbtn = [0, 1, 2].map((k) => h("button", { onclick: () => { st.c = k; cbtn.forEach((b, i) => b.classList.toggle("primary", i === k)); draw(); } }, "클래스 " + (k + 1)));
    cbtn[2].classList.add("primary");
    el.append(...sl, h("div", { class: "w-row" }, h("span", {}, "정답 레이블"), ...cbtn), root,
      h("div", { class: "w-row" },
        h("button", { onclick: () => set([0.3, 1.5, 0.9], 2) }, "3장 예제로"),
        h("button", { onclick: () => set(st.s.map((v) => Math.round((v + 1) * 10) / 10)) }, "모든 점수 +1"),
        h("button", { onclick: () => set([0, 0, 0]) }, "점수 모두 같게"),
        h("button", { onclick: () => set([2, 1, 0], 0) }, "노트 예제 (2, 1, 0)")),
      h("div", { class: "w-grid" }, sSum, sP, sL), calc, m);
    draw();
  });

  // 3-3 더 알아보기: 온도로 소프트맥스를 날카롭게/부드럽게
  register("softmax-temp", (el) => {
    title(el, "p = softmax(s / T) · 3장 예제 점수 s = (0.3, 1.5, 0.9)");
    const sc = [0.3, 1.5, 0.9];
    const root = svg(680, 200, "소프트맥스 온도");
    const bars = [0, 1, 2].map((k) => { const y = 30 + k * 55; root.append(s("text", { class: "ts", x: 90, y: y + 14, "text-anchor": "end", "dominant-baseline": "central" }, "클래스 " + (k + 1))); root.append(s("rect", { x: 100, y, width: 480, height: 28, rx: 4, fill: "var(--surface-2)" })); const r = s("rect", { x: 100, y, height: 28, rx: 4, fill: CLS[k] }); const t = s("text", { class: "th", y: y + 14, "dominant-baseline": "central" }); root.append(r, t); return { r, t }; });
    const m = msg();
    const draw = (T) => {
      const p = softmax(sc, T);
      bars.forEach((b, k) => { b.r.setAttribute("width", Math.max(1, p[k] * 480)); b.t.setAttribute("x", 100 + p[k] * 480 + 8); b.t.textContent = num(p[k], 3); });
      m.set(T < 0.35 ? "T가 아주 작으면 1등 점수가 거의 모든 확률(" + num(p[1], 2) + ")을 가져갑니다. 그냥 '최댓값 고르기(max)'에 가까워집니다." : T < 0.95 ? "T가 1보다 작으면 점수 차이가 더 크게 벌어져 분포가 날카로워집니다." : T < 1.05 ? "T = 1이 보통의 소프트맥스입니다. 3장 예제 확률 (0.163, 0.541, 0.297)." : T < 3 ? "T가 1보다 크면 점수 차이가 줄어들어 분포가 부드러워집니다." : "T가 아주 크면 세 확률이 모두 1/3 쪽으로 다가갑니다. 모델이 '잘 모르겠다'고 말하는 셈입니다.");
    };
    el.append(slider("온도 T", 0.2, 5, 0.05, 1, draw, (v) => num(v, 2)), root, m);
    draw(1);
  });
})();
