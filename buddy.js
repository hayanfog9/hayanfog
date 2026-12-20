/* 하얀안개 — 올해 곁에 있을 친구 (AG 12/19, 원본 [3] 짝꿍 한마디)
   양 놀거리 결과 아래에 친구 한 명과 한마디를 붙여요. 결과 주인공은 양 그대로, 친구는 곁에만.
   쪽 맨 끝 frame.js 줄 바로 위에 한 줄: <script src="../buddy.js" defer></script>
   결과 화면의 저장 단추(.sizes)가 생기면 그 뒤 상태 줄([role=status]) 다음에 스스로 끼워요.
   바깥 요청 없음 · 저장 없음 · 같은 결과면 같은 친구(결과 글로 고름).
   새 친구 줄은 따로 메모해 두고 나중에 FRIENDS 끝에 더해요. */
(function () {
  'use strict';
  var me = document.currentScript;
  if (!me) return;
  var BASE = (me.getAttribute('src') || 'buddy.js').replace(/buddy\.js.*$/, '');

  var FRIENDS = [
    ['여투', 'yeotu', [
      '…됐어. 가져가. 네 몫이야.',
      '무거운 쪽은 내 쪽으로 놔.',
      '귤은 까 놨어. 앉아.',
      '네 건 안 흔들리게 쌌어.',
      '맨 아래 깔린 과자도 꺼내 놨어.',
      '늦었네. 정류장까지만 같이 가.',
      '가방 줘. 딱 여기까지만 든다.',
      '올해 네 편? 수령란에 서명해.'
    ]],
    ['깃발', 'gitbal', [
      '깍! 봐!! 우리 둘 다 나왔어!',
      '야! 네 자리 여기 맡았어!',
      '깍! 웃긴 건 너 먼저 볼래?',
      '네가 오면 내가 종 칠게!',
      '봐 봐! 우리 그림자 손잡았어!',
      '깍! 네 소식은 무조건 첫 면이야!',
      '야! 올해 첫 눈싸움은 나랑 해!',
      '우리 둘이 찍자! 눈 크게 떠!'
    ]],
    ['물레', 'mulle', [
      '음… 네 옆 그늘 좀 빌릴게.',
      '오늘은 네 쪽 하늘을 그릴래.',
      '우리 여기서 한 정거장 쉴까.',
      '흰 여백은 네 자리로 뒀어.',
      '음… 내일 하자. 지금은 노을.',
      '천천히 와. 나 아직 밑그림이야.',
      '네 웃음엔 노랑을 섞어야지.',
      '올해는 네 옆에 의자를 그릴게.'
    ]]
  ];

  var CSS =
    '.hf-buddy{display:flex;align-items:center;gap:12px;margin:18px 0 6px;padding:12px 14px;border:1px dashed #cda979;border-radius:18px;background:#fffdf5;text-align:left;color:#3a2a1c}' +
    '.hf-buddy img{flex:0 0 72px;width:72px;height:72px;object-fit:contain}' +
    '.hf-buddy .hf-b-t{display:block;font-size:12.5px;font-weight:700;letter-spacing:.04em;color:#894331}' +
    '.hf-buddy .hf-b-n{display:block;font-size:15px;font-weight:800;margin-top:1px}' +
    '.hf-buddy .hf-b-s{display:block;font-size:15.5px;line-height:1.5;margin-top:2px;word-break:keep-all}';

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function txt(root, sel) { var e = root.querySelector(sel); return e ? (e.getAttribute('aria-label') || e.textContent || '') : ''; }

  function seedOf(sec) {
    /* 결과마다 다른 글: 제목·양 이름·부적 그림 설명·쪽 주소 */
    return location.pathname + '|' + txt(sec, 'h1') + '|' + txt(sec, '.name') + '|' + txt(sec, 'canvas[aria-label]') + '|' + txt(sec, '.label');
  }

  function build(sec, sizes) {
    var h = hash(seedOf(sec)), f = FRIENDS[h % FRIENDS.length], line = f[2][(h >>> 8) % f[2].length];
    var box = document.createElement('div');
    box.className = 'hf-buddy';
    box.setAttribute('role', 'note');
    var img = document.createElement('img');
    img.src = BASE + 'img/buddy/' + f[1] + '.webp';
    img.alt = f[0];
    img.width = 192; img.height = 192;
    img.loading = 'lazy';
    var p = document.createElement('p');
    p.style.margin = '0';
    var t = document.createElement('span'); t.className = 'hf-b-t'; t.textContent = '올해 곁에 있을 친구';
    var n = document.createElement('span'); n.className = 'hf-b-n'; n.textContent = f[0];
    var s = document.createElement('span'); s.className = 'hf-b-s'; s.textContent = line;
    p.appendChild(t); p.appendChild(n); p.appendChild(s);
    box.appendChild(img); box.appendChild(p);
    var st = sizes.nextElementSibling;
    while (st && st.getAttribute('role') !== 'status' && !st.classList.contains('stack')) st = st.nextElementSibling;
    if (st && st.getAttribute('role') === 'status') st.after(box);
    else if (st) st.before(box);
    else sizes.after(box);
  }

  function scan() {
    var list = document.querySelectorAll('.sizes');
    for (var i = 0; i < list.length; i++) {
      var sizes = list[i], sec = sizes.closest('section') || sizes.parentNode;
      if (sec.querySelector('.hf-buddy')) continue;
      build(sec, sizes);
    }
  }

  function start() {
    if (!document.getElementById('hf-buddy-css')) {
      var st = document.createElement('style'); st.id = 'hf-buddy-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
