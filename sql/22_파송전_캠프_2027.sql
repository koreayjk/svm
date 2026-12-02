-- =====================================================================
-- 2027 파송 전 캠프 (5월 14-15일, 금-토 1박 2일)를 앱 이벤트로 등록합니다.
--   여러 번 실행해도 안전합니다. 장소가 정해지면 앱 관리자 화면에서 고치세요.
-- =====================================================================
insert into public.events
  (title_en, title_ko, subtitle_en, subtitle_ko, description_en, description_ko,
   starts_at, ends_at, all_day, location, link_url, is_featured)
select
  'SVM Pre-Field Camp 2027', 'SVM 파송 전 캠프 2027',
  'One night before the summer trips: worship, pray, discuss, understand', '여름 선교 전 1박 2일: 예배 · 기도 · 토론 · 타문화 이해',
  E'An overnight camp before the summer mission trips, Friday May 14 to Saturday May 15, 2027.\nWorship together, pray for the nations, talk through hard questions in small groups, and learn to understand the cultures you are about to enter.\nMeet your country team and leader, hear from students who have already gone, and be sent out together.\nVenue, lodging and cost will be announced soon.',
  E'여름 선교를 떠나기 전, 2027년 5월 14일(금)부터 15일(토)까지 1박 2일 캠프입니다.\n함께 예배하고, 열방을 위해 기도하고, 소그룹에서 어려운 질문을 나누고, 곧 들어갈 문화를 이해하는 법을 배웁니다.\n나라 팀과 리더를 만나고, 먼저 다녀온 선배들의 이야기를 듣고, 함께 파송받습니다.\n장소, 숙소, 비용은 곧 안내합니다.',
  '2027-05-14 17:00:00 America/Chicago', '2027-05-15 17:00:00 America/Chicago', false,
  'Bryan/College Station, TX · venue to be announced', '../camp/', true
where not exists (select 1 from public.events where title_en = 'SVM Pre-Field Camp 2027');
