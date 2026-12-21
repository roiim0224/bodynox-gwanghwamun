// 커스텀 이용권 계산기 — <div data-plan-calc></div> 자리에 그린다. 금액은 assets/data/plan-quotes.js 값만 쓴다.
(function () {
  var Q = window.PLAN_QUOTES || {}, NAME = { group: '그룹', private: '개인' };
  function won(n) { return n.toLocaleString('ko-KR') + '원'; }
  function pass(p) { return p[0] + '회권 ' + won(p[1]) + '(이용기간 ' + p[2] + '일)'; }
  Array.prototype.forEach.call(document.querySelectorAll('[data-plan-calc]'), function (box, n) {
    var s = { kind: 'group', weeks: 4, per: 2 };
    box.className = 'calc';
    box.innerHTML = '<div class="calc-pick">' +
      '<fieldset><legend>어떤 수업을 들을까요?</legend><div class="opts" data-k="kind"><button type="button" value="group">그룹수업</button><button type="button" value="private">개인수업</button></div></fieldset>' +
      '<fieldset><legend><label for="calc-w' + n + '">몇 주 동안 다닐까요?</label></legend><div class="weeks"><input id="calc-w' + n + '" type="range" min="2" max="12" step="1" value="4"><output for="calc-w' + n + '"></output></div></fieldset>' +
      '<fieldset><legend>일주일에 몇 번 올까요?</legend><div class="opts" data-k="per">' + [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" value="' + i + '">' + i + '번</button>'; }).join('') + '</div></fieldset>' +
      '</div><div class="calc-out" aria-live="polite"></div>';
    var range = box.querySelector('input'), out = box.querySelector('output'), res = box.querySelector('.calc-out');
    function draw() {
      out.textContent = s.weeks + '주';
      range.setAttribute('aria-valuetext', s.weeks + '주');
      Array.prototype.forEach.call(box.querySelectorAll('.opts button'), function (b) {
        b.setAttribute('aria-pressed', String(s[b.parentNode.getAttribute('data-k')]) === b.value ? 'true' : 'false');
      });
      var q = Q[s.kind + '-' + s.weeks + '-' + s.per], plan = NAME[s.kind] + '수업 · ' + s.weeks + '주 동안 주 ' + s.per + '번';
      var html;
      if (!q) {
        html = '<span class="plan">' + plan + '</span><span class="price">상담 후 안내</span><p class="tip">횟수가 많은 계획이에요. 센터에서 맞는 이용권을 함께 찾아 드립니다.</p>';
      } else {
        var tip = q[3] ? '<b>' + pass(q[3]) + '</b>이 더 저렴해요. 이 이용권을 권해 드립니다.'
          : s.kind === 'private' && q[0] <= 4 ? '필라테스가 처음이면 <b>3회 Starter 210,000원</b>으로 먼저 시작할 수 있어요.'
          : q[4] ? won(q[4][1] - q[1]) + '을 더하면 <b>' + pass(q[4]) + '</b>을 이용할 수 있어요.' : '';
        html = '<span class="plan">' + plan + ' = 모두 ' + q[0] + '회</span><span class="price">' + won(q[1]) + '</span>' +
          (s.kind === 'group' && s.per === 1
            ? '<span class="plan">필라테스 ' + q[0] + '회 + ' + q[2] + '일 헬스·사우나·탕 · 하루 약 ' + won(Math.round(q[1] / q[2] / 100) * 100) + '</span>'
            : '<span class="plan">1회당 ' + won(Math.round(q[1] / q[0])) + ' · 이용기간 ' + q[2] + '일</span>') + (tip ? '<p class="tip">' + tip + '</p>' : '');
      }
      res.innerHTML = html + '<div class="row"><a class="btn btn-sm btn-kakao" href="https://open.kakao.com/o/sGFn0dRi" target="_blank" rel="noopener">이 계획으로 상담하기</a><button type="button" class="btn btn-sm btn-line" data-ai-open>AI에게 묻기</button></div>';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.opts button'); if (!b) return;
      var k = b.parentNode.getAttribute('data-k'); s[k] = k === 'per' ? +b.value : b.value; draw();
    });
    range.addEventListener('input', function () { s.weeks = +range.value; draw(); });
    draw();
  });
})();
