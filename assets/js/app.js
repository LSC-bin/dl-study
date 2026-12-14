// 블로그 공통 동작: 머리말·꼬리말, 홈(글 목록·태그·검색), 시리즈, 태그, 소개, 글 쪽
(function () {
  const cfg = () => window.DLS_CONFIG || {};
  const SITE = () => cfg().SITE_TITLE || "딥러닝 공부 노트";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const enc = encodeURIComponent;
  const postUrl = (l) => "lesson.html?slug=" + enc(l.slug);
  const tagUrl = (t) => "index.html?tag=" + enc(t);
  const fmtDate = (d) => { if (!d) return ""; const [y, m, dd] = String(d).slice(0, 10).split("-"); return y + ". " + +m + ". " + +dd + "."; };
  const tagsOf = (l) => (Array.isArray(l.tags) ? l.tags : String(l.tags || "").split(",")).map((t) => t.trim()).filter(Boolean);

  // ---------- 테마 ----------
  function currentTheme() {
    const t = document.documentElement.dataset.theme;
    if (t) return t;
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("dls-theme", t); } catch (e) {}
    const f = document.querySelector("iframe.giscus-frame");
    if (f) f.contentWindow.postMessage({ giscus: { setConfig: { theme: t === "dark" ? "dark" : "light" } } }, "https://giscus.app");
  }

  // ---------- 머리말·꼬리말 ----------
  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    moon: '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    sun: '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  };
  function chrome(active) {
    const head = document.getElementById("sitehead");
    if (head) {
      const q = new URLSearchParams(location.search).get("q") || "";
      const nav = [["index.html", "글", "posts"], ["series.html", "시리즈", "series"], ["tags.html", "태그", "tags"], ["about.html", "소개", "about"]];
      head.className = "site-head";
      head.innerHTML = '<div class="inner"><a class="brand" href="index.html"><img src="assets/favicon.svg" alt="">' + esc(SITE()) + "</a>" +
        '<nav class="site-nav">' + nav.map(([h, t, k]) => '<a href="' + h + '"' + (k === active ? ' class="on"' : "") + ">" + t + "</a>").join("") + "</nav>" +
        '<span class="spacer"></span>' +
        '<form class="search" action="index.html" role="search"><input type="search" name="q" placeholder="글 검색" aria-label="글 검색" value="' + esc(q) + '"><button type="submit" aria-label="검색">' + ICON.search + "</button></form>" +
        '<button class="icon-btn theme-btn" type="button" aria-label="밝게/어둡게 바꾸기" title="밝게/어둡게">' + ICON.moon + ICON.sun + "</button></div>";
      head.querySelector(".theme-btn").addEventListener("click", () => setTheme(currentTheme() === "dark" ? "light" : "dark"));
    }
    const foot = document.getElementById("sitefoot");
    if (foot) {
      foot.className = "site-foot";
      foot.innerHTML = '<div class="inner"><span>© ' + new Date().getFullYear() + " " + esc(SITE()) + '</span><span>원 강좌: <a href="https://atcold.github.io/NYU-DLSP21/" target="_blank" rel="noopener">NYU Deep Learning (LeCun · Canziani)</a></span><span class="spacer"></span><a href="admin.html">관리</a></div>';
    }
  }

  // ---------- 데이터 ----------
  async function load() {
    const data = await window.DLS_DATA.loadAll();
    const lessons = data.lessons.filter((l) => l.published !== false).map((l) => ({ ...l, tags: tagsOf(l) }));
    const byOrder = [...lessons].sort((a, b) => a.order_index - b.order_index);
    const newest = [...lessons].sort((a, b) => String(b.study_date || "").localeCompare(String(a.study_date || "")) || b.order_index - a.order_index);
    const chapters = data.chapters.map((c) => ({ ...c, lessons: byOrder.filter((l) => l.chapter === c.id) }));
    lessons.forEach((l) => { if (!chapters.find((c) => c.id === l.chapter)) chapters.push({ id: l.chapter, title: l.chapter + "장", summary: "", lessons: byOrder.filter((x) => x.chapter === l.chapter) }); });
    chapters.sort((a, b) => a.id - b.id);
    const tagMap = new Map();
    byOrder.forEach((l) => l.tags.forEach((t) => tagMap.set(t, (tagMap.get(t) || []).concat(l))));
    const tags = [...tagMap.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "ko"));
    const days = new Map();
    lessons.forEach((l) => { if (l.study_date) days.set(l.study_date, (days.get(l.study_date) || []).concat(l)); });
    return { source: data.source, lessons, byOrder, newest, chapters, tags, days };
  }
  const planned = (c) => Math.max(c.planned || 0, c.lessons.length);
  const seriesState = (c) => (!c.lessons.length ? "later" : c.planned && c.lessons.length >= c.planned ? "done" : "doing");
  const stateChip = (c) => { const s = seriesState(c); return s === "done" ? '<span class="chip state-done">완결</span>' : s === "doing" ? '<span class="chip state-doing">연재 중</span>' : '<span class="chip">예정</span>'; };

  // 검색용 평문: 수식·상자 표시·마크다운 기호를 걷어 낸다
  function plain(md) {
    return String(md || "").replace(/\$\$[\s\S]*?\$\$/g, " ").replace(/\$([^$\n]+)\$/g, "$1").replace(/^:::.*$/gm, " ").replace(/\[\[widget:[^\]]+\]\]/g, " ")
      .replace(/[#*_`>|]/g, " ").replace(/\\[a-zA-Z]+/g, " ").replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
  }
  const readMin = (l) => Math.max(1, Math.round(plain(l.body_md).length / 500));

  // ---------- 조각들 ----------
  function postItem(l, ch, extra, mark) {
    const m = mark || esc;
    return '<li class="post-item"><div class="meta-line"><span>' + esc(fmtDate(l.study_date)) + '</span><a class="chip accent" href="series.html#ch-' + l.chapter + '">' + esc(l.chapter + "장 · " + (ch ? ch.title : "")) + "</a></div>" +
      '<h2><a href="' + postUrl(l) + '"><span class="num">' + esc(l.slug) + "</span>" + m(l.title) + "</a></h2>" +
      (l.summary ? '<p class="sum">' + m(l.summary) + "</p>" : "") + (extra || "") +
      (l.tags.length ? '<div class="tags">' + l.tags.map((t) => '<a class="tag" href="' + tagUrl(t) + '">' + esc(t) + "</a>").join("") + "</div>" : "") + "</li>";
  }
  function aside(d) {
    const series = d.chapters.filter((c) => c.lessons.length);
    let h = '<section class="profile"><div class="who"><img src="assets/favicon.svg" alt=""><div><b>' + esc(SITE()) + "</b><span>NYU 딥러닝 강좌 개인 공부 기록</span></div></div>" +
      "<p>르쿤·칸치아니의 NYU 딥러닝 강좌 이론 노트를 한 조각씩 공부하며 정리합니다. 글마다 직접 움직여 보는 그림이 들어 있어요.</p>" +
      '<div class="nums"><div><b>' + d.lessons.length + "</b><span>글</span></div><div><b>" + series.length + "</b><span>시리즈</span></div><div><b>" + d.days.size + '</b><span>공부한 날</span></div></div>' +
      '<p style="margin:12px 0 0"><a href="about.html">소개 더 보기 →</a></p></section>';
    h += '<section><p class="section-label">시리즈</p><div class="series-mini">' + series.map((c) => {
      const p = planned(c);
      return '<a href="series.html#ch-' + c.id + '"><div class="row"><span>' + esc(c.id + "장 · " + c.title) + '</span><span class="cnt">' + c.lessons.length + (c.planned ? "/" + p : "편") + '</span></div><div class="bar"><i style="width:' + (c.planned ? Math.round((100 * c.lessons.length) / p) : 100) + '%"></i></div></a>';
    }).join("") + '</div><p style="margin:10px 0 0;font-size:14px"><a href="series.html">전체 시리즈 →</a></p></section>';
    h += '<section><p class="section-label">태그</p><div class="tags">' + d.tags.map(([t, ls]) => '<a class="tag" href="' + tagUrl(t) + '">' + esc(t) + '<span class="n">' + ls.length + "</span></a>").join("") + "</div></section>";
    const dayList = [...d.days.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 7);
    h += '<section><p class="section-label">공부 일지</p><ul class="journal">' + dayList.map(([day, ls]) => '<li><span class="d">' + esc(fmtDate(day)) + "</span><span>" + ls.sort((a, b) => a.order_index - b.order_index).map((l) => '<a href="' + postUrl(l) + '">' + esc(l.slug) + "</a>").join(", ") + "</span></li>").join("") + "</ul></section>";
    return h;
  }
  function fail(el, e) { console.error(e); el.innerHTML = '<p class="loading">불러오지 못했습니다: ' + esc(e.message || e) + "</p>"; }

  // ---------- 홈: 글 목록 (태그·검색 걸러 보기) ----------
  async function home() {
    chrome("posts");
    const main = document.getElementById("main"), side = document.getElementById("aside");
    try {
      const d = await load();
      const ps = new URLSearchParams(location.search);
      const tag = ps.get("tag"), q = (ps.get("q") || "").trim();
      const chOf = (l) => d.chapters.find((c) => c.id === l.chapter);
      let html = "", list = d.newest, snippet = null, mark = null;
      if (tag) {
        list = d.newest.filter((l) => l.tags.includes(tag));
        document.title = "#" + tag + " · " + SITE();
        html += '<div class="filter-bar"><span class="tag">' + esc(tag) + "</span><span>태그가 붙은 글 <b>" + list.length + '</b>개</span><a class="clear" href="index.html">전체 글 보기</a></div>';
      } else if (q) {
        const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
        const rx = new RegExp("(" + terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
        mark = (s) => esc(s).replace(rx, "<mark>$1</mark>");
        list = d.newest.filter((l) => { const hay = (l.slug + " " + l.title + " " + l.summary + " " + l.tags.join(" ") + " " + plain(l.body_md)).toLowerCase(); return terms.every((t) => hay.includes(t)); });
        snippet = (l) => {
          const body = plain(l.body_md), i = body.toLowerCase().indexOf(terms[0]);
          if (i < 0) return "";
          const s = Math.max(0, i - 50);
          return '<p class="snippet">' + (s > 0 ? "… " : "") + mark(body.slice(s, i + 90)) + " …</p>";
        };
        document.title = "‘" + q + "’ 검색 · " + SITE();
        html += '<div class="filter-bar"><span>‘<b>' + esc(q) + "</b>’ 검색 결과 <b>" + list.length + '</b>개</span><a class="clear" href="index.html">전체 글 보기</a></div>';
      } else {
        const last = d.byOrder[d.byOrder.length - 1];
        html += '<div class="hero"><h1>' + esc(SITE()) + "</h1><p>NYU 딥러닝 강좌(르쿤·칸치아니) 이론 노트를 한 조각씩 공부하며 정리한 블로그입니다. 글마다 <b>① 쉬운 예로 먼저 보기 → ② 노트로 읽기 → 더 알아보기</b> 순서로 쓰고, 직접 움직여 볼 수 있는 그림을 넣었습니다.</p>" +
          '<div class="cta">' + (last ? '<a class="btn primary" href="' + postUrl(last) + '">최근 글 읽기 · ' + esc(last.slug) + "</a>" : "") + '<a class="btn" href="series.html">시리즈로 보기</a><a class="btn" href="' + (d.byOrder[0] ? postUrl(d.byOrder[0]) : "#") + '">처음부터 읽기</a></div></div>';
        html += '<p class="section-label" style="margin-top:26px">최신 글</p>';
      }
      html += list.length ? '<ul class="posts">' + list.map((l) => postItem(l, chOf(l), snippet ? snippet(l) : "", mark)).join("") + "</ul>"
        : '<p class="empty">찾는 글이 아직 없어요. 다른 낱말로 검색하거나 <a href="tags.html">태그 목록</a>에서 골라 보세요.</p>';
      main.innerHTML = html;
      side.innerHTML = aside(d);
    } catch (e) { fail(main, e); }
  }

  // ---------- 시리즈 ----------
  async function series() {
    chrome("series");
    const main = document.getElementById("main");
    try {
      const d = await load();
      const on = d.chapters.filter((c) => c.lessons.length), later = d.chapters.filter((c) => !c.lessons.length);
      let h = '<h1 class="page-title">시리즈</h1><p class="page-lead">이론 노트의 장 하나가 시리즈 하나입니다. 지금까지 ' + on.length + "개 시리즈, " + d.lessons.length + "편을 썼어요.</p>";
      h += '<div class="series-grid">' + on.map((c) => {
        const p = planned(c);
        return '<section class="series-card" id="ch-' + c.id + '"><div class="top"><span class="no">' + c.id + "장</span><h2>" + esc(c.title) + '</h2><span class="state">' + stateChip(c) + "</span></div>" +
          (c.summary ? '<p class="desc">' + esc(c.summary) + "</p>" : "") +
          '<div class="bar"><i style="width:' + (c.planned ? Math.round((100 * c.lessons.length) / p) : 100) + '%"></i></div>' +
          '<div style="font-size:13px;color:var(--text-3);margin-top:4px">' + c.lessons.length + "편" + (c.planned ? " / 계획 " + p + "편" : "") + "</div>" +
          "<ol>" + c.lessons.map((l) => '<li><span class="n">' + esc(l.slug) + '</span><a href="' + postUrl(l) + '">' + esc(l.title) + '</a><span class="d">' + esc(fmtDate(l.study_date)) + "</span></li>").join("") + "</ol></section>";
      }).join("") + "</div>";
      if (later.length) h += '<h2 style="font-size:20px;margin:40px 0 12px">앞으로 쓸 시리즈</h2><div class="series-later">' + later.map((c) => '<div id="ch-' + c.id + '"><span class="no">' + c.id + "장</span>" + esc(c.title) + "</div>").join("") + "</div>";
      main.innerHTML = h;
      if (location.hash) { const t = document.querySelector(location.hash); if (t) t.scrollIntoView(); }
    } catch (e) { fail(main, e); }
  }

  // ---------- 태그 ----------
  async function tags() {
    chrome("tags");
    const main = document.getElementById("main");
    try {
      const d = await load();
      let h = '<h1 class="page-title">태그</h1><p class="page-lead">글에 나온 개념별로 모아 봅니다. 태그 ' + d.tags.length + "개.</p>";
      h += '<div class="tag-cloud">' + d.tags.map(([t, ls]) => '<a class="tag" href="' + tagUrl(t) + '">' + esc(t) + '<span class="n">' + ls.length + "</span></a>").join("") + "</div>";
      h += d.tags.map(([t, ls]) => '<section class="tag-group"><h2><a class="tag" href="' + tagUrl(t) + '">' + esc(t) + "</a></h2><ul>" + ls.map((l) => '<li><a href="' + postUrl(l) + '">' + esc(l.slug + " " + l.title) + "</a></li>").join("") + "</ul></section>").join("");
      main.innerHTML = h;
    } catch (e) { fail(main, e); }
  }

  // ---------- 소개 ----------
  async function about() {
    chrome("about");
    const main = document.getElementById("main");
    try {
      const [res, d] = await Promise.all([fetch("content/about.md", { cache: "no-cache" }), load()]);
      if (!res.ok) throw new Error("content/about.md를 읽지 못했습니다");
      const md = (await res.text()).replace(/\r\n/g, "\n");
      const body = document.createElement("div");
      window.DLS_RENDER.render(md, body);
      main.innerHTML = "";
      main.appendChild(body);
      const box = document.createElement("div");
      box.className = "profile";
      box.style.marginTop = "32px";
      box.innerHTML = '<div class="nums"><div><b>' + d.lessons.length + "</b><span>글</span></div><div><b>" + d.chapters.filter((c) => c.lessons.length).length + "</b><span>시리즈</span></div><div><b>" + d.days.size + "</b><span>공부한 날</span></div></div>";
      box.querySelector(".nums").style.border = "none";
      box.querySelector(".nums").style.padding = "0";
      main.appendChild(box);
    } catch (e) { fail(main, e); }
  }

  // ---------- 글 쪽 ----------
  function buildToc(body, toc) {
    const hs = [...body.querySelectorAll("h2, h3")];
    if (hs.length < 2) { toc.remove(); return; }
    hs.forEach((h, i) => { if (!h.id) h.id = "sec-" + (i + 1); });
    toc.innerHTML = '<p class="section-label">이 글의 차례</p>' + hs.map((h) => '<a class="' + h.tagName.toLowerCase() + '" href="#' + h.id + '">' + esc(h.textContent) + "</a>").join("");
    const links = new Map(hs.map((h) => [h.id, toc.querySelector('a[href="#' + h.id + '"]')]));
    const onScroll = () => {
      let cur = hs[0];
      hs.forEach((h) => { if (h.getBoundingClientRect().top < 120) cur = h; });
      links.forEach((a) => a.classList.remove("on"));
      const a = links.get(cur.id); if (a) a.classList.add("on");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
  function comments(el, l) {
    const g = cfg().GISCUS || {};
    if (!g.repo || !g.repoId || !g.categoryId) { el.innerHTML = '<h2>댓글</h2><p class="off">댓글 기능은 아직 연결 전입니다.</p>'; return; }
    el.innerHTML = "<h2>댓글</h2>";
    const s = document.createElement("script");
    s.src = "https://giscus.app/client.js";
    const attrs = { repo: g.repo, "repo-id": g.repoId, category: g.category || "Comments", "category-id": g.categoryId, mapping: "specific", term: "lesson/" + l.slug, strict: "1", "reactions-enabled": "1", "emit-metadata": "0", "input-position": "top", theme: currentTheme() === "dark" ? "dark" : "light", lang: "ko", loading: "lazy" };
    Object.entries(attrs).forEach(([k, v]) => s.setAttribute("data-" + k, v));
    s.crossOrigin = "anonymous";
    s.async = true;
    el.appendChild(s);
  }
  async function lesson() {
    chrome("posts");
    const art = document.getElementById("article");
    try {
      const d = await load();
      const slug = new URLSearchParams(location.search).get("slug");
      const list = d.byOrder;
      const idx = list.findIndex((l) => l.slug === slug);
      const l = list[idx];
      if (!l) { art.innerHTML = '<p class="loading">글을 찾지 못했습니다. <a href="index.html">글 목록으로</a></p>'; return; }
      const ch = d.chapters.find((c) => c.id === l.chapter);
      document.title = l.slug + " " + l.title + " · " + SITE();
      const pos = ch.lessons.indexOf(l) + 1, p = planned(ch);
      let head = '<header class="post-head"><a class="chip accent" href="series.html#ch-' + l.chapter + '">' + esc(l.chapter + "장 · " + ch.title) + "</a>" +
        '<h1><span class="num">' + esc(l.slug) + "</span>" + esc(l.title) + "</h1>" + (l.summary ? '<p class="lead">' + esc(l.summary) + "</p>" : "") +
        '<div class="meta-line">' + (l.study_date ? "<span>" + esc(fmtDate(l.study_date)) + "</span>" : "") + (l.note_pages ? '<span class="dot">이론 노트 ' + esc(l.note_pages) + "</span>" : "") + '<span class="dot">읽는 데 약 ' + readMin(l) + "분</span></div>" +
        (l.tags.length ? '<div class="tags">' + l.tags.map((t) => '<a class="tag" href="' + tagUrl(t) + '">' + esc(t) + "</a>").join("") + "</div>" : "") + "</header>";
      head += '<details class="series-box"><summary><b>' + esc(ch.id + "장 · " + ch.title) + '</b><span class="chip">시리즈</span><span class="pos">' + pos + " / " + p + "</span></summary><ol>" +
        ch.lessons.map((x) => '<li class="' + (x === l ? "cur" : "") + '"><span class="n">' + esc(x.slug) + '</span><a href="' + postUrl(x) + '">' + esc(x.title) + "</a></li>").join("") +
        (p > ch.lessons.length ? '<li><span class="n">…</span><span style="color:var(--text-3)">이어서 ' + (p - ch.lessons.length) + "편 더 쓸 예정</span></li>" : "") +
        '</ol><div class="bar"><i style="width:' + Math.round((100 * ch.lessons.length) / p) + '%"></i></div></details>';
      art.innerHTML = head;
      const body = document.createElement("div");
      art.appendChild(body);
      window.DLS_RENDER.render(l.body_md, body);
      const prev = list[idx - 1], next = list[idx + 1];
      const end = document.createElement("div");
      end.className = "post-end";
      end.innerHTML = (l.tags.length ? '<div class="tags">' + l.tags.map((t) => '<a class="tag" href="' + tagUrl(t) + '">' + esc(t) + "</a>").join("") + "</div>" : "") +
        '<div class="pager">' + (prev ? '<a href="' + postUrl(prev) + '"><div class="k">← 이전 글</div>' + esc(prev.slug + " " + prev.title) + "</a>" : "<span></span>") +
        (next ? '<a class="next" href="' + postUrl(next) + '"><div class="k">다음 글 →</div>' + esc(next.slug + " " + next.title) + "</a>" : "<span></span>") + "</div>";
      art.appendChild(end);
      const cm = document.createElement("section");
      cm.className = "comments";
      cm.id = "comments";
      art.appendChild(cm);
      comments(cm, l);
      buildToc(body, document.getElementById("toc"));
      if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); } else window.scrollTo(0, 0);
    } catch (e) { fail(art, e); }
  }

  window.DLS_APP = { home, series, tags, about, lesson, chrome, load };
})();
