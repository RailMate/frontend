# 레일메이트 프론트

철도 관광상품 추천·예약·결제 시제품의 화면 저장소입니다. 고객 화면과 관리자 화면이 함께 들어 있습니다.

서버(Java)는 별도 저장소에 있고, 두 저장소는 [docs/05-api.md](docs/05-api.md)의 API 규칙으로만 연결됩니다.

## 기술 스택

| 영역 | 선택 |
|---|---|
| 프레임워크 | React 19, TypeScript, Vite |
| 라우팅 | React Router |
| 서버 데이터 | TanStack Query |
| 차트 | Recharts (관리자 통계) |
| 결제 | 토스페이먼츠 SDK (테스트 클라이언트 키만 사용) |
| 스타일 | 전역 CSS 하나 (`src/styles/global.css`) |
| 검사 | oxlint, vitest |
| 배포 | Vercel |

## 시작하기

Node.js와 npm이 필요합니다.

```
npm install
```

`.env.example`을 복사해 `.env`를 만들고 값을 채웁니다. `.env`는 커밋하지 않습니다.

| 이름 | 설명 |
|---|---|
| `VITE_API_BASE_URL` | 서버 주소. 로컬은 `http://localhost:8080` |
| `VITE_TOSS_CLIENT_KEY` | 토스페이먼츠 결제위젯 테스트 클라이언트 키 (`test_gck_...`) |

토스페이먼츠 시크릿 키와 라이브 키는 화면 코드나 환경변수에 넣지 않습니다.

서버 없이 화면만 볼 때는 가짜 서버를 함께 띄웁니다.

```
npm run mock         # 가짜 서버 (http://localhost:8080)
npm run dev          # 개발 서버 (http://localhost:5173)
```

## 명령

| 명령 | 내용 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 타입 검사 + 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | oxlint |
| `npm test` | 단위 테스트 (`src/lib`의 작은 함수) |
| `npm run mock` | 가짜 서버 (`scripts/mock-server.mjs`) |

## 화면

고객 화면

| 경로 | 화면 |
|---|---|
| `/` | 시작 |
| `/start` | 조건 입력 |
| `/questions/:sessionId` | 취향 질문 |
| `/result/:sessionId` | 추천 결과 |
| `/products/:productId` | 상품 상세 |
| `/products/:productId/reserve` | 예약하기 |
| `/reservations/complete` | 예약 완료 |
| `/payment/success` | 결제 성공 |
| `/payment/fail` | 결제 실패 |
| `/lookup` | 예약 조회 |

관리자 화면

| 경로 | 화면 |
|---|---|
| `/admin/login` | 로그인 |
| `/admin/reservations` | 예약 목록 |
| `/admin/reservations/:id` | 예약 상세, 상태 변경 |
| `/admin/stats` | 통계 |

로그인하지 않고 관리자 주소에 들어가면 로그인 화면으로 이동합니다. 관리자 인증은 `Authorization` 헤더의 JWT를 씁니다.

## 폴더 구조

```
/
├── docs/                  개발 문서와 화면 시안
├── public/images/trains/  열차 노선 이미지
├── scripts/               가짜 서버
├── vercel.json            모든 경로를 index.html로 보내는 rewrite
├── .env.example           환경변수 이름
└── src/
    ├── api/               API 호출 함수와 타입 (docs/05와 1:1)
    ├── pages/             고객 화면
    ├── admin/             관리자 화면과 차트
    ├── components/        공통 요소 (게이지, 달력, 모달 등)
    ├── lib/               금액·날짜 표시, sessionStorage, 결제 처리
    └── styles/            전역 CSS
```

## 문서

| 문서 | 내용 |
|---|---|
| [docs/01-requirements.md](docs/01-requirements.md) | 기능 요구사항, 범위, 만들지 않는 것 |
| [docs/03-recommendation-logic.md](docs/03-recommendation-logic.md) | 질문, 게이지, 진행도의 뜻 |
| [docs/05-api.md](docs/05-api.md) | 모든 API의 요청·응답 (백엔드 저장소와 같은 파일) |
| [docs/06-screens.md](docs/06-screens.md) | 화면 구성, 동작, 오류 문구 |
| [docs/design/](docs/design/README.md) | 화면 시안 |

## 지키는 규칙

- 금액과 좌석은 서버 값이 기준입니다. 화면은 금액을 계산해 보내지 않고, 예약 요청에는 가격 종류 코드와 수량만 보냅니다.
- 이름과 연락처를 `localStorage`에 저장하지 않습니다. `sessionStorage`에 주문번호와 이름만 둡니다.
- 브라우저 기본 `alert`, `confirm` 대신 화면 안 모달을 씁니다.
- 날짜는 `Asia/Seoul` 기준으로 표시합니다.
- 화면 문구는 한국어, 코드 식별자와 커밋 메시지는 영어로 씁니다.

## 배포

Vercel에 배포합니다. 위 환경변수 두 개를 Vercel에 등록하고, 서버의 CORS 허용 주소에 배포 주소가 들어 있는지 확인합니다.

- 서버(Railway 무료 플랜)는 한동안 요청이 없으면 잠듭니다. 시작 화면에서 `/api/health`를 미리 부르고, 응답이 늦으면 안내 문구를 보여줍니다.
- 토스페이먼츠의 `successUrl`, `failUrl`은 `window.location.origin`으로 만들어 로컬과 배포 주소 모두에서 동작합니다.
