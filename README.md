# introduce

## 안양지사와 함께하는 에너지월드

**개발자 : 안양지사 요금관리부 이현미**

한국전력공사의 주요 사업을 소개하는 비공식 교육용 웹앱입니다. 건물이나 이름표를 선택해 7개 장소의 28개 주제를 살펴볼 수 있습니다. 파워캣은 장소별 정지 일러스트로 등장합니다. 지도 배치와 실험 수치는 교육용 예시입니다.

![안양지사와 함께하는 에너지월드 섬 지도](assets/island.webp)

## 파워캣의 전기 상담소

지도에서 말풍선이나 **고객 안내**를 누르세요. 고객 이름이나 주소를 입력하지 않고 안내를 받을 수 있습니다. 상담 입력은 서버로 전송하거나 브라우저 저장소에 기록하지 않습니다.

| 바로가기 | 내용 |
| --- | --- |
| [계약종별](index.html#guide) | 신설·증설·용도 변경 시 검토할 종별, 공급전압, 신청 준비 사항 |
| [용량 계산](index.html#capacity) | 설비별 정격 입력과 수량 또는 1차 변압기 용량으로 예상 계약전력 계산 |
| [태양광 PV](index.html#solar) | 자가소비, 요금상계, 잉여전력 판매, 사업용 전력거래 구분과 계통연계 상담 |

위 링크의 경로는 웹 서버에서 앱을 실행할 때 사용합니다. 결과를 복사하거나 인쇄 화면에서 PDF로 저장할 수 있습니다. 일반적인 사전 안내이며 실제 신청, 한전의 계약종별 판정, 현장 공급 가능 여부 확인 또는 비용 견적을 제공하지 않습니다.

### 적용 자료

- 한전 [기본공급약관·시행세칙](https://www.ppainfo.com/documents.html?tab=doc4) 2026.12.01 판을 참고했습니다. 약관 제8·11조, 제18조의3, 제19·20조, 제23·24조, 제55~65조, 시행세칙 제4조, 제10조의3, 제11·12·14조 등을 확인하세요.
- PV 거래 유형은 [한전 대구본부 신재생e통합센터](https://www.ppainfo.com/services?tab=svc1)와 [한국에너지공단](https://recloud.energy.or.kr/process/sub1_5_7_1.do) 자료, 저압 연결 안내는 분산형전원 배전계통 연계 기술기준 제4조(2025.12.02 개정)를 참고했습니다. 수전 계약전력, 발전설비 용량, 계통연계 용량은 적용 목적이 다릅니다.
- 실제 상담 전 [한전ON](https://online.kepco.co.kr/)이나 국번 없이 123에서 최신 규정 및 지역 여건을 확인하세요. 약관 변경 시 `guide-rules.js`의 경계값, `guide.js`의 문구·출처와 테스트를 함께 확인하세요.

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

고객 안내 테스트는 같은 환경에서 `node tests/guide.cjs`와 `node tests/guide.cjs offline`으로 실행합니다.

## 출처

- 한국전력공사 [송배전사업](https://www.kepco.co.kr/home/business/transbus.do), [전력판매](https://www.kepco.co.kr/home/business/salesbus.do), [에너지신사업](https://www.kepco.co.kr/home/business/newbus.do), [연구개발](https://www.kepco.co.kr/home/business/rndbus.do), [해외사업](https://www.kepco.co.kr/home/business/overseasbus.do)
- 요금과 서비스의 최신 기준은 [한전ON](https://online.kepco.co.kr/)에서 확인하세요.
- 파워캣과 KEPCO 로고의 권리는 한국전력공사에 있습니다. 파워캣의 모습은 공식 블로그 ‘굿모닝 KEPCO’의 캐릭터를 참고해 생성한 그림입니다. 지도와 현장 장면은 이 앱을 위해 AI로 제작했습니다. 외부 공개 전 로고와 캐릭터의 사용 조건을 확인하세요.
- Pretendard와 Lucide의 라이선스는 `assets`에 동봉했습니다.
