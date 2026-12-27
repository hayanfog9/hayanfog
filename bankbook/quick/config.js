// 통장 일대기 60초 체험판 2판 — 설정(주소는 여기 한 곳에서만 바꾼다)
window.DEMO_CONFIG = {
  // 본편(통장 일대기) 주소. "내 삶을 처음부터 살아 보기"와 "이 통장을 끝까지 넘겨 보기"가 이 주소로 간다.
  MAIN_URL: "https://hayanfog.com/bankbook/",
  // 체험판을 올릴 주소. 정해지면 적는다(예: "https://hayanfog.com/bankbook60/"). 비워 두면 지금 열려 있는 주소를 공유 주소로 쓴다.
  DEMO_URL: "https://hayanfog.com/bankbook/quick/",
  // 방문 수 세기. 본편·하얀안개와 같은 도구(GoatCounter, 쿠키 없음)를 같은 주소로 쓴다.
  // 보내는 것은 단계 이름과 채널 꼬리표뿐이다(이름·고른 쪽·이전 페이지 주소는 보내지 않는다).
  COUNT: {
    // 세는 곳. 비우면 아무것도 세지 않는다.
    ENDPOINT: "https://hayanfog.goatcounter.com/count",
    SCRIPT: "https://gc.zgo.at/count.js",
    // 이 주소에서 열렸을 때만 센다. 내 컴퓨터(파일·127.0.0.1)나 시험용 주소에서는 세지 않는다.
    // 다른 곳에 올리면 그 주소를 여기에 더한다.
    HOSTS: ["hayanfog.com", "www.hayanfog.com"],
    // 세는 이름에 붙는 체험판 표시(예: start:bank60b:shorts). 1판은 bank60, 2판은 bank60b라서 판마다 따로 세어진다.
    CODE: "bank60b",
    // 채널 꼬리표. 주소 끝에 ?from=shorts 처럼 붙인다. 여기 없는 값은 etc, 꼬리표가 없으면 direct, 친구 공유 주소는 friend로 센다.
    CHANNELS: ["shorts", "threads", "insta", "blog", "fog"]
  }
};
