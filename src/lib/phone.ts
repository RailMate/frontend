/** 숫자만 저장된 연락처를 보기 좋게 나눈다. 모르는 모양이면 그대로 돌려준다. */
export function formatPhone(digits: string): string {
  if (/^02\d{7,8}$/.test(digits)) return digits.replace(/^(02)(\d{3,4})(\d{4})$/, '$1-$2-$3')
  if (/^\d{10,11}$/.test(digits)) return digits.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3')
  return digits
}
