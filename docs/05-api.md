# 05. API 명세서

화면(React, Vercel)과 서버(Spring Boot, Railway)가 주고받는 규칙이다.
화면과 서버는 저장소가 다르다. 이 문서는 두 저장소에 같은 내용으로 들어 있어야 하며, 한쪽에서 고치면 다른 쪽에도 똑같이 반영한다.

## 1. 공통 규칙

| 항목 | 내용 |
|---|---|
| 기준 경로 | `/api` |
| 형식 | 요청과 응답 모두 JSON(`application/json; charset=utf-8`). 필드 이름은 camelCase |
| 날짜 | `YYYY-MM-DD`. 시각은 ISO 8601에 오프셋 포함 (`2026-12-09T15:30:00+09:00`) |
| 금액 | 원 단위 정수 |
| CORS | 환경변수 `FRONTEND_ORIGIN`에 적힌 주소만 허용 (쉼표로 여러 개). 로컬 개발 주소 `http://localhost:5173` 포함 |
| 고객 API | 인증 없음 |
| 관리자 API | `/api/admin/**`. 헤더 `Authorization: Bearer {accessToken}` 필요. 로그인만 예외 |
| 관리자 토큰 | JWT(HS256), 유효 8시간. 서명 키는 환경변수 `JWT_SECRET` |

### 오류 응답

```json
{ "code": "SOLD_OUT", "message": "남은 좌석이 부족합니다." }
```

| HTTP | code | 뜻 |
|---|---|---|
| 400 | `VALIDATION` | 입력값이 규칙에 맞지 않음. `message`에 사유 |
| 401 | `UNAUTHORIZED` | 관리자 토큰이 없거나 만료 |
| 404 | `NOT_FOUND` | 대상이 없음 |
| 409 | 상황별 코드 | 상태가 맞지 않음 (각 API에 표기) |
| 402 | `PAYMENT_FAILED` | 결제 승인 실패 |
| 500 | `INTERNAL` | 서버 오류. 내부 정보는 내려주지 않는다 |

`message`는 화면에 그대로 보여줄 수 있는 한국어 문장으로 쓴다.

## 2. 고객 API 목록

| 메서드 | 경로 | 용도 |
|---|---|---|
| GET | `/api/health` | 상태 확인. 잠든 서버를 깨우는 용도로도 쓴다 |
| GET | `/api/meta/conditions` | 조건 입력 화면에 필요한 값 |
| POST | `/api/recommendations` | 조건 저장, 추천 세션 시작 |
| GET | `/api/recommendations/{sessionId}` | 현재 단계 다시 받기 (새로고침 대비) |
| POST | `/api/recommendations/{sessionId}/answers` | 질문에 답하기 |
| DELETE | `/api/recommendations/{sessionId}/answers/last` | 마지막 답 지우기 (이전 질문으로 돌아가기) |
| GET | `/api/recommendations/{sessionId}/result` | 추천 결과 |
| GET | `/api/products/{productId}` | 상품 상세 |
| POST | `/api/products/{productId}/external-click` | 코레일 사이트 이동 기록 |
| POST | `/api/reservations` | 예약 생성 |
| POST | `/api/reservations/lookup` | 예약 조회 |
| POST | `/api/payments/confirm` | 결제 승인 |

## 3. 조건과 추천

### 3.1 GET /api/meta/conditions

```json
{
  "dateRange": { "min": "2026-12-11", "max": "2027-01-22" },
  "maxPeople": 20,
  "departRegions": [
    { "code": "CAPITAL", "label": "수도권" },
    { "code": "GYEONGSANG", "label": "부산·경상" },
    { "code": "OTHER", "label": "그 외" }
  ],
  "ageBands": [
    { "code": "U19", "label": "10대 이하" }, { "code": "A20", "label": "20대" },
    { "code": "A30", "label": "30대" }, { "code": "A40", "label": "40대" },
    { "code": "A50", "label": "50대" }, { "code": "A60", "label": "60대" },
    { "code": "O70", "label": "70대 이상" }, { "code": "NONE", "label": "선택 안 함" }
  ],
  "genders": [
    { "code": "MALE", "label": "남" }, { "code": "FEMALE", "label": "여" },
    { "code": "NONE", "label": "선택 안 함" }
  ]
}
```

