-- =====================================================================
-- SVM App — 24_인도_추가.sql
-- 선교지 인도(IN)를 8번째 나라로 추가합니다. 여러 번 실행해도 안전합니다(이미 있으면 건너뜀).
-- 인도는 현지 사정상 '민감 국가'(is_sensitive=true)로 시작합니다 — 사역 세부 내용은 승인 후 대면 안내.
-- 민감 국가를 해제하려면: 앱 → 관리 → 나라 → 인도 → 민감 국가 끄기
-- ⚠️ 복음 메시지 문장(힌디어)은 예시 번역입니다. 현지 사역자가 검수한 문장으로 바꾸세요.
-- =====================================================================
insert into public.countries
  (code, name_en, name_ko, is_sensitive, sort_order,
   intro, intro_ko, ministry, ministry_ko, daily_life, daily_life_ko,
   language, language_ko, housing, housing_ko)
select 'IN', 'India', '인도', true, 8,
  'The world''s most populous nation — a young, diverse land of many languages, with a small but faithful church.',
  '세계에서 인구가 가장 많은 나라 — 다양한 언어와 문화가 어우러진 젊은 땅, 작지만 신실한 교회가 있습니다.',
  'INTO THE WORLD — English conversation classes and quiet, relational ministry alongside local believers. Details are shared in person after approval.',
  'INTO THE WORLD — 영어 회화 수업과 현지 성도와 함께하는 조용한 관계 중심 사역. 세부 내용은 승인 후 대면으로 안내합니다.',
  'Climate varies widely by region — hot summers and a monsoon season. Modest dress and respect for local customs and hospitality are essential.',
  '지역마다 기후가 매우 다릅니다 — 더운 여름과 우기(몬순). 단정한 복장과 현지 관습·환대에 대한 존중이 꼭 필요합니다.',
  'Hindi (English is widely used in cities).',
  '힌디어 (도시에서는 영어도 널리 쓰입니다).',
  'Arranged by the local team; details are shared after approval.',
  '현지 팀이 준비합니다. 세부 사항은 승인 후 안내됩니다.'
where not exists (select 1 from public.countries where code = 'IN');

-- 복음 메시지 문장 (힌디어, 5문장)
with m as (select id from public.gospel_messages order by sort_order, id limit 1),
base(seq, en, ko) as (values
    (1, 'God loves you.', '하나님은 당신을 사랑하십니다.'),
    (2, 'All people have sinned and are separated from God.', '모든 사람은 죄를 지어 하나님과 멀어졌습니다.'),
    (3, 'Jesus died on the cross for our sins and rose again.', '예수님은 우리 죄를 위해 십자가에서 죽으시고 다시 살아나셨습니다.'),
    (4, 'If you believe in Jesus, you receive forgiveness and eternal life.', '예수님을 믿으면 죄 용서와 영원한 생명을 받습니다.'),
    (5, 'Will you receive Jesus today?', '오늘 예수님을 영접하시겠어요?')),
loc(code, seq, local_text, pron) as (values
    ('IN', 1, 'परमेश्वर आपसे प्रेम करता है।', 'Parmeshwar aapse prem karta hai.'),
    ('IN', 2, 'सब मनुष्यों ने पाप किया है और परमेश्वर से दूर हो गए हैं।', 'Sab manushyon ne paap kiya hai aur Parmeshwar se door ho gaye hain.'),
    ('IN', 3, 'यीशु हमारे पापों के लिए क्रूस पर मरा और फिर जी उठा।', 'Yeeshu hamare paapon ke liye kroos par mara aur phir jee utha.'),
    ('IN', 4, 'यदि आप यीशु पर विश्वास करें, तो आपको पापों की क्षमा और अनन्त जीवन मिलता है।', 'Yadi aap Yeeshu par vishwas karein, to aapko paapon ki kshama aur anant jeevan milta hai.'),
    ('IN', 5, 'क्या आप आज यीशु को स्वीकार करेंगे?', 'Kya aap aaj Yeeshu ko sweekar karenge?'))
insert into public.gospel_sentences (message_id, country_id, seq, source_text, source_ko, local_text, pronunciation)
select m.id, c.id, b.seq, b.en, b.ko, l.local_text, l.pron
from m cross join base b
join loc l on l.seq = b.seq
join public.countries c on c.code = l.code
where not exists (select 1 from public.gospel_sentences s where s.message_id = m.id and s.country_id = c.id);

