// content/lessons/*.md + content/chapters.json
//   → data/lessons.json        (Supabase가 없을 때 사이트가 읽는 파일)
//   → supabase/seed.sql        (Supabase SQL Editor에 붙여 넣어 강의를 DB에 넣는 파일)
// 사용법: node tools/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "content", "lessons");
const chapters = JSON.parse(fs.readFileSync(path.join(root, "content", "chapters.json"), "utf8"));

function parse(file) {
  const raw = fs.readFileSync(path.join(dir, file), "utf8").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(file + ": 머리말(---)이 없습니다");
  const meta = {};
  m[1].split("\n").forEach((line) => {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  });
  for (const k of ["slug", "chapter", "order", "title"]) if (!meta[k]) throw new Error(file + ": " + k + " 값이 없습니다");
  return {
    slug: meta.slug,
    chapter: Number(meta.chapter),
    order_index: Number(meta.order),
    title: meta.title,
    summary: meta.summary || "",
    note_pages: meta.note_pages || "",
    study_date: meta.study_date || null,
    tags: (meta.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
    published: meta.published !== "false",
    body_md: m[2].trim() + "\n",
  };
}

const lessons = fs.readdirSync(dir).filter((f) => f.endsWith(".md")).map(parse).sort((a, b) => a.order_index - b.order_index);
fs.mkdirSync(path.join(root, "data"), { recursive: true });
fs.writeFileSync(path.join(root, "data", "lessons.json"), JSON.stringify({ chapters, lessons }, null, 1));

// SQL 문자열 안전하게 감싸기 ($tag$ ... $tag$ 형식)
const dq = (s) => {
  let tag = "md";
  while (String(s).includes("$" + tag + "$")) tag += "x";
  return "$" + tag + "$" + s + "$" + tag + "$";
};
const lit = (v) => (v === null || v === "" ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : dq(v));
const arr = (a) => "array[" + a.map(dq).join(", ") + "]::text[]";
let sql = "-- 자동 생성 파일: node tools/build.mjs\n-- Supabase 대시보드 → SQL Editor 에 붙여 넣고 Run.\n-- 같은 slug가 있으면 내용을 새로 덮어씁니다.\n\n";
sql += "insert into public.chapters (id, title, summary, planned) values\n" + chapters.map((c) => "  (" + c.id + ", " + lit(c.title) + ", " + lit(c.summary) + ", " + (c.planned || "null") + ")").join(",\n") + "\non conflict (id) do update set title = excluded.title, summary = excluded.summary, planned = excluded.planned;\n\n";
lessons.forEach((l) => {
  sql += "insert into public.lessons (slug, chapter, order_index, title, summary, note_pages, study_date, tags, published, body_md) values (\n  " +
    [lit(l.slug), l.chapter, l.order_index, lit(l.title), lit(l.summary), lit(l.note_pages), l.study_date ? "'" + l.study_date + "'" : "null", arr(l.tags), l.published, lit(l.body_md)].join(",\n  ") +
    "\n) on conflict (slug) do update set chapter = excluded.chapter, order_index = excluded.order_index, title = excluded.title, summary = excluded.summary, note_pages = excluded.note_pages, study_date = excluded.study_date, tags = excluded.tags, published = excluded.published, body_md = excluded.body_md;\n\n";
});
fs.mkdirSync(path.join(root, "supabase"), { recursive: true });
fs.writeFileSync(path.join(root, "supabase", "seed.sql"), sql);
console.log("강의 " + lessons.length + "개 → data/lessons.json, supabase/seed.sql");

// HTML의 스크립트·스타일 주소에 ?v=빌드시각 을 붙여, 고친 뒤 방문자 브라우저가 옛 파일을 쓰지 않게 한다.
const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 12);
for (const f of fs.readdirSync(root).filter((f) => f.endsWith(".html"))) {
  const p = path.join(root, f);
  const html = fs.readFileSync(p, "utf8");
  const out = html.replace(/((?:src|href)="assets\/(?:js|css)\/[^"?]+)(\?v=\d+)?"/g, "$1?v=" + stamp + '"');
  if (out !== html) fs.writeFileSync(p, out);
}
console.log("HTML 자산 버전 → " + stamp);
