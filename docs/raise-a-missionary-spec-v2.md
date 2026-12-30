# Raise a Missionary — Page Build Spec v2

> Arise World School (AWS) · a sponsorship ministry of SVM
> Route: `/raise/` · Site: svmagain.org
> v2 (2026-12-30): v1 (Concept Sheet 2026.12) plus what we learned from SOS Children's Villages Canada and ChildFund (read directly) and Compassion and World Vision Philippines (search summaries only; their pages blocked automated reads, so treat those two as unverified).
> 본문 카피는 영문(기본), 한글은 i18n 문자열. `[TBD]`는 확정 전이며 채워질 때까지 페이지에 공개하지 않는다.

---

## 0. Changes from v1

| # | 변경 | 이유 |
|---|---|---|
| 1 | 학교 이름 **Arise World School (AWS)**, 태국 두 캠퍼스(방콕·치앙마이)로 §7 재작성 | 학교 명칭 확정 |
| 2 | 후원 절차 4단계 추가(§5) | 4곳 모두 동일한 흐름(선택, 프로필, 자동결제, 편지·소식) |
| 3 | "받는 것"을 시기·횟수까지 구체화(§9) | SOS는 키트 2주, 소식 연 2회로 명시 |
| 4 | 금액 내역 공개(§6) | $100/$200은 경쟁사 $39~43의 2.5~5배. 내역 없이는 설득력 약함 |
| 5 | 해지·일시중지, 후원 기간, 영수증 시기 명시(§10) | SOS·컴패션 방식 |
| 6 | FAQ(§11), 신뢰 섹션(§12), 아동보호 전용 페이지(§13) 신설 | 4곳 공통 장치 |
| 7 | 학생 카드: 정확한 나이 → 나이대, "희망 파송 연령" → "꿈" | 미성년자 정보 최소화, 약속처럼 읽히는 문구 제거 |
| 8 | 히어로 단순화(CTA 하나 + 보조 링크) | 4곳 모두 짧은 히어로 |
| 9 | 섹션 순서 재배치(§15) | 신뢰 요소를 결제 전에 |

유지: 보호자 동의, 이름만 공개, 후원자–학생 직접 연락 금지, 분기 리포트, Raise → Send 연결.

---

## 1. Meta

| 항목 | 값 |
|---|---|
| Title | Raise a Missionary — Arise World School · SVM |
| Description | Sponsor one student, one-to-one, and help raise a future missionary in Thailand. |
| Canonical | https://svmagain.org/raise/ |
| Primary CTA | Sponsor a student → Zeffy 정기후원 폼 (전용 폼 생기면 `PRIMARY_CTA` 교체) |
| Legal | IM Mission Foundation Group Corp (501(c)(3)), EIN 99-2847865 · SVM is its DBA |

