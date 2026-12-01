# GETLYNOW — 토스 프론트 플러그인

토스 프론트(400×640) 단말기에서 getlynow.com의 Works · Prompt · Feedback 글을 보여 주는 플러그인입니다.
화면은 토스 프론트의 Template API로만 그리며, 내용은 `https://www.getlynow.com/api/public` 에서 실시간으로 읽습니다.

## 올리는 방법
1. 토스플레이스 개발자센터(developers.tossplace.com) 가입 → 테스트 가맹점 연결 → 프론트 플러그인 생성
2. 접근 허용 목록(ACL)에 `https://www.getlynow.com` 추가
3. 이 폴더를 ZIP으로 묶은 `getlynow-front.zip`을 내 플러그인 → 개발 배포 → 개발용 파일 추가에 업로드
4. 테스트 단말기에서 확인 후 라이브 배포 검수 요청

## 미리 보기
`index.html`을 브라우저에서 열면 단말기와 같은 400×640 화면으로 보입니다.
