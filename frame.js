/* 하얀안개 겉틀 시안 (12/19) — 쪽 맨 끝에 <script src="../frame.js" data-variant="felt|mist" defer></script> 한 줄로 붙여요.
   바깥 파일·인터넷 요청 없음. 겉틀 DOM·CSS는 모두 hf- 로 시작해서 속 카드와 안 섞여요. */
(function () {
  'use strict';
  var me = document.currentScript;
  if (!me || document.querySelector('.hf-top')) return;
  var src = me.getAttribute('src') || 'frame.js';
  var BASE = src.replace(/frame\.js.*$/, '');          // '../' (시안) 또는 '/' (루트)
  var qv = new URLSearchParams(location.search).get('v') || new URLSearchParams(location.hash.replace(/^#/, '')).get('v'); /* 쪽의 방문 세기 코드가 ?뒤를 #뒤로 옮겨서 둘 다 봐요 */
  var VARIANT = (qv === 'mist' || qv === 'felt') ? qv : (me.getAttribute('data-variant') === 'mist' ? 'mist' : 'felt');
  var PAGE = me.getAttribute('data-page') || (function () {
    var p = location.pathname.split('/').filter(Boolean).map(function (x) { return x.replace(/\.html$/, ''); });
    while (p.length && p[p.length - 1] === 'index') p.pop();
    return p.length ? decodeURIComponent(p[p.length - 1]) : '';
  })();

  /* 쪽마다 다른 식구 그림 (없으면 default) */
  var FAMILY = { adcheck: 'sx_adcheck', taxquit: 'sx_taxquit', starsky: 'sx_starsky', birthsky: 'sx_birthsky', busan: 'sx_busan', lotto: 'sx_lotto', bankbook: 'sx_bank', thatday: 'sx_that', default: 'f2' };   /* 시안: 이 두 쪽만 왼쪽 식구 그림을 새 화풍 시침이로 */
  var FAMILY_ALT = '시침이네 식구';
  /* GPT 문구(12/19 PL이 고름): 쪽마다 4줄(재미·따뜻·행동·궁금)이 돌아가며 한 줄씩 나와요 */
  var SAY = {
    adcheck: ["큰 글씨가 참 우렁차요", "같이 천천히 읽어요", "작은 글씨도 펴 봐요", "먼저 뭘 내야 한대요?"],
    taxquit: ["세금도 시계 보나요?", "오늘도 애썼어요", "시계로 바꿔 볼까요?", "몇 시에 짐 쌀까요?"],
    bankbook: ["빵집이 또 등장해요", "한 장씩 같이 넘겨요", "첫 입금부터 볼까요?", "이날은 무슨 날이죠?"],
    thatday: ["우산도 출연했나요?", "그날의 나를 안아 줘요", "날짜 하나 골라 봐요", "비 냄새도 기억나요?"],
    starsky: ["양자리면 친척일까요?", "별 보러 같이 가요", "생일을 콕 찍어 봐요", "어떤 모양이 보여요?"],
    birthsky: ["구름도 아기였을까요?", "태어나 줘서 고마워요", "그날 하늘을 펼쳐요", "첫 하늘은 무슨 색이죠?"],
    busan: ["제 다리는 짧은데요", "쉴 곳도 넣어 둬요", "바다부터 찍어 봐요", "이 언덕도 걸을까요?"],
    lotto: ["공들이 간지럽대요", "가볍게 웃고 가요", "재미로만 굴려요", "어느 공이 먼저죠?"],
    "sheep-test": ["저도 양이긴 해요", "어느 양이든 반가워요", "끌리는 쪽을 톡 해요", "우리 같은 양일까요?"],
    "lucky-sheep": ["새해 첫 포옹이에요", "재미로 한 마리 뽑아요", "누가 빼꼼 나올까요?"],
    charm: ["제 털도 넣어 볼까요?", "응원도 한 땀 넣어요", "소원에 색을 입혀요", "누구 주머니로 갈까요?"],
    battery: ["제 충전기는 베개예요", "한 칸이어도 반가워요", "손끝으로 톡 찍어요", "지금 몇 칸쯤이에요?"],
    shear: ["귀는 두고 가세요", "삐뚤어도 폭신해요", "손끝으로 원을 그려요", "뒷머리도 보이나요?"],
    buttons: ["단추에 발이 달렸어요", "한 땀도 잘했어요", "손끝을 올려 봐요", "몇 개나 달릴까요?"],
    daily: ["방금 다림질한 말이에요", "당신 몫도 챙겼어요", "한 줄 쏙 뽑아 봐요", "어떤 말이 마중 올까요?"],
    'default': ['천천히 둘러보다 가요']
  };

  /* 놀거리 목록: 폴더 이름 | 제목 | 한 줄 | 그림 */
  var PLAYS = [
    ['sheep-test', '나는 무슨 양일까?', '질문 12개로 나와 닮은 양 찾기', 'which-sheep.jpg'],
    ['lucky-sheep', '2027 나의 행운 양 뽑기', '생일로 뽑는 올해의 행운 양', 'lucky-sheep.jpg'],
    ['charm', '양 부적 만들기', '친구에게 보낼 작은 응원 쪽지', 'charm.jpg'],
    ['battery', '오늘의 배터리 재기', '지금 내 기분은 몇 칸?', 'battery.jpg'],
    ['shear', '양털 깎기 게임', '손가락으로 둥글게 깎고 점수 보기', 'fleece.jpg'],
    ['buttons', '10초 단추 달기', '10초 동안 단추를 몇 개 달까?', 'button.jpg'],
    ['daily', '오늘의 시침 뽑기', '매일 바뀌는 시침이 한 장', 'sichim-today.jpg'],
    ['giftwrap', '선물 포장지 재단표', '상자 크기를 넣으면 포장지 낱장 치수가 나와요', 'giftwrap.jpg'],
    ['settle', '모임 정산 계산기', '늦게 온 사람·개인 주문까지 나눠 계산해요', 'settle.jpg'],
    ['yeotu-box', '여투의 택배 상자', '여투가 보낸 상자를 열어 보세요', 'yeotu-box.jpg'],
    ['hanip', '시침이의 한입만 계약서', '친구가 말한 한입의 크기를 정해요', 'hanip.jpg']
  ];

  var V = {
    felt: {
      bg: '#1d2347 radial-gradient(#fff1 1px,transparent 1.4px) 0 0/24px 24px,repeating-linear-gradient(45deg,#ffffff03 0 1px,transparent 1px 4px)',
      bgColor: '#1d2347',
      bgImage: 'radial-gradient(#ffffff1a 1px,transparent 1.4px),repeating-linear-gradient(45deg,#ffffff03 0 1px,transparent 1px 4px)',
      bgSize: '24px 24px,auto',
      bar: 'rgba(29,35,71,.86)', fixed: 'scroll'
    },
    mist: {
      bgColor: '#0e1a1f',
      bgImage: 'radial-gradient(120% 90% at 50% 0,#1d3037 0,#0e1a1f 55%,#070d10 100%)',
      bgSize: 'auto',
      bar: 'rgba(14,26,31,.86)', fixed: 'fixed'
    }
  }[VARIANT];

  var CSS = [
    'body.hf-on{margin:0!important;background-color:' + V.bgColor + '!important;background-image:' + V.bgImage + '!important;background-size:' + V.bgSize + '!important;background-attachment:' + V.fixed + '!important;background-repeat:repeat!important;min-height:100vh}',
    '.hf-top,.hf-side,.hf-next{font-family:"Pretendard","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;color:rgba(233,240,238,.85);-webkit-text-size-adjust:100%}',
    '.hf-top{position:sticky;top:0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:12px;height:40px;padding:0 16px;background:' + V.bar + ';-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-sizing:border-box}',
    '.hf-top a{color:inherit;text-decoration:none}',
    '.hf-top .hf-home{font-weight:800;font-size:14px;letter-spacing:.3em;white-space:nowrap}',
    '.hf-top .hf-nav{display:flex;gap:20px;font-size:13px;font-weight:700;white-space:nowrap}',
    '.hf-top .hf-nav a{text-decoration:underline;text-underline-offset:4px}',
    '.hf-top a:focus-visible,.hf-side a:focus-visible,.hf-next a:focus-visible{outline:2px solid #f3e7c8;outline-offset:3px;border-radius:6px}',
    '@media(max-width:360px){.hf-top{padding:0 10px}.hf-top .hf-home{letter-spacing:.18em;font-size:13px}.hf-top .hf-nav{gap:12px;font-size:12px}}',
    '.hf-stage{display:block;box-sizing:border-box;padding:18px 10px 0}',
    '.hf-card{width:min(100%,640px);margin:0 auto;border-radius:22px;box-shadow:0 10px 30px rgba(0,0,0,.28);overflow:hidden;box-sizing:border-box}',
    '.hf-side{display:none}',
    '.hf-side .hf-lab{font-size:12px;font-weight:700;margin:0 0 8px;color:rgba(233,240,238,.7)}',
    '.hf-fam img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:14px;box-shadow:0 8px 22px rgba(0,0,0,.35)}',
    '.hf-fam .hf-say{position:relative;margin:14px 0 0;padding:9px 12px;border-radius:14px;background:#f3e7c8;color:#3b2a1a;font-size:13px;line-height:1.45;font-weight:600;text-align:center;word-break:keep-all;box-shadow:0 4px 12px rgba(0,0,0,.25)}',
    '.hf-fam .hf-say:before{content:"";position:absolute;left:50%;top:-7px;margin-left:-7px;border:7px solid transparent;border-top:0;border-bottom-color:#f3e7c8}',
    /* 속 쪽의 '← 하얀안개' 줄은 머리 줄에 하얀안개가 생겼으니 숨겨요(쪽 파일은 안 고침) */
    '#hf-back,.hf-card .wrap>a.home{display:none!important}',
    '.hf-mini{display:block;margin:0 0 10px;border-radius:14px;overflow:hidden;background:rgba(233,240,238,.07);border:1px solid rgba(233,240,238,.16);text-decoration:none;color:inherit;transition:transform .15s ease}',
    '.hf-mini:hover{transform:translateY(-2px)}',
    '.hf-mini img{display:block;width:100%;aspect-ratio:1.9/1;object-fit:cover;background:#14232a}',
    '.hf-mini b{display:block;padding:7px 10px 0;font-size:13px;line-height:1.35;word-break:keep-all;overflow-wrap:anywhere}',
    '.hf-mini span{display:block;padding:1px 10px 9px;font-size:11.5px;line-height:1.35;color:rgba(233,240,238,.7)}',
    '.hf-next{width:min(calc(100% - 20px),640px);margin:22px auto 0;padding-bottom:40px;box-sizing:border-box}',
    '.hf-next h2{margin:0 0 10px;font-size:13px;font-weight:700;color:rgba(233,240,238,.78)}',
    '.hf-next .hf-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}',
    '.hf-next .hf-mini{margin:0;height:100%}',
    '.hf-next .hf-count{margin:18px 0 0;font-size:11px;text-align:center;color:rgba(233,240,238,.6)}',
    '@media(max-width:560px){.hf-next .hf-grid{grid-template-columns:1fr}.hf-next .hf-mini{display:flex;align-items:center}.hf-next .hf-mini img{width:110px;flex:none;aspect-ratio:1.9/1}.hf-next .hf-mini div{min-width:0}.hf-next .hf-mini b{padding-top:0}}',
    '@media(min-width:1000px){',
    '.hf-stage{display:grid;grid-template-columns:var(--hfw) minmax(0,640px) var(--hfw);gap:24px;justify-content:center;align-items:start;--hfw:min(190px,calc((100vw - 712px)/2));padding:18px 0 0}',
    '.hf-card{width:100%;margin:0}',
    '.hf-side{display:block;position:sticky;top:60px;align-self:start}',
    '}',
    /* 가운데 내용이 원래 640보다 넓은 쪽(부산·별자리·하늘·로또)은 script에 data-wide="카드 너비px"를 켜요: 700px 이상이면 카드를 그 너비까지 넓히고, 1000px 이상이면 양옆 칸을 접어요(머리 줄·아래 '다음에 해 볼 것'만 남음) */
    /* 넓은 카드 안쪽 여백은 폰에서도 있어야 해요(부산 폰 375: 제목 모서리 잘림 방지) */
    '.hf-stage.hf-wide.hf-wpad .hf-card{padding:14px 16px 18px}',
    '@media(min-width:700px){.hf-stage.hf-wide .hf-card{width:min(100%,var(--hfwide));padding:14px 16px 18px}.hf-stage.hf-wide{display:block;padding:18px 10px 0;box-sizing:border-box;max-width:calc(var(--hfwide) + 20px);margin:0 auto}.hf-next.hf-wide{width:min(calc(100% - 20px),var(--hfwide))}}',
    '@media(min-width:1000px){.hf-stage.hf-wide .hf-side:not(.hf-fam){display:none}.hf-stage.hf-wide{display:flex;flex-direction:column;align-items:center}.hf-stage.hf-wide .hf-card{order:1;width:min(100%,var(--hfwide))}.hf-stage.hf-wide .hf-fam{display:block;order:2;position:static;width:190px;margin:18px auto 0}.hf-stage.hf-wide.hf-famleft{display:grid;grid-template-columns:190px minmax(0,var(--hfwide));gap:24px;justify-content:center;align-items:start;max-width:none}.hf-stage.hf-wide.hf-famleft .hf-fam{grid-column:1;grid-row:1;order:0;position:sticky;top:60px;margin:0}.hf-stage.hf-wide.hf-famleft .hf-card{grid-column:2;grid-row:1;order:0}}',
    '@media(prefers-reduced-motion:reduce){.hf-mini{transition:none}.hf-mini:hover{transform:none}}'
  ].join('\n');

  function pickSay() { var l = SAY[PAGE] || SAY['default']; return l[Math.floor(Math.random() * l.length)]; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

  function mini(p, goNext) {
    return '<a class="hf-mini" href="' + BASE + p[0] + '/"' + (goNext ? ' data-go-next="' + esc(p[0]) + '"' : '') + '>' +
      '<img src="' + BASE + 'img/og/' + p[3] + '" alt="" width="190" height="100">' +
      '<div><b>' + esc(p[1]) + '</b><span>' + esc(p[2]) + '</span></div></a>';
  }

  function build() {
    var body = document.body;
    if (!body || body.classList.contains('hf-on')) return;

    /* 속 카드가 가져갈 '원래 body 모습'을 덮어쓰기 전에 읽어 둬요 */
    var cs = getComputedStyle(body);
    var orig = {
      color: cs.color, bgColor: cs.backgroundColor, bgImage: cs.backgroundImage,
      bgSize: cs.backgroundSize, bgPos: cs.backgroundPosition, bgRepeat: cs.backgroundRepeat
    };

    /* 놀거리 쪽 끝에 따로 넣은 '다른 놀거리'는 겉틀의 '다음에 해 볼 것'과 겹치므로 겉틀이 붙으면 빼요 */
    Array.prototype.forEach.call(document.querySelectorAll('.more-play'), function (n) { n.parentNode.removeChild(n); });

    var st = document.createElement('style');
    st.id = 'hf-frame-css';
    st.textContent = CSS;
    document.head.appendChild(st);

    var kids = Array.prototype.slice.call(body.childNodes).filter(function (n) {
      if (n.nodeType === 3) return /\S/.test(n.nodeValue);
      if (n.nodeType !== 1) return n.nodeType === 8 ? false : false;
      var t = n.tagName;
      return t !== 'SCRIPT' && t !== 'STYLE' && t !== 'LINK' && t !== 'NOSCRIPT';
    });

    var card = document.createElement('div');
    card.className = 'hf-card';
    card.style.color = orig.color;
    card.style.backgroundColor = orig.bgColor;
    if (orig.bgImage && orig.bgImage !== 'none') {
      card.style.backgroundImage = orig.bgImage;
      card.style.backgroundSize = orig.bgSize;
      card.style.backgroundPosition = orig.bgPos;
      card.style.backgroundRepeat = orig.bgRepeat;
    }
    card.style.minHeight = '60vh';

    var top = document.createElement('div');
    top.className = 'hf-top';
    top.setAttribute('role', 'navigation');
    top.setAttribute('aria-label', '하얀안개');
    /* 머리 줄 '하얀안개'는 임시 글자예요. 손글씨 글씨체 그림이 오면 이 자리(.hf-home)의 글자를 그림으로 바꿔요 */
    top.innerHTML = '<a class="hf-home" href="' + BASE + '">하얀안개</a>' +
      '<span class="hf-nav"><a href="' + BASE + '새로놓은것.html">새로 놓은 것</a><a href="' + BASE + '받는곳.html">받는 곳</a></span>';

    /* 같은 쪽 이름이면 늘 같은 순서: 현재 쪽을 뺀 뒤 쪽 이름 해시부터 돌려요 */
    var pool = PLAYS.filter(function (p) { return p[0] !== PAGE; });
    var h = hash(PAGE || 'home') % pool.length;
    var rot = pool.slice(h).concat(pool.slice(0, h));
    var sideThree = rot.slice(0, 3), nextThree = rot.slice(3, 6);

    var fam = FAMILY[PAGE] || FAMILY['default'];
    var left = document.createElement('aside');
    left.className = 'hf-side hf-fam';
    left.innerHTML = '<img src="' + BASE + 'img/family/' + fam + '.jpg" alt="' + FAMILY_ALT + '" width="190" height="253"><p class="hf-say" role="note">' + esc(pickSay()) + '</p>';
    var right = document.createElement('aside');
    right.className = 'hf-side';
    right.setAttribute('aria-label', '다른 놀거리');
    right.innerHTML = '<p class="hf-lab">다른 놀거리</p>' + sideThree.map(function (p) { return mini(p, true); }).join('');

    var stage = document.createElement('div');
    stage.className = 'hf-stage';
    stage.appendChild(left); stage.appendChild(card); stage.appendChild(right);

    var next = document.createElement('section');
    next.className = 'hf-next';
    next.setAttribute('aria-label', '다음에 해 볼 것');
    next.innerHTML = '<h2>다음에 해 볼 것</h2><div class="hf-grid">' + nextThree.map(function (p) { return mini(p, true); }).join('') +
      '</div><p class="hf-count">방문 수만 개인을 알 수 없게 세요(GoatCounter, 쿠키 없음)</p>';

    var wideAttr = me && me.getAttribute('data-wide');
    if (wideAttr !== null && wideAttr !== undefined) {
      var wpx = parseInt(wideAttr, 10) || 1040;
      stage.classList.add('hf-wide'); next.classList.add('hf-wide');
      if (me.getAttribute('data-wide-pad')) stage.classList.add('hf-wpad');   /* 쪽 안에 좌우 여백이 없는 쪽(부산)만 폰에서도 카드 안쪽 16px */
      stage.style.setProperty('--hfwide', wpx + 'px'); next.style.setProperty('--hfwide', wpx + 'px');
      /* PC: 창이 카드+식구 칸(190+24)을 담으면 식구를 카드 왼쪽에, 모자라면 카드 아래에 */
      var famPos = function () { stage.classList.toggle('hf-famleft', window.innerWidth >= wpx + 250); };
      famPos(); window.addEventListener('resize', famPos);
    }

    kids.forEach(function (n) { card.appendChild(n); });
    body.classList.add('hf-on');
    document.documentElement.classList.remove('hf-pre');   /* 겉틀이 붙기 전 원래 모양이 먼저 비치지 않게 head에서 숨겨 둔 것을 풀어요 */
    body.insertBefore(top, body.firstChild);
    body.insertBefore(stage, top.nextSibling);
    body.insertBefore(next, stage.nextSibling);

    /* 쪽 안에 '방문 수만 개인을 알 수 없게 세요' 문구가 눈에 보이면 겉틀 맨 아래 것은 숨겨요(쪽 안 문구가 결과 뒤에야 나타나는 쪽은 그때 숨김) */
    var count = next.querySelector('.hf-count');
    function syncCount() {
      var seen = false, ps = card.querySelectorAll('p,small,span,div,footer,li');
      for (var i = 0; i < ps.length; i++) {
        var e = ps[i];
        if ((e.textContent || '').indexOf('방문 수만 개인을 알 수 없게 세요') < 0) continue;
        var leaf = true;
        for (var c = e.firstElementChild; c; c = c.nextElementSibling) { if ((c.textContent || '').indexOf('방문 수만 개인을 알 수 없게 세요') >= 0) { leaf = false; break; } }
        if (leaf && e.offsetParent !== null) { seen = true; break; }
      }
      count.hidden = seen; count.style.display = seen ? 'none' : '';
    }
    syncCount();
    if (window.MutationObserver) new MutationObserver(syncCount).observe(card, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });

    /* 다음에 해 볼 것·다른 놀거리를 누르면 이벤트만 보내요(이동은 안 막아요) */
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[data-go-next]') : null;
      if (!a) return;
      try {
        if (window.goatcounter && window.goatcounter.count) {
          window.goatcounter.count({ path: 'go_next:' + PAGE + '>' + a.getAttribute('data-go-next'), title: '다음에 해 볼 것', event: true });
        }
      } catch (err) { /* 세기만 못 하는 것 — 이동은 그대로 */ }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
