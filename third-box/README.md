# 세 번째 상자

핸드폰 브라우저에서 하는 1인용 공포 게임. 세로 화면, 터치, 헤드폰 권장. 카메라·마이크·자이로는 쓰지 않는다.

> `DO_NOT_OPEN.md`와 `src/game/`에는 이야기 전체가 들어 있다. 끝까지 하기 전에는 열지 않는다.

## 실행

```bash
npm install
```
```bash
npm run dev
```

같은 와이파이의 핸드폰에서 화면에 나온 `http://192.168.x.x:5173` 주소를 연다.

## 배포 (Cloudflare Pages)

| 항목 | 값 |
|---|---|
| Root directory | `third-box` |
| Build command | `npm run build` |
| Output directory | `dist` |
| 환경 변수 | `NODE_VERSION` = `22` |

서버 코드는 없다. `dist` 폴더를 그대로 올려도 된다.

## 조작

- 물건을 끌면 돌아가고, 빛나는 곳을 짚으면 살핀다.
- 문지르기, 돌리기, 끼우기, 누르기는 물건마다 다르다. 잠시 멈춰 있으면 손짓을 보여 준다.
- 화면 가장자리의 문·창·전화·책상 밑을 짚으면 고개를 돌린다.
- 물건을 어떻게 할지 고를 때는 단추를 꾹 누른다.
- 물건마다 저절로 저장된다.

## 검사

```bash
npm run build && npm test
```

Playwright가 필요하다. 이름을 붙이면 그 항목만 돈다. 예: `npm test -- touch sound`

## 에셋

모델과 질감은 모두 `tools/`의 스크립트로 만들었다. `tools/raw`를 고친 뒤 `npm run assets`로 압축한다.
글꼴은 나눔손글씨 펜과 고운바탕(SIL OFL 1.1)이다. 자막을 고치면 원본 글꼴을 `tools/fonts`에 넣고 `tools/subset_fonts.py`를 다시 돌린다.
