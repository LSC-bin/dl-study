# 딥러닝 공부 노트

NYU 딥러닝 강좌(Yann LeCun · Alfredo Canziani) 이론 노트를 한 조각씩 공부하며 정리하는 웹사이트입니다.
각 조각은 **① 쉬운 예로 먼저 보기 → ② 노트로 읽기 → 더 알아보기 → 정리** 순서이고, 직접 움직여 볼 수 있는 그림(위젯)이 들어 있습니다.

- 사이트: GitHub Pages (`https://<계정>.github.io/dl-study/`)
- 강의 내용 저장: Supabase `lessons` 표 (공개 읽기, 관리자만 쓰기)
- Supabase가 연결되지 않았거나 응답이 없으면 `data/lessons.json`을 대신 읽습니다.

## 폴더 구조

```
index.html            블로그 홈: 최신 글 목록 + 사이드바(소개·시리즈·태그·공부 일지)
                      ?tag=ReLU 태그로 걸러 보기, ?q=검색어 검색
series.html           시리즈(장)별 진행률과 글 목록
tags.html             태그 모음
about.html            소개 (원고: content/about.md)
lesson.html           글 한 편 (?slug=3-1): 시리즈 상자, 오른쪽 차례, 이전/다음 글, 댓글
admin.html            관리: 로그인 후 강의 추가·수정·삭제, 미리보기
assets/js/config.js   Supabase 주소와 공개 키 넣는 곳
assets/js/widgets/    인터랙티브 위젯 (core, ch1, ch2, ch3 …)
content/lessons/*.md  강의 원고 (머리말 + 마크다운)
content/chapters.json 장 목록 (planned: 시리즈에 쓸 계획인 글 수)
content/about.md      소개 쪽 원고
data/lessons.json     자동 생성: 사이트 예비 데이터
supabase/schema.sql   표·보안 정책 만들기 (한 번만 실행)
supabase/seed.sql     자동 생성: 원고를 DB에 넣는 SQL
tools/build.mjs       원고 → lessons.json, seed.sql 변환
```

## 1. GitHub Pages 켜기

저장소 → Settings → Pages → Source: **Deploy from a branch**, Branch: **main / (root)** → Save.
1~2분 뒤 `https://<계정>.github.io/dl-study/`에서 열립니다.

## 2. Supabase 연결 (처음 한 번)

1. supabase.com에서 새 프로젝트를 만듭니다. (지역은 Northeast Asia (Seoul) 추천)
2. **SQL Editor → New query**에 `supabase/schema.sql` 전체를 붙여 넣고 **Run**.
3. 같은 방법으로 `supabase/seed.sql`을 붙여 넣고 **Run** → 지금까지의 강의가 DB에 들어갑니다.
4. **Authentication → Users → Add user → Create new user**로 본인 이메일·비밀번호 계정을 만듭니다.
   다른 사람이 가입하지 못하게 **Authentication → Sign In / Providers**에서 "Allow new users to sign up"을 끕니다.
5. 사이트의 `admin.html`에서 로그인하면 "관리자로 등록되지 않은 계정" 안내와 함께 한 줄짜리 SQL이 보입니다. 그것을 SQL Editor에서 실행합니다.
   ```sql
   insert into public.admins (user_id) values ('<화면에 보이는 user id>');
   ```
6. **Project Settings → API**에서 `Project URL`과 `anon public` 키를 복사해 `assets/js/config.js`에 넣고 커밋합니다.
   anon 키는 브라우저에 공개되는 용도의 키이며, 쓰기는 RLS 정책이 관리자에게만 허용합니다. **service_role 키는 절대 넣지 마세요.**

홈 화면 맨 아래 "데이터 출처: Supabase"가 보이면 연결된 것입니다.

## 3. 매일 공부한 내용 추가하기

**방법 A. 관리 페이지에서 바로** — `admin.html` 로그인 → "새 조각" → 원고 작성(오른쪽 미리보기) → 저장. 즉시 사이트에 반영됩니다. ".md로 내려받기"로 원고 파일도 받아 둘 수 있습니다.

**방법 B. 원고 파일로 (Claude와 함께 정리할 때)** — `content/lessons/`에 `.md` 파일을 추가하고
```bash
node tools/build.mjs
```
를 실행한 뒤 커밋·푸시합니다. 그리고 `supabase/seed.sql`에서 새 조각 부분을 SQL Editor에 실행하면 DB에도 들어갑니다.

### 원고 형식

