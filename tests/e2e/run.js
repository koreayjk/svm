// 앱 화면 흐름 테스트 (데모 모드 — 실제 DB 를 건드리지 않습니다)
//   사용: node tests/e2e/run.js [http://localhost:8800]   (주소가 없으면 저장소를 임시로 서빙합니다)
//   필요: playwright (npm i -D playwright, 또는 PLAYWRIGHT_PATH)
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/json' };
let server, BASE = process.argv[2];
function serve() {
  return new Promise(res => {
    server = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(rsp);
    }).listen(0, () => res('http://localhost:' + server.address().port));
  });
}
let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) { pass++; console.log('  ✓', msg); } else { fail++; console.log('  ✗ FAIL:', msg); } };
function location_hash(u) { return u.includes('#') ? '#' + u.split('#')[1] : ''; }
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  if (!BASE) BASE = await serve();
  const b = await chromium.launch();
  const mk = async (w = 430, h = 900) => { const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); return p; };
  const go = async (p, hash) => { await p.evaluate(h => { location.hash = h; }, hash); await sleep(900); };
  const signup = async (p, name, email) => {
    await p.goto(BASE + '/app/?demo'); await p.waitForSelector('#auth-form');
    await p.fill('[name=name]', name); await p.fill('[name=email]', email); await p.fill('[name=password]', 'secret12'); await p.check('[name=agree]');
    await p.click('#auth-form button[type=submit]'); await sleep(1800);
  };
  // 데모 DB 를 직접 만져 상황을 만든다 (예: 승인된 신청서)
  const setStatus = (p, id, status) => p.evaluate(([id, status]) => { const db = JSON.parse(localStorage.getItem('svm_demo_db_v5')); const a = db.applications.find(x => String(x.id) === String(id)); a.status = status; a.user_id = db.session; localStorage.setItem('svm_demo_db_v5', JSON.stringify(db)); }, [id, status]);
  const patchDb = (p, fn) => p.evaluate(src => { const db = JSON.parse(localStorage.getItem('svm_demo_db_v5')); (new Function('db', src))(db); localStorage.setItem('svm_demo_db_v5', JSON.stringify(db)); }, `(${fn.toString()})(db)`);

  console.log('1. 가입과 첫 화면');
  let p = await mk();
  await signup(p, 'First Admin', 'admin@t.org');
  ok(await p.locator('.island').count() === 1, '가입하면 앱 화면이 열린다');
  ok((await p.locator('.island a:visible').allInnerTexts()).map(x => x.trim()).join(',') === 'Home,Countries,Chat,Train,More', '폰 하단 메뉴(관리자): 홈·선교지·채팅·훈련·더보기');
  await p.locator('.island a.nav-more').click(); await sleep(400);
  ok((await p.locator('.more-list a').allInnerTexts()).map(x => x.trim()).join(',') === 'Admin,My', '더보기 시트: 관리·마이');
  await p.locator('.more-list a', { hasText: 'My' }).click(); await sleep(700);
  ok(location_hash(await p.url()) === '#/my' && await p.locator('.island a.nav-more.active').count() === 1, '시트에서 이동하면 더보기가 선택 표시된다');
  ok(await p.locator('#view h1').first().isVisible(), '홈 제목이 보인다');

  await go(p, '#/my');
  await p.selectOption('#profile-form [name=age_range]', 'a18_22'); await p.click('#profile-form button[type=submit]'); await sleep(900);
  ok(await p.locator('#profile-form [name=age_range]').inputValue() === 'a18_22', '마이 탭에서 나이대를 고르고 저장한다');
  await go(p, '#/admin'); await p.click('[data-admin-tab=stats]').catch(() => {}); await sleep(900);
  ok((await p.locator('#view').innerText()).includes('18–22') && /Age groups/.test(await p.locator('#view').innerText()), '관리자 통계에 나이대별 인원이 나온다');

  console.log('2. 선교지 신청');
  await go(p, '#/countries/KR');
  ok(await p.locator('#pledge-btn').count() === 1, '나라 페이지에 "이름 쓰기" 버튼');
  await p.click('#pledge-btn'); await sleep(700);
  await go(p, '#/apply/MX');
  const d = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10);
  await p.fill('[name=start_date]', d); await p.fill('[name=motivation]', 'I want to serve with the church.');
  await p.click('#apply-form button[type=submit]'); await sleep(1500);
  ok(/#\/apps\/\d+/.test(p.url()), '신청서를 내면 내 신청 화면으로 간다');

  console.log('3. 관리자 승인 → 출발 D-day 카드 → 선교 중 → 비상 버튼');
  const appId = p.url().split('/').pop();
  await go(p, '#/admin'); await p.locator('a,button').filter({ hasText: /^Applications/ }).first().click(); await sleep(800);
  ok(await p.locator('.attn-list').count() === 1, '관리자 신청 화면에 "지금 챙겨 주세요" 패널');
  await setStatus(p, appId, 'approved');
  await p.reload(); await sleep(1200); await go(p, '#/home'); await sleep(600);
  ok(await p.locator('.trip-home').count() === 1, '승인되면 홈에 출발 D-day 카드');
  await go(p, '#/apps/' + appId);
  ok(await p.locator('#trip-form').count() === 1, '신청 화면에 여정 일정표');
  await p.fill('[name=out_flight]', 'AA 100'); await p.click('#trip-form button[type=submit]'); await sleep(900);
  ok((await p.locator('.trip-sum').innerText()).includes('AA 100'), '항공편을 저장하면 요약에 보인다');
  await setStatus(p, appId, 'on_field');
  await p.reload(); await sleep(1200); await go(p, '#/home'); await sleep(600);
  ok(await p.locator('.sos-home').count() === 1, '선교 중에는 홈에 "도움이 필요하세요?"');
  await p.click('.sos-home'); await sleep(900);
  await p.fill('#sos-form textarea', 'Lost my passport');
  await p.click('#sos-send'); await sleep(300); await p.click('#sos-send'); await sleep(1300);
  ok((await p.locator('#view').innerText()).toLowerCase().includes('alert sent'), '비상 버튼을 두 번 눌러 보낸다');

  console.log('4. 채팅 · 커뮤니티 · 개선 제안');
  await go(p, '#/chat');
  ok(await p.locator('a[href="#/network"]').count() === 1, '관리자에게는 채팅에 리더 방이 보인다');
  await go(p, '#/rooms/KR'); await p.click('#room-join').catch(() => {}); await sleep(1000);
  await p.fill('#composer textarea', 'Hello team'); await p.click('#composer button'); await sleep(900);
  ok((await p.locator('#chat').innerText()).includes('Hello team'), '나라 방에 메시지를 보낸다');
  // 채팅 기본 기능: 답장 · 반응 · 수정 · 사진 · 삭제
  await p.locator('.msg:not(.me)').first().locator('[data-act=reply]').dispatchEvent('click');
  ok(await p.locator('#composer').evaluate(e => getComputedStyle(e).position === 'fixed'), '폰에서 입력창은 화면 아래에 고정된다');
  ok(await p.locator('.island').evaluate(e => getComputedStyle(e).display === 'none') && await p.locator('#composer').evaluate(e => { const r = e.getBoundingClientRect(); return innerHeight - r.bottom < 24; }), '대화방에서는 하단 메뉴가 없고 입력창이 맨 아래에 붙는다');
  ok(await p.locator('#ck-bar .cb-row').count() === 1, '메시지에 답장을 누르면 입력창 위에 "답장 중" 표시');
  await p.fill('#composer textarea', 'Replying to you'); await p.click('#composer button[type=submit]'); await sleep(900);
  ok(await p.locator('.reply-q').count() >= 1, '답장은 원래 글 인용과 함께 보인다');
  await p.locator('.msg.me').last().locator('[data-act=tray]').dispatchEvent('click');
  await p.locator('.rx-tray [data-emoji="🙏"]').dispatchEvent('click'); await sleep(500);
  ok(await p.locator('.rx.mine').count() === 1, '이모지 반응을 남긴다');
  await p.locator('.rx.mine').first().dispatchEvent('click'); await sleep(400);
  ok(await p.locator('.rx').count() === 0, '같은 반응을 다시 누르면 취소된다');
  await p.locator('.msg.me').first().locator('[data-act=edit]').dispatchEvent('click');
  await p.fill('.edit-form textarea', 'Hello team (fixed)'); await p.click('.edit-form button[type=submit]'); await sleep(700);
  ok((await p.locator('#chat').innerText()).includes('edited'), '내 글을 고치면 "수정됨" 표시');
  await p.screenshot({ path: '/tmp/e2e-photo.jpg', type: 'jpeg', clip: { x: 0, y: 0, width: 240, height: 180 } });   // 시험용 사진 (외부 도구 없이)
  await p.setInputFiles('#ck-file', '/tmp/e2e-photo.jpg'); await sleep(400);
  await p.click('#composer button[type=submit]'); await sleep(1400);
  ok(await p.locator('.msg-img').count() === 1, '사진을 첨부해 보낸다');
  const del = p.locator('.msg.me').first().locator('[data-act=del]'); await del.dispatchEvent('click'); await sleep(200); await del.dispatchEvent('click'); await sleep(600);
  ok(await p.locator('.msg.gone').count() === 1, '내 글을 두 번 눌러 지운다');
  // 채팅 고급: 멘션 · 고정 · 검색
  await p.click('#composer textarea'); await p.keyboard.type('Hi @Han'); await sleep(300);
  ok(await p.locator('#ck-mention button').count() >= 1, '@를 치면 사람 목록이 뜬다');
  await p.locator('#ck-mention button').first().dispatchEvent('mousedown'); await p.keyboard.type('welcome'); await p.click('#composer button[type=submit]'); await sleep(900);
  ok(await p.locator('.mention').count() >= 1, '멘션한 이름이 강조되어 보인다');
  await p.locator('.msg.me').last().locator('[data-act=pin]').dispatchEvent('click'); await sleep(600);
  ok(await p.locator('.pin-banner').count() === 1, '글을 고정하면 맨 위에 고정 배너가 뜬다');
  await p.locator('.pin-x').dispatchEvent('click'); await sleep(400);
  ok(await p.locator('.pin-banner').count() === 0, '고정을 풀 수 있다');
  await p.click('[data-ck-search-toggle]'); await p.fill('#ck-search-q', 'Korea'); await sleep(900);
  ok(await p.locator('.ck-res').count() >= 1, '방 안에서 메시지를 검색한다');
  await p.locator('.ck-res').first().click(); await sleep(600);
  ok(await p.locator('.msg.flash').count() === 1, '검색 결과를 누르면 그 글로 이동해 반짝인다');
  await go(p, '#/network'); await p.fill('#composer textarea', 'Leaders hello'); await p.click('#composer button[type=submit]'); await sleep(900);
  ok((await p.locator('#chat').innerText()).includes('Leaders hello'), '리더 방에서도 같은 채팅 기능으로 글을 보낸다');
  await go(p, '#/ideas');
  await p.fill('#fb-form textarea', 'Please add a calendar view'); await p.click('#fb-form button[type=submit]'); await sleep(1200);
  ok((await p.locator('#view').innerText()).includes('Please add a calendar view'), '개선 제안 글을 올린다');

  await go(p, '#/countries/KR');
  ok((await p.locator('#view').innerText()).includes('Community for'), '나라 페이지 안에 그 나라 커뮤니티(기도·간증·팀·후원) 메뉴가 있다');
  await p.locator('a.list-row[href="#/prayers/KR"]').click(); await sleep(900);
  ok(location_hash(await p.url()) === '#/prayers/KR' && await p.locator('#view h1').first().isVisible(), '나라 안의 기도 제목 링크가 열린다');
  await go(p, '#/teams/c-KR');
  ok(await p.locator('#view h1').first().isVisible() && await p.locator('.back-pill').count() >= 1, '나라 안의 팀 링크가 열린다');
  console.log('5. 컨퍼런스 접수 (관리자)');
  await go(p, '#/conference');
  ok((await p.locator('.cf-stats').count()) === 1, '접수 화면에 인원 현황');
  const before = (await p.locator('.cf-stats').innerText()).replace(/\s+/g, ' ');
  await p.locator('[data-cf]').first().click(); await sleep(800);
  ok((await p.locator('.cf-stats').innerText()).replace(/\s+/g, ' ') !== before, '체크인하면 숫자가 바뀐다');

  // 나라 사진·영상: 여러 개 한 번에, 대표 사진·순서 바꾸기 (관리자 = 모든 나라 편집)
  await go(p, '#/field/KR');
  const nPhoto = () => p.locator('.gallery figure').count();
  const photosBefore = await nPhoto();
  await p.check('#photo-safe');
  await p.setInputFiles('#photo-input', ['/tmp/e2e-photo.jpg', '/tmp/e2e-photo.jpg', '/tmp/e2e-photo.jpg']); await sleep(3500);
  ok(await nPhoto() === photosBefore + 3, '사진을 여러 장 한 번에 올린다');
  ok(await p.locator('.gallery .g-badge').count() === 1, '맨 앞 사진에만 "대표" 표시');
  const lastSrc = await p.locator('.gallery figure').last().locator('img').getAttribute('src');
  await p.locator('.gallery figure').last().locator('[data-photo-move$=":first"]').dispatchEvent('click'); await sleep(1200);
  ok(await p.locator('.gallery figure').first().locator('img').getAttribute('src') === lastSrc && await nPhoto() === photosBefore + 3, '"대표 사진으로"를 누르면 그 사진이 맨 앞으로 간다');
  await p.fill('#video-form textarea', 'https://youtu.be/dQw4w9WgXcQ  첫 영상\nhttps://www.youtube.com/watch?v=aqz-KE-bpKQ | 둘째 영상'); await p.click('#video-form button[type=submit]'); await sleep(1000);
  ok(await p.locator('.vcard').count() >= 2, '유튜브 링크를 여러 개 한 번에 추가한다');
  const t0 = await p.locator('.vcard').first().locator('.small').first().innerText();
  await p.locator('.vcard').first().locator('[data-video-move$=":down"]').dispatchEvent('click'); await sleep(900);
  ok((await p.locator('.vcard').nth(1).locator('.small').first().innerText()) === t0, '영상 순서를 아래로 옮길 수 있다');

  console.log('5b. 훈련 4트랙 (주차 체크 · 설교 노트 · 보고서 · 리더 현황)');
  await go(p, '#/train'); await sleep(600);
  ok(await p.locator('#tr-overview .tr-ov').count() === 5, '훈련 화면 한눈에 보기에 5개 항목');
  await p.locator('[data-wk="explore:1"]').click(); await p.locator('[data-wk="explore:2"]').click(); await sleep(300);
  ok((await p.locator('#tr-c-explore').innerText()).includes('2 waiting'), 'Explore 주차를 체크하면 대기 숫자가 바로 바뀐다');
  await p.locator('[data-wk="explore:2"]').click(); await sleep(300);
  ok(await p.locator('[data-wk="explore:2"].lsn.wait').count() === 0, '확인 전에는 체크를 취소할 수 있다');
  ok(await p.locator('.lsn.wait').count() === 1 && (await p.locator('#tr-c-explore').innerText()).includes('1 waiting'), '체크하면 "리더 확인 대기"로 보이고 인정 숫자는 오르지 않는다');
  ok(await p.locator('#report-form').count() === 0, 'Explore 7강을 다 체크하기 전에는 보고서 칸이 잠겨 있다');
  await go(p, '#/sermons/5'); await sleep(400);
  await p.fill('#sermon-form textarea', 'short');
  await p.click('#sermon-form button[type=submit]'); await sleep(300);
  ok(await p.locator('#sermon-form').count() === 1 && /#\/sermons\/5$/.test(p.url()), '노트가 너무 짧으면 저장되지 않는다');
  await p.fill('#sermon-form textarea', 'This week I heard that God has been moving toward every nation since Genesis, and that we are invited.');
  await p.click('#sermon-form button[type=submit]'); await sleep(500);
  await go(p, '#/sermons/6'); await sleep(300);
  await p.fill('#sermon-form textarea', 'The second sermon reminded me that going and sending are two parts of the same calling.');
  await p.click('#sermon-form button[type=submit]'); await sleep(500);
  await go(p, '#/sermons'); await sleep(300);
  ok(await p.locator('.sm.wait').count() === 2, '설교 번호판에 확인 대기 중인 설교가 표시된다');
  await go(p, '#/train'); await sleep(500);
  ok(await p.locator('#report-form').count() === 0, '선택 과목인 설교만 해서는 보고서 칸이 열리지 않는다');
  for (let k = 2; k <= 7; k++) await p.locator(`[data-wk="explore:${k}"]`).click();
  await sleep(400);
  ok(await p.locator('#report-form').count() === 1, 'Explore 7강을 모두 체크하면 보고서 칸이 열린다');
  await p.fill('#report-form textarea', 'short report');
  await p.click('#report-form button'); await sleep(300);
  ok(await p.locator('#report-form').count() === 1 && (await p.locator('#tr-overview').innerText()).includes('Not yet'), '보고서가 너무 짧으면 제출되지 않는다');
  await p.fill('#report-form textarea', 'x'.repeat(320));
  await p.click('#report-form button'); await sleep(600);
  ok((await p.locator('#tr-overview').innerText()).includes('Awaiting leader'), '보고서를 제출하면 리더 확인 대기로 표시된다');
  await go(p, '#/lead'); await sleep(900);
  ok(await p.locator('details.trainee').count() >= 3, '리더·관리자 화면에 훈련생 진행 현황이 보인다');
  const firstWait = p.locator('details.trainee').filter({ has: p.locator('.wk.wait[data-lc]') }).first();   // 본인 기록(확인 버튼 없음)은 건너뛴다
  await firstWait.locator('summary').first().click(); await sleep(200);
  const waitBefore = await p.locator('details.trainee[open] .wk.wait').count();
  ok(waitBefore > 0, '리더 화면에 확인 대기 항목이 보인다');
  await p.locator('details.trainee[open] .wk.wait').first().dispatchEvent('click'); await sleep(900);
  ok(await p.locator('details.trainee[open] .wk.wait').count() === waitBefore - 1, '리더가 누르면 확인되어 대기가 하나 줄고, 펼친 상태가 유지된다');

  console.log('6. 일반 학생 권한 (관리자 화면 · 리더 방이 안 보여야 한다)');
  const s = await mk();
  await s.goto(BASE + '/app/?demo'); await sleep(500);
  await s.evaluate(() => localStorage.clear()); // 새 데모 DB
  await signup(s, 'Plain Student', 'student@t.org');
  // 첫 가입자가 관리자라서, 두 번째 사람은 새 브라우저에서 가입해도 데모 DB 가 따로라 관리자가 된다 → 역할을 일반으로
  await patchDb(s, db => { db.profiles.find(x => x.id === db.session).role = 'member'; });
  await s.reload(); await sleep(1500);
  ok((await s.locator('.island a:visible').allInnerTexts()).map(x => x.trim()).join(',') === 'Home,Countries,Chat,Train,My' && (await s.locator('.island a').allInnerTexts()).every(x => !/Admin/.test(x)), '학생에게는 관리 메뉴와 더보기가 없다 (홈·선교지·채팅·훈련·마이)');
  await go(s, '#/chat');
  ok(await s.locator('a[href="#/network"]').count() === 0, '학생에게는 리더 방이 안 보인다');
  await go(s, '#/conference');
  ok(!(await s.locator('.cf-stats').count()), '학생은 접수 화면을 못 연다');
  await go(s, '#/admin');
  ok(!(await s.locator('.attn-list').count()), '학생은 관리자 화면을 못 연다');

  console.log('7. 컴퓨터 화면 배치');
  const w = await mk(1440, 900);
  await signup(w, 'Desk Admin', 'desk@t.org');
  ok(await w.locator('.island').evaluate(e => getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().left === 0 && e.getBoundingClientRect().height > 500), '컴퓨터에서는 왼쪽 사이드바');
  await go(w, '#/rooms/KR'); await w.click('#room-join').catch(() => {}); await sleep(900);
  ok(await w.locator('.room-side').isVisible(), '채팅방 오른쪽에 참여자 패널');
  ok(await w.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '가로로 넘치지 않는다');

  const errs = [p, s, w].flatMap(x => x.errors);
  ok(errs.length === 0, '화면에서 자바스크립트 오류가 없다' + (errs.length ? ' — ' + errs[0] : ''));
  await b.close(); if (server) server.close();
  console.log(`\n—— ${pass} 개 통과, ${fail} 개 실패`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
