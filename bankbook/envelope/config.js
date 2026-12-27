// 남은 월급 봉투 — 설정(주소와 스위치는 여기 한 곳에서만 바꾼다)
window.ENV_CONFIG = {
  // 본편(통장 일대기) 주소. "월급으로 한 번의 삶을 살아 보기"가 이 주소로 간다.
  MAIN_URL: "https://hayanfog.com/bankbook/",
  // 1분 체험판 「그때, 갔더라면」(2판) 주소. 공개 주소가 정해지면 바꾼다(지금은 옆 폴더의 2판을 가리킨다. 1판 `체험판_60초`는 쓰지 않는다).
  DEMO60_URL: "https://hayanfog.com/bankbook/quick/",
  // 이 화면을 올릴 주소. 정해지면 적는다. 비워 두면 지금 열려 있는 주소를 공유 주소로 쓴다.
  PAGE_URL: "https://hayanfog.com/bankbook/envelope/",
  // 국민연금 받는 나이를 태어난 해에 따라 다르게 셀지(true), 모두 65세로 셀지(false).
  // 표는 facts.js에 출처와 함께 있다. false로 두면 화면에 "65세로 셌어요" 안내가 붙는다.
  USE_BIRTH_TABLE: true,
  // 방문 수 세기. 1분 체험판과 같은 도구(GoatCounter, 쿠키 없음), 같은 이름 규칙(단계:envelope:채널).
  // 보내는 것은 단계 이름과 채널 꼬리표뿐이다. 넣은 숫자(태어난 해·퇴직 나이)와 결과는 보내지 않는다.
  COUNT: {
    ENDPOINT: "https://hayanfog.goatcounter.com/count",   // 비우면 아무것도 세지 않는다
    SCRIPT: "https://gc.zgo.at/count.js",
    // 이 주소에서 열렸을 때만 센다. 내 컴퓨터(파일·127.0.0.1)에서는 세지 않는다. 다른 곳에 올리면 그 주소를 더한다.
    HOSTS: ["hayanfog.com", "www.hayanfog.com"],
    CODE: "envelope",
    // 채널 꼬리표. 주소 끝에 ?from=shorts 처럼 붙인다. 없는 값은 etc, 꼬리표가 없으면 direct, 친구 공유 주소는 friend.
    CHANNELS: ["shorts", "threads", "insta", "blog", "fog", "bank60b"]
  }
};
