# 03. 추천 로직 명세서

조건 입력 → 취향 질문(자동 선택형, 최대 10개) → 추천 결과(최대 3개)의 계산 규칙이다.
모든 계산은 서버에서 한다. 화면은 서버가 준 질문, 게이지 값, 진행도를 그대로 보여준다.
이 문서의 숫자(가중치, 기준값)는 `RecommendationProperties` 같은 설정 클래스 한 곳에 모아 쉽게 바꿀 수 있게 한다.

## 1. 전체 흐름

```
1. 조건 입력 저장 → recommendation_session 생성
2. 후보 상품 걸러내기 (4절)
3. 반복:
   a. 후보별 점수 계산 (5절)
   b. 진행도 계산 (6절)
   c. 종료 조건 확인 (7.2절) → 끝이면 4번으로
   d. 다음 질문 고르기 (7.1절) → 고를 질문이 없으면 4번으로
   e. 고객의 답 저장
4. 상위 3개 선정 (8절) → recommendation_result 저장, 세션 COMPLETED
```

추천 세션은 서버에 상태를 저장하지 않는다. 매 요청마다 DB의 조건과 답 기록으로 후보와 점수를 다시 계산한다. 상품이 60여 개라 성능 문제는 없다.

## 2. 속성과 값

상품 태그(`product_tag`)와 질문 선택지(`question_option.value`)가 같은 코드를 쓴다.

| 속성 코드 | 뜻 | 값 코드 | 태그 출처 |
|---|---|---|---|
| DURATION | 일정 길이 | `DAY`(당일), `STAY`(숙박. 무박2일 포함) | DATA |
| PRICE | 가격대 | `LOW`(5만 원 이하), `MID`(5만 원 초과 ~ 10만 원 이하), `HIGH`(10만 원 초과). 기준은 `min_price` | DATA |
| TRAIN | 이용 열차 | `KTX`(고속), `TOUR`(관광전용), `REGULAR`(일반) | DATA |
| REGION | 여행 지역 | `CAPITAL`(수도권), `GANGWON`(강원), `CHUNGCHEONG`(충청), `GYEONGSANG`(경상), `JEOLLA`(전라) | DATA |
| DEPART_TIME | 출발 시간 | `EARLY`(08시 이전 출발), `LATE`(08시 이후) | DATA |
| SCENERY | 풍경 | `SEA`(바다·섬), `MOUNTAIN`(산·숲), `CITY`(마을·도시) | AI |
| THEME | 테마 | `FESTIVAL`(축제·행사), `NATURE`(자연 휴식), `HISTORY`(역사·문화), `EXPERIENCE`(체험) | AI |
| COMPANION | 어울리는 동행 | `KIDS`(아이), `PARENTS`(부모님), `COUPLE_FRIENDS`(연인·친구), `SOLO`(혼자) | AI |
| FOOD | 먹거리 비중 | `FOCUS`(먹거리 중심), `NORMAL` | AI |
| ACTIVITY | 걷는 양 | `HIGH`, `LOW` | AI |
| SEASON | 계절감 | `WINTER`(눈, 크리스마스, 해돋이 등 겨울 분위기), `NONE` | AI |
| PACE | 진행 방식 | `GUIDED`(안내 따라 알차게), `FREE`(자유 시간 많음) | AI |
| MARKET | 전통시장 | `YES`, `NO` | AI |
| PHOTO | 사진 명소 | `YES`, `NO` | AI |
| REST | 휴식 | `YES`(온천, 숲, 치유), `NO` | AI |
| MOOD | 분위기 | `TRENDY`(새로 뜨는 곳), `TRADITIONAL`(고택, 사찰, 옛 마을) | AI |