Brand tokens, 폰트, 줄바꿈 규칙은 v1과 동일(`--navy #0d1b3a`, `--orange #f26722`, `--gold #c8963c`, Barlow Condensed + Noto Sans KR, 본문 `text-wrap:pretty`, 제목 `balance`). 단, 앱 화면 unslop 패스(PR #124)와 맞춰 제목 굵기 700, 대문자 넓은 자간 라벨 금지, 느낌표 금지.

---

## 2. Hero (단순화)

- Eyebrow(문장형): Arise World School · a sponsorship ministry of SVM
- H1: Raise a `Missionary` (`Missionary`만 orange)
- Verse: "Arise, shine, for your light has come." — Isaiah 60:1
- Lede: Sponsor one student, one-to-one, and help raise a future missionary in Thailand.
- 버튼: **Sponsor a student** (주) · `How it works` (보조 텍스트 링크)
- 제거: 히어로의 짝 칩 2개와 각주 → §4(두 사명)로 이동
- 히어로 바로 아래 한 줄 신뢰 띠: `501(c)(3) · EIN 99-2847865 · Tax-deductible · Cancel anytime`

---

## 3. The idea (v1 유지)

> In Thailand, from children to university students, some have vowed to become missionaries. Through Raise a Missionary, a sponsor is matched one-to-one with one of these students and supports them monthly. The sponsor follows that student's growth through regular reports — and watches their gift help turn a young heart into a sent missionary.

주의: "matched one-to-one"는 SVM이 학생과 후원자를 짝짓는다는 뜻이며, 학교 재정은 지정 후원(§12)으로 운용된다. 매칭을 보장 약속처럼 쓰지 않는다.

---

## 4. Two callings, one movement (v1 유지, 위치 이동)

- RAISE · Arise World School — Raise a Missionary: Sponsor a Thailand student 1:1 and raise them, over years, into a missionary.
- SEND · Into the World — Send a Missionary: Mobilize U.S. college students and send them to the field (8 nations).
- Caption: Where the two meet: the missionaries SVM sends mentor the students SVM is raising. Raise → Send → Multiply.

---

## 5. How sponsoring works (4 steps, 후원자 기준)

1. **Choose a student** — Browse the students and pick one to sponsor. (Matching by SVM is available if you prefer. `[TBD: 지원 여부]`)
2. **Read their profile** — First name, age range, the nation they hope to reach, and their dream. Photos appear only with guardian consent.
3. **Start monthly giving** — Pick $100 or $200 a month and set up automatic payment by card through Zeffy. You receive a receipt each time.
4. **Get letters and reports** — A welcome packet within `[TBD: 2 weeks]`, a growth report every quarter, and letters through SVM.

v1의 "Match / Grow / Report"는 §3 아래 짧은 3열 요약으로 유지하되, 후원자 행동 단계는 위 4단계가 기준이다.

---

## 6. Two ways to sponsor + where the gift goes

| Tier | Amount | Covers |
|---|---|---|
| Living | **$100 / month** | Student's living expenses `[TBD: 항목별 금액 — 예: 식비, 숙소, 교통, 의료, 운영비]` |
| Full support | **$200 / month** | Living + education `[TBD: 학비, 교재, 훈련 비용 항목별 금액]` |

- `FULL SUPPORT` 뱃지 + orange 테두리 강조는 v1 유지(뱃지 텍스트는 문장형 "Full support").
- **내역 공개 규칙:** $100·$200 각각 "어디에 얼마"를 숫자로 표시한다(SOS의 "80.5% 이사회 보증" 방식). 운영비 비율을 쓰려면 이사회 승인 후 `[TBD: %]`로만 공개한다. 근거 없는 비율은 쓰지 않는다.
- 금액 변경, 분기·연 납부 옵션은 Zeffy 설정에 따름 `[TBD]`.

---

## 7. Arise World School — two campuses in Thailand

| | Bangkok | Chiang Mai |
|---|---|---|
| **Students** | Thai nationals | From neighboring nations (Laos, Myanmar, Malaysia…) |
| **Local NGO** | Mission Thailand For Thai Foundation | Chiang Mai Touching Foundation (CTF) |
| **Leads** | Pastor Roger (local side) | Pastor McDonald |

- `[TBD]` 현지 NGO가 학교와 별개 파트너인지, 학교 운영 주체인지 확정 후 "Local partner" 표현을 맞춘다(별개면 "Partner NGO", 운영 주체면 "Operated by").
- `[TBD]` 두 캠퍼스 모두 "Arise World School"의 캠퍼스인지, 학생 수·학년·설립 연도는 확정 후 추가. 지금은 쓰지 않는다.

---

## 8. Meet the students

> 데모 프로필. 실제 학생은 보호자 동의 후에만 공개. 데모는 `isDemo:true`.

### Card fields shown (v2)
- Photo(데모는 DEMO PHOTO 표시) + tier 뱃지(`$100/mo` / `$200/mo`)
- Name (first name only)
- **Age range** (예: 9–12, 13–15, 16–18, 19+) — 정확한 나이는 공개하지 않는다
- **Wants to reach:** {nation}
- **Dream** (인용구 스타일은 이탤릭 대신 따옴표와 보조색)
- Campus: Bangkok | Chiang Mai (도시 단위까지만)
- Button: `Sponsor {name} — {tier}/mo`

제거: `hopes sent at age N` (약속처럼 읽힘). 내부 데이터 `sendAge`는 보관하되 화면에 표시하지 않는다.

### Schema
```json
{
  "name": "string (first name only)",
  "ageRange": "9-12 | 13-15 | 16-18 | 19+",
  "nation": "string",
  "dream": "string",
  "site": "Bangkok | Chiang Mai",
  "tier": "$100 | $200",
  "photo": "placeholder until consented",
  "consent": "guardian consent on file (bool, internal)",
  "isDemo": "bool"
}
```
기존 데모 6명은 `age` → `ageRange`로 변환(Ploy 9–12, Beam 13–15, Mai 16–18, Krit 19+, Som 9–12, Tae 19+).

### 후원 상태 표시
- `Available` / `Sponsored` 배지. 후원 완료된 학생은 카드에서 내리거나 "Sponsored" 표시. `[TBD: 운영 방식]`

---

## 9. What you receive

| 시점 | 내용 |
|---|---|
| 후원 직후 | 영수증(Zeffy 이메일) |
| `[TBD: 2주]` 이내 | Welcome packet — 학생 이름, 사진(동의 시), 사연, 서원 한 줄 |
| 분기 1회 | Growth report — 영적 성장, 학업, 사역 단계, 기도제목. "당신의 후원이 이 학생을 이만큼 자라게 했습니다" 한 줄 요약 |
| 연 1회 (`[TBD: 2월경]`) | 연간 기부 영수증(법인명 + EIN) |

**편지:** 모든 편지는 SVM을 통해 전달한다. 학생 ID와 이름을 겉에 적는다. 후원자와 학생 간 개인 연락처 교환 금지.
**선물·소포:** 보내지 않는다. 선물을 원하면 학생을 위한 지정 후원으로 안내한다(SOS: "소포 금지, 금전 선물은 100% 아이 계좌").
**방문:** 현재는 받지 않는다. 방문 정책(신원 조회, 사전 신청 기간)은 아동보호정책 확정 후 별도 공지 `[TBD]`.

---

## 10. Terms: cancel, pause, duration, receipts

- **해지·일시중지:** 언제든 가능. 방법은 Zeffy 정기후원 관리 링크 또는 `[TBD: 지원 이메일]`로 요청. 위약금 없음.
- **후원 기간:** 최소 약정 없음. 다만 학생에게 연속성이 중요하므로 "가능하면 졸업·파송까지 함께해 주세요" 안내 문구 `[TBD: 평균 몇 년]`.
- **학생이 프로그램을 떠나거나 후원이 종료되면:** 후원자에게 알리고 다른 학생을 소개하거나 지정 후원 중단 중 선택. `[TBD: 정책 확정]`
- **세금 영수증:** 모든 후원은 IM Mission Foundation Group Corp가 받으며 법인명과 EIN으로 발행한다.
- **1:1 지정 후원:** 후원자의 지정은 "선호"로 존중되며 투명하게 보고된다(v1 유지). 법적으로 재단이 자금 사용을 최종 통제한다는 점을 FAQ에 한 줄 명시.

---

## 11. FAQ (신설)

1. How much does it cost, and what does it cover? → §6 내역으로 링크
2. Can I choose my student? → 선택 가능, 원하면 SVM 매칭
3. How do payments work? → Zeffy 카드 자동결제, 영수증 이메일
4. Can I cancel or pause? → §10
5. Is my gift tax-deductible? → 법인명 + EIN, 연 1회 요약 영수증
6. What do I receive and how often? → §9
7. Can I write to my student or send gifts? → 편지는 SVM 경유, 소포 불가
8. Can I visit? → 현재 불가, 정책 확정 후 공지
9. What happens if my student leaves the program? → §10
10. How do you protect the children? → §13 전용 페이지로 링크
11. How is my gift used? → §6, §12

---

## 12. Where your gift goes & trust (확장)

**Fund & finance**
- 지정 하위 기금 "Thailand — Raise a Missionary" (SVM / IM Mission Foundation 501(c)(3) 내)
- 모든 후원금은 재단이 수령, 영수증은 법인명 + EIN
- 각 현지 NGO에 grantee agreement로 송금

**Who runs it** (v1 유지: 현지 NGO, Director of Field & Programs, Director of Operations & Finance)

**신뢰 장치 (페이지 하단 박스)**
- 501(c)(3) 번호, Form 990 링크 `[TBD]`
- Candid(GuideStar) 프로필 링크 `[TBD: 등록 여부 확인]`
- 연차보고서 `[TBD]`
- 외부 평가 로고(Charity Navigator 등)는 **실제로 평가를 받은 뒤에만** 표시. 없는 평가를 암시하지 않는다.

---

## 13. Child protection (콜아웃 + 전용 페이지 `/raise/child-protection/`)

**콜아웃(v1 유지):** 보호자 동의 · 최소 정보(이름·대략적 지역) · 직접 연락 금지 · 아동보호정책 우선 채택.

**전용 페이지 구성(SOS 방식 참고)**
1. 원칙 한 단락: 안전, 존엄, 복지가 최우선
2. Child Protection Policy PDF `[TBD: 정책 작성 후 링크]`
3. Code of Conduct (스태프·방문자) `[TBD]`
4. 사진·사연 사용 규칙: 보호자 서면 동의, 동의 철회 시 즉시 삭제, 위치는 도시 단위, 미성년자 풀네임·학교명·정확한 나이 비공개
5. 신고 방법: `[TBD: 신고 이메일·연락처]`. 모든 신고는 진지하게 다룬다
6. 후원자 행동 규정: 직접 연락 요청·SNS 태그·사진 재게시 금지

**출시 게이트:** 정책 PDF와 동의서 양식이 준비되기 전에는 실제 학생 프로필을 공개하지 않는다(데모만 표시).

---

## 14. Two tracks, one movement (final CTA, v1 유지)

- Arise World School → Raise a Missionary — Sponsor a Thailand student 1:1 — $100 Living / $200 Living + Education.
- Into the World → Send a Missionary — Fund a U.S. student going to the field.

Footer legal: Tax-deductible gifts are received by IM Mission Foundation Group Corp (EIN 99-2847865), a 501(c)(3) nonprofit. SVM is its DBA.

---

## 15. Section order (v2)

hero → trust strip → idea → two callings → **how sponsoring works (4 steps)** → tiers + where the gift goes → students grid → AWS two campuses → what you receive → terms → FAQ → trust & finance → child protection → final CTA → footer

---

## 16. i18n — Korean strings (추가·변경분)

```json
{
  "hero_eyebrow": "Arise World School · SVM의 후원 사역",
  "trust_strip": "501(c)(3) · EIN 99-2847865 · 세금공제 · 언제든 해지 가능",
  "step1_t": "학생 선택", "step1_d": "학생 목록에서 한 명을 골라요. 원하면 SVM이 매칭해 드려요.",
  "step2_t": "프로필 확인", "step2_d": "이름, 나이대, 품고 있는 나라, 꿈을 확인해요. 사진은 보호자 동의 후에만 공개돼요.",
  "step3_t": "월 후원 시작", "step3_d": "월 $100 또는 $200을 고르고 Zeffy에서 카드 자동결제를 등록해요.",
  "step4_t": "편지와 소식", "step4_d": "환영 패킷, 분기별 성장 리포트, SVM을 통한 편지를 받아요.",
  "tier_100": "생활비 — 학생의 생활을 지탱하는 기본 후원",
  "tier_200": "생활비 + 교육비 — 학생에서 훈련된 선교사로 가는 더 온전한 길",
  "card_age": "나이대", "card_reach": "품고 있는 나라", "card_dream": "꿈",
  "receive_title": "후원하면 받는 것",
  "receive_letters": "편지는 모두 SVM을 통해 전달돼요. 선물이나 소포는 보내지 않아요.",
  "terms_cancel": "언제든 해지하거나 잠시 멈출 수 있어요. 위약금은 없어요.",
  "terms_tax": "후원금은 IM Mission Foundation Group Corp가 받으며 법인명과 EIN으로 영수증이 발행돼요.",
  "faq_title": "자주 묻는 질문",
  "trust_title": "후원금은 이렇게 쓰여요",
  "safeguard_title": "아이들의 안전이 먼저예요",
  "cta_sponsor": "학생 후원하기"
}
```
기존 v1 한글 문자열 중 `hero_title`, `hero_verse`, `hero_lede`, `idea`, `how*`, `safeguard`는 유지.

---

## 17. Build notes

- 결제: Zeffy 정기후원. 전용 폼 생기면 `PRIMARY_CTA` 교체. 학생 지정은 Zeffy 폼 메모 필드 또는 학생별 폼 `[TBD]`.
- 학생 카드는 `isDemo` 플래그로 구분. 실제 학생 공개는 §13 출시 게이트 충족 후.
- 사진 없을 때 플레이스홀더(단색 + 실루엣). 그라데이션 금지(unslop).
- 반응형: students grid 3→2→1열, tiers 2→1열.
- `[TBD]` 항목은 값이 정해지기 전까지 페이지에 렌더링하지 않는다(또는 해당 줄 자체를 숨김).

---

## 18. Open questions (정리되면 `[TBD]` 해소)

1. 현지 NGO와 AWS의 관계(별개 파트너 vs 운영 주체)
2. $100·$200 항목별 내역 공개 가능 여부와 운영비 비율
3. 학생 선택 방식(직접 선택 + 선택적 매칭) 확정, 후원 완료 학생 표시 방식
4. 환영 패킷 발송 기한, 지원 이메일, 신고 창구
5. 아동보호정책·행동강령·보호자 동의서 작성 일정
6. Form 990 공개, Candid 프로필 등록, 외부 평가 신청 여부
7. 학생이 프로그램을 떠날 때의 정책
8. 방문 정책

---

Sources reviewed (2026-12): SOS Children's Villages Canada (thailand, sponsor/child, child-safeguarding), ChildFund (thailand, sponsorship, faqs). Compassion and World Vision Philippines: search summaries only, unverified.
