/**
 * 가격 종류 이름과 수량을 한 줄 문구로 만든다.
 * 객실 상품("1인 1실", "2인 1실")은 수량이 방 개수이므로 "실", 연령별 상품은 "명"을 붙인다.
 * 예: ("만 12세 이상", 2) → "만 12세 이상 2명", ("2인 1실", 2) → "2인 1실 2실"
 */
export function quantityText(label: string, quantity: number): string {
  return `${label} ${quantity}${label.trim().endsWith('실') ? '실' : '명'}`
}
