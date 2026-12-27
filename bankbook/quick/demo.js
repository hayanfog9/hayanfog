// 통장 일대기 60초 체험판 2판 「그때, 갔더라면」 — 화면
// 숫자는 모두 data.js(원작 엔진으로 미리 계산한 아홉 갈래)에서 읽는다. 여기서는 계산하지 않는다.
// 입력·저장·서버 없음. 주소에는 채널 꼬리표(?from=shorts 등)와 친구가 걸은 길 두세 글자(#f=030)만 담는다.
// 방문 수는 본편과 같은 도구(GoatCounter, 쿠키 없음)로 단계 이름과 채널 꼬리표만 센다(config.js의 COUNT).
(function () {
  const D = window.DEMO, C = window.DEMO_CONFIG || {}, portrait = window.DEMO_PORTRAIT;
  const LIVES = D.lives, NODES = D.nodes, KEYS = Object.keys(LIVES).sort();
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // 원작 card.js의 man과 같은 표기(4억 6,260만 원)
  function man(v) {
    const neg = v < 0; const m = Math.round(Math.abs(v) / 1e4); const eok = Math.floor(m / 1e4), rest = m % 1e4;
    const t = eok > 0 ? eok.toLocaleString("ko-KR") + "억" + (rest ? " " + rest.toLocaleString("ko-KR") + "만" : "") : m.toLocaleString("ko-KR") + "만";
    return (neg ? "−" : "") + t + " 원";
  }
  const manS = (v) => man(v).replace(" 원", "");
  const zero = (v) => (v ? manS(v) : "0");
  const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const CITY0 = D.live[0].short, CITY1 = D.live[1].short, FORK = D.forkAge;
  // 받침에 따라 조사를 고른다(원작 extras.js의 josa와 같은 규칙)
  const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); if (c < 0xac00 || c > 0xd7a3) return w + b; const j = (c - 0xac00) % 28; return w + (j === 0 || (a === "으로" && j === 8) ? b : a); };
  const quo = (w, a, b) => "‘" + w + "’" + josa(w, a, b).slice(w.length); // ‘간다’를, ‘집을 삼’을
  const ageWord = (n) => ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔"][Math.floor(n / 10)] + ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"][n % 10];
  const nbq = (h) => h.replace(/‘집을 살까’(는|의|까지)/g, '<span class="nb">$&</span>'); // 따옴표 뒤 조사가 다음 줄로 떨어지지 않게
  const times = (n) => (["", "한", "두", "세", "네", "다섯", "여섯"][n] || n) + " 번";
  const friend = (function () { const m = /^#f=([0-9]{2,3})$/.exec(location.hash || ""); return m && LIVES[m[1]] ? m[1] : null; })();
  const lifeFor = (p) => LIVES[KEYS.find((k) => k.slice(0, p.length) === p)];
  const yearOf = (life, age) => life.years[age - D.opt.age];
  const goOf = (p) => p.charAt(0) === "0";
  const cityOf = (p, age) => (goOf(p) && age >= FORK ? CITY1 : CITY0);

  // 집을 살까 고르는 날: 어느 갈래에, 몇 살에 왔는가. 오지 않은 갈래는 엔진이 그해 따진 값(집값·필요한 내 돈·모은 돈)을 자료에서 읽는다
  const HOME_KEY = Object.keys(NODES).find((k) => NODES[k].id === "home") || "", HOME_AGE = HOME_KEY ? NODES[HOME_KEY].age : 0;
  const hasHomeScene = (life) => life.scenes.some((s) => s.id === "home");
  function ghostInfo(key, life) {
    const c = life.homeChecks.find((x) => x.age === HOME_AGE), dT = key.charAt(0) !== HOME_KEY.charAt(0), dC = key.charAt(1) !== HOME_KEY.charAt(1);
    const who = dT && dC ? "발령을 가고 차를 사지 않은 통장에만" : dT ? "발령을 간 통장에는" : "차를 사지 않은 통장에는";
    const short = c && !c.came && c.have < c.need ? c.need - c.have : 0;
    const why = short ? "모은 돈이 <b>" + man(short) + "</b> 모자라, 이 날은 오지 않았어요." : c ? "모은 돈은 닿았지만 한 해 갚을 돈이 세후 소득의 40%를 넘어, 이 날은 오지 않았어요." : "이 통장에는 이 날이 오지 않았어요.";
    return { c: c, short: short, who: who, why: why };
  }
  // 고른 것을 짧게 부르는 말
  function pickShort(node, i) {
    if (node.id === "sur_transfer") return node.labels[i];
    if (node.id === "car_offer") return i === node.n - 1 ? "차 안 삼" : node.labels[i].split(" ‘")[0];
    return i === 0 ? "집을 삼" : "집 안 삼";
  }
  function sealFor(node, i) {
    if (node.id === "sur_transfer") return i === 0 ? "간다" : "남는다";
    if (node.id === "car_offer") return i === node.n - 1 ? "안 삼" : "첫 차";
    return i === 0 ? "내 집" : "월세";
  }
  const chipsOf = (key) => key.split("").map((ch, j) => pickShort(NODES[key.slice(0, j)], Number(ch)));
  const chipsHtml = (key) => '<div class="chips">' + chipsOf(key).map((x) => "<span>" + esc(x) + "</span>").join("") + "</div>";

  // ── 방문 수 세기: 단계 이름과 채널 꼬리표만 보낸다. 쿠키·저장·기기 식별값을 만들지 않는다 ──
  // 채널은 주소의 ?from= 값(정해 둔 목록에 있을 때만 그대로, 없으면 etc). 친구가 걸은 길(#f=)은 # 뒤라 어디에도 보내지 않는다.
  const CNT = C.COUNT || {};
  const chan = (function () {
    let f = null; try { f = new URLSearchParams(location.search).get("from"); } catch (e) {}
    if (friend || f === "friend") return "friend";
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
    cntQ.push({ path: stage + ":" + (CNT.CODE || "bank60b") + ":" + chan, title: "1분 체험판 2판 · " + title, referrer: "", event: true });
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

  // ── 흐름 제어: 다시 시작하면 앞선 흐름은 멈춘다. 통장을 누르면 다음 멈춤까지 빨리 넘긴다 ──
  let replayFrom = null; // 돌아가 다시 고르기 직전의 갈래(저장하지 않음, 새로 열면 사라짐)
  let token = 0, skip = false, auto = false, path = "", balNow = 0, balRaf = 0, curVol = 0, tapDone = null, snapN = 0;
  function Stop() {}
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function wait(ms, t) { if (t !== token) throw new Stop(); await sleep(skip ? Math.min(ms, 20) : ms); if (t !== token) throw new Stop(); }
  // 그림 카드는 저절로 넘어가지만, 카드를 누르면 바로 넘어간다
  function waitTap(ms, t) {
    return new Promise((res, rej) => { const done = () => { clearTimeout(id); tapDone = null; if (t !== token) rej(new Stop()); else res(); }; const id = setTimeout(done, skip ? Math.min(ms, 60) : ms); tapDone = done; });
  }
  const guard = (p) => p.catch((e) => { if (!(e instanceof Stop)) throw e; });
  function show(id) { ["vCover", "vBook", "vEnd"].forEach((v) => $(v).classList.toggle("hide", v !== id)); window.scrollTo(0, 0); }
  function led(state) { $("led").className = "led" + (state ? " " + state : ""); $("led").parentNode.classList.toggle("print", state === "on" && !reduced); $("paper").classList.toggle("hold", state === "hold"); }
  function cap(text) { const el = $("cap"); el.textContent = text; el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); }
  function hint(on) { $("skipHint").classList.toggle("hide", !on); }
  function stage(html, dim) { const st = $("stage"); st.style.top = document.querySelector("#vBook .head").offsetHeight + "px"; st.innerHTML = html; st.classList.toggle("dim", !!dim); return st; }

  // ── 머리: 나이 먹는 얼굴, 가족, 잔액, 집·차 ──
  function face(cv, seed, age) { portrait(cv.getContext("2d"), 0, 0, 64, seed, age); }
  const band = (age) => (age < 40 ? 0 : age < 58 ? 1 : 2);
  function setBal(v, dur) {
    const el = $("hBal"); cancelAnimationFrame(balRaf);
    const from = balNow; balNow = v; el.classList.toggle("neg", v < 0);
    if (reduced || skip || !dur) { el.textContent = manS(v); return; }
    const t0 = performance.now();
    (function step(now) { const k = Math.min(1, (now - t0) / dur), x = from + (v - from) * (1 - Math.pow(1 - k, 3)); el.textContent = manS(x); if (k < 1) balRaf = requestAnimationFrame(step); })(t0);
    setTimeout(() => { if (balNow === v) el.textContent = manS(v); }, dur + 80); // 탭이 가려져 움직임이 멈춰도 숫자는 맞게 남긴다
  }
  let famKey = "", faceAge = 0, tagKey = "";
  function setFace(age) {
    const pf = $("pf");
    if (faceAge && band(faceAge) !== band(age) && !reduced && !skip) { pf.classList.remove("aged"); void pf.offsetWidth; pf.classList.add("aged"); }
    faceAge = age; face(pf, D.seed, age); $("hAge").textContent = age + "세";
  }
  function setHead(y, dur) {
    setFace(y.age);
    const city = cityOf(path, y.age), hc = $("hCity");
    if (hc.textContent && hc.textContent !== city && !reduced && !skip) { hc.classList.remove("flip"); void hc.offsetWidth; hc.classList.add("flip"); }
    hc.textContent = city;
    setBal(y.bal, dur);
    // 가족 얼굴(원작 app.js의 head와 같은 규칙: 배우자, 25세 전의 아이)
    const kids = (y.kidAges || []).filter((k) => k < 25), key = (y.married ? "m" : "") + kids.length;
    const fam = $("hFam");
    if (key !== famKey) { fam.innerHTML = ""; famKey = key; if (y.married) addFace(fam, (D.seed ^ 0x55aa1234) >>> 0, y.age, 22); kids.forEach((k, i) => addFace(fam, (D.seed + 7919 * (i + 1)) >>> 0, k, 16)); }
    else { const cs = fam.querySelectorAll("canvas"); let n = 0; if (y.married) face(cs[n++], (D.seed ^ 0x55aa1234) >>> 0, y.age); kids.forEach((k, i) => face(cs[n++], (D.seed + 7919 * (i + 1)) >>> 0, k)); }
    const tk = (y.home ? "h" : "") + (y.car ? "c" : "");
    if (tk !== tagKey) { tagKey = tk; $("hTags").innerHTML = (y.home ? "<span>내 집 · 대출 " + manS(y.loan) + "</span>" : "") + (y.car ? "<span>차 ‘" + esc(D.nick) + "’</span>" : ""); }
    else if (y.home) $("hTags").firstChild.textContent = "내 집 · 대출 " + manS(y.loan);
  }
  function addFace(box, seed, age, px) { const cv = document.createElement("canvas"); cv.width = cv.height = 64; cv.style.width = cv.style.height = px + "px"; face(cv, seed, age); box.appendChild(cv); }

  // ── 통장 줄: 아래 입구에서 한 줄씩 밀려 올라온다 ──
  function push(el, dur) {
    const rows = $("rows"); rows.appendChild(el);
    while (rows.children.length > 46) rows.removeChild(rows.firstChild);
    if (reduced || skip) { rows.style.transition = "none"; rows.style.transform = "none"; return; }
    const h = el.getBoundingClientRect().height;
    rows.style.transition = "none"; rows.style.transform = "translateY(" + h + "px)"; void rows.offsetHeight;
    rows.style.transition = "transform " + dur + "ms cubic-bezier(.2,.8,.3,1)"; rows.style.transform = "none";
  }
  function vol(age, anim) {
    const d = Math.floor(age / 10) * 10, v = Math.floor(age / 10) - Math.floor(D.opt.age / 10) + 1;
    if (curVol === v) return; curVol = v;
    const h = document.createElement("div"); h.className = "vol"; h.textContent = "통장 " + v + "권 · " + d + "대"; push(h, anim ? 160 : 0);
  }
  function memo(html, cls, anim) { const m = document.createElement("div"); m.className = "memo" + (cls ? " " + cls : "") + (anim && !reduced && !skip ? " type" : ""); m.innerHTML = html; push(m, 200); return m; }
  const BAD = ["minus", "sold", "limit", "zero"];
  function rowEl(y, o) {
    const d = document.createElement("div"), anim = o.anim && !reduced && !skip, bad = y.facts.some((f) => BAD.indexOf(f) >= 0);
    d.className = "row" + (o.compact ? " cmp" : "") + (o.key ? " key" : "") + (bad ? " bad" : "") + (anim ? " type" : "");
    d.style.setProperty("--t", (o.compact ? 0.14 : 0.42) + "s");
    const seal = o.seal || y.seal;
    d.innerHTML = '<span class="a dot">' + y.age + '</span><div><div class="say">' + esc(y.say) + '</div><span class="io dot">+' + manS(y.tin) + " <em>−" + manS(y.tout) + '</em></span></div><span class="b dot' + (y.bal < 0 ? " neg" : "") + '">' + manS(y.bal) + "</span>" +
      (seal ? '<div class="seal' + (o.pick ? " pick" : "") + (anim ? " pop" : "") + '" aria-label="도장: ' + esc(seal) + '">' + esc(seal) + "</div>" : "");
    if (anim && seal) d.querySelector(".seal").style.animationDelay = "0.42s";
    return d;
  }
  function addYear(y, o) {
    vol(y.age, o.anim);
    push(rowEl(y, o), o.compact ? 110 : 200);
    setHead(y, o.compact ? 160 : 420);
  }
  function resetBook() {
    $("rows").innerHTML = ""; stage("", false); $("cap").textContent = ""; curVol = 0; famKey = ""; tagKey = ""; faceAge = 0; snapN = 0; $("hFam").innerHTML = ""; $("hTags").innerHTML = ""; balNow = 0; $("hBal").textContent = "0"; $("hBal").classList.remove("neg"); $("hCity").textContent = "";
    $("hName").textContent = D.name; led(""); hint(false);
  }

  // ── 그해 자막: 그해에 엔진이 낸 사실로만 고른다 ──
  function capFor(y) {
    const f = y.facts, has = (k) => f.indexOf(k) >= 0, n = 1 + (y.married ? 1 : 0) + y.kidAges.length;
    if (has("first")) return ageWord(y.age) + ". 첫 월급이 찍혔어요. 이 통장으로 65세까지 가 봅니다.";
    if (has("marry")) return ageWord(y.age) + ". 통장이 하나가 됐어요.";
    if (has("kid1")) return "첫째가 태어났어요.";
    if (has("kid2")) return "둘째가 태어났어요. " + ["", "", "두", "세", "네", "다섯"][n] + " 식구가 됐어요.";
    if (has("sold") || has("limit") || has("zero")) return y.notes[y.notes.length - 1] || "";
    if (has("minus")) return "통장 잔액 앞에 빼기 표시가 붙었어요.";
    if (has("exitRe")) return ageWord(y.age) + ". 퇴직금이 들어왔고, 며칠 뒤 새 일터에 나갔어요.";
    if (has("exitRest")) return ageWord(y.age) + ". 오래 다닌 일터를 떠났어요.";
    if (has("pension")) return ageWord(y.age) + ". 월급 칸 자리에 연금이 찍혔어요.";
    if (has("carGone")) return josa(D.nick, "과", "와") + " 작별했어요.";
    if (has("loanPaid")) return "집 대출을 다 갚았어요.";
    if (y.home && y.loan > 0) { // 집이 있는 해: 그해 빠져나간 큰 줄을 그대로 읽어 준다
      const pay = y.lines.find((l) => /^주택 대출 상환/.test(l[1])), tut = y.lines.find((l) => /^자녀 사교육비/.test(l[1]));
      if (pay) return "대출 상환 −" + manS(pay[2]) + (tut ? ", 사교육비 −" + manS(tut[2]) : "") + ". 잔액 " + man(y.bal) + ".";
    }
    return "";
  }
  const WAIT = { first: 1150, marry: 1050, kid1: 900, kid2: 950, minus: 1700, sold: 2100, limit: 1500, zero: 1500, exitRe: 1350, exitRest: 1350, pension: 1500, carGone: 800, loanPaid: 900 };
  const keyWait = (y) => { let w = 0; y.facts.forEach((f) => { if (WAIT[f] > w) w = WAIT[f]; }); return w; };

  // ── 통장 권이 넘어갈 때: 나이 드는 얼굴을 크게 ──
  async function turn(t, age) {
    if (skip || reduced) return;
    const v = Math.floor(age / 10) - Math.floor(D.opt.age / 10) + 1;
    const st = stage('<div class="turn"><div class="faces"><canvas width="64" height="64" id="tOld"></canvas><canvas width="64" height="64" id="tNew" class="new"></canvas></div><b>' + ageWord(age) + ".</b><span>통장 " + v + "권째로 넘어갑니다.</span></div>", true);
    face($("tOld"), D.seed, age - 10 < D.opt.age ? D.opt.age : age - 10); face($("tNew"), D.seed, age);
    await waitTap(1250, t);
    st.innerHTML = ""; st.classList.remove("dim");
  }
  // ── 지나가는 장면: 원작 그림 한 장(이 사람의 삶에 실제로 나온 장면) ──
  async function snap(t, sc) {
    if (skip) return;
    snapN++;
    const dflt = sc.labels.length > 1 ? '<div class="dflt">이 판에서는 ‘' + esc(sc.labels[sc.pick]) + "’로 두었어요.</div>" : "";
    const st = stage('<figure class="snap' + (snapN % 2 ? "" : " alt") + '"><img src="img/' + esc(sc.img) + '.jpg" width="320" height="320" alt="' + esc(sc.title) + ' 그림"><div class="st">' + sc.age + "세 · " + (sc.kind === "fun" ? "소소한 하루" : "갑자기 생긴 일") + "</div><h3>" + esc(sc.title) + "</h3><p>" + esc(sc.text) + "</p>" + dflt + "</figure>", true);
    cap(sc.age + "세. " + sc.title + ".");
    await waitTap(Math.min(3600, 1500 + sc.text.length * 24), t);
    if (!reduced && !skip) { st.firstChild.classList.add("out"); await wait(300, t); }
    st.innerHTML = ""; st.classList.remove("dim");
  }

  // ── 오지 않은 날: 앞의 선택 때문에 '집을 살까'가 오지 않은 통장은, 그해에 잠깐 멈춰 이유를 보여 준다 ──
  async function ghost(t, key, life) {
    const g = ghostInfo(key, life), c = g.c;
    skip = false; led("hold"); hint(false); setFace(HOME_AGE);
    cap(ageWord(HOME_AGE) + ". ‘집을 살까’ 고르는 날이 올 수도 있었어요.");
    const st = stage('<section class="ghost rise" aria-label="오지 않은 날"><div class="gstamp">오지 않은 날</div><div class="gtag">' + HOME_AGE + "세 · 이 통장에는 오지 않은 장면</div><h2>집을 살까</h2>" +
      (c ? '<dl><dt>살 만한 집값</dt><dd>' + man(c.price) + "</dd><dt>집을 고를 수 있는 기준 <small>집값의 " + D.stat.down * 100 + "%</small></dt><dd>" + man(c.need) + "</dd><dt>그때 모은 돈</dt><dd>" + man(c.have) + "</dd>" + (g.short ? '<dt>모자란 돈</dt><dd class="out">−' + man(g.short) + "</dd>" : "") + "</dl>" : "") +
      '<p class="why">' + g.why + '</p><p class="who">' + g.who + " 이날 ‘집을 살까’ 고르는 날이 왔어요.</p></section>", true);
    await wait(500, t);
    await waitTap(5200, t);
    if (!reduced) { st.firstChild.classList.remove("rise"); st.firstChild.classList.add("fold"); await wait(480, t); }
    st.innerHTML = ""; st.classList.remove("dim"); led("on");
    memo("<span>‘집을 살까’ · 오지 않은 날</span>" + (g.short ? "<b>" + manS(g.short) + " 모자람</b>" : ""), "ghostm", false);
    await wait(700, t);
  }

  // ── 고르는 장면 ──
  function optsHtml(node) {
    if (node.id === "sur_transfer") {
      const wb = manS(node.before.wage), wa = manS(node.beats[0].wage);
      return '<button class="opt" data-i="0"><b>' + esc(node.labels[0]) + "</b><small>" + CITY0 + " → " + CITY1 + "<br>이사비 <i>−" + manS(D.moveCost) + "</i><br>월급 " + wb + " → " + wa + "</small></button>" +
        '<button class="opt" data-i="1"><b>' + esc(node.labels[1]) + "</b><small>" + CITY0 + " 그대로<br>이사비 0<br>월급 " + wb + " 그대로</small></button>";
    }
    return node.labels.map((l, i) => '<button class="opt" data-i="' + i + '"><b>' + esc(l) + "</b><small>" + esc(node.subs[i] || "") + "</small></button>").join("");
  }
  function sceneHtml(node, proxy) {
    const kindTag = node.id === "sur_transfer" ? "갑자기 생긴 일 · 가정 장면(통계 아님)" : node.id === "car_offer" ? "차값과 유지비는 가정(통계 아님)" : "집값은 소득 대비 집값 배수로 계산";
    let mid;
    if (node.id === "home") {
      const h = node.home;
      mid = '<div class="deed"><h3>살 수 있는 집</h3><dl><dt>집값</dt><dd>' + man(h.price) + "</dd><dt>계약에 쓰는 돈 <small>모은 돈의 " + D.stat.homeUse * 100 + "%</small></dt><dd class=\"out\">−" + man(h.price - h.loan) + "</dd><dt>대출</dt><dd>" + man(h.loan) + " · " + h.years + "년</dd><dt>한 해 갚는 돈</dt><dd class=\"out\">−" + man(h.pay) + "</dd><dt>" + (proxy ? "그때 잔액" : "지금 잔액") + "</dt><dd>" + man(node.before.bal) + "</dd></dl></div>";
    } else mid = '<div class="pic kb"><img src="img/' + esc(node.img) + '.jpg" width="320" height="320" alt="' + esc(node.title) + ' 그림"></div>';
    return '<section class="scene rise' + (proxy ? " proxy" : "") + '" aria-label="' + (proxy ? "내가 가지 않은 삶의 선택" : "고르는 장면") + '">' +
      (proxy ? '<div class="ribbon">내가 가지 않은 삶<small>발령을 간 통장 · ' + ageWord(node.age) + "</small></div>" : '<div class="bang">' + (node.id === "sur_transfer" ? "돌발!" : node.id === "car_offer" ? "고민" : "기회") + "</div>") +
      (proxy ? "" : '<div class="tag">' + node.age + "세 · " + kindTag + "</div>") +
      (proxy ? '<p class="pnote">내 통장에는 오지 않은 날이에요. 발령을 갔다면 ' + ageWord(node.age) + "에 이런 날을 맞았어요. <b>그 삶의 나라면요?</b></p>" : "") +
      mid + "<h2>" + esc(node.title) + "</h2><p>" + esc(node.text) + "</p>" + (node.ask ? '<p class="ask">' + esc(node.ask) + "</p>" : "") +
      '<div class="opts ' + (node.n > 2 ? "n4" : "n2") + '" id="opts">' + optsHtml(node) + "</div>" +
      (node.id === "home" ? '<p class="foot assume2">집값은 오르내리지 않는다고 본 계산이에요. 실제 집값은 오르기도 내리기도 해요.</p>' : node.foot ? '<p class="foot">' + esc(node.foot) + "</p>" : "") +
      '<p class="hesline" id="hes">어느 쪽도 틀린 답이 아니에요. 통장은 기다려 줘요.</p></section>';
  }
  async function decide(t, node, pre, proxy) {
    skip = false; auto = false; hint(false); led("hold");
    if (!proxy) { setFace(node.age); cap(ageWord(node.age) + ". 통장이 다음 줄에서 멈췄어요."); await wait(650, t); }
    const st = stage(sceneHtml(node, proxy), true), opts = $("opts");
    let picked = false;
    setTimeout(() => { if (t === token && !picked && $("hes")) { opts.classList.add("hes"); $("hes").classList.add("on"); } }, 4500);
    const i = await new Promise((res) => { opts.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => res(Number(b.dataset.i)), { once: true })); });
    if (t !== token) throw new Stop();
    picked = true;
    opts.classList.remove("hes");
    opts.querySelectorAll(".opt").forEach((b) => { b.disabled = true; b.classList.add(Number(b.dataset.i) === i ? "picked" : "gone"); });
    const sc = st.querySelector(".scene");
    const seal = document.createElement("div"); seal.className = "bigseal"; seal.textContent = sealFor(node, i); sc.appendChild(seal);
    if (!reduced) { sc.classList.remove("rise"); void sc.offsetWidth; sc.classList.add("shake"); }
    // 친구가 같은 갈림길을 지났으면, 고른 뒤에 친구가 고른 쪽을 알려 준다
    const hes = $("hes"); hes.classList.add("on"); let fr = "";
    if (friend && !proxy && friend.slice(0, pre.length) === pre && friend.length > pre.length) { const fi = Number(friend.charAt(pre.length)); fr = fi === i ? "보낸 친구도 " + quo(pickShort(node, i), "을", "를") + " 골랐어요." : "보낸 친구는 " + quo(pickShort(node, fi), "을", "를") + " 골랐어요. 여기서 길이 갈렸네요."; }
    hes.textContent = fr;
    await wait(fr ? 1700 : 800, t);
    sc.classList.remove("shake"); sc.classList.add("fall");
    await wait(330, t);
    st.innerHTML = ""; st.classList.remove("dim");
    return i;
  }
  // ── 고른 직후: 그 선택 때문에 그해 통장에 새로 찍힌 줄 ──
  async function beat(t, node, i, y) {
    skip = false; auto = true; led("on");
    const b = node.beats[i], before = node.before;
    let line;
    if (node.id === "sur_transfer") line = i === 0 ? josa(CITY1, "으로", "로") + " 갑니다. 이사비 " + man(D.moveCost) + "이 먼저 빠져나갔어요." : CITY0 + "에 남습니다. 통장은 어제와 같은 줄을 찍어요.";
    else if (node.id === "car_offer") line = i === node.n - 1 ? "차는 다음으로 미뤘어요. 잔액 " + man(y.bal) + "." : "차가 왔어요. 잔액이 " + manS(before.bal) + "에서 " + manS(y.bal) + "으로 줄었어요.";
    else line = i === 0 ? "집을 샀어요. 잔액이 " + manS(before.bal) + "에서 " + manS(y.bal) + "으로 내려앉았어요." : "집은 다음으로 미뤘어요. 월세를 내며 더 모읍니다.";
    cap(line);
    for (const l of b.lines) { memo("<span>" + esc(l[1]) + "</span><b>" + (l[0] ? "+" : "−") + manS(l[2]) + "</b>", l[0] ? "in" : "out", true); await wait(420, t); }
    if (node.id === "sur_transfer") { memo(i === 0 ? "<span>월급(세전)</span><b>" + manS(before.wage) + " → " + manS(b.wage) + "</b>" : "<span>월급(세전)</span><b>" + manS(b.wage) + " 그대로</b>", i === 0 ? "in" : "", true); await wait(420, t); }
    memo(esc(b.notes[0] || node.subs[i] || ""), "", true); // 원작 엔진이 남긴 메모 그대로
    await wait(520, t);
    addYear(y, { anim: true, key: true, seal: sealFor(node, i), pick: true });
    await wait(1500, t);
  }

  // ── 통장: 첫 월급부터 65세까지 ──
  async function book(t, fast, prefix) {
    prefix = prefix || "";
    path = ""; skip = !!fast; auto = true; resetBook(); $("vEnd").innerHTML = ""; show("vBook");
    let life = lifeFor("");
    setHead({ age: D.opt.age, bal: 0, married: false, kidAges: [], facts: [] }, 0);
    if (!fast) { await wait(350, t); led("on"); setTimeout(() => { if (t === token && auto) hint(true); }, 2600); }
    memo(esc(D.born.short + "에서 태어나 " + CITY0 + "에서 첫 월급을 받았다."), "", !fast);
    if (!fast) await wait(650, t);
    for (let age = D.opt.age; age <= 65; age++) {
      const node = NODES[path];
      if (node && node.age === age && path.length < prefix.length) { // 돌아가 다시 고르기: 앞에서 고른 것은 그대로 찍고 지나간다
        const i = Number(prefix.charAt(path.length)); path += i; life = lifeFor(path);
        node.beats[i].lines.forEach((l) => memo("<span>" + esc(l[1]) + "</span><b>" + (l[0] ? "+" : "−") + manS(l[2]) + "</b>", l[0] ? "in" : "out", false));
        addYear(yearOf(life, age), { anim: false, key: true, seal: sealFor(node, i), pick: true });
        continue;
      }
      if (node && node.age === age) {
        const i = await decide(t, node, path, false);
        path += i; life = lifeFor(path);
        await beat(t, node, i, yearOf(life, age));
        setTimeout(() => { if (t === token && auto) hint(true); }, 1200);
        continue;
      }
      const y = yearOf(life, age);
      if (age % 10 === 0 && age > D.opt.age) await turn(t, age);
      for (const sc of life.scenes) if (sc.age === age && sc.img && !sc.mine && (sc.kind === "fun" || sc.kind === "sur")) await snap(t, sc);
      if (age === HOME_AGE && path.length === HOME_KEY.length && path !== HOME_KEY) await ghost(t, path, life);
      const kw = keyWait(y), c = capFor(y), slow = !kw && !!c; // 집이 있는 해는 조금 천천히
      addYear(y, { anim: true, key: kw > 0, compact: !kw && !slow });
      if (c) cap(c);
      await wait(kw || (slow ? 950 : 180), t);
    }
    await sheet(t);
  }

  // ── 65세 결산 ──
  function stampsOf(life, key) {
    const out = [];
    life.years.forEach((y) => {
      const j = key.split("").findIndex((ch, jj) => NODES[key.slice(0, jj)].age === y.age);
      if (j >= 0) out.push([sealFor(NODES[key.slice(0, j)], Number(key.charAt(j))), y.age, 1]);
      else if (y.seal) out.push([y.seal, y.age, 0]);
      if (y.facts.indexOf("exitRe") >= 0 || y.facts.indexOf("exitRest") >= 0) out.push(["정년", y.age, 0]);
      if (y.facts.indexOf("carGone") >= 0) out.push(["차 안녕", y.age, 0]);
    });
    return out;
  }
  const stampsHtml = (list, pop) => '<div class="stamps' + (pop && !reduced ? " pop" : "") + '">' + list.map((s, i) => '<span class="st' + (s[2] ? " sq" : "") + '" style="animation-delay:' + (i * 90) + 'ms" aria-label="도장: ' + esc(s[0]) + " " + s[1] + '세"><span>' + esc(s[0]) + "<small>" + s[1] + "</small></span></span>").join("") + "</div>";
  function countUp(el, to, dur, fmt) {
    if (reduced) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    (function step(now) { const k = Math.min(1, (now - t0) / dur); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    setTimeout(() => { el.textContent = fmt(to); }, dur + 80);
  }
  async function sheet(t) {
    skip = false; auto = false; hint(false); led("");
    const key = path, life = LIVES[key], f = life.fin, go = goOf(key);
    stage('<section class="fin rise" aria-label="65세 결산">' +
      '<div class="ftag">통장 마지막 장 · 65세 결산</div>' +
      '<div class="fhead"><canvas width="64" height="64" id="fFace" aria-hidden="true"></canvas><div><div class="fwho">' + ageWord(65) + "의 " + esc(D.name) + "</div>" + chipsHtml(key) + "</div></div>" +
      '<div class="fbig dot"><small>순자산</small><span id="fNet">0</span></div>' +
      '<div class="fsub">예금 ' + manS(f.bal) + " + 집 " + zero(f.home) + " − 남은 대출 " + zero(f.loan) + "</div>" +
      '<p class="fline">' + (go ? CITY1 + "에서 " : CITY0 + "에서 그대로 ") + (65 - FORK) + "년. 통장은 여기까지 왔어요.</p>" +
      '<button class="other" id="bOther"><span><b>그때, ' + (go ? "남았더라면" : "갔더라면") + "</b><small>" + (go ? "가지 않고 남은" : "남지 않고 떠난") + " 삶의 통장 펴 보기</small></span><span class=\"go\" aria-hidden=\"true\">›</span></button></section>", true);
    face($("fFace"), D.seed, 65);
    countUp($("fNet"), f.net, 1100, man);
    cap(go ? "그런데, 남았더라면요?" : "그런데, 갔더라면요?");
    $("bOther").addEventListener("click", () => { const t2 = ++token; guard(other(t2, key)); }, { once: true });
  }
  // 반대쪽 삶: 발령만 반대로, 차는 내가 고른 대로. 그 삶에만 오는 갈림길(집)은 여기서 대신 고른다.
  async function other(t, mine) {
    let o = (goOf(mine) ? "1" : "0") + mine.charAt(1);
    let proxied = false;
    if (!LIVES[o]) { const node = NODES[o]; const i = await decide(t, node, o, true); o += i; proxied = true; }
    await endPage(t, mine, o, proxied);
  }

  // ── 끝: 두 통장, 갈래 지도, 한 장 ──
  const MARK = {
    homeLoan: (y) => ["집을 샀어요(대출)", "집값 " + manS(y.hp), "내 집", 0], home: (y) => ["집을 샀어요", "집값 " + manS(y.hp), "내 집", 0],
    minus: (y) => ["통장이 마이너스가 됐어요", manS(y.bal), "", 1], limit: (y) => ["마이너스 통장 한도까지 썼어요", manS(y.bal), "", 1], zero: (y) => ["모아 둔 돈을 다 썼어요", manS(y.bal), "", 1],
    sold: (y) => ["집을 팔고 월세로 옮겼어요", "잔액 " + manS(y.bal), "", 0], loanPaid: (y) => ["집 대출을 다 갚았어요", "잔액 " + manS(y.bal), "", 0],
    carFirst: (y) => ["차가 생겼어요", y.carName, "첫 차", 0], carBuy: (y) => ["차를 바꿨어요", y.carName, "", 0], carGone: (y) => ["차와 작별했어요", "잔액 " + manS(y.bal), "", 0]
  };
  function raceSvg(p) {
    const W = 340, top = 24, bot = 150, n = p.series.length, step = 320 / n, bw = Math.max(4, step - 3);
    let z = top + (bot - top) * p.maxGo / (p.maxGo + p.maxStay); z = Math.max(top + 22, Math.min(bot - 22, z));
    const up = (z - top) / p.maxGo, dn = (bot - z) / p.maxStay, x = (i) => 10 + i * step;
    let h = '<svg viewBox="0 0 ' + W + ' 176" role="img" aria-label="해마다 두 삶의 순자산 차이">';
    p.series.forEach((s, i) => {
      const d = s[1] - s[2], hh = Math.max(1.5, d > 0 ? d * up : -d * dn);
      h += '<rect class="bar' + (d > 0 ? "" : " dn") + '" x="' + x(i).toFixed(1) + '" y="' + (d > 0 ? z - hh : z).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="1.5" fill="' + (d > 0 ? "#14305a" : "#b06a1c") + '" style="animation-delay:' + (i * 42) + 'ms"/>';
    });
    h += '<line x1="6" x2="334" y1="' + z.toFixed(1) + '" y2="' + z.toFixed(1) + '" stroke="#59627a" stroke-width="1"/>';
    p.flips.forEach((f) => {
      const i = f.age - p.series[0][0], cx = x(i) + bw / 2, dl = 300 + i * 42;
      h += '<g class="flipm" style="animation-delay:' + dl + 'ms"><line x1="' + cx.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y1="16" y2="' + z.toFixed(1) + '" stroke="#c5352b" stroke-width="1" stroke-dasharray="2 3"/><circle cx="' + cx.toFixed(1) + '" cy="' + z.toFixed(1) + '" r="3.6" fill="#c5352b"/><text class="k" x="' + cx.toFixed(1) + '" y="12" text-anchor="middle" fill="#c5352b" style="fill:#c5352b">' + f.age + "세</text></g>";
    });
    [p.series[0][0], 40, 50, 60, 65].forEach((a) => { const i = a - p.series[0][0]; h += '<text x="' + (x(i) + bw / 2).toFixed(1) + '" y="168" text-anchor="middle">' + a + "</text>"; });
    return h + "</svg>";
  }
  async function endPage(t, mine, o, proxied) {
    skip = false;
    const go = goOf(mine) ? mine : o, stay = goOf(mine) ? o : mine, p = D.pairs[go + "|" + stay], G = LIVES[go], S = LIVES[stay], v = $("vEnd");
    const carNode = NODES[mine.charAt(0)], carShort = pickShort(carNode, Number(mine.charAt(1)));
    const cell = (cls, tx, vx, seal, bad) => '<div class="pc ' + cls + '"><div class="t">' + tx + '</div><div class="v' + (bad ? " bad" : "") + '">' + vx + "</div>" + (seal ? '<div class="seal" aria-label="도장: ' + seal + '">' + seal + "</div>" : "") + "</div>";
    // 두 통장에 나란히 놓을 줄: 발령, 한쪽에만 찍힌 큰일, 퇴직금, 연금
    const fy = NODES[""], rowsDef = [[FORK, [josa(CITY1, "으로", "로") + " · 월급 " + manS(fy.beats[0].wage), "이사비 −" + manS(D.moveCost), "", 1], [CITY0 + " 그대로 · 월급 " + manS(fy.beats[1].wage), "이사비 0", "", 0]]];
    const uniq = (A, B) => A.marks.filter((m) => !B.marks.some((z) => z.k === m.k && z.age === m.age));
    const ug = uniq(G, S), us = uniq(S, G), ages = ug.concat(us).map((m) => m.age).concat(HOME_AGE ? [HOME_AGE] : []).filter((a, i, arr) => arr.indexOf(a) === i).sort((a, b) => a - b);
    const side = (life, list, age, otherMark) => {
      const m = list.find((z) => z.age === age), y = yearOf(life, age);
      if (m) return MARK[m.k](y);
      if (age === HOME_AGE && !hasHomeScene(life)) { const gi = ghostInfo(life.path, life); return ["‘집을 살까’ 고르는 날이 오지 않았어요", gi.short ? manS(gi.short) + " 모자람" : "", "", 0]; }
      if (age === HOME_AGE) return ["‘집을 살까’ 고르는 날이 왔어요", "계속 빌려 살기로", "", 0];
      return ["그해 잔액", manS(y.bal), "", 0];
    };
    ages.forEach((a) => rowsDef.push([a, side(G, ug, a, us.find((z) => z.age === a)), side(S, us, a, ug.find((z) => z.age === a))]));
    const sevLine = (life) => { const y = life.years.find((yy) => yy.facts.indexOf("exitRe") >= 0 || yy.facts.indexOf("exitRest") >= 0), l = y && y.lines.find((x) => /^퇴직금/.test(x[1])); return y && l ? [y.age, [l[1], manS(l[2]), "", 0]] : null; };
    const sg = sevLine(G), ss = sevLine(S);
    if (sg && ss && sg[0] === ss[0]) rowsDef.push([sg[0], sg[1], ss[1]]);
    rowsDef.push([65, ["내 국민연금", "월 " + manS(G.fin.nps), "연금", 0], ["내 국민연금", "월 " + manS(S.fin.nps), "연금", 0]]);
    rowsDef.sort((a, b) => a[0] - b[0]);
    const lead65 = p.d65 > 0 ? "간 삶" : "남은 삶", nFlip = p.flips.length;
    const who = (l) => (l === "go" ? "간 삶" : "남은 삶");
    const flipText = p.flips.map((f, i) => f.age + "세에 " + (i >= 2 ? "다시 " : "") + who(f.lead) + "이").join(", ");
    const raceNote = nFlip >= 2 ? "앞선 쪽이 <b>" + times(nFlip) + "</b> 바뀌었어요. " + flipText + " 앞섰어요."
      : nFlip === 1 ? "발령 난 해에는 " + who(p.first.lead) + "이 앞섰고, <b>" + p.flips[0].age + "세부터는 줄곧</b> " + who(p.flips[0].lead) + "이 앞섰어요." : "처음부터 줄곧 " + who(p.first.lead) + "이 앞섰어요.";
    const noHome65 = G.fin.home === 0 && S.fin.home === 0;
    const homeLine = noHome65 ? "이 차이에 집값은 0원이에요. 65세에는 두 삶 모두 집이 없어요." : "차이 가운데 예금이 " + man(p.dBal) + ", 집값이 " + man(p.dHome) + "이고, 대출은 " + man(p.dLoan) + " 차이 나요.";
    const headline = nFlip >= 2 ? "두 통장은 <em>" + times(nFlip) + "</em> 엇갈렸어요" : nFlip === 1 ? p.flips[0].age + "세부터 줄곧 " + who(p.flips[0].lead) + "이 앞섰어요" : "처음부터 줄곧 " + who(p.first.lead) + "이 앞섰어요";
    const MW = { homeLoan: "내 집", home: "내 집", minus: "마이너스 통장", sold: "집을 판 해", loanPaid: "대출을 다 갚은 해", limit: "마이너스 통장 한도", zero: "모은 돈을 다 쓴 해" };
    const evs = (list) => list.filter((m) => MW[m.k]).map((m) => m.age + "세 " + MW[m.k]).join(", ");
    const story = [], gG = hasHomeScene(G) ? null : ghostInfo(go, G), gS = hasHomeScene(S) ? null : ghostInfo(stay, S), hw = ageWord(HOME_AGE);
    if (evs(ug)) story.push("<b>간 삶에만</b> " + evs(ug));
    if (evs(us)) story.push("<b>남은 삶에만</b> " + evs(us));
    if (gG && gS) story.push("<b>두 삶 모두</b> " + hw + "에 ‘집을 살까’ 고르는 날은 오지 않았어요." + (gG.short && gS.short ? " 모은 돈이 간 삶은 " + manS(gG.short) + ", 남은 삶은 " + man(gS.short) + " 모자랐어요." : ""));
    else {
      if (!gG && !G.marks.some((m) => /^home/.test(m.k))) story.push("<b>간 삶에는</b> " + hw + "에 ‘집을 살까’ 고르는 날이 왔고, 계속 빌려 살기로 했어요.");
      if (gS) story.push("<b>남은 삶에는</b> ‘집을 살까’ 고르는 날이 끝내 오지 않았어요." + (gS.short ? " " + hw + "에 모은 돈이 " + man(gS.short) + " 모자랐어요." : ""));
      if (gG) story.push("<b>간 삶에는</b> ‘집을 살까’ 고르는 날이 끝내 오지 않았어요." + (gG.short ? " " + hw + "에 모은 돈이 " + man(gG.short) + " 모자랐어요." : ""));
    }
    const anyHome = hasHomeScene(G) || hasHomeScene(S);
    const head = (k, life) => '<div class="ph"><canvas width="64" height="64" data-face="1" aria-hidden="true"></canvas><div><b>' + (goOf(k) ? "간 삶" : "남은 삶") + "</b><small>" + cityOf(k, 99) + " · 65세</small>" + (k === mine ? '<span class="mine">내가 산 삶</span>' : "") + "</div></div>";
    // 통장 밖에서 달라진 날(돈이 안 움직이는 소소한 하루·돌발 가운데 한쪽 삶에만 있던 것)
    const dayList = (list) => list.length ? list.map((d) => '<div class="day">' + (d.img ? '<img src="img/' + esc(d.img) + '.jpg" width="46" height="46" alt="">' : "<i>" + d.age + "</i>") + "<div>" + esc(d.title) + "<small>" + d.age + "세</small></div></div>").join("") : '<p class="none">없었어요</p>';
    const days = p.onlyGo.length || p.onlyStay.length ? '<section class="sec" id="sDays"><h3>한쪽 삶에만 있던 날</h3><p class="lead">같은 사람인데, 한쪽 통장에만 찍힌 날이 있어요.</p><div class="panel days"><div><h4>간 삶에만</h4>' + dayList(p.onlyGo) + "</div><div><h4>남은 삶에만</h4>" + dayList(p.onlyStay) + "</div></div></section>" : "";
    // 갈래 지도
    const maxNet = Math.max.apply(null, KEYS.map((k) => LIVES[k].fin.net)), topKey = KEYS.find((k) => LIVES[k].fin.net === maxNet);
    const leafEvent = (k) => { const L = LIVES[k], out = [], f = (kk) => L.marks.find((m) => m.k === kk), cf = f("carFirst"), cg = f("carGone"), h = f("homeLoan") || f("home"), hs = L.scenes.find((x) => x.id === "home");
      if (cf) out.push(cg ? "차와 " + (cg.age - cf.age) + "년" : cf.age + "세부터 차");
      if (h) out.push(h.age + "세 내 집"); if (f("minus")) out.push(f("minus").age + "세 마이너스 통장"); if (f("sold")) out.push(f("sold").age + "세 집을 팖");
      if (hs && !h) out.push(hs.age + "세 집은 빌려 살기로"); if (!hs) out.push("‘집을 살까’는 오지 않음");
      return out.join(" · "); };
    const leaf = (k) => { const L = LIVES[k], tags = '<span class="ev">' + nbq(esc(leafEvent(k))) + "</span>";
      return '<div class="leaf' + (k === mine ? " me" : "") + '" data-k="' + k + '"><i class="bar" data-w="' + (L.fin.net / maxNet * 100).toFixed(1) + '"></i><div class="p">' + (k === mine ? '<span class="who">나</span>' : "") + (k === o ? '<span class="who o">반대쪽</span>' : "") + (k === friend ? '<span class="who f">친구</span>' : "") + esc(chipsOf(k).slice(1).join(" → ")) + tags + '</div><div class="n">' + manS(L.fin.net) + "</div></div>"; };
    const topL = LIVES[topKey], topPlain = !topL.years.some((y) => y.car || y.home);
    const mapNote = (HOME_KEY ? "‘집을 살까’ 고르는 날은 ‘" + esc(chipsOf(HOME_KEY).join(" → ")) + "’ 갈래에만 왔어요.<br>" : "") +
      "돈으로만 보면 ‘" + esc(chipsOf(topKey).join(" → ")) + "’ 갈래가 가장 많이 남겼어요" + (topPlain ? "(차도 집도 사지 않은 삶)" : "") + ". 그게 가장 좋은 삶인지는 통장이 말해 주지 않아요.<br><span class=\"as\">집값은 오르내리지 않는다고 본 계산이에요. 실제 집값에 따라 집을 산 갈래의 숫자는 달라져요.</span>";
    // 한 장
    const M = LIVES[mine], st = stampsOf(M, mine), pics = M.scenes.filter((s) => s.img && !s.mine && (s.kind === "fun" || s.kind === "sur")).slice(0, 4);
    const PASS = ["carFirst", "homeLoan", "home", "minus", "sold", "loanPaid", "carGone"];
    const passed = M.years.filter((y) => y.facts.some((f) => PASS.indexOf(f) >= 0)).map((y) => [y.age, y.say]);
    if (!hasHomeScene(M) && HOME_AGE) { passed.push([HOME_AGE, "‘집을 살까’ 고르는 날은 오지 않았다."]); passed.sort((a, b) => a[0] - b[0]); }
    const one = '<div class="onecard" id="oneCard"><div class="ck">통장 일대기 · 한 사람의 한 장</div><h4>' + esc(D.name) + "<small>가상의 인물</small></h4>" +
      '<div class="where">' + esc(D.born.short) + "에서 태어나 " + CITY0 + "에서 첫 월급" + (goOf(mine) ? " · " + ageWord(FORK) + "에 " + josa(CITY1, "으로", "로") : " · " + CITY0 + "에 남음") + "</div>" +
      '<div class="ages">' + [D.opt.age, FORK, 50, 65].map((a) => '<figure><canvas width="64" height="64" data-age="' + a + '" aria-hidden="true"></canvas>' + a + "세</figure>").join("") + "</div>" +
      '<div class="lbl">고른 것</div>' + chipsHtml(mine) + '<div class="lbl">찍힌 도장</div>' + stampsHtml(st, false) +
      (passed.length ? '<div class="lbl">지나온 해</div><ul class="passed">' + passed.map((x) => "<li><i>" + x[0] + "</i>" + esc(x[1]) + "</li>").join("") + "</ul>" : "") +
      (pics.length ? '<div class="lbl">겪은 날</div><div class="thumbs">' + pics.map((s) => '<figure><img src="img/' + esc(s.img) + '.jpg" width="80" height="80" alt="">' + esc(s.title) + "</figure>").join("") + "</div>" : "") +
      '<div class="cnum"><span>65세 순자산</span><b>' + man(M.fin.net) + '</b></div><div class="cfine">가상의 인물 · 이야기를 위해 고른 한 사람 · 예측이 아니에요</div></div>';
    // 차와 함께한 해(차를 산 갈래에만): 원작 문장과 통장 줄 합계 그대로
    const cr = M.car;
    const carSec = cr ? '<section class="sec" id="sCar"><h3>' + esc(quo(D.nick, "과", "와")) + " 함께한 " + cr.years + '년</h3><p class="lead">차를 산 통장에만 찍힌 날들이에요.</p><div class="panel carp">' +
      cr.notes.filter((n) => n.age === cr.from).map((n) => '<p class="cn"><i>' + n.age + "</i>" + esc(n.say) + "</p>").join("") +
      cr.scenes.map((sc) => '<figure class="cs">' + (sc.img ? '<img src="img/' + esc(sc.img) + '.jpg" width="96" height="96" alt="' + esc(sc.title) + ' 그림">' : "") + "<figcaption><b>" + sc.age + "세 · " + esc(sc.title) + "</b>" + esc(sc.text) + "</figcaption></figure>").join("") +
      cr.notes.filter((n) => n.age !== cr.from).map((n) => '<p class="cn"><i>' + n.age + "</i>" + esc(n.say) + (n.note ? "<small>" + esc(n.note) + "</small>" : "") + "</p>").join("") +
      '<dl class="cm"><dt>차값</dt><dd>' + man(cr.price) + "</dd><dt>보험·기름·수리 " + cr.upkeepN + "년</dt><dd>" + man(cr.upkeep) + "</dd>" + (cr.fix ? "<dt>수입차 수리비</dt><dd>" + man(cr.fix) + "</dd>" : "") + (cr.sold ? "<dt>차를 판 돈</dt><dd>+" + man(cr.sold) + "</dd>" : "") +
      '<dt class="tot">차에 나간 돈</dt><dd class="tot">' + man(cr.out) + '</dd></dl><p class="as">통장 줄을 그대로 더한 값이에요. 차값과 유지비는 통계가 아니라 가정이에요.</p></div></section>' : "";
    // ‘오지 않은 날’ 그 뒤(집 장면이 오지 않은 갈래에만): 엔진이 해마다 따진 모자란 돈
    const af = M.after;
    let afterSec = "";
    if (af && af.list.length) {
      const mx = Math.max.apply(null, af.list.map((c) => Math.abs(c.short)));
      const bars = af.list.map((c) => '<div class="ab' + (c.short <= 0 ? " ok" : "") + '"><span>' + (c.short <= 0 ? "닿음" : "") + '</span><i style="height:' + Math.max(4, Math.round(Math.abs(c.short) / mx * 70)) + 'px"></i><em>' + c.age + "</em></div>").join("");
      const l1 = ageWord(af.list[0].age) + "에는 " + man(af.list[0].short) + "이 모자랐어요.";
      const l2 = af.closest && af.closest.age !== af.list[0].age ? " 가장 가까웠던 해는 " + af.closest.age + "세, " + man(af.closest.short) + "이 모자랐어요." : "";
      const l3 = af.reach ? "<br><b>" + af.reach.age + "세에는 모은 돈이 닿았어요.</b> 그런데 한 해 갚을 돈이 세후 소득의 40%를 넘어, 그해에도 이 날은 오지 않았어요." + (af.reachN > 1 ? " 그 뒤로 " + times(af.reachN - 1) + " 더 따졌지만 같았어요." : "") : "<br>엔진이 마지막으로 따진 " + af.lastAge + "세까지, 모은 돈은 한 번도 닿지 않았어요.";
      afterSec = '<section class="sec" id="sAfter"><details class="fold"><summary><b>‘오지 않은 날’ 그 뒤</b><span>' + (af.reach ? af.reach.age + "세에 모은 돈은 닿았지만, 그날은 오지 않았어요" : af.lastAge + "세까지 한 번도 닿지 않았어요") + '</span></summary><p class="lead">‘집을 살까’에 닿으려면 모자랐던 돈이에요. 해마다 다시 따졌어요.</p><div class="panel"><div class="abars">' + bars + '</div><p class="note">' + l1 + l2 + l3 + '</p><p class="as">모은 돈이 집값의 ' + D.stat.down * 100 + "%에 닿고, 한 해 갚을 돈이 세후 소득의 40%를 넘지 않아야 이 날이 와요. 한 번 닿은 뒤로는 세 해마다 다시 따져요(본편의 규칙). 주황 막대는 모자란 돈, 남색 막대는 닿고 남은 돈이에요.</p></div></details></section>";
    }
    // 하지 않은 선택: 자료에 있는 이웃 갈래에서 읽은 사실 한 줄 + 그 갈림길 바로 앞으로 돌아가는 단추
    const cNode = NODES[mine.charAt(0)], noCarKey = mine.charAt(0) + (cNode.n - 1), boughtCar = Number(mine.charAt(1)) !== cNode.n - 1, hw2 = ageWord(HOME_AGE);
    let whatIf = "";
    if (boughtCar) {
      const sib = lifeFor(noCarKey);
      if (hasHomeScene(sib)) whatIf = ageWord(cNode.age) + "에 차를 사지 않았다면, " + hw2 + "에 ‘집을 살까’ 고르는 날이 왔어요.";
      else { const a = ghostInfo(mine, M), b = ghostInfo(noCarKey, sib); if (a.short && b.short) whatIf = ageWord(cNode.age) + "에 차를 사지 않았다면, " + hw2 + "에 모자란 돈은 " + manS(a.short) + "이 아니라 " + man(b.short) + "이었어요."; }
    } else if (!hasHomeScene(M)) {
      if (hasHomeScene(lifeFor((goOf(mine) ? "1" : "0") + mine.charAt(1)))) whatIf = ageWord(FORK) + "에 발령을 갔다면, " + hw2 + "에 ‘집을 살까’ 고르는 날이 왔어요.";
    } else if (KEYS.filter((k) => k.charAt(0) === mine.charAt(0) && k.length === 2).every((k) => !hasHomeScene(LIVES[k]))) whatIf = ageWord(cNode.age) + "에 차를 샀다면, " + hw2 + "의 ‘집을 살까’는 오지 않았어요.";
    const reName = (nd) => (nd.id === "sur_transfer" ? "발령" : nd.id === "car_offer" ? "차" : "집");
    const keyP = hasHomeScene(M) ? null : boughtCar ? mine.charAt(0) : ""; // ‘집을 살까’가 오지 않은 갈래: 그 일과 이어진 갈림길(차를 샀으면 차, 아니면 발령)
    const rews = mine.split("").map((ch, j) => { const nd = NODES[mine.slice(0, j)], pp = mine.slice(0, j); return '<button class="btn line rew' + (pp === keyP ? " key" : "") + '"' + (j === 0 ? ' id="bAgain"' : "") + ' data-p="' + pp + '">' + ageWord(nd.age) + " · " + reName(nd) + "<small>여기서 다시 고르기</small></button>"; }).join("");
    const reSec = '<section class="sec" id="sRe"><h3>하지 않은 선택</h3>' + (whatIf ? '<p class="whatif">' + nbq(whatIf) + "</p>" : "") + '<p class="lead">갈림길 바로 앞으로 돌아가 다시 고를 수 있어요. 그 앞은 고른 대로 둬요.</p><div class="rews n' + mine.length + '">' + rews + "</div></section>";
    // ①에 남기는 차 한 줄(차를 산 갈래): 그 갈래에 실제로 나온 날만
    if (cr) story.splice(story.length ? story.length - (gG || gS ? 1 : 0) : 0, 0, "<b>내 통장에는</b> " + esc(quo(D.nick, "과", "와")) + " 함께한 " + cr.years + "년이 있어요. " + cr.scenes.map((sc) => sc.age + "세 " + esc(sc.title)).concat(cr.to ? [cr.to + "세 작별"] : []).join(", ") + ".");
    // 다시 고른 판에서만: 직전 통장과 지금 통장의 차이 한 줄. 이미 계산된 갈래 값(자료의 diffs)만 읽는다
    let reBox = "";
    if (replayFrom && LIVES[replayFrom]) {
      const pk = replayFrom, P = LIVES[pk];
      if (pk === mine) reBox = '<div class="rebox" id="vre"><div class="k">다시 고른 통장</div><p class="rn">직전과 같은 것을 골랐어요. 통장도 같아요.</p></div>';
      else {
        const dd = D.diffs[mine + "|" + pk], pu = uniq(P, M), cu = uniq(M, P), hp = hasHomeScene(P), hc = hasHomeScene(M);
        let evt = "";
        if (hp !== hc) evt = "‘집을 살까’ 고르는 날은 " + (hc ? "지금" : "직전") + " 통장에만 왔어요.";
        else if (evs(pu) || evs(cu)) evt = [evs(pu) ? "직전 통장에만 " + evs(pu) + "." : "", evs(cu) ? "지금 통장에만 " + evs(cu) + "." : ""].filter(Boolean).join(" ");
        else if (!hp) { const a = ghostInfo(pk, P), b = ghostInfo(mine, M); if (a.short && b.short && a.short !== b.short) evt = hw + "에 ‘집을 살까’까지 모자란 돈은 직전 " + manS(a.short) + ", 지금 " + man(b.short) + "이었어요."; }
        reBox = '<div class="rebox" id="vre"><div class="k">다시 고른 통장 · 직전 통장과 견주면</div>' +
          '<p class="rp"><span>직전</span>' + esc(chipsOf(pk).join(" → ")) + "<br><span>지금</span><b>" + esc(chipsOf(mine).join(" → ")) + "</b></p>" +
          '<p class="rn">65세 순자산은 지금 통장이 ' + (dd === 0 ? "직전과 같아요." : '<b id="vreN">' + man(Math.abs(dd)) + "</b> " + (dd > 0 ? "더 많아요." : "더 적어요.")) + "</p>" +
          (evt ? '<p class="re">' + nbq(evt) + "</p>" : "") +
          (P.homeYears || M.homeYears ? '<p class="as">집값은 오르내리지 않는다고 본 계산이에요. 실제 집값에 따라 이 차이는 달라져요.</p>' : "") + "</div>";
      }
    }
    // 본편에서는 직접 고르는 것: 이 삶에서 정해 둔 대로 넘긴 장면(선택지가 둘 이상이던 것)
    const pre = [], mineT = M.scenes.filter((sc) => sc.mine).map((sc) => sc.title); M.scenes.forEach((sc) => { if (sc.mine || sc.labels.length < 2) return; const tt = sc.title + (mineT.indexOf(sc.title) >= 0 ? " (" + sc.age + "세에 또)" : ""), f = pre.find((x) => x.title === tt && x.pick === sc.labels[sc.pick]); if (f) f.n++; else pre.push({ title: tt, pick: sc.labels[sc.pick], n: 1, age: sc.age }); });
    const preBox = '<div class="prebox"><h4>본편에서는 이것도 직접 골라요</h4><p>이 판에서는 아래 장면을 정해 둔 대로 넘겼어요. 시작 나이·직장·사는 곳도 본편에서는 내 조건으로 정해요.</p><ul>' + pre.map((x) => "<li><b>" + esc(x.title) + (x.n > 1 ? " " + x.n + "번" : "") + "</b><span>‘" + esc(x.pick) + "’로 둠</span></li>").join("") + "</ul></div>";
    const friendBox = friend ? '<div class="friendbox">보낸 친구의 길: <b>' + esc(chipsOf(friend).join(" → ")) + "</b> · 65세 " + man(LIVES[friend].fin.net) + "<br>나의 길: <b>" + esc(chipsOf(mine).join(" → ")) + "</b> · 65세 " + man(M.fin.net) + "<br>" + (friend === mine ? "같은 길을 걸었어요." : "서로 다른 통장을 들게 됐네요.") + "</div>" : "";
    const S0 = D.stat;
    const foldGist = nFlip === 1 ? p.flips[0].age + "세부터 줄곧 " + who(p.flips[0].lead) : "처음부터 줄곧 " + who(p.first.lead);
    const raceBody = '<p class="lead">해마다 두 삶의 순자산을 견준 차이예요.</p><div class="panel race"><div class="legend"><span class="g">▲ 간 삶이 앞선 해 · 가장 클 때 ' + manS(p.maxGo) + '</span></div>' + raceSvg(p) + '<div class="legend"><span class="s">▼ 남은 삶이 앞선 해 · 가장 클 때 ' + manS(p.maxStay) + '</span></div><p class="note">' + raceNote + "</p></div>";
    // 엇갈린 짝은 그림을 펴 두고, 줄곧 한쪽이 앞선 짝은 접어 둔다
    const raceSec = '<section class="sec" id="sRace">' + (nFlip >= 2 ? "<h3>누가 앞섰나</h3>" + raceBody : '<details class="fold"><summary><b>누가 앞섰나</b><span>' + foldGist + "</span></summary>" + raceBody + "</details>") + "</section>";
    const nineW = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"][KEYS.length];
    v.innerHTML = '<div class="twoh"><div class="k">한 사람 · 두 통장</div><h2>' + ageWord(FORK) + "의 선택에서 갈라진 두 삶</h2><p>결혼도, 아이도, 정년도 같은 해에 찍혔어요. " + (Number(mine.charAt(1)) === carNode.n - 1 ? "차는 두 삶 모두 사지 않았어요." : "차는 두 삶 모두 " + esc(quo(carShort, "으로", "로")) + " 같게 두었어요.") + (proxied ? " 간 삶의 " + ageWord(NODES[o.slice(0, 2)].age) + "은 방금 고른 대로예요." : "") + "</p></div>" +
      // ① 핵심 결산과 달라진 사건
      '<section class="sec" id="sTop">' + reBox +
      '<div class="verdict" aria-live="polite"><div class="vh" id="v1">' + headline + "</div>" +
      '<div class="vnum" id="vn"><span>65세, 두 통장의 차이</span><b class="dot" id="v2">0</b><span id="v3" class="blk">' + lead65 + "이 더 많아요.</span></div>" +
      '<div class="l2b" id="v3b">' + homeLine + "</div>" +
      '<ul class="vstory" id="v5">' + story.map((x) => "<li>" + x + "</li>").join("") + "</ul></div></section>" +
      // ② 다시 고르기
      reSec +
      // ③ 두 통장 비교
      '<section class="sec" id="sTwo"><h3>두 통장을 나란히</h3><div class="spread" aria-label="두 통장 나란히"><div class="grid3" id="g3">' + head(go, G) + '<div class="ph mid"></div>' + head(stay, S) + "</div></div>" +
      '<p class="gapline" id="gapl">두 삶이 가장 크게 벌어진 때는 <b>' + p.maxGap.age + "세</b>, " + who(p.maxGap.lead) + "이 " + man(p.maxGap.d) + " 앞섰어요.</p>" +
      '<div class="verdict tail"><div class="l3" id="v4">어느 쪽이 나은 삶인지는<br>통장에 찍히지 않아요.</div></div>' +
      (anyHome ? '<p class="assume">집값은 오르내리지 않는다고 보고 계산했어요(모두 2026년 가치). 실제 집값이 올랐다면 결과는 달라져요.</p>' : "") + friendBox + "</section>" +
      // ④ 상세 기록
      '<div class="more sec" id="sMore">자세한 기록</div>' +
      carSec + afterSec + days + raceSec +
      '<section class="sec" id="sOne"><h3>이 삶의 한 장</h3><p class="lead">숫자보다 먼저 남는 것들이에요.</p>' + one + "</section>" +
      // ⑤ 아홉 갈래 지도: 기본으로 접어 둔다(가장 많이 남긴 갈래 문장도 안에)
      '<section class="sec" id="sMap"><details class="fold big" id="dMap"><summary><b>' + nineW + " 갈래 전부 보기</b><span>내가 걷지 않은 " + ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"][KEYS.length - 1] + ' 통장은 65세에 어떻게 됐을까요</span></summary><p class="lead">고른 것만 다른 같은 사람이에요. 숫자는 돈으로만 본 65세 순자산이고, 등수가 아니에요.</p><div class="panel"><div class="map"><div class="grp">' + ageWord(FORK) + "에 간다 · " + CITY1 + "</div>" + KEYS.filter(goOf).map(leaf).join("") + '<div class="grp">' + ageWord(FORK) + "에 안 간다 · " + CITY0 + "</div>" + KEYS.filter((k) => !goOf(k)).map(leaf).join("") + '</div><p class="mapnote">' + mapNote + "</p></div></details></section>" +
      '<section class="sec ends" id="ends">' +
      '<a class="btn" id="bMain" href="' + esc(C.MAIN_URL || "#") + '">내 삶을 처음부터 살아 보기<small>통장 일대기 본편 · 내 조건으로, 고르는 장면 열두 번쯤</small></a>' +
      preBox +
      '<button class="btn line wide" id="bShare">친구에게 이 갈림길 보내기</button>' +
      '<p class="toast" id="toast" role="status"></p>' +
      '<details class="how"><summary>이 숫자는 어떻게 나왔나요</summary><ul>' +
      "<li><b>가상의 인물</b>이에요(씨앗 " + D.seed + "). 본편 「통장 일대기」의 계산 엔진으로 아홉 갈래를 미리 계산해 두었고, 화면은 그 값을 읽기만 해요.</li>" +
      "<li><b>이야기를 위해 고른 사람</b>이에요. 중소기업·27세 첫 월급으로 세 권역에서 씨앗 " + S0.seeds.toLocaleString("ko-KR") + "개씩, 삶 " + S0.scanned.toLocaleString("ko-KR") + "개를 돌려, 33~37세에 발령이 나오고 실직이나 이른 큰 병 없이 80세 넘게 사는 " + S0.all + "명(수도권 " + S0.n + "명)을 후보로 봤어요. 수도권 " + S0.n + "명 가운데 순자산이 앞선 쪽이 두 번 이상 바뀐 사람은 " + S0.flip2 + "명(" + S0.flip2pct + "%), 세 번 이상 바뀐 사람은 " + S0.flip3 + "명이에요(집은 사고 차는 안 산다고 두고 센 값). 이 사람도 그렇게 엇갈리는 것은 아홉 갈래 가운데 한 갈래에서뿐이에요.</li>" +
      "<li><b>흔한 결과도, 예측도 아니에요.</b> 같은 후보 " + S0.n + "명 가운데 65세에 남은 삶이 앞선 사람은 " + S0.stayWin + "명이었어요. 이 사람의 65세 순자산(남은 삶 기준)은 후보 가운데 낮은 쪽에서 " + S0.rank + "번째예요.</li>" +
      "<li>여기서 고르지 않은 장면은 정해 둔 대로 두었어요: 첫 월급은 평균만큼 쓴다, 이직 제안은 남는다, 결혼한다, 아이를 원한다, 정년 뒤 다시 일한다, 두 번째 차 제안은 안 산다. 본편에서는 이것도 직접 골라요.</li>" +
      "<li><b>발령과 차는 통계가 아니라 가정</b>이에요. 이사비 " + man(D.moveCost) + ", 월급 " + D.moveRaise * 100 + "% 인상, 차값과 유지비는 우리가 정한 값이고, 같은 권역(수도권) 안의 다른 시로 옮긴다고 봤어요.</li>" +
      "<li>‘집을 살까’ 고르는 날은 모은 돈이 집값의 " + S0.down * 100 + "%에 닿고, 한 해 갚을 돈이 세후 소득의 40%를 넘지 않을 때만 와요(본편의 가정).</li>" +
      "<li>집값은 권역 평균 ‘소득 대비 집값 배수’로 계산하고, <b>오르내리지 않는다</b>고 봐요. 팔 때는 산 값에서 남은 대출을 뺀 돈이 들어와요. 마이너스 통장이 한도(" + man(D.minusLimit) + ")를 넘으면 집을 판다고 본 것도 가정이에요.</li>" +
      "<li>순자산은 예금 + 집값 − 남은 대출이에요. ‘앞섰다’는 그해 순자산을 견준 것이고, 이사비를 되찾은 해를 따로 계산한 것은 아니에요.</li>" +
      "<li>차이는 원 단위로 계산한 뒤 반올림했어요. 화면의 반올림한 숫자끼리 빼면 1만 원쯤 달라 보일 수 있어요.</li>" +
      "<li>돈은 모두 2026년 가치예요. 금융·세금·부동산 상담이 아니에요.</li></ul></details>" +
      '<p class="tiny"><a id="bFull" href="' + esc((C.MAIN_URL || "") + M.hash) + '">' + esc(D.name) + "의 이 통장을 본편에서 100세까지 넘겨 보기 ›</a><br>통장 일대기 · 체험판" + (countOn ? "<br>방문 수만 개인을 알 수 없게 세요(GoatCounter, 쿠키 없음)" : "") + "</p></section>";
    stage("", false); show("vEnd");
    v.classList.remove("rush");
    v.querySelectorAll("canvas[data-face]").forEach((cv) => face(cv, D.seed, 65));
    v.querySelectorAll("canvas[data-age]").forEach((cv) => face(cv, D.seed, Number(cv.dataset.age)));
    v.querySelectorAll(".rew").forEach((b) => b.addEventListener("click", () => { replayFrom = mine; const t2 = ++token; guard(book(t2, true, b.dataset.p)); }));
    $("bShare").addEventListener("click", () => share(mine));
    $("bMain").addEventListener("click", () => count("main", "본편 이동(큰 단추)"));
    $("bFull").addEventListener("click", () => count("mainfull", "본편 이동(이 통장 끝까지 보기)"));
    const setBars = () => v.querySelectorAll(".leaf .bar").forEach((b) => { b.style.width = b.dataset.w + "%"; });
    $("dMap").addEventListener("toggle", () => { if ($("dMap").open) setTimeout(setBars, 60); });
    const g3 = $("g3"), on = (id) => { const el = $(id); if (el) el.classList.add("on"); };
    // 손님이 화면을 내리거나 건드리면 남은 연출을 건너뛰고 바로 다 보여 준다(빨리 내렸을 때 빈 종이처럼 보이지 않게)
    let hurry = false, cut = null;
    const ac = new AbortController(), rushNow = () => { if (hurry || t !== token) return; hurry = true; v.classList.add("rush"); if (cut) cut(); };
    ["wheel", "touchstart", "touchmove", "keydown"].forEach((e) => window.addEventListener(e, rushNow, { passive: true, signal: ac.signal }));
    window.addEventListener("scroll", () => { if (window.scrollY > 24) rushNow(); }, { passive: true, signal: ac.signal });
    const pause = async (ms) => { if (t !== token) throw new Stop(); if (!hurry) await new Promise((r) => { const id = setTimeout(done, ms); function done() { clearTimeout(id); cut = null; r(); } cut = done; }); if (t !== token) throw new Stop(); };
    try {
      await pause(400);
      on("sTop"); $("v1").classList.add("on");
      await pause(900);
      $("vn").classList.add("on"); $("v2").classList.add("on"); $("v3b").classList.add("on");
      if (hurry) $("v2").textContent = man(Math.abs(p.d65)); else countUp($("v2"), Math.abs(p.d65), 700, man);
      count("two", "두 삶의 결산");
      await pause(1000);
      $("v5").classList.add("on");
      await pause(1000 + story.length * 450);
      on("sRe");
      await pause(1500);
      on("sTwo");
      for (const r of rowsDef) {
        const anim = reduced || hurry ? "" : " type";
        g3.insertAdjacentHTML("beforeend", cell(anim, r[1][0], r[1][1], r[1][2], r[1][3]) + '<div class="pa">' + r[0] + "</div>" + cell(anim, r[2][0], r[2][1], r[2][2], r[2][3]));
        if (!reduced && !hurry) g3.querySelectorAll(".seal:not(.done)").forEach((s) => { s.classList.add("pop", "done"); s.style.animationDelay = ".35s"; });
        await pause(700);
      }
      const yrs = (n) => (n ? n + "년" : "없음");
      g3.insertAdjacentHTML("beforeend", cell("", "통장이 마이너스였던 해", yrs(G.minusYears), "", 0) + '<div class="pa">·</div>' + cell("", "통장이 마이너스였던 해", yrs(S.minusYears), "", 0) +
        cell("", "내 집이 있던 해", yrs(G.homeYears), "", 0) + '<div class="pa">·</div>' + cell("", "내 집이 있던 해", yrs(S.homeYears), "", 0));
      await pause(500);
      g3.insertAdjacentHTML("beforeend", '<div class="pc sumc"><div class="t">65세 순자산</div><div class="v">' + manS(G.fin.net) + '</div><div class="thick" id="thG"></div></div><div class="pa" style="border-bottom:0"></div><div class="pc sumc"><div class="t">65세 순자산</div><div class="v">' + manS(S.fin.net) + '</div><div class="thick" id="thS"></div></div>');
      await pause(120);
      const mx = Math.max(G.fin.net, S.fin.net); $("thG").style.width = (G.fin.net / mx * 100).toFixed(1) + "%"; $("thS").style.width = (S.fin.net / mx * 100).toFixed(1) + "%";
      await pause(900);
      $("gapl").classList.add("on");
      await pause(700);
      $("v4").classList.add("on");
      await pause(1000);
      on("sMore"); on("sCar"); on("sAfter"); on("sDays"); on("sRace");
      await pause(400);
      on("sOne"); on("sMap"); on("ends");
    } finally { ac.abort(); }
  }

  // ── 공유: 주소에는 '친구가 보냄' 표시(?from=friend, 하얀안개 공통)와 내가 걸은 길 두세 글자(# 뒤)만 담는다. 받은 사람에게는 고른 뒤에 알려 준다 ──
  function shareUrl(key) {
    const base = C.DEMO_URL || (/^https?:/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, "") : "");
    return base ? base + "?from=friend#f=" + key : "";
  }
  function share(key) {
    const url = shareUrl(key), toast = $("toast");
    if (!url) { toast.textContent = "아직 공개 주소가 없어요. 주소가 생기면 보낼 수 있어요."; return; }
    const data = { title: "그때, 갔더라면 — 통장 일대기 체험판", text: ageWord(FORK) + ", 발령이 났어요. 고른 것에 따라 다음 갈림길이 달라져요. 당신이라면요? (1분 체험판)", url: url };
    const copied = () => { toast.textContent = "주소를 복사했어요. 친구에게 붙여 넣어 주세요."; };
    const manual = () => { toast.innerHTML = '아래 주소를 길게 눌러 복사해 주세요.<input class="sharebox" readonly value="' + esc(url) + '" aria-label="공유 주소">'; const i = toast.querySelector("input"); i.focus(); i.select(); };
    if (navigator.share) { navigator.share(data).catch((e) => { if (e && e.name === "AbortError") return; copy(url, copied, manual); }); return; }
    copy(url, copied, manual);
  }
  function copy(text, ok, fail) { try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(ok, fail); return; } } catch (e) {} fail(); }

  // ── 시작 ──
  const y0 = yearOf(lifeFor(""), FORK - 1), kidsN = y0.kidAges.length;
  face($("cvFace"), D.seed, FORK); $("cvName").textContent = "예금주 " + D.name;
  $("cvWho").textContent = "가상의 인물 · " + ageWord(FORK) + ", " + CITY0 + (y0.married ? " · 배우자" + (kidsN ? "와 아이 " + ["", "하나", "둘", "셋"][kidsN] : "") : "");
  if (friend) $("arrived").classList.remove("hide");
  $("bStart").addEventListener("click", async () => {
    const t = ++token; $("bStart").disabled = true; count("start", "체험 시작"); replayFrom = null;
    if (!reduced) { $("cover").classList.add("open"); await sleep(620); }
    $("cover").classList.remove("open"); $("bStart").disabled = false;
    guard(book(t, false));
  });
  $("paper").addEventListener("click", () => { if (auto) { skip = true; hint(false); } });
  $("stage").addEventListener("click", (e) => { if (tapDone && !e.target.closest("button")) tapDone(); });
})();
