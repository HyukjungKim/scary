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

### 소리

`public/assets/snd`의 소리는 위키백과의 파일 저장소인 위키미디어 공용(Wikimedia Commons)의 녹음을 자르고, 늘리고, 겹쳐서 만들었다. 모두 퍼블릭 도메인이나 CC0이다. 나머지 소리는 브라우저가 실시간으로 합성하며, 녹음을 불러오지 못하면 그 소리도 합성음으로 바뀐다.

| 원본 | 만든 이 | 이용 조건 |
|---|---|---|
| [Assorted creaking noises of office chair.ogg](https://commons.wikimedia.org/wiki/File:Assorted_creaking_noises_of_office_chair.ogg) | stephan | Public domain |
| [Door handle creaking.ogg](https://commons.wikimedia.org/wiki/File:Door_handle_creaking.ogg) | stephan | Public domain |
| [Forest track.ogg](https://commons.wikimedia.org/wiki/File:Forest_track.ogg) | tball74 | Public domain |
| [Grinding and tapping ro.ogg](https://commons.wikimedia.org/wiki/File:Grinding_and_tapping_ro.ogg) | stilgar | Public domain |
| [Horn stab.mp3](https://commons.wikimedia.org/wiki/File:Horn_stab.mp3) | rrreed | CC0 |
| [Knocking on wood or door.ogg](https://commons.wikimedia.org/wiki/File:Knocking_on_wood_or_door.ogg) | stephan | Public domain |
| [Metal cabinet door jarring.ogg](https://commons.wikimedia.org/wiki/File:Metal_cabinet_door_jarring.ogg) | stephan | Public domain |
| [Nick121087 - Demonic Woman Scream (cc0) (freesound).mp3](https://commons.wikimedia.org/wiki/File:Nick121087_-_Demonic_Woman_Scream_(cc0)_(freesound).mp3) | nick121087 | CC0 |

다시 만들려면 `tools/sounds.json`에 적힌 원본을 한 폴더에 받아 두고 `python -I tools/sounds.py <폴더>`를 돌린다(numpy, scipy, ffmpeg 필요).