`ageBands`와 `genders`의 마지막 값 `NONE`("선택 안 함")은 나이·성별을 밝히고 싶지 않은 고객용이다. 두 값 모두 추천에는 쓰지 않고 통계에만 쓴다. 화면은 서버가 준 목록을 순서대로 버튼으로 그린다.

`dateRange`는 `ON_SALE` 상품의 예약 가능한 회차 중 가장 이른 출발일과 가장 늦은 출발일이다. 예약 가능한 회차가 하나도 없으면 `dateRange`는 `null`이고, 화면은 날짜를 "아직 정하지 않았어요"로 고정한다.

### 3.2 POST /api/recommendations

요청:

```json
{ "travelDate": "2026-12-19", "people": 2, "departRegion": "CAPITAL", "ageBand": "A30", "gender": "NONE" }
```

| 필드 | 규칙 |
|---|---|
| travelDate | null 가능(미정). 값이 있으면 `dateRange` 안이어야 한다 |
| people | 1 ~ 20 |
| departRegion, ageBand, gender | 3.1의 code 값 |

응답 201 (추천 단계 응답, 3.3과 같은 모양):

```json
{
  "sessionId": "6f1c2a5e-8d1b-4a7e-9a55-2f0c1b3d4e5f",
  "status": "IN_PROGRESS",
  "askedCount": 0,
  "maxQuestions": 10,
  "progress": 0,
  "question": {
    "id": 2,
    "code": "Q02",
    "text": "어떤 풍경이 보고 싶으세요?",
    "options": [
      { "id": 5, "label": "바다와 섬" },
      { "id": 6, "label": "산과 숲" },
      { "id": 7, "label": "마을과 도시" },
      { "id": 8, "label": "상관없어요" }
    ]
  }
}
```

- 질문 없이 바로 끝나는 경우(후보 0개, 후보 3개 이하)에는 `status = "COMPLETED"`, `question = null`이다. 화면은 바로 결과를 요청한다.
- `askedCount`가 질문 게이지의 찬 칸 수, `progress`가 추천 진행도다.

### 3.3 POST /api/recommendations/{sessionId}/answers

요청:

```json
{ "questionId": 2, "optionId": 6 }
```

응답 200: 3.2와 같은 모양. 다음 질문이 있으면 `IN_PROGRESS` + `question`, 끝났으면 `COMPLETED` + `question: null`.

| HTTP | code | 상황 |
|---|---|---|
| 404 | `NOT_FOUND` | 세션이 없음 |
| 409 | `SESSION_COMPLETED` | 이미 끝난 세션 |
| 409 | `ALREADY_ANSWERED` | 이미 답한 질문 |
| 400 | `VALIDATION` | 선택지가 그 질문의 것이 아님, 또는 서버가 낸 질문이 아님 |

서버는 "지금 답해야 할 질문"을 다시 계산해 요청의 `questionId`와 같은지 확인한다. 다르면 400이다.

### 3.3.1 GET /api/recommendations/{sessionId}

현재 단계를 다시 돌려준다. 응답은 3.2와 같은 모양이다. 진행 중이면 지금 답해야 할 질문이, 끝났으면 `COMPLETED`와 `question: null`이 온다. 질문 화면을 새로고침했을 때 쓴다. 세션이 없으면 404.

### 3.3.2 DELETE /api/recommendations/{sessionId}/answers/last

마지막으로 한 답 하나를 지우고, 남은 답으로 서버가 다시 계산한 **그 시점의 단계**를 돌려준다. 질문 화면의 "이전" 버튼에 쓴다. 요청 본문은 없다.

응답 200: 3.2와 같은 모양(`status = "IN_PROGRESS"`, `askedCount`, `progress`, `question`). 지운 답의 질문이 `question`으로 다시 온다. 화면은 이 응답으로 질문·칸 수·진행도를 그대로 바꿔 그린다.

