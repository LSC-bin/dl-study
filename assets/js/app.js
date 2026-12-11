// 홈(index.html)과 강의 페이지(lesson.html) 공통 동작
(function () {
  const R = () => window.DLS_RENDER;
  const esc = (s) => R().escapeHtml(String(s == null ? "" : s));
  const byChapter = (data) => {
    const map = new Map();
    data.chapters.forEach((c) => map.set(c.id, { ...c, lessons: [] }));
    data.lessons.filter((l) => l.published !== false).forEach((l) => {
      if (!map.has(l.chapter)) map.set(l.chapter, { id: l.chapter, title: l.chapter + "장", lessons: [] });
      map.get(l.chapter).lessons.push(l);
    });
    return [...map.values()].filter((c) => c.lessons.length).sort((a, b) => a.id - b.id);
  };
  function setupTopbar() {
    const btn = document.querySelector(".menu-btn");
    const side = document.querySelector(".sidebar");
    if (btn && side) btn.addEventListener("click", () => side.classList.toggle("open"));
    const title = (window.DLS_CONFIG || {}).SITE_TITLE;
    if (title) document.querySelectorAll(".brand").forEach((b) => (b.textContent = title));
  }
  function sidebarHtml(chapters, current) {
    return chapters.map((c) => "<h4>" + esc(c.id + "장 · " + c.title) + "</h4>" +
      c.lessons.map((l) => '<a href="lesson.html?slug=' + encodeURIComponent(l.slug) + '"' + (l.slug === current ? ' class="active"' : "") + '><span class="slug">' + esc(l.slug) + "</span> " + esc(l.title) + "</a>").join("")).join("");
  }
  async function home() {
    setupTopbar();
    const main = document.getElementById("home");
    try {
      const data = await window.DLS_DATA.loadAll();
      const chapters = byChapter(data);
      const lessons = chapters.flatMap((c) => c.lessons);
      document.getElementById("side").innerHTML = sidebarHtml(chapters, null);
      const days = new Map();
      lessons.forEach((l) => { if (l.study_date) days.set(l.study_date, (days.get(l.study_date) || []).concat(l)); });
      const dayList = [...days.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
      const last = lessons[lessons.length - 1];
      let html = '<div class="hero"><h1>딥러닝 공부 노트</h1><p class="lead">NYU 딥러닝 강좌(르쿤·칸치아니) 이론 노트를 한 조각씩 공부하며 정리한 기록입니다. 각 조각은 <b>① 쉬운 예로 먼저 보기 → ② 노트로 읽기 → 더 알아보기</b> 순서로 되어 있고, 직접 움직여 볼 수 있는 그림이 들어 있습니다.</p></div>';
      html += '<div class="stats"><div class="stat"><div class="k">정리한 조각</div><div class="v">' + lessons.length + '개</div></div><div class="stat"><div class="k">공부한 날</div><div class="v">' + days.size + '일</div></div><div class="stat"><div class="k">진행 중인 장</div><div class="v">' + (last ? last.chapter + "장" : "-") + '</div></div><div class="stat"><div class="k">다음에 이어서</div><div class="v" style="font-size:18px">' + (last ? '<a href="lesson.html?slug=' + encodeURIComponent(last.slug) + '">' + esc(last.slug) + " 다시 보기</a>" : "-") + "</div></div></div>";
      html += "<h2 style=\"font-size:20px;margin-top:30px\">공부 일지</h2>";
      html += '<ul class="timeline">' + dayList.map(([d, ls]) => '<li><span class="d">' + esc(d) + "</span><span>" + ls.map((l) => '<a href="lesson.html?slug=' + encodeURIComponent(l.slug) + '">' + esc(l.slug) + "</a>").join(", ") + " <span style=\"color:var(--text-3)\">(" + ls.length + "개)</span></span></li>").join("") + "</ul>";
      chapters.forEach((c) => {
        html += '<section class="chapter"><h2>' + esc(c.id + "장 · " + c.title) + "</h2>" + (c.summary ? '<p class="desc">' + esc(c.summary) + "</p>" : "") + '<div class="cards">' +
          c.lessons.map((l) => '<a class="card" href="lesson.html?slug=' + encodeURIComponent(l.slug) + '"><div class="slug">' + esc(l.slug) + (l.note_pages ? " · 노트 " + esc(l.note_pages) : "") + '</div><div class="title">' + esc(l.title) + '</div><div class="sum">' + esc(l.summary || "") + "</div></a>").join("") + "</div></section>";
      });
      html += '<p class="notice">데이터 출처: ' + (data.source === "supabase" ? "Supabase" : "data/lessons.json (Supabase 미설정)") + ' · <a href="admin.html">관리</a></p>';
      main.innerHTML = html;
    } catch (e) {
      main.innerHTML = '<p class="loading">불러오지 못했습니다: ' + esc(e.message || e) + "</p>";
    }
  }
  async function lesson() {
    setupTopbar();
    const slug = new URLSearchParams(location.search).get("slug");
    const art = document.getElementById("article");
    try {
      const data = await window.DLS_DATA.loadAll();
      const chapters = byChapter(data);
      const list = chapters.flatMap((c) => c.lessons);
      const idx = Math.max(0, list.findIndex((l) => l.slug === slug));
      const l = list[idx];
      if (!l) { art.innerHTML = '<p class="loading">강의를 찾지 못했습니다.</p>'; return; }
      document.getElementById("side").innerHTML = sidebarHtml(chapters, l.slug);
      document.title = l.slug + " " + l.title + " · 딥러닝 공부 노트";
      const ch = chapters.find((c) => c.id === l.chapter);
      let head = '<div class="meta"><span class="chip accent">' + esc(l.chapter + "장 · " + (ch ? ch.title : "")) + "</span>" + (l.note_pages ? '<span class="chip">이론 노트 ' + esc(l.note_pages) + "</span>" : "") + (l.study_date ? '<span class="chip">공부한 날 ' + esc(l.study_date) + "</span>" : "") + "</div>";
      head += "<h1>" + esc(l.slug + " " + l.title) + "</h1>" + (l.summary ? '<p class="lead">' + esc(l.summary) + "</p>" : "");
      const body = document.createElement("div");
      art.innerHTML = head;
      art.appendChild(body);
      R().render(l.body_md, body);
      const prev = list[idx - 1], next = list[idx + 1];
      const pager = document.createElement("div");
      pager.className = "pager";
      pager.innerHTML = (prev ? '<a href="lesson.html?slug=' + encodeURIComponent(prev.slug) + '"><div class="k">이전</div>' + esc(prev.slug + " " + prev.title) + "</a>" : "<span></span>") +
        (next ? '<a class="next" href="lesson.html?slug=' + encodeURIComponent(next.slug) + '"><div class="k">다음</div>' + esc(next.slug + " " + next.title) + "</a>" : "<span></span>");
      art.appendChild(pager);
      window.scrollTo(0, 0);
    } catch (e) {
      console.error(e);
      art.innerHTML = '<p class="loading">불러오지 못했습니다: ' + esc(e.message || e) + "</p>";
    }
  }
  window.DLS_APP = { home, lesson, byChapter };
})();
