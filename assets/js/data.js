// 강의 데이터 불러오기: Supabase가 설정되어 있으면 DB에서, 아니면 data/lessons.json 에서 읽는다.
(function () {
  const cfg = window.DLS_CONFIG || {};
  let client = null;
  function sb() {
    if (client) return client;
    if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase) {
      client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    }
    return client;
  }
  let cache = null;
  async function fromJson() {
    const res = await fetch("data/lessons.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("lessons.json을 읽지 못했습니다");
    return res.json();
  }
  async function loadAll() {
    if (cache) return cache;
    const c = sb();
    if (c) {
      try {
        const [ch, ls] = await Promise.all([
          c.from("chapters").select("*").order("id"),
          c.from("lessons").select("slug,chapter,order_index,title,summary,note_pages,study_date,tags,published,body_md").order("order_index"),
        ]);
        if (ch.error) throw ch.error;
        if (ls.error) throw ls.error;
        if (ls.data && ls.data.length) {
          cache = { source: "supabase", chapters: ch.data || [], lessons: ls.data };
          return cache;
        }
      } catch (e) {
        console.warn("Supabase에서 읽지 못해 lessons.json으로 대신합니다:", e.message || e);
      }
    }
    const j = await fromJson();
    cache = { source: "json", chapters: j.chapters, lessons: j.lessons };
    return cache;
  }
  window.DLS_DATA = { sb, loadAll };
})();