```json
{
  "sessionId": "6f1c2a5e-8d1b-4a7e-9a55-2f0c1b3d4e5f",
  "status": "IN_PROGRESS",
  "askedCount": 2,
  "maxQuestions": 10,
  "progress": 34,
  "question": {
    "id": 4,
    "code": "Q04",
    "text": "어떤 활동을 하고 싶으세요?",
    "options": [
      { "id": 13, "label": "체험과 만들기" },
      { "id": 14, "label": "걷기와 산책" },
      { "id": 15, "label": "축제와 행사" },
      { "id": 16, "label": "상관없어요" }
    ]
  }
}
```

| HTTP | code | 상황 |
|---|---|---|
| 404 | `NOT_FOUND` | 세션이 없음 |
| 409 | `SESSION_COMPLETED` | 이미 끝난 세션. 끝난 세션의 답은 지울 수 없다 |
| 409 | `NO_ANSWER` | 지울 답이 없음(첫 질문 화면). 화면은 첫 질문에서 "이전" 버튼을 숨긴다 |

- 한 번에 하나씩, 가장 최근 답만 지운다. 더 앞으로 가려면 다시 부른다.
- 지운 답은 통계(질문별 응답)에도 세지 않는다.
- 같은 질문에 다시 답하면 3.3의 `POST .../answers`를 쓴다. 지운 질문은 더 이상 "이미 답한 질문"이 아니다.
- 남은 후보 수가 바뀌어 지운 뒤에 바로 끝나는 경우(데이터가 그 사이 바뀐 때)에는 `COMPLETED` + `question: null`이 올 수 있다.

### 3.4 GET /api/recommendations/{sessionId}/result

응답 200:

```json
{
  "sessionId": "6f1c2a5e-8d1b-4a7e-9a55-2f0c1b3d4e5f",
  "conditions": { "travelDate": "2026-12-19", "people": 2 },
  "items": [
    {
      "rank": 1,
      "productId": 12,
      "title": "잣향기 따라 힐링여행 잣향기 푸른숲",
      "imageUrl": "https://www.korailtravel.com/....jpg",
      "comment": "가평 잣나무 숲을 걷고 떡 만들기 체험까지 하는 당일 여행이에요.",
      "durationLabel": "당일",
      "minPrice": 59000,
      "bookingType": "INTERNAL",
      "externalUrl": null,
      "nearestSession": { "id": 301, "departDate": "2026-12-19", "availableSeats": 18, "confirmed": false }
    }
  ]
}
```

- `items`는 0~3개. 0개면 화면이 "조건에 맞는 상품이 없습니다" 안내를 보여준다. `EXTERNAL_LINK` 상품은 최대 1개다(`03` 문서 8절).
- `nearestSession`: 여행 날짜가 있으면 희망일에 가장 가까운 예약 가능 회차, 없으면 가장 빠른 회차. `EXTERNAL_LINK` 상품은 `null`.
- `confirmed`: `site_status = 'CONFIRMED'`(출발 확정)이면 true.
- 세션이 아직 진행 중이면 409 `SESSION_IN_PROGRESS`.
- 같은 세션의 결과를 다시 요청하면 저장된 결과를 그대로 준다(새로 계산하지 않는다).

## 4. 상품

### 4.1 GET /api/products/{productId}

응답 200:

```json
{
  "id": 12,
  "title": "잣향기 따라 힐링여행 잣향기 푸른숲",
  "hashtags": "#가평#잣향기푸른숲#떡체험",
  "imageUrl": "https://www.korailtravel.com/....jpg",
  "durationLabel": "당일",
  "trainType": "REGULAR",
  "itinerary": "08:10 청량리역 출발 ...",
  "included": "왕복 열차비, 연계 차량비, 입장료, 중식",
  "bookingType": "INTERNAL",
  "externalUrl": null,
  "saleUnit": "PERSON",
  "sessionPriced": false,
  "prices": [
    { "code": "ADULT", "label": "만 12세 이상", "amount": 59000, "personsPerUnit": 1 },
    { "code": "CHILD", "label": "만 12세 미만", "amount": 54000, "personsPerUnit": 1 },
    { "code": "SENIOR", "label": "만 65세 이상", "amount": 56000, "personsPerUnit": 1 }
  ],
  "sessions": [
    { "id": 301, "departDate": "2026-12-19", "adultPrice": 59000, "availableSeats": 18, "status": "AVAILABLE", "confirmed": false, "bookable": true },
    { "id": 302, "departDate": "2026-12-26", "adultPrice": 59000, "availableSeats": 0, "status": "CLOSED", "confirmed": false, "bookable": false }
  ]
}
```