```markdown
---
slug: 3-2
chapter: 3
order: 302
title: 행렬 곱은 공간을 어떻게 바꾸는가
summary: 한두 문장 요약
note_pages: 13쪽 2절
study_date: 2026-12-12
tags: 행렬, 특이값 분해
---
:::key 이 조각의 핵심 세 줄
- ...
:::

## ① 쉬운 예로 먼저 보기
[[widget:relu-fold]]

## ② 노트로 읽기
$$ W = U \Sigma V^\top $$
:::eq 수식 읽기
- ...
:::
```

- 수식: `$...$`, `$$...$$` (KaTeX)
- 상자: `:::종류 제목` … `:::` — 종류는 `key`(핵심), `eq`(수식 읽기), `terms`(용어), `more`(더 알아보기), `page`(노트 위치), `note`
- 위젯: `[[widget:이름]]` — 새 위젯은 `assets/js/widgets/`에 `DLW.register("이름", (el) => {...})`로 추가

## 위젯 목록

| 장 | 이름 | 내용 |
| --- | --- | --- |
| 1 | `neuron-calc` | 뉴런 하나: 가중치·편향과 결정 직선 |
| 1 | `gate-explorer` | AND/OR/NAND/NOT 만들기와 진리표 채점 |
| 1 | `xor-challenge` | 직선 하나로 XOR 나누기 도전, 무작위 1,000번 |
| 1 | `xor-proof` | XOR 불가능 증명 흐름도 |
| 1 | `xor-network` | XOR 2층 신경망 구조도 |
| 1 | `hidden-morph` | 입력 공간 → 은닉층 공간 이동 |
| 1 | `perceptron-stepper` | 퍼셉트론 학습 한 단계씩 (AND/OR/XOR, 학습률) |
| 1 | `stairs-slope` | 계단 vs 비탈 비유 그림 |
| 1 | `activation-explorer` | 계단·시그모이드·tanh·ReLU·Leaky ReLU와 미분 |
| 1 | `vanishing-gradient` | 층 수에 따른 기울기 소실 |
| 2 | `mse-squares` | 평균제곱오차를 정사각형 넓이로 |
| 2 | `cross-entropy` | 교차 엔트로피 −log p 곡선 |
| 2 | `overfit-poly` | 다항식 차수와 과적합 |
| 2 | `split-flow` | 학습·검증·테스트 쓰임 |
| 2 | `coin-models` | 테스트로 고르면 점수가 부풀려지는 실험 |
| 2 | `shallow-deep` | 얕은 학습 vs 딥러닝 |
| 2 | `feature-hierarchy` | 픽셀 → 선 → 부분 → 물체 |
| 2 | `feature-xor` | 특징 하나로 푼 XOR |
| 3 | `forward-net` | 2층 신경망 계산 따라가기 |
| 3 | `relu-fold` | ReLU가 평면을 접는 모습 |
| 3 | `param-count` | 매개변수 개수 계산기 |
| 3 | `svd-steps` | 특이값 분해: 돌리기 → 늘이기 → 돌리기 단계별 애니메이션 (행렬 고르기·직접 만들기) |
| 3 | `spiral-linear` | 나선 데이터에 행렬을 곱해도 풀리지 않음 |
| 3 | `softmax-flow` | 점수 → e^s → 확률 → 손실을 한 번에 (정답 레이블 고르기, 모든 점수 +1) |
| 3 | `softmax-temp` | 온도 T로 소프트맥스를 날카롭게·부드럽게 |

## 출처와 라이선스

- 원 강좌: NYU Deep Learning (Spring 2020/2021), Yann LeCun · Alfredo Canziani, https://atcold.github.io/NYU-DLSP21/ (CC BY-NC-SA 4.0)
- 이 사이트의 정리 글과 위젯은 개인 학습용으로 작성했습니다.
- 사용 라이브러리: KaTeX(MIT), marked(MIT), supabase-js(MIT) — `assets/vendor/`에 포함

## 블로그 기능

- **다크 모드**: 머리말 오른쪽 달/해 단추. 처음에는 기기 설정을 따르고, 바꾸면 브라우저에 기억합니다.
- **태그·검색**: 원고 머리말 `tags:`에 쉼표로 적습니다. 검색은 제목·요약·태그·본문을 브라우저 안에서 찾습니다.
- **시리즈**: 장 하나가 시리즈 하나. `content/chapters.json`의 `planned`가 있으면 진행률 막대와 "완결/연재 중"이 보입니다.
- **댓글(giscus)**: 저장소 Discussions의 Announcements 분류에 글마다 `lesson/<slug>` 제목으로 쌓입니다. 설정은 `assets/js/config.js`의 `GISCUS`.
