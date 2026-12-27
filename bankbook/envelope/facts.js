// 남은 월급 봉투 — 화면이 쓰는 숫자와 출처. 여기 없는 숫자는 화면에 나오지 않는다.
// 원작 data.js의 규칙 그대로: 공식 원문에서 직접 확인한 값만 넣고, 출처·주소·확인일을 함께 적는다.
(function (root) {
  root.ENV_FACTS = {
    checked: "2026-12-26",
    pension: {
      // 원작 data.js의 pension.startAge(65), pension.minYears(10)과 같은 값
      startAge: 65, minYears: 10,
      // 태어난 해에 따른 노령연금 지급개시연령. 원작 data.js에는 65세 한 값만 있어서,
      // data.js가 출처로 쓰는 같은 공단 페이지의 표("노령연금 지급연령 상향조정")를 2026-12-26에 직접 읽고 옮겼다.
      byBirth: [
        { to: 1952, age: 60, label: "1952년생 이전" },
        { from: 1953, to: 1956, age: 61, label: "1953~56년생" },
        { from: 1957, to: 1960, age: 62, label: "1957~60년생" },
        { from: 1961, to: 1964, age: 63, label: "1961~64년생" },
        { from: 1965, to: 1968, age: 64, label: "1965~68년생" },
        { from: 1969, age: 65, label: "1969년생 이후" }
      ],
      src: "국민연금공단 「노령연금」 안내 — 노령연금 지급연령 상향조정(법률 제8541호 부칙 제8조)",
      url: "https://www.nps.or.kr/pnsinfo/ntpsklg/getOHAF0056M0.do"
    },
    // 원작 data.js의 help.pension과 같은 값
    help: { name: "국민연금공단", tel: "1355", note: "평일 9~18시", url: "https://www.nps.or.kr/main.do" },
    // 아래는 통계가 아니라 화면의 처음 값과 고를 수 있는 범위다(우리가 정한 값)
    ui: { defaultAge: 55, defaultRetire: 60, retireMin: 50, retireMax: 70, ageMin: 20, ageMax: 69 }
  };
})(typeof window !== "undefined" ? window : globalThis);
if (typeof module !== "undefined") module.exports = globalThis.ENV_FACTS;