- `sessions`는 오늘 이후 회차만, 출발일 오름차순.
- `availableSeats = max(0, site_remaining_seats - local_reserved_count)`.
- `bookable`: `02` 문서 2.3절의 예약 가능한 회차 조건.
- `adultPrice`: 그 회차의 성인 기준 가격(`departure_session.adult_price`).
- 가격표를 수집하지 못한 `INTERNAL` 상품(`product_price`가 없음)은 `sessionPriced = true`이고, 서버가 `prices`에 아래 한 줄을 만들어 내려준다.
  `{ "code": "ADULT", "label": "성인", "amount": (가장 빠른 예약 가능 회차의 adult_price), "personsPerUnit": 1 }`
  이 상품의 예약 단가는 **선택한 회차의 `adultPrice`** 다. 화면은 `sessionPriced`가 true이면 단가를 `prices[0].amount` 대신 선택한 회차의 `adultPrice`로 보여준다. 예약 가능한 회차가 하나도 없으면 `prices`는 빈 배열이다.
- `EXTERNAL_LINK` 상품은 `prices`와 `sessions`가 빈 배열이고 `sessionPriced = false`다.
- `status`가 `ENDED` 또는 `HIDDEN`인 상품은 404.

가격에 대한 단순화: 예약 금액은 상품의 가격 종류표(`product_price`)로 계산한다. 회차별 성인 가격(`adult_price`)은 가격표가 없는 상품(`sessionPriced = true`)의 예약 단가로만 쓴다. 출발일에 따라 가격이 달라지는 상품은 시제품에서 정확히 반영하지 않는다.

### 4.2 POST /api/products/{productId}/external-click

요청: `{ "sessionId": "6f1c..." }` (`sessionId`는 없어도 됨). 응답 204.
`EXTERNAL_LINK` 상품이 아니면 400.

## 5. 예약

### 5.1 POST /api/reservations

요청:

```json
{
  "productId": 12,
  "departureSessionId": 301,
  "recommendationSessionId": "6f1c2a5e-8d1b-4a7e-9a55-2f0c1b3d4e5f",
  "bookerName": "홍길동",
  "bookerPhone": "01012345678",
  "items": [
    { "priceCode": "ADULT", "quantity": 2 },
    { "priceCode": "CHILD", "quantity": 1 }
  ]
}
```

검증 (서버가 모두 다시 확인한다. 화면에서 보낸 금액은 받지 않는다):

| 항목 | 규칙 | 실패 시 |
|---|---|---|
| 상품 | `ON_SALE`이고 `INTERNAL` | 400 `VALIDATION` |
| 회차 | 그 상품의 회차이고 예약 가능 | 409 `SESSION_CLOSED` |
| items | 1개 이상, `quantity` 1 이상, `priceCode`가 그 상품의 가격 종류 | 400 `VALIDATION` |
| 합계 인원 | `Σ quantity × personsPerUnit` ≥ 1. 0명은 예약할 수 없다 | 400 `VALIDATION` |
| 좌석 | 합계 인원 ≤ 예약 가능 좌석 | 409 `SOLD_OUT` |
| bookerName | 앞뒤 공백 제거 후 2~50자 | 400 `VALIDATION` |
| bookerPhone | 숫자 외 문자를 제거한 뒤 9~11자리 | 400 `VALIDATION` |
| recommendationSessionId | 없어도 됨. 있으면 존재하는 세션 | 없는 값이면 무시하고 null로 저장 |

처리 (한 트랜잭션):

1. 회차 행을 잠근다(`FOR UPDATE`).
2. 좌석을 다시 확인한다.
3. 주문번호를 만든다(`02` 문서 5.1절 형식. 겹치면 다시 만든다).
4. `reservation`(`RESERVED`), `reservation_item`을 저장한다. 단가는 서버가 `product_price`에서 가져온다. 가격표가 없는 상품은 `priceCode`로 `ADULT`만 받고, 선택한 회차의 `adult_price`를 단가로, "성인"을 이름으로 쓴다.
5. `local_reserved_count += 합계 인원`.

