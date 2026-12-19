# introduce

## 파워캣과 떠나는 KEPCO 에너지월드

한국전력공사의 주요 사업을 소개하는 비공식 교육용 웹앱입니다. 건물이나 이름표를 선택해 7개 장소의 28개 주제를 살펴볼 수 있습니다. 파워캣은 장소별 정지 일러스트로 등장합니다. 지도 배치와 실험 수치는 교육용 예시입니다.

![에너지월드 섬 지도](assets/island.webp)

## 실행

별도의 패키지 설치나 API 키가 필요하지 않습니다. Python 3이 있다면 이 폴더에서 아래 명령을 실행하고 브라우저로 http://localhost:3000 을 여세요.

```sh
python3 -m http.server 3000
```

단일 HTML 파일로 저장하려면 `python3 bundle.py`를 실행하세요. 생성된 `KEPCO-Energy-World.html`은 브라우저에서 열 수 있습니다. 로컬 파일 열기가 제한된 기기에서는 위 웹 서버를 사용하세요. 별도의 서버 전송 없이 현재 브라우저의 localStorage에 장소별 완료 기록, 퀴즈 최고 점수, 효과음 설정만 보관합니다. 저장소를 사용할 수 없으면 새로고침 시 기록이 사라집니다.

## 파일 안내

- `index.html`과 `style.css`에 지도와 반응형 화면 구성이 있습니다.
- `content.js`에 장소, 지도 좌표, 해설, 문제와 정답이 있습니다.
- `app.js`에서 지도 조작, 실험, 도감, 퀴즈와 학습 기록을 관리합니다.
- `icons.js`와 `assets`에 아이콘과 이미지, 글꼴이 있습니다.
- `tests/test.cjs`는 Playwright와 Chromium을 이용한 화면별 동작 검증 스크립트입니다. 로컬 서버를 실행한 뒤 프로젝트 루트에서 `node tests/test.cjs`를 실행하세요. 단일 파일의 내부 리소스만 사용해 검사하려면 `node tests/test.cjs http://localhost/offline`을 실행하세요. 테스트 환경에 따라 Chromium 경로를 변경하세요.

## 출처

- 한국전력공사 [송배전사업](https://www.kepco.co.kr/home/business/transbus.do), [전력판매](https://www.kepco.co.kr/home/business/salesbus.do), [에너지신사업](https://www.kepco.co.kr/home/business/newbus.do), [연구개발](https://www.kepco.co.kr/home/business/rndbus.do), [해외사업](https://www.kepco.co.kr/home/business/overseasbus.do)
- 요금과 서비스의 최신 기준은 [한전ON](https://online.kepco.co.kr/)에서 확인하세요.
- 파워캣과 KEPCO 로고의 권리는 한국전력공사에 있습니다. 파워캣의 모습은 공식 블로그 ‘굿모닝 KEPCO’의 캐릭터를 참고해 생성한 그림입니다. 지도와 현장 장면은 이 앱을 위해 AI로 제작했습니다. 외부 공개 전 로고와 캐릭터의 사용 조건을 확인하세요.
- Pretendard와 Lucide의 라이선스는 `assets`에 동봉했습니다.
