/* 하얀안개 '다시 오게' 쪽 조각 rtn-page.js (AG 12/19 밤 셋째 판) — 놀거리·도구 쪽마다 frame.js 줄 뒤에 한 줄.
   ③ 이 쪽 폴더 이름 하나만 hf_last에 덮어써요(이름·넣은 값·결과·날짜 X).
   ① 오늘의 시침 뽑기(daily)에서 결과가 나오면 hf_pick에 오늘 날짜를 적고, 그날 식구가 맡아둔 놀이로 가는 카드 한 장을 결과 아래 붙여요.
   2걸음: 도구 쪽(rtn.json pages 't')은 내용 끝(footer 앞)에 '다른 도구도 꺼내볼까요? 도구방 구경하기 →' 한 줄.
   쪽이 열렸는지는 pages 셋째 칸 공개 값으로만(0 = 아직 안 올림). 값은 사이트 뿌리 rtn.json(같은 곳). 쿠키·바깥 요청 0, 저장이 막히면 조용히 넘어가요. */
(function () {
  'use strict';
  var d = document, sc = d.currentScript, B = sc ? sc.src.replace(/[^\/]*$/, '') : '../';
  var P = (sc && sc.getAttribute('data-page')) || decodeURIComponent(location.pathname.replace(/\/(index\.html)?$/, '').split('/').pop() || '');
  function sv(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(t) { return t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate()); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  if (/^[\w-]+$/.test(P)) sv('hf_last', P);
  function get(f) { if (window.fetch) fetch(B + 'rtn.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) f(j); })['catch'](function () { }); }
  /* 도구 쪽 끝 한 줄: 도구방으로 */
  function more(J) {
    var p = J.pages[P], f, m, e;
    if (!p || p[1] != 't' || d.getElementById('hfMore')) return;
    f = d.querySelector('body > footer, footer'); m = d.querySelectorAll('main');
    e = d.createElement('p');
    e.id = 'hfMore';
    e.style.cssText = 'margin:28px 16px 20px;text-align:center;font-size:14px;line-height:1.6;color:#6a5640;word-break:keep-all';
    e.innerHTML = esc(J.more[0]) + ' <a href="' + B + '#tools" style="display:inline-block;min-height:44px;line-height:44px;padding:0 6px;color:#894331;font-weight:800">' + esc(J.more[1]) + ' →</a>';
    if (f) f.parentNode.insertBefore(e, f); else if (m.length) m[m.length - 1].appendChild(e); else d.body.appendChild(e);
  }
  if (P != 'daily') { if (d.readyState == 'loading') d.addEventListener('DOMContentLoaded', function () { get(more); }); else get(more); return; }

  var done = false;
  function card(J) {
    var t = new Date(), n = Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - new Date(2026, 0, 1)) / 864e5), O = J.order, s, w, A, i, x, p, at;
    for (s = 0; s < O.length && !x; s++) {
      w = O[(n + s) % O.length]; A = J.bridge[w] || [];
      for (i = 0; i < A.length && !x; i++) { p = J.pages[A[i][0]]; if (p && p[2] !== 0) x = A[i]; }
    }
    at = d.querySelector('.sizes');
    if (!x || !at || d.getElementById('hfKeep') || (J.off || []).indexOf('pick') > -1) return;
    var e = d.createElement('aside');
    e.id = 'hfKeep';
    e.setAttribute('aria-label', '오늘 맡아둔 것');
    e.style.cssText = 'margin:0 0 24px;padding:14px 16px;border:2px dashed #d9bb85;border-radius:14px;background:#fffaf0;color:#3b2a1a;text-align:left;word-break:keep-all;line-height:1.5';
    e.innerHTML = '<p style="margin:0;font-weight:800">' + esc(x[1]) + '</p><p style="margin:4px 0 10px;color:#6a5640">' + esc(x[2]) + '</p>' +
      '<a href="' + B + x[0] + '/" style="display:block;min-height:46px;line-height:46px;border-radius:12px;background:#894331;color:#fff;font-weight:800;text-align:center;text-decoration:none">' + esc(x[3]) + ' →</a>';
    at.parentNode.insertBefore(e, at.nextSibling);
  }
  var J;
  /* 결과(.sizes)가 처음 나오면 오늘 날짜를 적고 값을 받아요. 쪽이 결과를 다시 그려도 카드가 다시 붙게 계속 봐요 */
  function hit() {
    if (!d.querySelector('.sizes')) return;
    if (J) { card(J); return; }
    if (done) return;
    done = true;
    get(function (j) { J = j; if ((j.off || []).indexOf('pick') < 0) sv('hf_pick', ymd(new Date())); card(j); }); /* 스위치 pick이 꺼져 있으면 hf_pick도 안 적어요 */
  }
  function watch() {
    hit();
    if (window.MutationObserver) new MutationObserver(hit).observe(d.body, { childList: true, subtree: true });
  }
  if (d.readyState == 'loading') d.addEventListener('DOMContentLoaded', watch); else watch();
})();