응답 201: 예약 정보(5.3).

### 5.2 POST /api/reservations/lookup

요청: `{ "orderNo": "KN261209-A3F9K2", "bookerName": "홍길동" }`

- 주문번호는 대소문자를 구분하지 않고, 앞뒤 공백을 제거해 비교한다.
- 이름은 앞뒤 공백을 제거해 정확히 일치해야 한다.
- 둘 중 하나라도 맞지 않으면 404 `NOT_FOUND`, 문구는 "예약 정보를 찾을 수 없습니다. 주문번호와 이름을 확인해 주세요."로 통일한다(어느 쪽이 틀렸는지 알려주지 않는다).
- 더미 예약(`is_dummy = true`)은 조회되지 않는다.

응답 200: 예약 정보(5.3).

이름을 주소에 넣지 않기 위해 GET이 아니라 POST다. 예약 완료 화면과 결제 완료 화면도 이 API로 예약 정보를 가져온다(화면이 주문번호와 이름을 `sessionStorage`에 보관한다).

### 5.3 예약 정보 (공통 응답)

```json
{
  "orderNo": "KN261209-A3F9K2",
  "status": "RESERVED",
  "payable": true,
  "productId": 12,
  "productTitle": "잣향기 따라 힐링여행 잣향기 푸른숲",
  "productImageUrl": "https://www.korailtravel.com/....jpg",
  "departDate": "2026-12-19",
  "durationLabel": "당일",
  "bookerName": "홍길동",
  "bookerPhone": "01012345678",
  "items": [
    { "label": "만 12세 이상", "unitPrice": 59000, "quantity": 2, "amount": 118000 },
    { "label": "만 12세 미만", "unitPrice": 54000, "quantity": 1, "amount": 54000 }
  ],
  "totalPeople": 3,
  "totalAmount": 172000,
  "reservedAt": "2026-12-09T15:30:00+09:00",
  "paidAt": null
}
```

`payable`은 `status = 'RESERVED'`이고 출발일이 오늘(KST)이거나 그 이후(`depart_date >= 오늘`)일 때 true다. 화면은 이 값으로 결제하기 버튼을 보여줄지 정한다.

## 6. 결제 (토스페이먼츠 테스트 키)

실제 결제는 일어나지 않는다. 테스트 키만 쓰고 라이브 키는 쓰지 않는다.
**연동 코드를 쓰기 전에 토스페이먼츠 공식 문서(docs.tosspayments.com)에서 현재 SDK 사용법과 승인 API를 확인한다.** 아래는 흐름과 우리 서버의 규칙이다.

### 6.1 흐름

```
1. 화면: 예약 완료 화면에서 결제위젯(결제수단, 약관)을 그리고 고객이 결제수단 선택·약관 동의 후 "결제하기" 클릭
     위젯 금액 설정: amount = totalAmount
2. 화면: 토스페이먼츠 SDK(주문서형)로 결제 요청
     orderId    = 주문번호 (orderNo)
     orderName  = 상품명 (길면 앞 50자)
     successUrl = {화면 주소}/payment/success
     failUrl    = {화면 주소}/payment/fail
3. 고객: 결제창에서 결제 수단 선택, 진행 (테스트 환경이라 실제 출금 없음)
4. 토스: successUrl 로 이동시키며 paymentKey, orderId, amount 를 쿼리로 붙여줌
5. 화면: POST /api/payments/confirm 호출
6. 서버: 금액 검증 → 토스 승인 API 호출 → 예약을 PAID로 변경
7. 화면: "결제되었습니다" 팝업 → 닫으면 예약 완료 화면(결제 완료 상태)
```

- 화면에는 클라이언트 키(`VITE_TOSS_CLIENT_KEY`)만 둔다. 시크릿 키(`TOSS_SECRET_KEY`)는 서버 환경변수에만 둔다.
- 결제 방식은 결제위젯의 **주문서형**이다. 키는 `test_gck_...`(결제위젯 연동 키)를 쓰고, API 개별 연동 키(`test_ck_...`)는 이 방식에서 쓸 수 없다. 서버의 시크릿 키도 같은 계정의 결제위젯 연동 시크릿 키(`test_gsk_...`)를 쓴다.