- 한 상품이 한 속성에 값을 여러 개 가질 수 있다 (예: SCENERY에 `SEA`, `MOUNTAIN`).
- DATA 속성은 수집할 때 매번 다시 계산한다. 표에서 출처가 AI인 속성은 상품이 처음 등록될 때 한 번 만든다. 이번 범위에서는 수동 태그 파일과 규칙 기반으로 만들고, AI 연동은 뒤로 미룬다(9절).
- REGION은 사이트의 지역 분류를 위 5개 값으로 옮긴다. 사이트 분류가 5개와 다르면 상품명과 해시태그의 지명으로 판단한다. 판단할 수 없으면 태그를 붙이지 않는다.
- DEPART_TIME은 일정표에서 출발 시각을 읽을 수 있을 때만 붙인다.

## 3. 질문 풀 (16개)

모든 질문의 마지막 선택지는 "상관없어요"(`value = null`)다. 표에서는 생략했다.
문구는 초안이며 바꿔도 된다. 바꿀 때는 값 코드 연결만 유지한다.

| 코드 | 질문 | 속성 | 선택지 → 값 |
|---|---|---|---|
| Q01 | 얼마나 다녀오고 싶으세요? | DURATION | 당일로 가볍게 → `DAY` / 하룻밤 이상 묵으며 → `STAY` |
| Q02 | 어떤 풍경이 보고 싶으세요? | SCENERY | 바다와 섬 → `SEA` / 산과 숲 → `MOUNTAIN` / 마을과 도시 → `CITY` |
| Q03 | 이번 여행에서 가장 하고 싶은 건요? | THEME | 축제와 행사 즐기기 → `FESTIVAL` / 자연 속에서 쉬기 → `NATURE` / 역사와 문화 둘러보기 → `HISTORY` / 직접 해보는 체험 → `EXPERIENCE` |
| Q04 | 누구와 떠나시나요? | COMPANION | 아이와 함께 → `KIDS` / 부모님과 → `PARENTS` / 연인이나 친구와 → `COUPLE_FRIENDS` / 혼자 → `SOLO` |
| Q05 | 먹거리는 얼마나 중요하세요? | FOOD | 맛집과 특산물이 꼭 있어야 해요 → `FOCUS` / 있으면 좋아요 → `NORMAL` |
| Q06 | 얼마나 걸어도 괜찮으세요? | ACTIVITY | 많이 걸어도 좋아요 → `HIGH` / 편하게 다니고 싶어요 → `LOW` |
| Q07 | 예산은 1인당 어느 정도 생각하세요? | PRICE | 5만 원 이하 → `LOW` / 5만~10만 원 → `MID` / 10만 원 이상 → `HIGH` |
| Q08 | 어떤 기차를 타고 싶으세요? | TRAIN | 빠른 KTX → `KTX` / 창밖을 즐기는 관광열차 → `TOUR` / 느긋한 일반열차 → `REGULAR` |
| Q09 | 가보고 싶은 지역이 있으세요? | REGION | 강원 → `GANGWON` / 충청 → `CHUNGCHEONG` / 경상 → `GYEONGSANG` / 전라 → `JEOLLA` / 수도권 → `CAPITAL` |
| Q10 | 겨울 분위기를 느끼고 싶으세요? | SEASON | 눈과 크리스마스 분위기가 좋아요 → `WINTER` / 계절 느낌은 없어도 돼요 → `NONE` |
| Q11 | 일정은 어떤 쪽이 편하세요? | PACE | 안내에 따라 알차게 → `GUIDED` / 자유 시간이 넉넉하게 → `FREE` |
| Q12 | 전통시장 구경을 좋아하세요? | MARKET | 좋아해요 → `YES` / 별로예요 → `NO` |
| Q13 | 사진 찍기 좋은 곳이 중요하세요? | PHOTO | 중요해요 → `YES` / 그렇지 않아요 → `NO` |
| Q14 | 여행에서 쉬는 시간이 필요하세요? | REST | 온천이나 숲에서 푹 쉬고 싶어요 → `YES` / 부지런히 돌아다니고 싶어요 → `NO` |
| Q15 | 새로 생긴 곳과 오래된 곳 중 어디가 끌리세요? | MOOD | 요즘 뜨는 곳 → `TRENDY` / 오래된 고택과 사찰 → `TRADITIONAL` |
| Q16 | 아침 일찍 출발해도 괜찮으세요? | DEPART_TIME | 일찍 출발해도 좋아요 → `EARLY` / 여유 있게 출발하고 싶어요 → `LATE` |

