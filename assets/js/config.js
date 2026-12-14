// Supabase 연결 정보
// Supabase 대시보드 → Project Settings → API 에서 복사해 넣으세요.
// anon(public) 키는 브라우저에 공개되어도 되는 키입니다. 쓰기 권한은 RLS 정책이 막아 줍니다.
// 둘 다 비워 두면 사이트는 data/lessons.json 을 읽어서 보여 줍니다.
window.DLS_CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
  SITE_TITLE: "딥러닝 공부 노트",
  // 댓글(giscus): https://giscus.app 에서 저장소를 넣으면 나오는 값. 비워 두면 댓글 칸이 "연결 전"으로 보인다.
  GISCUS: { repo: "LSC-bin/dl-study", repoId: "R_kgDOWSamgA", category: "Announcements", categoryId: "DIC_kwDOWSamgM4DNZ5f" },
};
