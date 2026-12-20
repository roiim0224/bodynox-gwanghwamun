// 모든 페이지 공통: 휴대폰 메뉴, AI 상담 창, 클릭 기록
(function () {
  var hdr = document.querySelector('.site-hdr'), menu = document.querySelector('.hdr-menu');
  function setMenu(open) { hdr.classList.toggle('menu-open', open); menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기'); }
  if (hdr && menu) {
    menu.addEventListener('click', function () { setMenu(!hdr.classList.contains('menu-open')); });
    hdr.querySelector('.hdr-links').addEventListener('click', function () { setMenu(false); });
  }

  // ── AI 상담 (시안) ─────────────────────────────────
  // 시안은 준비된 답만 보여 준다. 실제로 열 때는 reply()를 trial-chat 서버 함수 호출로 바꾼다.
  var TRIAL = { t: '체험 예약', h: '/trial/', c: 'btn-main' }, KAKAO = { t: '카카오톡 상담', h: 'https://open.kakao.com/o/sGFn0dRi', c: 'btn-kakao' };
  var QA = [
    ['체험은 얼마예요?', '그룹 체험은 30,000원, 개인 체험은 70,000원입니다.\n체형분석은 무료이고 평일 10시부터 20시까지 예약할 수 있어요.', [TRIAL]],
    ['처음인데 괜찮아요?', '네. 처음이시면 강사 상담을 먼저 하고 체형교정 수업 중심으로 시작합니다. 강도는 스스로 조절할 수 있어요.', [TRIAL]],
    ['몇 시에 수업이 있어요?', '평일은 06:30, 07:30, 12:00, 17:30, 18:30, 19:30, 토요일은 11:00에 그룹수업이 있습니다.\n요일마다 수업 종류가 달라요.', [{ t: '이번 주 시간표', h: '/schedule/', c: 'btn-line' }]],
    ['4주에 8번 오면요?', '그룹수업을 4주 동안 주 2번 오시면 커스텀 이용권으로 249,000원입니다.\n36,000원을 더하면 10회권(285,000원, 40일)도 이용할 수 있어요.', [{ t: '직접 계산하기', h: '/price/#custom', c: 'btn-line' }]],
    ['어떻게 가나요?', '광화문역 5번 출구나 시청역 4번 출구에서 서울파이낸스센터로 오세요.\n지하 1층 버핏그라운드 피트니스 안에 있습니다.', [{ t: '오시는 길', h: '/#visit', c: 'btn-line' }]],
    ['준비물이 있나요?', '개인 운동복을 가져와 주세요. 운동복은 빌려 드리지 않습니다.\n수업 시작 10분 전까지 도착해 주세요.', []],
    ['예약을 바꿀 수 있나요?', '체험수업은 시작 8시간 전까지 바꾸거나 취소할 수 있습니다.', [KAKAO]]
  ];
  var last = null, ai = document.createElement('div');
  ai.className = 'ai'; ai.hidden = true; ai.setAttribute('role', 'dialog'); ai.setAttribute('aria-label', 'AI 상담');
  ai.innerHTML = '<div class="ai-head"><div><b>AI 상담</b><small>바디녹스 광화문 · 24시간</small></div><button type="button" aria-label="AI 상담 닫기">×</button></div>' +
    '<div class="ai-log" aria-live="polite"></div><div class="ai-chips"></div>' +
    '<form><input aria-label="질문 쓰기" placeholder="궁금한 것을 적어 주세요" maxlength="200" autocomplete="off"><button>보내기</button></form>' +
    '<p class="ai-note">AI가 답합니다. 이름, 연락처, 병력은 적지 마세요. 몸 상태는 강사와 직접 상담해 주세요.</p>';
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
  say('안녕하세요. 체험, 가격, 시간표, 오시는 길을 바로 알려 드릴게요.');
  QA.forEach(function (x) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0];
    b.addEventListener('click', function () { show(x[0], x[1], x[2]); }); chips.appendChild(b);
  });
  ai.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault(); var t = input.value.trim(); if (!t) return; input.value = '';
    show(t, '[시안] 지금은 위의 준비된 질문에만 답합니다. 실제로 열면 AI가 직접 쓴 질문에도 답합니다.', [KAKAO]);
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