Q16은 `enabled = false`로 시작한다. 수집에서 출발 시각이 안정적으로 읽히는 것을 확인한 뒤 켠다.

## 4. 후보 걸러내기

조건 입력값으로 후보 집합 C를 만든다. 아래를 모두 만족하는 상품이 후보다.

1. `product.status = 'ON_SALE'`
2. 예약 방식별 조건
   - `INTERNAL`: 예약 가능한 회차(`02` 문서 2.3절) 중 예약 가능 좌석이 입력 인원 이상인 회차가 1개 이상 있다.
   - `EXTERNAL_LINK`: 조건 없이 통과한다.
3. 출발 지역
   - 고객이 `CAPITAL`: `depart_region = 'GYEONGSANG'`인 상품을 제외한다.
   - 고객이 `GYEONGSANG`: 제외하지 않는다. 대신 5절의 지역 가산점을 준다.
   - 고객이 `OTHER`: 제외하지 않는다.

여행 날짜는 걸러내는 데 쓰지 않고 가산점(5절)과 정렬에만 쓴다.
나이와 성별은 추천에 쓰지 않는다.

후보가 0개면 질문 없이 바로 "조건에 맞는 상품이 없습니다" 결과를 돌려준다.

## 5. 점수 계산

상품 p의 점수는 `답 점수 + 가산점`이다.

### 5.1 답 점수

"상관없어요"가 아닌 답 하나마다(질문의 속성 a, 고른 값 v):

| 상황 | 점수 |
|---|---|
| 상품에 태그 (a, v)가 있다 | 2 |
| 상품에 속성 a의 태그가 하나도 없다 (모름) | 1 |
| 상품에 속성 a의 태그가 있지만 v는 없다 | 0 |

"상관없어요"는 모든 상품에 0점이고, 아래 M에도 넣지 않는다.

### 5.2 가산점

| 조건 | 점수 |
|---|---|
| 여행 날짜를 입력했고, `INTERNAL` 상품에 희망일 앞뒤 7일 안의 예약 가능한 회차가 있다 | +1 |
| 여행 날짜를 입력했고, `EXTERNAL_LINK` 상품이다 | +1 |
| 고객이 `GYEONGSANG`이고 상품의 `depart_region = 'GYEONGSANG'`이다 | +2 |

### 5.3 정렬 순서

1. 점수 내림차순
2. 가장 가까운 출발일이 빠른 순. 여행 날짜를 입력했으면 희망일과의 날짜 차이가 작은 순이고 `EXTERNAL_LINK`는 차이 0으로 본다. 여행 날짜를 입력하지 않았으면 `EXTERNAL_LINK`는 출발일이 없으므로 `INTERNAL` 상품 뒤에 둔다
3. `min_price` 오름차순 (null은 맨 뒤)
4. `id` 오름차순

## 6. 추천 진행도

질문 화면에 보여주는 0~100 값이다. 답할 때마다 다시 계산한다.

```
n      = "상관없어요"가 아닌 답의 수
M      = 2 × n                       (받을 수 있는 최대 답 점수)
top3   = 정렬 상위 3개(3개 미만이면 있는 만큼)의 답 점수 평균
s4     = 4위의 답 점수 (후보가 3개 이하면 0)

n = 0 이면 progress = 0
그 외:
  fit      = top3 / M                (상위 후보가 답과 얼마나 맞는지)
  gap      = (top3 - s4) / M         (상위 후보가 나머지와 얼마나 벌어졌는지)
  maturity = min(1, n / 5)           (답이 쌓인 정도)
  progress = round(100 × (0.6 × fit + 0.4 × gap) × maturity)
  0 ~ 100 범위로 자른다
```

진행도 계산에는 답 점수만 쓴다(가산점 제외).

