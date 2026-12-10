/** 59000 → "59,000원" */
export function formatWon(amount: number): string {
  return `${String(Math.trunc(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}원`
}
