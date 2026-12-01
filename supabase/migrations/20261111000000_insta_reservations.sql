-- 인스타 입주 예약 (2026-11-11). 여러 번 실행해도 안전하다.
-- 인스타 댓글로 MBTI를 남긴 사람의 집(동·호수)을 미리 잡아 둔다. 마을에 "@아이디의 집 · 입주 대기"로 선다.
-- 본인이 가입한 뒤 입주 코드를 넣으면 그 호수가 자기 집이 된다 (claimed_by가 채워지고 예약은 자리를 내준다).
create table if not exists public.insta_reservations (
  id uuid primary key default gen_random_uuid(),
  insta text not null check (insta ~ '^[a-z0-9._]{1,30}$'),
  district text not null,
  house_lot integer not null check (house_lot >= 0),
  house_unit smallint not null default 0 check (house_unit >= 0),
  code text not null unique check (char_length(code) between 4 and 12),
  claimed_by uuid references public.profiles (id) on delete set null,
  claimed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists insta_reservations_insta_key on public.insta_reservations (insta);
-- 아직 입주하지 않은 예약끼리는 같은 동·호수를 잡지 못한다
create unique index if not exists insta_reservations_slot_key on public.insta_reservations (district, house_lot, house_unit) where claimed_at is null;
alter table public.insta_reservations enable row level security;