성질:
- 앞선 답과 잘 맞는 상품이 계속 남으면 `fit`이 유지되고 `maturity`가 올라 진행도가 오른다.
- 상위 후보와 맞지 않는 답을 고르면 `fit`이 떨어져 진행도가 내려간다.
- "상관없어요"를 고르면 변하지 않는다.

### 계산 예시

후보 4개, 답 점수가 아래와 같을 때:

| 시점 | n | 답 점수 (정렬 후) | top3 | s4 | fit | gap | maturity | progress |
|---|---|---|---|---|---|---|---|---|
| 1번째 답 | 1 | 2, 2, 2, 0 | 2.00 | 0 | 1.00 | 1.00 | 0.2 | 20 |
| 2번째 답 | 2 | 4, 4, 2, 2 | 3.33 | 2 | 0.83 | 0.33 | 0.4 | 25 |
| 3번째 답 (잘 맞음) | 3 | 6, 6, 4, 2 | 5.33 | 2 | 0.89 | 0.56 | 0.6 | 45 |
| 4번째 답 (엇갈림) | 4 | 6, 6, 6, 4 | 6.00 | 4 | 0.75 | 0.25 | 0.8 | 44 |
| 5번째 답 (잘 맞음) | 5 | 8, 8, 8, 4 | 8.00 | 4 | 0.80 | 0.40 | 1.0 | 64 |

4번째 답에서 상위 후보들이 점수를 얻지 못해 진행도가 45에서 44로 내려갔다. 이 표를 단위 테스트의 기대값으로 쓴다.

### 기준값 조정 (B4에서 반드시 확인)

이 절의 가중치(0.6, 0.4), `maturity`의 5, 그리고 7.2절의 조기 종료 기준 85는 **초기값**이다. 후보가 50개 안팎이고 태그 없는 속성이 1점을 받기 때문에, 4위 점수가 잘 떨어지지 않아 진행도가 60~80에서 멈추고 조기 종료가 거의 일어나지 않을 수 있다.

B4에서 실제 수집 상품과 태그로 아래를 확인하고, 결과를 사용자에게 보고한 뒤 기준값을 정한다.

1. 답을 무작위로 고른 가상 세션 200개 이상을 돌려 최종 진행도의 분포와 질문 수의 분포를 낸다.
2. 조기 종료(7.2절 2번)가 세션의 20~50%에서 일어나고, 질문 5개 이후의 진행도가 대체로 70 이상이 되도록 종료 기준과 가중치를 조정한다.
3. 정한 값은 `RecommendationProperties`와 이 문서에 반영한다. 계산식 자체를 바꿔야 하면 코드를 바꾸기 전에 사용자에게 먼저 묻는다.

위 계산 예시 표는 식이 바뀌지 않는 한 그대로 유효하다(가중치를 바꾸면 표의 값도 함께 고친다).

## 7. 다음 질문 고르기와 종료

### 7.1 다음 질문 고르기

1. 대상 질문: `enabled = true`이고 이 세션에서 아직 묻지 않은 질문.
2. 기준 집합 T: 답이 하나도 없으면 후보 전체 C, 있으면 정렬 상위 12개(후보가 12개 미만이면 전체).
3. 각 질문 q(속성 a)에 대해 변별력 D(q)를 계산한다.

```
n_v = T 안에서 태그 (a, v)를 가진 상품 수   (질문 q의 선택지 값 v마다)
S   = n_v의 합
u   = T 안에서 속성 a의 태그가 하나도 없는 상품 수

S = 0 이면 D = 0
그 외:
  impurity = 1 - Σ (n_v / S)²        (값이 고르게 나뉠수록 크다)
  coverage = (|T| - u) / |T|          (태그가 있는 상품 비율)
  D = impurity × coverage
```

4. D가 가장 큰 질문을 고른다. 동점이면 `sort_order`가 작은 질문.
5. 가장 큰 D가 0.15 미만이면 "물어볼 만한 질문이 없음"으로 보고 종료한다.

