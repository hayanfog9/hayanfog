// 남은 월급 봉투 — 화면
// 셈은 calc.js, 숫자와 출처는 facts.js, 주소와 스위치는 config.js. 여기서는 그리고 움직이기만 한다.
// 고른 숫자(태어난 해·퇴직 나이)는 이 화면 밖으로 나가지 않는다. 저장도 하지 않는다.
// 주소에는 채널 꼬리표(?from=shorts 등)와, 친구에게 보낼 때의 결과 숫자 하나(#n=60)만 담는다.
(function () {
  const C = window.ENV_CONFIG || {}, F = window.ENV_FACTS, K = window.ENV_CALC;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const THIS_YEAR = new Date().getFullYear();
  const USE_TABLE = C.USE_BIRTH_TABLE !== false;
  // 친구가 보낸 주소: 결과 숫자 하나만(# 뒤라 서버로도, 세는 곳으로도 가지 않는다)
  const friendN = (function () { const m = /^#n=(\d{1,3})$/.exec(location.hash || ""); const n = m ? +m[1] : 0; return n >= 1 && n <= 720 ? n : null; })();

  // ── 방문 수 세기(1분 체험판과 같은 방식): 단계 이름과 채널 꼬리표만 보낸다. 쿠키·저장·기기 식별값을 만들지 않는다 ──
  const CNT = C.COUNT || {};
  const chan = (function () {
    let f = null; try { f = new URLSearchParams(location.search).get("from"); } catch (e) {}
    if (friendN || f === "friend") return "friend";
    if (f === null || f === "") return "direct";
    return (CNT.CHANNELS || []).indexOf(f) >= 0 ? f : "etc";
  })();
  // 주소 창에는 채널 꼬리표만 남긴다(광고 클릭 번호 같은 다른 값이 세는 곳으로 딸려 가지 않게)
  try { if (/^https?:/.test(location.protocol) && location.search) history.replaceState(null, "", location.pathname + (chan === "direct" ? "" : "?from=" + chan) + location.hash); } catch (e) {}
  const countOn = !!CNT.ENDPOINT && !!CNT.SCRIPT && (CNT.HOSTS || []).indexOf(location.hostname) >= 0;
  const cntSent = {}, cntQ = [];
  function cntFlush() {
    if (!(window.goatcounter && window.goatcounter.count)) return false;
    while (cntQ.length) { try { window.goatcounter.count(cntQ.shift()); } catch (e) {} }
    return true;
  }
  // 한 번 연 화면에서 같은 단계는 한 번만 센다
  function count(stage, title) {
    if (!countOn || cntSent[stage]) return; cntSent[stage] = 1;
    cntQ.push({ path: stage + ":" + (CNT.CODE || "envelope") + ":" + chan, title: "남은 월급 봉투 · " + title, referrer: "", event: true });
    cntFlush();
  }
  if (countOn) {
    // 올리는 쪽에서 사이트 공통 세기 줄을 이미 넣었으면 그것을 쓰고, 없으면 같은 것을 여기서 붙인다(두 번 세지 않게)
    if (!document.querySelector("script[data-goatcounter]")) {
      window.goatcounter = { path: function () { return location.pathname + (chan === "friend" ? "?from=friend" : ""); }, referrer: function () { return ""; } };
      const s = document.createElement("script"); s.async = true; s.setAttribute("data-goatcounter", CNT.ENDPOINT); s.src = CNT.SCRIPT; s.onload = cntFlush;
      document.head.appendChild(s);
    }
    let n = 0; const iv = setInterval(() => { if (cntFlush() || ++n > 100) clearInterval(iv); }, 100);
    count("arrive", "도착");
  }

  // ── 고르는 칸 둘 ──
  const sBirth = $("sBirth"), sRet = $("sRet"), U = F.ui;
  for (let y = THIS_YEAR - U.ageMax; y <= THIS_YEAR - U.ageMin; y++) sBirth.add(new Option(y + "년", y));
  for (let a = U.retireMin; a <= U.retireMax; a++) sRet.add(new Option(a + "세", a));
  sBirth.value = THIS_YEAR - U.defaultAge; sRet.value = U.defaultRetire;
  function hint() {
    const age = THIS_YEAR - +sBirth.value, ret = +sRet.value;
    // 나이는 '올해 − 태어난 해'라서 올해 생일 전이면 아직 그 나이가 아니다. 지났다고 단정하지 않고 '되는 해'로 말한다
    $("hint").textContent = "올해 만 " + age + "세가 되는 해" + (age > ret ? " · 고른 퇴직 나이(" + ret + "세)보다 많아요. 그래도 세어 볼 수 있어요." : age === ret ? " · 고른 퇴직 나이와 같아요. 그래도 세어 볼 수 있어요." : " · 퇴직 나이까지 " + (ret - age) + "년");
    document.querySelectorAll(".step button").forEach((b) => { const s = $(b.dataset.for), i = s.selectedIndex + +b.dataset.d; b.disabled = i < 0 || i >= s.options.length; });
  }
  document.querySelectorAll(".step button").forEach((b) => b.addEventListener("click", () => { const s = $(b.dataset.for), i = s.selectedIndex + +b.dataset.d; if (i >= 0 && i < s.options.length) { s.selectedIndex = i; hint(); } }));
  sBirth.addEventListener("change", hint); sRet.addEventListener("change", hint); hint();
  if (friendN) { $("arrived").innerHTML = "친구의 남은 월급은 <b>" + friendN + "번</b>이래요.<br>내 봉투는 몇 장일까요?"; $("arrived").classList.remove("hide"); }

  // ── 흐름 제어: 다시 시작하면 앞선 흐름은 멈춘다. 화면을 누르면 바로 끝까지 센다 ──
  let token = 0, skip = false, running = false;
  function Stop() {}
  // 세는 도중 건너뛰면 봉투 사이의 긴 대기도 즉시 끝낸다.
  let finishWait = null;
  const sleep = (ms) => new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      if (finishWait === finish) finishWait = null;
      resolve();
    };
    const timer = setTimeout(finish, ms);
    finishWait = finish;
  });
  async function wait(ms, t) { if (t !== token) throw new Stop(); if (!skip && !reduced) await sleep(ms); if (t !== token) throw new Stop(); }
  const guard = (p) => p.catch((e) => { if (!(e instanceof Stop)) throw e; });
  function show(id) { ["vCover", "vCount"].forEach((v) => $(v).classList.toggle("hide", v !== id)); window.scrollTo(0, 0); }
  // 위에 붙어 있는 머리(숫자판)가 가리지 않게 스크롤한다. 머리 높이는 그때그때 잰다(폭·글자 줄 수에 따라 달라진다).
  // 자리는 변형(transform)을 뺀 문서 위치로 잰다: 결과 카드는 나타날 때 10px 아래에서 올라오므로 보이는 자리로 재면 그만큼 어긋난다.
  const heroH = () => { const h = document.querySelector("#vCount .hero"); return h ? h.getBoundingClientRect().height : 0; };
  const docTop = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
  function reveal(el, smooth, onlyIfHidden) {
    const top = docTop(el), h = el.offsetHeight, head = heroH() + 10, vh = window.innerHeight, y = window.pageYOffset;
    let to = top - head;                                                 // 기본: 머리 바로 아래에 맨 위가 오게
    if (onlyIfHidden) {
      if (top - y >= head && top + h - y <= vh) return;                  // 이미 다 보임
      if (h <= vh - head - 8 && top - y >= head) to = top + h - vh + 8;  // 아래로 넘친 것뿐이고 머리 아래에 다 들어가면 아래쪽만 맞춤
    }
    window.scrollTo({ top: Math.max(0, to), behavior: smooth ? "smooth" : "auto" });
  }
  const yrs = (m) => (m % 12 === 0 ? m / 12 + "년" : Math.floor(m / 12) + "년 " + (m % 12) + "달");

  function sec(cls, title, sub) { const d = document.createElement("div"); d.className = "sec " + cls; d.innerHTML = "<i></i><span>" + esc(title) + (sub ? " <small>" + esc(sub) + "</small>" : "") + "</span>"; $("sheet").appendChild(d); return d; }
  function row(label, cls) {
    const r = document.createElement("div"); r.className = "r";
    r.innerHTML = '<span class="a">' + esc(label) + "</span>" + ('<i class="e ' + cls + '"></i>').repeat(12);
    $("sheet").appendChild(r); return r;
  }
  // 봉투를 한 장씩 놓으며 숫자를 올린다. budget(ms) 안에 끝나도록 한 장에 드는 시간을 정한다
  async function deal(fromAge, toAge, cls, numEl, budget, t) {
    const total = (toAge - fromAge) * 12, per = Math.max(7, Math.min(70, budget / Math.max(1, total)));
    let n = 0;
    for (let a = fromAge; a < toAge; a++) {
      const r = row(a + "세", cls);
      if (!skip && !reduced) r.scrollIntoView({ block: "nearest" });
      for (const c of r.querySelectorAll(".e")) { c.classList.add("on"); numEl.textContent = ++n; await wait(per, t); }
    }
    numEl.textContent = total;
  }

  async function run(t) {
    const birth = +sBirth.value, ret = +sRet.value, R = K.calc(birth, ret, THIS_YEAR, F, USE_TABLE);
    skip = false; running = true;
    $("sheet").innerHTML = ""; $("verdict").innerHTML = ""; $("verdict").classList.remove("on"); $("ends").innerHTML = ""; $("ends").classList.remove("on");
    $("who").textContent = birth + "년생 · " + ret + "세 퇴직";
    $("nPay").textContent = "0"; $("nGap").textContent = "?"; $("uGap").textContent = ""; $("kGap").textContent = "그다음은"; $("panGap").className = "pan gap wait";
    show("vCount"); $("skipNote").classList.toggle("hide", reduced || R.kind === "past");
    await wait(500, t);

    // 1막: 남은 월급 봉투
    if (R.pay > 0) {
      sec("pay", "월급 봉투", "한 줄이 한 해, 열두 장");
      await deal(R.age, ret, "pay", $("nPay"), 4800, t);
      await wait(1300, t);
    } else if (R.kind === "retired") {
      sec("pay", "월급 봉투", "이 셈으로는 0장");
      await wait(900, t);
    }
    // 2막: 봉투가 오지 않는 달
    const gapEl = $("nGap"), pan = $("panGap");
    if (R.kind !== "past") {
      pan.className = "pan gap live"; $("kGap").textContent = R.kind === "retired" ? "연금까지 남은 달" : "비는 달"; gapEl.textContent = "0"; $("uGap").textContent = "달";
      if (R.gapLeft > 0) {
        sec("gap", "봉투가 오지 않는 달", "월급과 연금 사이");
        await deal(R.kind === "retired" ? R.age : ret, R.pensionAge, "gap", gapEl, 2800, t);
        await wait(900, t);
      } else await wait(500, t);
      // 3막: 다음 봉투
      const s = sec("pen", "국민연금 봉투", "만 " + R.pensionAge + "세부터" + (R.kind !== "nogap" ? "" : ret > R.pensionAge ? " · 월급과 겹쳐요" : " · 같은 나이에 이어져요"));
      const r = row(R.pensionAge + "세", "pen");
      if (!skip && !reduced) r.scrollIntoView({ block: "nearest" });
      const cells = r.querySelectorAll(".e");
      for (let i = 0; i < cells.length; i++) { cells[i].classList.add("on"); if (i > 2) cells[i].classList.add("fade"); await wait(55, t); }
      const m = document.createElement("p"); m.className = "more"; m.textContent = "그 뒤로 매달"; $("sheet").appendChild(m);
      void s; await wait(700, t);
    } else { pan.className = "pan gap live"; $("kGap").textContent = "국민연금"; gapEl.textContent = R.pensionAge; $("uGap").textContent = "세부터"; }
    running = false; $("skipNote").classList.add("hide");
    verdict(R, birth, ret);
    await wait(250, t);
    $("verdict").classList.add("on"); $("ends").classList.add("on");
    reveal($("verdict"), !(reduced || skip));
    count("result", "결과까지 봄");
  }

  // ── 결과: 숫자를 보여 주고, 무엇을 할지 생각하게 하는 한 줄로 끝낸다 ──
  function verdict(R, birth, ret) {
    const band = R.band ? " <small>(" + esc(R.band) + ")</small>" : "";
    const pensionLine = '<p class="vl"><span>만 ' + R.pensionAge + "세부터" + band + "</span><b>국민연금</b></p>";
    // 나이는 '올해 그 나이가 되는 해' 기준이다(올해 생일 전이면 아직 그 나이가 아니다). 그래서 "이미 지났다"고 하지 않고 해로 말한다
    const penYear = R.age === R.pensionAge ? "올해가 국민연금 받는 나이(만 " + R.pensionAge + "세)가 되는 해예요" : "국민연금 받는 나이(만 " + R.pensionAge + "세)가 되는 해는 " + R.pensionYear + "년이었어요";
    let h = "";
    if (R.kind === "gap") {
      h = '<p class="vl"><span>만 ' + ret + "세 생일까지</span><b>월급 봉투 " + R.pay + "장</b></p>" + pensionLine +
        '<div class="vgap"><div class="k">그 사이, 봉투가 오지 않는 달</div><div class="n">' + R.gapAll + "<small>달</small></div>" +
        '<div class="y">' + R.lastPayYear + "년 무렵부터 " + R.pensionYear + "년 무렵까지 · " + yrs(R.gapAll) + "</div></div>" +
        '<p class="last">그 ' + R.gapAll + "달을 무엇으로 채울지는,<br>봉투가 " + R.pay + "장 남아 있는 지금<br>정할 수 있어요.</p>";
    } else if (R.kind === "nogap") {
      h = '<p class="vl"><span>만 ' + ret + "세 생일까지</span><b>월급 봉투 " + R.pay + "장</b></p>" + pensionLine +
        '<div class="vgap"><div class="k">봉투가 오지 않는 달</div><div class="n">0<small>달</small></div>' +
        '<div class="y">' + (ret === R.pensionAge ? "월급이 끝나는 나이와 국민연금 받는 나이가 같아요. 같은 나이에 이어져요"
          : R.age >= R.pensionAge ? penYear + ". 월급과 겹쳐요" : "월급이 끝나기 전에 국민연금 받을 나이가 돼요") + "</div></div>" +
        '<p class="last">남은 봉투는 ' + R.pay + "장.<br>한 장 한 장을 어디에 쓸지는<br>지금 정할 수 있어요.</p>";
    } else if (R.kind === "retired") {
      h = '<p class="vl"><span>' + (R.age === ret ? "올해가 만 " + ret + "세가 되는 해" : "만 " + ret + "세가 되는 해는 " + R.lastPayYear + "년") + "</span><b>남은 봉투 0장</b></p>" + pensionLine +
        '<div class="vgap"><div class="k">국민연금까지 남은 달</div><div class="n">' + R.gapLeft + "<small>달</small></div>" +
        '<div class="y">' + R.pensionYear + "년 무렵까지 · " + yrs(R.gapLeft) + "</div></div>" +
        '<p class="last">남은 ' + R.gapLeft + "달을 무엇으로 채울지,<br>오늘 한 가지를<br>정해 볼 수 있어요.</p>";
    } else {
      h = '<div class="vgap"><div class="k">' + penYear + "</div>" +
        '<div class="y" style="margin-top:8px">이 봉투 세기는 퇴직을 앞둔 분께 맞춰 만들었어요.</div></div>' +
        '<p class="last">여기까지 받아 온 봉투들,<br>수고 많으셨어요.</p>';
    }
    if (friendN && R.pay > 0) h += '<p class="friendline">친구 ' + friendN + "번 · 나 " + R.pay + "번</p>";
    h += '<p class="disc">가정으로 센 숫자예요. 예측이나 상담이 아니에요.' +
      (R.kind === "past" ? "" : "<br>달과 날짜는 묻지 않아서, 생일에 따라 실제와 많게는 11번(11달) 달라요.") +
      "<br>국민연금 받는 나이는 보험료를 " + F.pension.minYears + "년 이상 낸 사람 기준이에요." + (USE_TABLE ? "" : "<br>연금 받는 나이는 모두 65세로 셌어요. 1968년 이전에 태어났다면 더 이를 수 있어요.") +
      "<br>내 연금은 " + esc(F.help.name) + ' <a href="tel:' + esc(F.help.tel) + '">' + esc(F.help.tel) + "</a></p>";
    $("verdict").innerHTML = h;

    const canShare = R.kind !== "past";
    const P = F.pension, table = P.byBirth.map((r) => r.label + " " + r.age + "세").join(", ");
    $("ends").innerHTML =
      (canShare ? '<div class="row2"><button class="btn line" id="bShare" type="button">결과<br>보내기</button><button class="btn line" id="bCard" type="button">그림으로<br>보기</button></div>' +
        '<p class="note">' + (R.pay > 0 ? "보내는 주소에는 ‘" + R.pay + "번’이라는 숫자만 담겨요. 태어난 해와 나이는 담기지 않아요." : "보내는 주소에는 아무 숫자도 담기지 않아요.") + "</p>" +
        '<p class="toast" id="toast" role="status"></p><div id="cardBox"></div>' : "") +
      '<a class="btn" id="bMain" href="' + esc(C.MAIN_URL || "#") + '">월급으로 한 번의 삶을 살아 보기<small>통장 일대기 · 첫 월급부터 마지막 장까지</small></a>' +
      (C.DEMO60_URL ? '<a class="btn line" id="bDemo" href="' + esc(C.DEMO60_URL) + '">서른넷의 갈림길, 1분 체험판<small>그때, 갔더라면 · 두 통장을 나란히</small></a>' : "") +
      '<button class="btn line" id="bAgain" type="button">다시 세어 보기</button>' +
      '<details class="how"><summary>이 숫자는 어떻게 셌나요</summary><ul>' +
      "<li><b>남은 월급</b>: 올해 나이(" + THIS_YEAR + "년 − 태어난 해)에서 퇴직하려는 나이까지, 한 해를 12번으로 셌어요. 달과 날짜는 묻지 않고 올해 생일에 그 나이가 되는 것으로 셌어요. 그래서 올해 생일이 지났다면 그만큼은 벌써 받은 봉투이고, 아직이라면 그만큼 더 남아 있어요(어느 쪽이든 많게는 11번).</li>" +
      "<li><b>비는 달</b>: 퇴직하려는 나이부터 국민연금 받는 나이까지, 한 해를 12달로 셌어요.</li>" +
      (USE_TABLE ? "<li><b>국민연금 받는 나이</b>는 태어난 해에 따라 달라요: " + esc(table) + ". 보험료를 " + P.minYears + "년 이상 낸 사람이 받는 노령연금 기준이에요.<br>출처: " + esc(P.src) + " (확인일 " + esc(F.checked) + ")</li>"
        : "<li><b>국민연금 받는 나이</b>는 모두 " + P.startAge + "세로 셌어요. 보험료를 " + P.minYears + "년 이상 낸 사람이 받는 노령연금 기준이에요.<br>출처: " + esc(P.src) + " (확인일 " + esc(F.checked) + ")</li>") +
      "<li><b>넣지 않은 것</b>: 연금을 앞당겨 받거나 늦춰 받는 제도, 퇴직금, 다른 연금, 다시 일해서 버는 돈. 그리고 연금이 얼마일지는 세지 않았어요. 국민연금이 아닌 다른 연금에는 이 셈이 맞지 않아요.</li>" +
      "<li>가정으로 센 숫자이고, 예측이나 금융·연금 상담이 아니에요. 내 경우는 " + esc(F.help.name) + "(" + esc(F.help.tel) + ", " + esc(F.help.note) + ")에서 확인할 수 있어요.</li>" +
      "<li>고른 숫자는 이 화면 안에서만 셈하고, 어디에도 보내거나 저장하지 않아요.</li></ul></details>" +
      '<p class="tiny">남은 월급 봉투 · 통장 일대기의 작은 셈' + (countOn ? "<br>방문 수만 개인을 알 수 없게 세요(GoatCounter, 쿠키 없음). 고른 숫자는 세지 않아요." : "") + "</p>";
    $("bAgain").addEventListener("click", () => { ++token; running = false; show("vCover"); });
    $("bMain").addEventListener("click", () => count("main", "본편 이동"));
    if ($("bDemo")) $("bDemo").addEventListener("click", () => count("bank60b", "1분 체험판 이동"));
    if (canShare) { $("bShare").addEventListener("click", () => share(R)); $("bCard").addEventListener("click", () => card(R)); }
  }

  // ── 보내기: 주소에는 결과 숫자 하나만 담는다 ──
  function shareUrl(R) {
    const base = C.PAGE_URL || (/^https?:/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, "") : "");
    return base ? base + "?from=friend" + (R.pay > 0 ? "#n=" + R.pay : "") : "";
  }
  const shareText = (R) => (R.pay > 0 ? "내 남은 월급은 " + R.pay + "번이래요. 당신의 봉투는 몇 장 남았나요?" : "월급 봉투가 끝나고 다음 봉투가 올 때까지, 몇 달일까요?");
  function share(R) {
    count("share", "결과 보내기");
    const url = shareUrl(R), toast = $("toast");
    if (!url) { toast.textContent = "아직 공개 주소가 없어요. 주소가 생기면 보낼 수 있어요."; return; }
    const data = { title: "남은 월급 봉투", text: shareText(R), url: url };
    const copied = () => { toast.textContent = "주소를 복사했어요. 보낼 곳에 붙여 넣어 주세요."; };
    const manual = () => { toast.innerHTML = '아래 주소를 길게 눌러 복사해 주세요.<input class="sharebox" readonly value="' + esc(url) + '" aria-label="보낼 주소">'; const i = toast.querySelector("input"); i.focus(); i.select(); };
    if (navigator.share) { navigator.share(data).catch((e) => { if (e && e.name === "AbortError") return; copy(url, copied, manual); }); return; }
    copy(url, copied, manual);
  }
  function copy(text, ok, fail) { try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(ok, fail); return; } } catch (e) {} fail(); }

  // ── 그림 한 장: 두 숫자만 들어간다(태어난 해·나이는 안 들어감). 저장은 사람이 직접 길게 눌러서 ──
  function drawCard(R) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 1080; const x = cv.getContext("2d"), font = '"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
    x.fillStyle = "#14305a"; x.fillRect(0, 0, 1080, 1080);
    // 봉투
    x.fillStyle = "#b38d51"; rr(x, 104, 206, 880, 600, 22); x.fill();
    x.fillStyle = "#dcbb82"; rr(x, 90, 190, 900, 600, 22); x.fill();
    x.strokeStyle = "#9c7638"; x.lineWidth = 5; rr(x, 90, 190, 900, 600, 22); x.stroke();
    x.beginPath(); x.moveTo(96, 200); x.lineTo(540, 470); x.lineTo(984, 200); x.stroke();
    x.textAlign = "center"; x.fillStyle = "#3b2a10";
    x.font = "700 58px " + font; x.fillText(R.pay > 0 ? "남은 월급" : "국민연금까지 남은 달", 540, 560);
    x.font = "800 190px " + font; x.fillText(R.pay > 0 ? R.pay + "번" : R.gapLeft + "달", 540, 740);
    x.fillStyle = "#fff"; x.font = "700 50px " + font;
    if (R.kind === "gap") x.fillText("월급이 끝나고 국민연금이 시작되기까지 " + R.gapAll + "달", 540, 900);
    else if (R.kind === "nogap") x.fillText("월급과 국민연금 사이에 비는 달은 없어요", 540, 900);
    else x.fillText("이 셈으로 남은 월급 봉투는 0장", 540, 900);
    x.fillStyle = "#e6cf8a"; x.font = "600 38px " + font; x.fillText("남은 월급 봉투", 540, 110);
    x.fillStyle = "#aebcd6"; x.font = "500 32px " + font; x.fillText("가정으로 센 숫자예요 · 예측이나 상담이 아니에요", 540, 990);
    return cv;
  }
  // 그림에 실제로 적히는 것(drawCard와 같은 갈래)
  const cardHas = (R) => R.kind === "gap" ? "그림에는 ‘남은 월급 " + R.pay + "번’과 ‘비는 달 " + R.gapAll + "달’, 두 숫자가 들어 있어요."
    : R.kind === "nogap" ? "그림에는 ‘남은 월급 " + R.pay + "번’이라는 숫자와 ‘비는 달은 없어요’라는 글이 들어 있어요."
    : "그림에는 ‘국민연금까지 남은 달 " + R.gapLeft + "달’이라는 숫자와 ‘남은 월급 봉투는 0장’이라는 글이 들어 있어요.";
  // 그 숫자에서 드러나는 것. 세 문장 모두 2026·2027년에 고를 수 있는 모든 조합에서 참이어야 한다(검산\그림숫자_따져보기.js가 조합마다 대조한다).
  //   드러나는 나이는 '올해 되는 나이'(올해 − 태어난 해)이지, 생일까지 따진 만 나이가 아니다.
  //   두 숫자가 다 있으면 올해 되는 나이와 고른 퇴직 나이가 늘 하나로 정해진다. 남은 월급만 있으면 퇴직까지 남은 햇수는 늘 정해지고,
  //   숫자에 따라서는(예: 600번) 둘 다 정해진다. 연금까지 남은 달만 있으면 올해 되는 나이는 늘 정해지고, 숫자에 따라서는(예: 180달) 퇴직 나이도 정해진다.
  const cardTells = (R) => R.kind === "gap" ? "태어난 해와 나이는 적혀 있지 않지만, 이 두 숫자로 올해 되는 나이와 고른 퇴직 나이를 알아낼 수 있어요."
    : R.kind === "nogap" ? "태어난 해와 나이는 적혀 있지 않아요. 이 숫자로 퇴직까지 남은 햇수를 알 수 있고, 숫자에 따라서는 올해 되는 나이와 고른 퇴직 나이까지 알아낼 수 있어요."
    : "태어난 해와 나이는 적혀 있지 않지만, 이 숫자로 올해 되는 나이를 알아낼 수 있고, 숫자에 따라서는 고른 퇴직 나이까지 알아낼 수 있어요.";
  function rr(x, l, t, w, h, r) { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
  function card(R) {
    count("card", "그림으로 보기");
    const box = $("cardBox"), cv = drawCard(R), mine = token;
    let url = ""; try { url = cv.toDataURL("image/png"); } catch (e) {}
    if (!url) { box.innerHTML = '<p class="toast">그림을 만들지 못했어요.</p>'; return; }
    box.innerHTML = '<div class="cardbox"><img id="cardImg" width="1080" height="1080" alt="' + esc(R.pay > 0 ? "남은 월급 " + R.pay + "번이라고 적힌 봉투 그림" : "국민연금까지 남은 달 " + R.gapLeft + "달이라고 적힌 봉투 그림") + '" src="' + url + '">' +
      "<p>그림을 길게 누르면 저장할 수 있어요.</p><p class=\"cardnote\">" + esc(cardHas(R)) + "<br>" + esc(cardTells(R)) + "</p><div id=\"cardBtn\"></div></div>";
    reveal(box, !reduced, true);
    // 휴대폰 공유 창에 그림을 그대로 넘길 수 있으면 단추를 하나 더 보여 준다
    try {
      const slot = box.querySelector("#cardBtn");
      cv.toBlob((blob) => {
        if (!blob || !window.File) return;
        if (mine !== token || !slot || !slot.isConnected) return;   // 그사이 다시 세기 시작했거나 그림 칸이 지워졌으면 그만둔다
        const file = new File([blob], "남은월급봉투.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          slot.innerHTML = '<button class="btn line" id="bCardShare" type="button">이 그림 보내기</button>';
          slot.querySelector("button").addEventListener("click", () => { navigator.share({ files: [file], text: shareText(R) }).catch(() => {}); });
        }
      }, "image/png");
    } catch (e) {}
  }

  // ── 시작 ──
  $("bStart").addEventListener("click", () => { const t = ++token; count("start", "봉투 세기 시작"); guard(run(t)); });
  $("bBack").addEventListener("click", () => { ++token; running = false; show("vCover"); });
  document.addEventListener("click", (event) => {
    if (!running || skip || event.defaultPrevented) return;
    if (!(event.target instanceof Element) ||
        event.target.closest("button, a, input, select, textarea, label, summary, [contenteditable], [role=button], [role=link], [tabindex]")) return;
    skip = true;
    $("skipNote").classList.add("hide");
    if (finishWait) finishWait();
  }, true);
})();
