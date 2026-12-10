# 화면 시안 (design/)

프론트엔드 화면을 만들 때 기준으로 삼는 시안입니다.

- 보기용 링크: https://claude.ai/artifact/K3ytZc5DZ8WBpFudy6ZnQv
- 각 `.dc.html` 파일은 화면 한 장입니다. 일반 HTML과 인라인 스타일로 되어 있어 그대로 읽고 React 컴포넌트로 옮기면 됩니다. 파일 안의 `sc-if`, `{{ }}`, `data-` 속성은 시안 도구용 표기이므로 React 상태와 조건부 렌더링으로 바꿉니다.

| 파일 | 화면 | 경로 (06-screens.md 기준) |
|---|---|---|
| Main.dc.html | 시작 | / |
| Conditions.dc.html | 조건 입력 | /start |
| Question.dc.html | 취향 질문 (게이지 10칸, 진행률 카드) | /questions/:sessionId |
| Result.dc.html | 추천 결과 (최대 3개, 코레일 열차는 외부 링크 카드) | /result/:sessionId |
| Product.dc.html | 상품 상세 | /products/:productId |
| Reserve.dc.html | 예약하기 | /products/:productId/reserve |
| Complete.dc.html | 예약 완료와 결제 (결제 완료 팝업 포함) | /reservations/complete |
| Lookup.dc.html | 예약 조회 | /lookup |
| AdminReservations.dc.html | 관리자 예약 관리 | /admin/reservations |
| AdminStats.dc.html | 관리자 통계 | /admin/stats |

## 공통 스타일

- 색: 남색 #12305B (주 색), 글자 #17212E, 보조 글자 #56657A, 선 #DCE3EC, 배경 #F3F6FA, 강조 #F2A413 (진행률과 핵심 표시에만 사용)
- 글꼴: IBM Plex Sans KR
- 고객 화면은 모바일 폭 390px 기준이고 데스크톱에서는 가운데 정렬된 좁은 열로 보여 줍니다. 관리자 화면은 1280px 기준입니다.

## 주의

- 시안의 가격, 잔여 좌석, 통계 숫자, 상품 사진 자리는 모두 예시입니다. 실제 값은 API 응답을 씁니다.
- 화면 동작과 문구가 `06-screens.md` 와 다르면 `06-screens.md` 가 우선입니다. 경로도 `06-screens.md` 의 표를 따릅니다.
- 시안에 빠진 요소는 `06-screens.md` 대로 넣습니다: 관리자 예약 목록의 연락처 열(3.3절), 통계의 인원 막대와 모든 질문의 응답(3.5절).
- 시안이 없는 화면(결제 승인 처리, 결제 실패, 관리자 로그인, 관리자 예약 상세, 없는 경로)은 `06-screens.md` 의 구성에 위 공통 스타일을 적용해 만듭니다.