예: T가 10개이고 SCENERY 태그가 SEA 4개, MOUNTAIN 4개, CITY 2개, 태그 없음 0개면
`impurity = 1 - (0.4² + 0.4² + 0.2²) = 0.64`, `coverage = 1`, `D = 0.64`.
DURATION이 DAY 9개, STAY 1개면 `impurity = 1 - (0.81 + 0.01) = 0.18`, `D = 0.18`.
SCENERY 질문이 먼저 나온다.

### 7.2 종료 조건

아래 중 하나라도 맞으면 질문을 끝내고 결과를 만든다.

1. 답한 질문 수(`asked_count`, 상관없어요 포함)가 10이다.
2. 답한 질문 수가 5 이상이고 진행도가 85 이상이다. (85는 초기값. 6절 "기준값 조정"에 따라 B4에서 정한다)
3. 7.1의 5번(물어볼 만한 질문이 없음).
4. 후보가 3개 이하다 (더 물어도 결과가 달라지지 않는다). 단, 질문을 하나도 하지 않은 상태에서 후보가 1~3개면 질문 없이 바로 결과를 보여준다.

## 8. 결과 선정

1. 후보를 5.3의 순서로 정렬한다.
2. 위에서부터 차례로 고른다. 아래 경우는 건너뛴다.
   - `series_key`가 이미 고른 상품과 같다(`series_key`가 null이면 겹치지 않는 것으로 본다).
   - `EXTERNAL_LINK` 상품인데 이미 `EXTERNAL_LINK` 상품을 1개 골랐다. 결과 3개 중 `EXTERNAL_LINK`는 최대 1개다(시제품의 예약·결제로 이어지는 상품이 결과에 남도록).
3. 3개가 차면 멈춘다. 후보가 모자라면 있는 만큼만 고른다. `EXTERNAL_LINK` 제한 때문에 3개를 채우지 못해도 제한을 풀지 않는다.
4. `recommendation_result`에 순위와 점수를 저장하고 세션을 `COMPLETED`로 바꾼다.

결과 화면에 내려주는 값: 상품 정보, `comment`, `min_price`, 가장 가까운 출발일(여행 날짜를 입력했으면 희망일에 가장 가까운 예약 가능 회차), `booking_type`, `external_url`.

`comment`가 비어 있으면 아래 기본 문장을 쓴다: "선택하신 취향과 잘 맞는 상품이에요."

### 코레일 열차 5개의 시드 태그와 코멘트 (초안)

운행 구간은 바뀔 수 있으므로 값은 초안이다. 가격 태그는 붙이지 않는다(중립 점수).

| 상품 | series_key | 태그 | 코멘트 |
|---|---|---|---|
| 동해산타열차 | `korail-santa` | DURATION=DAY, TRAIN=TOUR, REGION=GANGWON·GYEONGSANG, SCENERY=SEA·MOUNTAIN, THEME=NATURE, COMPANION=KIDS·COUPLE_FRIENDS, SEASON=WINTER, ACTIVITY=LOW, PACE=FREE, PHOTO=YES, MOOD=TRENDY | 동해 바다를 따라 달려 분천 산타마을까지 가는 겨울 분위기 열차예요. |
| 백두대간협곡열차 | `korail-vtrain` | DURATION=DAY, TRAIN=TOUR, REGION=GYEONGSANG·GANGWON, SCENERY=MOUNTAIN, THEME=NATURE, COMPANION=PARENTS·COUPLE_FRIENDS, ACTIVITY=LOW, PACE=FREE, PHOTO=YES, REST=YES | 큰 창으로 백두대간 협곡을 천천히 감상하는 열차예요. |
| 남도해양열차 | `korail-strain` | DURATION=DAY, TRAIN=TOUR, REGION=JEOLLA·GYEONGSANG, SCENERY=SEA, THEME=NATURE, COMPANION=PARENTS·COUPLE_FRIENDS, FOOD=FOCUS, ACTIVITY=LOW, PACE=FREE | 남도의 바다와 넉넉한 먹거리를 편하게 즐기는 열차예요. |
| 정선아리랑열차 | `korail-atrain` | DURATION=DAY, TRAIN=TOUR, REGION=GANGWON, SCENERY=MOUNTAIN, THEME=HISTORY, COMPANION=PARENTS·COUPLE_FRIENDS, FOOD=FOCUS, MARKET=YES, MOOD=TRADITIONAL, ACTIVITY=LOW | 정선 산골 풍경과 전통시장을 함께 즐기는 열차예요. |
| 서해금빛열차 | `korail-gtrain` | DURATION=DAY, TRAIN=TOUR, REGION=CHUNGCHEONG·JEOLLA, SCENERY=SEA, THEME=NATURE, COMPANION=PARENTS, FOOD=FOCUS, REST=YES, ACTIVITY=LOW, PACE=FREE | 서해안을 따라 달리며 온돌 좌석에서 쉬어 가는 열차예요. |

