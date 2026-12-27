// 통장 일대기 60초 체험판 — 픽셀 초상화.
// 원작 site\card.js의 portrait(28~75행)와 site\engine.js의 rng(38~46행)를 그대로 복사한 것이다(내용은 고치지 않음).
(function (root) {
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const TJ = { rng: rng };
  function portrait(c, x, y, size, seed, age) {
    const r = TJ.rng((seed ^ 0x51ed270b) >>> 0);
    const v = []; for (let i = 0; i < 10; i++) v.push(r());
    const px = size / 16;
    const band = age < 20 ? -1 : age < 40 ? 0 : age < 58 ? 1 : age < 76 ? 2 : 3;
    const skin = ["#f1c9a5", "#e8b98f", "#d9a57a"][Math.floor(v[0] * 3)];
    const shade = "#c98f66";
    const style = Math.floor(v[1] * 4);          // 0 짧은 머리, 1 단발, 2 긴 머리, 3 올림머리
    const glassesFrom = 20 + Math.floor(v[2] * 75); // 이 나이부터 안경을 쓴다(늦게 쓰거나 끝내 안 쓰는 사람도 있다)
    const glasses = age >= glassesFrom;
    const cloth = ["#173b63", "#5f8f78", "#8a5a3c", "#3d5a80", "#a36b4f"][Math.floor(v[3] * 5)];
    const dark = ["#2b2320", "#3b2a20", "#1f1f24"][Math.floor(v[4] * 3)];
    const grayAt = 44 + Math.floor(v[5] * 16);   // 흰머리가 섞이기 시작하는 나이
    const hair = age < grayAt ? dark : age < grayAt + 14 ? "#6a645e" : age < grayAt + 26 ? "#b9b6b0" : "#e4e1da";
    const thin = band >= 2 && style === 0 && v[6] < 0.45; // 숱이 줄어든 머리
    const P = (cx, cy, col, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x + cx * px), Math.round(y + cy * px), Math.ceil((w || 1) * px), Math.ceil((h || 1) * px)); };
    P(0, 0, "#dfeadf", 16, 16);
    // 옷과 목
    P(3, 13, cloth, 10, 3); P(2, 14, cloth, 12, 2); P(7, 12, skin, 2, 2); P(7, 13, shade, 2, 1);
    c.globalAlpha = 0.28; P(2, 15, "#000", 12, 1); P(3, 13, "#fff", 2, 1); P(11, 13, "#fff", 2, 1); c.globalAlpha = 0.5; P(6, 13, "#fff", 1, 1); P(9, 13, "#fff", 1, 1); c.globalAlpha = 1;
    // 얼굴과 귀
    P(5, 4, skin, 6, 8); P(4, 5, skin, 8, 6); P(6, 12, skin, 4, 1);
    P(3, 7, skin, 1, 2); P(12, 7, skin, 1, 2);
    // 머리
    const baby = age < 3;
    if (baby) { P(7, 3, hair, 2, 1); P(8, 2, hair, 1, 1); }
    else if (!thin) { P(5, 2, hair, 6, 1); P(4, 3, hair, 8, 2); P(4, 5, hair, 1, 1); P(11, 5, hair, 1, 1); } else { P(4, 4, hair, 1, 3); P(11, 4, hair, 1, 3); P(5, 3, hair, 1, 1); P(10, 3, hair, 1, 1); }
    if (!baby) {
    if (style === 1) { P(3, 4, hair, 1, 6); P(12, 4, hair, 1, 6); P(4, 5, hair, 1, 3); P(11, 5, hair, 1, 3); }
    if (style === 2) { P(3, 4, hair, 1, 9); P(12, 4, hair, 1, 9); P(2, 6, hair, 1, 7); P(13, 6, hair, 1, 7); P(4, 5, hair, 1, 2); P(11, 5, hair, 1, 2); }
    if (style === 3) { P(7, 0, hair, 2, 2); P(6, 1, hair, 4, 1); P(3, 4, hair, 1, 3); P(12, 4, hair, 1, 3); }
    if (style === 0 && !thin) { P(5, 5, hair, 2, 1); }
    }
    // 눈, 눈썹, 입, 볼
    P(6, 8, "#1c1c22"); P(9, 8, "#1c1c22");
    const brow = band >= 3 ? "#9b958c" : hair === dark ? dark : "#5b5651";
    P(6, 7, brow); P(9, 7, brow);
    P(7, 11, "#a8553f", 2, 1); P(6, 10, "#a8553f"); P(9, 10, "#a8553f");
    P(5, 9, "#eaa79a"); P(10, 9, "#eaa79a");
    if (band >= 1) { P(5, 10, shade); P(10, 10, shade); }       // 팔자 주름
    if (band >= 2) { P(6, 6, shade, 4, 1); }                    // 이마 주름
    if (band >= 3) { P(7, 9, shade, 2, 1); P(4, 9, shade); P(11, 9, shade); }
    if (band === -1) { P(5, 9, "#f3b3a6"); P(10, 9, "#f3b3a6"); } // 아이는 볼이 더 붉다
    if (glasses) { const g = "#55616e", lens = "#f6e3cf"; P(5, 7, g, 3, 1); P(8, 7, g, 3, 1); P(4, 8, g); P(11, 8, g); P(5, 9, "#a9b2bb"); P(7, 9, "#a9b2bb", 2, 1); P(10, 9, "#a9b2bb"); P(5, 8, lens); P(7, 8, lens, 2, 1); P(10, 8, lens); P(6, 8, "#11131a"); P(9, 8, "#11131a"); }
  }

  // ── 같은 시작 조건으로 미리 돌린 판들 가운데 내 자리 찾기 ──
  // 표의 p는 65세 순자산(만원)을 아래에서부터 고르게 나눈 자리들이다(99개면 1%~99%).
  root.DEMO_PORTRAIT = portrait;
})(window);
