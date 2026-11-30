-- 자라는 마을 (2026-11-10). 한 번만 실행된다 (setup.sql이 실행한 파일을 기억한다).
-- MBTI 마을마다 집터 8곳이 101동~108동이 되고, 주민은 동 안의 호수(house_unit)로 들어간다.
-- 한 동에 사는 사람 수로 건물이 단독주택 → 빌라 → 아파트로 올라간다 (src/shared/buildings.ts).
-- 2동·3동… 따로 떨어진 동네는 더 열지 않고, 거기 살던 주민도 본섬 동·호수로 옮긴다. 방은 그대로다.

alter table public.profiles add column if not exists house_unit smallint not null default 0 check (house_unit >= 0);
drop index if exists public.profiles_house_slot_key;

-- 기존 주민: 마을마다 (예전 동네, 집터, 가입 순) 순서로 칸을 다시 준다. 정원을 넘는 사람은 집 없이 방만 쓴다.
-- slots = 입주 순서 칸 (k번째 입주자 → 동, 호수). src/shared/buildings.ts slotOrder()와 같다. 정원 100명.
with slots (k, lot, unit) as (values
  (0, 0, 0), (1, 1, 0), (2, 2, 0), (3, 3, 0), (4, 4, 0), (5, 5, 0), (6, 6, 0), (7, 7, 0), (8, 0, 1), (9, 0, 2),
  (10, 0, 3), (11, 1, 1), (12, 1, 2), (13, 1, 3), (14, 2, 1), (15, 2, 2), (16, 2, 3), (17, 3, 1), (18, 3, 2), (19, 3, 3),
  (20, 4, 1), (21, 4, 2), (22, 4, 3), (23, 5, 1), (24, 5, 2), (25, 5, 3), (26, 6, 1), (27, 6, 2), (28, 6, 3), (29, 7, 1),
  (30, 7, 2), (31, 7, 3), (32, 0, 4), (33, 0, 5), (34, 0, 6), (35, 0, 7), (36, 0, 8), (37, 0, 9), (38, 0, 10), (39, 0, 11),
  (40, 0, 12), (41, 1, 4), (42, 1, 5), (43, 1, 6), (44, 1, 7), (45, 1, 8), (46, 1, 9), (47, 1, 10), (48, 1, 11), (49, 1, 12),
  (50, 2, 4), (51, 2, 5), (52, 2, 6), (53, 2, 7), (54, 2, 8), (55, 2, 9), (56, 2, 10), (57, 2, 11), (58, 2, 12), (59, 3, 4),
  (60, 3, 5), (61, 3, 6), (62, 3, 7), (63, 3, 8), (64, 3, 9), (65, 3, 10), (66, 3, 11), (67, 3, 12), (68, 4, 4), (69, 4, 5),
  (70, 4, 6), (71, 4, 7), (72, 4, 8), (73, 4, 9), (74, 4, 10), (75, 4, 11), (76, 5, 4), (77, 5, 5), (78, 5, 6), (79, 5, 7),
  (80, 5, 8), (81, 5, 9), (82, 5, 10), (83, 5, 11), (84, 6, 4), (85, 6, 5), (86, 6, 6), (87, 6, 7), (88, 6, 8), (89, 6, 9),
  (90, 6, 10), (91, 6, 11), (92, 7, 4), (93, 7, 5), (94, 7, 6), (95, 7, 7), (96, 7, 8), (97, 7, 9), (98, 7, 10), (99, 7, 11)
),
ranked as (
  select id, (row_number() over (partition by district order by house_hood, house_lot, onboarded_at, id) - 1)::int as k
  from public.profiles
  where house_lot is not null and district is not null
)
update public.profiles p
set house_hood = 1,
    house_lot = s.lot,
    house_unit = coalesce(s.unit, 0)
from ranked r
left join slots s on s.k = r.k
where p.id = r.id;

create unique index if not exists profiles_house_unit_key on public.profiles (district, house_lot, house_unit) where house_lot is not null;
