-- 번역 Edge Function(translate)이 쓰는 캐시·사용량 표. 정책 없음 = 앱에서는 접근 불가, 서버 함수(service role)만 씁니다.
create table if not exists public.translations (
  hash text not null, lang text not null check (lang in ('en','ko')), out text not null,
  created_at timestamptz not null default now(), primary key (hash, lang));
create table if not exists public.translation_usage (
  user_id uuid not null references public.profiles(id) on delete cascade, day date not null, n integer not null default 0,
  primary key (user_id, day));
alter table public.translations enable row level security;
alter table public.translation_usage enable row level security;
