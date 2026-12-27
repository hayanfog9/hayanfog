// 남은 월급 봉투 — 계산(화면과 검산 스크립트가 같은 함수를 쓴다)
// 세는 법은 나이 기준이다. 달·날짜를 묻지 않으므로 한 해를 12번으로 센다.
//   올해 나이      = 올해 − 태어난 해            (올해 생일에 되는 만 나이)
//   남은 월급      = (퇴직 나이 − 올해 나이) × 12  (올해 생일부터 퇴직 나이 생일까지, 한 달에 한 번)
//   비는 달        = (연금 받는 나이 − 퇴직 나이) × 12
//   연금 받는 나이 = 태어난 해에 따른 노령연금 지급개시연령(facts.js)
(function (root) {
  function pensionRow(birthYear, F, useTable) {
    if (useTable) for (const r of F.pension.byBirth) if ((r.from == null || birthYear >= r.from) && (r.to == null || birthYear <= r.to)) return r;
    return { age: F.pension.startAge, label: "" };
  }
  function calc(birthYear, retireAge, thisYear, F, useTable) {
    const age = thisYear - birthYear, row = pensionRow(birthYear, F, useTable), P = row.age;
    // 아직 퇴직 나이 전이면 gap(비는 달 있음)이나 nogap(없음), 퇴직 나이를 지났으면 retired(연금 전)나 past(연금 받는 나이도 지남)
    const kind = age < retireAge ? (retireAge >= P ? "nogap" : "gap") : (age < P ? "retired" : "past");
    return {
      kind: kind,
      age: age, retireAge: retireAge, pensionAge: P, band: row.label,
      pay: Math.max(0, retireAge - age) * 12,       // 남은 월급 번수
      gapAll: Math.max(0, P - retireAge) * 12,      // 월급이 끝나고 연금이 시작되기까지의 달 수
      gapLeft: kind === "past" ? 0 : kind === "retired" ? (P - age) * 12 : Math.max(0, P - retireAge) * 12,   // 지금부터 남은 비는 달
      lastPayYear: birthYear + retireAge, pensionYear: birthYear + P
    };
  }
  root.ENV_CALC = { calc: calc, pensionRow: pensionRow };
})(typeof window !== "undefined" ? window : globalThis);
if (typeof module !== "undefined") module.exports = globalThis.ENV_CALC;