## 9. 새 상품 태그 생성

수집에서 새 상품이 등록되면(`tag_status = 'PENDING'`) 수집 작업의 마지막 단계에서 태그를 만든다. 고객이 이용하는 시점에는 AI를 부르지 않는다.

### 9.1 구조

태그를 만드는 길은 세 가지이고, 표의 위에서부터 먼저 쓴다. `ProductTagger` 인터페이스 하나에 구현을 나눠 둔다.

| 구현 | 쓰는 때 | 태그 `source` |
|---|---|---|
| `ManualProductTagger` | 수동 태그 파일(`src/main/resources/tags/manual-tags.json`)에 그 상품의 `goods_num`이 있을 때. **이번 범위의 기본 방식** | `MANUAL` |
| `RuleProductTagger` | 파일에 없는 상품(파일 작성 뒤에 새로 수집된 상품) | `RULE` |
| `AiProductTagger` | 이번 범위에서는 만들지 않는다. 인터페이스만 맞춰 두고, AI 서비스가 정해지면 환경변수 `AI_API_KEY`가 있을 때 `RuleProductTagger`보다 먼저 쓰도록 끼운다 | `AI` |

수동 태그 파일:

- B3 단계에서 첫 수집이 끝난 뒤, 수집된 전체 상품의 상품명·해시태그·여행기간·일정표를 읽고 한 번 작성한다. 작성한 내용은 사용자가 검토한다.
- `goods_num`을 키로 하고, 값은 9.2절의 출력 JSON과 같은 모양(`tags`, `seriesKey`, `comment`)이다.
- 2절에서 출처가 AI인 11개 속성을 가능한 한 모두 채운다. `YES`/`NO`, `HIGH`/`LOW`처럼 값이 둘인 속성은 **해당하지 않는 쪽 값도 적는다**(한쪽 값만 있으면 7.1절의 변별력이 0이 되어 그 질문이 출제되지 않는다).
- 파일을 고친 뒤 다시 적용할 수 있어야 한다. 수집 작업의 태그 단계는 파일에 있는 상품의 `MANUAL` 태그, `series_key`, `comment`를 파일 내용으로 맞춘다(`DATA` 태그는 건드리지 않는다).

규칙 기반은 한쪽 값만 붙이는 속성이 많아 질문 수가 줄어든다. 그래서 시연 전에 새 상품이 많이 들어왔으면 수동 태그 파일을 보충한다.

성공하면 `tag_status = 'DONE'`, 실패하면 `FAILED`로 두고 다음 수집 때 다시 시도한다. 한 상품의 실패가 수집 전체를 멈추면 안 된다.

### 9.2 태그 입력과 출력 형식

수동 태그 파일의 상품 한 건과, 나중에 붙일 AI의 출력이 같은 형식을 쓴다.

입력(태그를 작성할 때 보는 값): 상품명, 해시태그, 여행기간, 일정표 텍스트(최대 3,000자), 기존 `series_key` 목록.

출력은 아래 JSON 모양이다. 값은 2절의 AI 속성 값 코드만 허용하고, 허용되지 않은 값은 버린다. 판단할 수 없는 속성은 빈 배열로 둔다.

