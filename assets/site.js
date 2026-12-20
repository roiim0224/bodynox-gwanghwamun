// 모든 페이지 공통: 휴대폰 메뉴, AI 상담 창, 클릭 기록
(function () {
  var hdr = document.querySelector('.site-hdr'), menu = document.querySelector('.hdr-menu');
  function setMenu(open) { hdr.classList.toggle('menu-open', open); menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기'); }
  if (hdr && menu) {
    menu.addEventListener('click', function () { setMenu(!hdr.classList.contains('menu-open')); });
    hdr.querySelector('.hdr-links').addEventListener('click', function () { setMenu(false); });
  }

  // ── AI 상담 ───────────────────────────────────────
  // 지금은 자주 묻는 질문에 정해 둔 답을 보여 준다. 손님이 쓴 질문은 낱말(k)로 가장 맞는 답을 고른다.
  // 진짜 AI로 바꿀 때는 reply()를 trial-chat 서버 함수 호출로 바꾼다.
  // 칸: [버튼 글자, 답, 버튼들, 찾는 낱말, 버튼으로 보일지(true), 보일 마지막 시각(선택)]
  var TRIAL = { t: '체험 예약', h: '/trial/', c: 'btn-main' }, KAKAO = { t: '카카오톡 상담', h: 'https://open.kakao.com/o/sGFn0dRi', c: 'btn-kakao' };
  var TEL = { t: '전화 010-9446-3238', h: 'tel:010-9446-3238', c: 'btn-line' }, PRICE = { t: '가격표 보기', h: '/price/', c: 'btn-line' };
  var QA = [
    ['12월 체험권', '12월 연말 체험권은 25,000원입니다. 3D 자세분석·족부/보행 검사, 그룹수업 1회, 헬스장·사우나 당일 이용이 들어 있어요.\n12월 30일 결제분까지, 선착순 30명이고 체험은 2027년 1월 15일까지 하시면 됩니다.', [{ t: '12월 체험권 보기', h: '/event/', c: 'btn-main' }], ['12월', '연말', '이벤트', '25000', '할인'], true, '2026-12-31T00:00:00+09:00'],
    ['체험은 얼마예요?', '그룹 체험은 30,000원, 개인 체험은 70,000원입니다.\n체형분석은 무료이고 평일 10시부터 20시까지 예약할 수 있어요.', [TRIAL], ['체험', '얼마', '비용', '가격', '처음수업'], true],
    ['처음인데 괜찮아요?', '네. 처음이시면 강사 상담을 먼저 하고 체형교정 수업 중심으로 시작합니다. 강도는 스스로 조절할 수 있어요.', [TRIAL], ['처음', '초보', '못해', '따라갈', '운동안해', '경험'], true],
    ['몇 시에 수업이 있어요?', '평일은 06:30, 07:30, 12:00, 17:30, 18:30, 19:30, 토요일은 11:00에 그룹수업이 있습니다.\n요일마다 수업 종류가 달라요.', [{ t: '이번 주 시간표', h: '/schedule/', c: 'btn-line' }], ['시간표', '몇시', '수업시간', '아침', '점심', '저녁', '퇴근', '출근', '토요일', '월요일', '화요일', '수요일', '목요일', '금요일'], true],
    ['그룹 이용권 가격', '그룹수업 이용권입니다.\n10회 285,000원 (40일)\n20회 513,000원 (84일)\n30회 675,000원 (120일)\n50회 990,000원 (200일)', [PRICE], ['그룹', '회원권', '이용권', '10회', '20회', '30회', '50회', '등록'], true],
    ['개인수업 가격', '개인수업 이용권입니다.\n3회 스타터 210,000원\n10회 900,000원 (40일)\n20회 1,620,000원 (80일)\n30회 2,295,000원 (120일)', [{ t: '개인 필라테스 보기', h: '/private-pilates/', c: 'btn-line' }], ['개인', 'pt', '프라이빗', '스타터', '개인레슨', '개인수업'], true],
    ['4주에 8번 오면요?', '그룹수업을 4주 동안 주 2번 오시면 커스텀 이용권으로 249,000원입니다.\n36,000원을 더하면 10회권(285,000원, 40일)도 이용할 수 있어요.', [{ t: '직접 계산하기', h: '/price/#custom', c: 'btn-line' }], ['커스텀', '4주', '8번', '주2회', '주1회', '주3회', '적게', '한달', '짧게', '몇주'], true],
    ['주차할 수 있나요?', '네. 서울파이낸스센터 주차장을 2시간 무료로 이용할 수 있어요.', [], ['주차', '차량', '차를', '차로', '자가용', '파킹'], true],
    ['어떻게 가나요?', '광화문역 5번 출구나 시청역 4번 출구에서 서울파이낸스센터로 오세요.\n지하 1층 버핏그라운드 피트니스 안에 있습니다.', [{ t: '오시는 길', h: '/#visit', c: 'btn-line' }], ['위치', '어디', '가나요', '오시는', '주소', '역에서', '출구', '지하철', '찾아'], true],
    ['샤워할 수 있나요?', '네. 버핏그라운드의 탈의실과 샤워실을 쓰실 수 있고, 수업 끝나고 사우나·온탕·냉탕도 이용할 수 있어요.\n샤워용품이 있고 타월은 무료로 드립니다.', [], ['샤워', '탈의실', '사우나', '타월', '수건', '씻', '락커', '사물함'], true],
    ['준비물이 있나요?', '개인 운동복을 가져와 주세요. 운동복은 빌려 드리지 않습니다.\n수업 시작 10분 전까지 도착해 주세요.', [], ['준비물', '운동복', '옷', '양말', '가져', '복장', '도착'], true],
    ['예약을 바꿀 수 있나요?', '체험수업은 시작 8시간 전까지 바꾸거나 취소할 수 있습니다.\n결제한 체험에 연락 없이 오지 않으시면 환불되지 않아요.', [KAKAO], ['변경', '취소', '바꿀', '환불', '못가', '노쇼', '늦'], true],
    ['운영 시간', '평일 06:30~20:30, 토요일 10:00~15:00에 운영합니다.\n일요일과 공휴일은 쉽니다.', [], ['운영', '영업', '몇시까지', '일요일', '공휴일', '휴무', '쉬는'], false],
    ['몇 명이 함께하나요?', '그룹수업은 최대 10명이고, 보통 5~6명이 함께합니다.', [], ['몇명', '인원', '정원', '사람'], false],
    ['체형분석은 뭐예요?', '3D 자세분석과 족부·보행 검사로 지금 몸 상태를 확인합니다. 무료이고, 평일 10시부터 20시까지 예약할 수 있어요.', [TRIAL], ['체형분석', '자세분석', '3d', '족부', '보행', '검사', '측정'], false],
    ['방문 상담', '방문 상담은 무료이고, 평일 10시부터 20시까지 가능합니다.', [KAKAO], ['상담', '방문', '구경', '둘러'], false],
    ['아픈 곳이 있어요', '모든 강사가 재활운동 수업을 진행합니다. 다만 몸 상태는 사람마다 달라서, 수업 전에 강사와 직접 상담해 주세요.', [{ t: '재활운동 보기', h: '/rehabilitation/', c: 'btn-line' }, KAKAO], ['아파', '통증', '허리', '목이', '목통증', '거북목', '어깨', '무릎', '디스크', '재활', '수술', '교정'], false],
    ['연락처', '전화 010-9446-3238로 연락해 주세요. 카카오톡 상담도 할 수 있어요.', [TEL, KAKAO], ['전화', '연락', '번호', '문의', '카톡', '카카오'], false]
  ].filter(function (x) { return !x[5] || Date.now() < Date.parse(x[5]); });
  var NONE = '이 질문은 바로 답하기 어려워요. 카카오톡이나 전화로 물어봐 주시면 직원이 답해 드릴게요.';
  var WEAK = ['체험', '가격', '얼마', '비용', '이용권', '회원권', '그룹', '개인', '상담', '검사'];
  function reply(t) {
    var q = t.toLowerCase().replace(/\s+/g, ''), best = null, top = 0;
    QA.forEach(function (x) { var n = 0; x[3].forEach(function (k) { if (q.indexOf(k) > -1) n += WEAK.indexOf(k) > -1 ? 0.5 : 1; }); if (n > top) { top = n; best = x; } });
    return best ? best : [null, NONE, [KAKAO, TEL]];
  }
  var last = null, ai = document.createElement('div');
  ai.className = 'ai'; ai.hidden = true; ai.setAttribute('role', 'dialog'); ai.setAttribute('aria-label', 'AI 상담');
  ai.innerHTML = '<div class="ai-head"><div><b>AI 상담</b><small>바디녹스 광화문 · 24시간</small></div><button type="button" aria-label="AI 상담 닫기">×</button></div>' +
    '<div class="ai-log" aria-live="polite"></div><div class="ai-chips"></div>' +
    '<form><input aria-label="질문 쓰기" placeholder="궁금한 것을 적어 주세요" maxlength="200" autocomplete="off"><button>보내기</button></form>' +
    '<p class="ai-note">자주 묻는 질문에 바로 답합니다. 이름, 연락처, 병력은 적지 마세요. 몸 상태는 강사와 직접 상담해 주세요.</p>';
  document.body.appendChild(ai);
  var log = ai.querySelector('.ai-log'), chips = ai.querySelector('.ai-chips'), input = ai.querySelector('input');
  function say(text, me) { var p = document.createElement('p'); if (me) p.className = 'me'; p.textContent = text; log.appendChild(p); return p; }
  function acts(list) {
    if (!list.length) return;
    var d = document.createElement('div'); d.className = 'acts';
    list.forEach(function (x) { var a = document.createElement('a'); a.className = 'btn btn-sm ' + x.c; a.href = x.h; a.textContent = x.t; if (/^http/.test(x.h)) { a.target = '_blank'; a.rel = 'noopener'; } d.appendChild(a); });
    log.appendChild(d);
  }
  function show(q, a, list) { var m = say(q, true); say(a); acts(list); log.scrollTop = m.offsetTop - log.offsetTop - 12; }
  say('안녕하세요. 체험, 가격, 시간표, 주차, 샤워 등 궁금한 것을 아래에서 고르거나 적어 주세요.');
  QA.forEach(function (x) {
    if (!x[4]) return;
    var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0];
    b.addEventListener('click', function () { show(x[0], x[1], x[2]); }); chips.appendChild(b);
  });
  ai.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault(); var t = input.value.trim(); if (!t) return; input.value = '';
    var r = reply(t); show(t, r[1], r[2]); track('ai_ask', input);
  });
  function openAi(from) { last = from; ai.hidden = false; ai.querySelector('.ai-head button').focus(); track('ai_open', from); }
  function closeAi() { ai.hidden = true; if (last && last.isConnected) last.focus(); }
  ai.querySelector('.ai-head button').addEventListener('click', closeAi);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ai.hidden) closeAi(); });
  ai.addEventListener('click', function (e) { var a = e.target.closest('.acts a'); if (a && a.getAttribute('href').charAt(0) !== 'h') ai.hidden = true; });

  // ── 클릭 기록 (실제 주소에서만 전송됨) ───────────────
  var META = { book_naver: 'Schedule', contact_kakao: 'Contact', contact_phone: 'Contact' };
  function track(name, node) {
    var sec = node.closest('section, header, footer, .dock, .ai'), page = document.body.getAttribute('data-page');
    var where = (page ? page + ':' : '') + (sec ? (sec.id || sec.className.split(' ')[0] || sec.tagName.toLowerCase()) : 'page');
    if (typeof window.gtag === 'function') window.gtag('event', name, { section: where, link_text: (node.textContent || '').trim().slice(0, 40) });
    if (typeof window.fbq === 'function' && META[name]) window.fbq('track', META[name], { content_name: name, content_category: where });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ai-open]'); if (b) { openAi(b); return; }
    var a = e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href');
    var name = /map\.naver\.com|booking\.naver\.com/.test(h) && /ticket/.test(h) ? 'book_naver' : /open\.kakao\.com|pf\.kakao\.com/.test(h) ? 'contact_kakao' : /^tel:/.test(h) ? 'contact_phone' : /trial\/$/.test(h) ? 'trial_page' : null;
    if (name) track(name, a);
  });
})();
