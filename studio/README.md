# Pixel Studio

Node.js 22 이상에서 저장소 루트를 기준으로 실행한다. 프로젝트 이름에는 영문 소문자, 숫자, 하이픈을 사용한다.

    node studio/game.mjs new sample-game 480x270
    node studio/game.mjs build sample-game

생성기는 공식 게임 템플릿과 엔진 복사본을 games/sample-game에 둔다. plan.json에 레벨을 정의하고 main.js에서 동작을 구현한다. 빌드 결과는 프로젝트 아래 dist/sample-game.html에 생성된다. 새 프로젝트의 기본 렌더러는 WebGL2다. calibration 예제는 Pixelcore가 생성한 레이어를 Canvas 2D로 표시하는 호환 경로와 터치 패널을 함께 제공한다.

    node studio/game.mjs build calibration
    node skills/pixelcore/scripts/node-run.mjs games/calibration/main.js --params demo=1 --ticks 850 --until "s.done"

calibration.html을 Android Chrome에서 열고 계기 3개 앞에서 작동을 누른 뒤 오른쪽 끝으로 이동한다. 소리는 화면 아래 버튼으로 켠다.
