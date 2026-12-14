-- 딥러닝 공부 노트: Supabase 표 만들기
-- Supabase 대시보드 → SQL Editor → New query 에 전부 붙여 넣고 Run (한 번만)
--
-- 규칙
--   누구나: 공개된 강의(published = true) 읽기
--   관리자(admins 표에 등록된 본인 계정): 읽기·추가·수정·삭제

-- 1) 장 목록
create table if not exists public.chapters (
  id integer primary key,
  title text not null,
  summary text default '',
  planned integer                       -- 시리즈에 쓸 계획인 글 수 (모르면 비움)
);
alter table public.chapters add column if not exists planned integer;

-- 2) 강의(조각) 본문
create table if not exists public.lessons (
  id bigint generated always as identity primary key,
  slug text not null unique,            -- 예: 3-1
  chapter integer not null references public.chapters(id),
  order_index integer not null,         -- 정렬 순서: 장×100 + 번호 (예: 301)
  title text not null,
  summary text default '',
  note_pages text default '',           -- 예: 13쪽 1절
  study_date date,                      -- 공부한 날 (공부 일지에 쓰임)
  tags text[] not null default '{}',    -- 태그 (예: {ReLU,소프트맥스})
  published boolean not null default true,
  body_md text not null,                -- 본문 마크다운 (수식, :::상자, [[widget:이름]] 포함)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- 이미 표를 만든 뒤라면 태그 칸만 더한다
alter table public.lessons add column if not exists tags text[] not null default '{}';
create index if not exists lessons_order_idx on public.lessons (order_index);

-- 3) 관리자 목록 (로그인한 본인 계정의 user id를 한 줄 넣으면 됨)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- 관리자인지 확인하는 함수
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 수정 시각 자동 갱신
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists lessons_touch on public.lessons;
create trigger lessons_touch before update on public.lessons
for each row execute function public.touch_updated_at();

-- 행 단위 보안(RLS) 켜기
alter table public.chapters enable row level security;
alter table public.lessons enable row level security;
alter table public.admins enable row level security;

-- chapters: 누구나 읽기, 관리자만 쓰기
drop policy if exists "chapters read" on public.chapters;
create policy "chapters read" on public.chapters for select using (true);
drop policy if exists "chapters write" on public.chapters;
create policy "chapters write" on public.chapters for all using (public.is_admin()) with check (public.is_admin());

-- lessons: 공개된 것은 누구나, 비공개는 관리자만 읽기 / 관리자만 쓰기
drop policy if exists "lessons read" on public.lessons;
create policy "lessons read" on public.lessons for select using (published or public.is_admin());
drop policy if exists "lessons write" on public.lessons;
create policy "lessons write" on public.lessons for all using (public.is_admin()) with check (public.is_admin());

-- admins: 본인이 관리자인지 확인하는 용도로 자기 줄만 읽기 (추가는 SQL Editor에서만)
drop policy if exists "admins self" on public.admins;
create policy "admins self" on public.admins for select using (user_id = auth.uid());