### 6.2 POST /api/payments/confirm

요청: `{ "paymentKey": "tgen_...", "orderId": "KN261209-A3F9K2", "amount": 172000 }`

처리:

1. `orderId`로 예약을 찾는다. 없으면 404.
2. 예약이 이미 `PAID`면 승인 API를 다시 부르지 않고 예약 정보를 그대로 돌려준다(새로고침 대비).
3. 예약이 `CANCELLED`면 409 `RESERVATION_CANCELLED`.
4. `amount`가 `reservation.total_amount`와 다르면 400 `AMOUNT_MISMATCH`. 승인 API를 부르지 않는다.
5. 토스 승인 API 호출: `POST https://api.tosspayments.com/v1/payments/confirm`, 헤더 `Authorization: Basic base64("{TOSS_SECRET_KEY}:")`, 본문 `{ paymentKey, orderId, amount }`.
6. 성공: `payment`(`DONE`, 응답 원문 저장), `reservation.status = 'PAID'`, `paid_at` 기록. 응답 200으로 예약 정보(5.3).
7. 실패: `payment`(`FAILED`, 응답 원문 저장). 응답 402 `PAYMENT_FAILED`, `message`는 토스가 준 사유. 예약은 `RESERVED`로 남는다.

5~6번은 예약 행을 잠근 상태에서 처리해 같은 예약이 두 번 승인되지 않게 한다.

### 6.3 결제 실패·취소

토스가 `failUrl`로 보낸 경우 서버 호출은 필요 없다. 화면이 사유를 보여주고 예약 완료 화면으로 돌아가는 버튼을 둔다. 예약은 `RESERVED`로 남아 다시 결제할 수 있다.

## 7. 관리자 API

### 7.1 POST /api/admin/login

요청: `{ "username": "admin", "password": "..." }`
응답 200: `{ "accessToken": "eyJ...", "expiresIn": 28800 }`
실패: 401 `UNAUTHORIZED`, 문구 "아이디 또는 비밀번호가 올바르지 않습니다."

### 7.2 GET /api/admin/reservations

쿼리:

| 이름 | 설명 |
|---|---|
| keyword | 주문번호, 예약자 이름, 상품명 중 하나에 포함되면 검색 |
| orderNo, bookerName | 각각 정확히 지정해 검색 (이름 + 주문번호 조회용) |
| status | `RESERVED` / `PAID` / `CANCELLED` |
| from, to | 예약일 범위 (`YYYY-MM-DD`, 양 끝 포함) |
| includeDummy | 기본 false |
| page, size | 기본 0, 20. 최신 예약 순 |

응답 200:

```json
{
  "content": [
    {
      "id": 41, "orderNo": "KN261209-A3F9K2", "bookerName": "홍길동", "bookerPhone": "01012345678",
      "productTitle": "잣향기 따라 힐링여행 잣향기 푸른숲", "departDate": "2026-12-19",
      "totalPeople": 3, "totalAmount": 172000, "status": "RESERVED",
      "reservedAt": "2026-12-09T15:30:00+09:00", "isDummy": false
    }
  ],
  "page": 0, "size": 20, "totalElements": 1
}
```

### 7.3 GET /api/admin/reservations/{id}

5.3의 예약 정보에 아래를 더한다.

```json
{
  "id": 41,
  "isDummy": false,
  "cancelledAt": null,
  "recommendation": { "sessionId": "6f1c...", "ageBand": "A30", "gender": "NONE", "departRegion": "CAPITAL" },
  "payments": [
    { "provider": "TOSS", "method": "카드", "amount": 172000, "status": "DONE", "approvedAt": "2026-12-09T15:32:10+09:00" }
  ]
}
```

### 7.4 PATCH /api/admin/reservations/{id}/status

요청: `{ "status": "CANCELLED" }`