```json
{
  "tags": {
    "SCENERY": ["SEA"],
    "THEME": ["FESTIVAL"],
    "COMPANION": ["KIDS", "COUPLE_FRIENDS"],
    "FOOD": ["NORMAL"],
    "ACTIVITY": ["LOW"],
    "SEASON": ["WINTER"],
    "PACE": ["GUIDED"],
    "MARKET": ["NO"],
    "PHOTO": ["YES"],
    "REST": ["NO"],
    "MOOD": ["TRENDY"]
  },
  "seriesKey": "jecheon-christmas",
  "comment": "제천의 크리스마스 마켓과 케이블카를 하루에 즐기는 겨울 여행이에요."
}
```

- `seriesKey`: 날짜나 세부 코스만 다른 같은 계열 상품이면 기존 목록의 키를 그대로 쓰고, 아니면 영문 소문자와 하이픈으로 새 키를 만든다.
- `comment`: 한국어 한 문장, 60자 이내, "~예요/~이에요"체. 가격이나 날짜는 넣지 않는다.

### 9.3 규칙 기반 대체

상품명 + 해시태그 + 일정표에서 키워드를 찾아 태그를 붙인다. 키워드가 없으면 그 속성은 비워 둔다.

| 태그 | 키워드 |
|---|---|
| SCENERY=SEA | 바다, 해변, 섬, 해돋이, 해맞이, 항, 크루즈, 해양 |
| SCENERY=MOUNTAIN | 산, 숲, 휴양림, 자작나무, 계곡, 치유원 |
| SCENERY=CITY | 시티투어, 마을, 거리, 시장, 박물관 |
| THEME=FESTIVAL | 축제, 페스티벌, 마켓, 크리스마스, 불꽃 |
| THEME=NATURE | 힐링, 숲, 치유, 정원, 휴양림 |
| THEME=HISTORY | 사찰, 서원, 고택, 유적, 박물관, 성지, 역사 |
| THEME=EXPERIENCE | 체험, 만들기, 레일바이크, 케이블카, 목장 |
| COMPANION=KIDS | 방학, 탐험대, 곤충, 목장, 체험 |
| SEASON=WINTER | 겨울, 눈, 크리스마스, 산타, 해돋이, 새해 |
| MARKET=YES | 시장, 장터 |
| REST=YES | 온천, 치유, 힐링, 족욕 |
| MOOD=TRADITIONAL | 사찰, 고택, 서원, 한옥 |

`series_key`는 상품명에서 날짜 표기(`[12/25]` 등), 이모지, 특수문자를 뺀 앞 12글자로 만든다.
`comment`는 비워 두고 8절의 기본 문장을 쓴다.

## 10. 테스트로 확인할 것

- 6절 예시 표의 진행도 값이 그대로 나온다.
- 7.1 예시에서 SCENERY 질문이 DURATION보다 먼저 선택된다.
- "상관없어요"만 10번 고르면 질문 10개 후 조건 가산점과 정렬 순서만으로 3개가 나온다.
- 같은 `series_key` 상품이 결과에 2개 이상 들어가지 않는다.
- 점수가 가장 높은 3개가 모두 `EXTERNAL_LINK`여도 결과에는 `EXTERNAL_LINK`가 1개만 들어간다.
- 여행 날짜를 입력하지 않았을 때 점수가 같으면 `EXTERNAL_LINK`가 `INTERNAL` 뒤에 온다.
- 수동 태그 파일에 있는 상품은 `MANUAL` 태그가 붙고, 없는 상품은 `RULE` 태그가 붙는다.
- 입력 인원보다 좌석이 적은 회차만 가진 상품은 후보에서 빠진다.
- 고객이 `CAPITAL`이면 `GYEONGSANG` 출발 상품이 결과에 없다.
- 후보가 0개일 때 오류가 아니라 빈 결과가 온다.
- 같은 세션에 같은 질문의 답을 두 번 보내면 거절한다.