| 현재 | 바꿀 수 있는 값 | 처리 |
|---|---|---|
| RESERVED | PAID | `payment`(provider `ADMIN`, `DONE`) 추가, `paid_at` 기록 |
| RESERVED, PAID | CANCELLED | `cancelled_at` 기록. 더미가 아니면 회차의 `local_reserved_count -= total_people` (0 미만이 되지 않게) |
| CANCELLED | 없음 | 409 `INVALID_TRANSITION` |

토스 결제 취소 API는 부르지 않는다(테스트 결제라 환불할 돈이 없다).
응답 200: 7.3과 같은 모양.

### 7.5 통계

공통 쿼리: `from`, `to`(추천 세션 생성일 기준, 없으면 전체), `includeDummy`(기본 true. 시연용 화면이라 더미를 포함해 보여주는 것이 기본).

**GET /api/admin/stats/summary**: 단계별 건수

```json
{ "started": 320, "completed": 281, "reserved": 96, "paid": 61, "externalClicks": 22 }
```

- `started`: 추천 세션 수. `completed`: `COMPLETED` 세션 수.
- `reserved`: 추천 세션에 연결된 예약 수(`CANCELLED` 포함, 결제하지 않은 예약 포함). `paid`: 그중 `PAID`.
- `externalClicks`: 코레일 사이트 이동 수.

**GET /api/admin/stats/users**: 이용자 분포

```json
{
  "ageBand":      [ { "code": "A30", "label": "30대", "count": 88 } ],
  "gender":       [ { "code": "FEMALE", "label": "여", "count": 150 } ],
  "departRegion": [ { "code": "CAPITAL", "label": "수도권", "count": 240 } ],
  "people":       [ { "value": 2, "count": 130 } ],
  "travelMonth":  [ { "month": "2026-12", "count": 190 }, { "month": "UNDECIDED", "count": 60 } ]
}
```

모든 코드값을 0건이어도 내려준다(차트 축이 흔들리지 않게). `ageBand`에는 `NONE`("선택 안 함")이 마지막 항목으로 들어 있다(3.1).

**GET /api/admin/stats/questions**: 질문별 응답

```json
[
  {
    "questionCode": "Q02", "text": "어떤 풍경이 보고 싶으세요?", "askedCount": 270,
    "options": [
      { "label": "바다와 섬", "count": 120, "ratio": 0.444 },
      { "label": "산과 숲", "count": 90, "ratio": 0.333 },
      { "label": "마을과 도시", "count": 30, "ratio": 0.111 },
      { "label": "상관없어요", "count": 30, "ratio": 0.111 }
    ]
  }
]
```

`ratio`의 분모는 그 질문을 받은 사람 수(`askedCount`)다. 사람마다 받는 질문이 다르기 때문이다.

**한 번도 답하지 않은 질문은 응답에서 뺀다.** 질문 풀은 16개(`Q01`~`Q16`)지만 배열 길이는 고정이 아니다. 데이터가 적을수록 짧고(운영 초기에 13개, 로컬 15개), 아무도 답하지 않은 질문에 누군가 답하면 늘어난다. 순서는 질문 풀 순서다. 화면은 배열 길이나 `Q` 번호가 연속이라고 가정하지 말고 `questionCode`로 다룬다. 응답이 빈 배열이면 "아직 데이터가 없습니다"를 보여 준다. 이 규칙은 `includeDummy`, `from`, `to`로 좁힌 결과에도 똑같이 적용된다(좁힌 범위에서 답이 없는 질문은 빠진다).

**GET /api/admin/stats/products**: 상품별 (추가 쿼리 `ageBand`, `gender`로 좁혀 보기)

```json
[
  {
    "productId": 12, "title": "잣향기 따라 힐링여행 잣향기 푸른숲", "bookingType": "INTERNAL",
    "recommendedCount": 74, "reservedCount": 21, "paidCount": 13, "externalClickCount": 0
  }
]
```

`recommendedCount` 내림차순. `reservedCount`는 `RESERVED` + `PAID` + `CANCELLED`.

## 8. 내부 API

`POST /internal/crawl`: `04` 문서 8.2절. 헤더 `X-Job-Token`이 환경변수 `CRAWL_TOKEN`과 같아야 한다. `/api` 밖에 두고 화면에서 부르지 않는다.
