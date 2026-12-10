/** 숫자만 저장된 연락처를 보기 좋게 나눈다. 모르는 모양이면 그대로 돌려준다. */
export function formatPhone(digits: string): string {
  if (/^02\d{7,8}$/.test(digits)) return digits.replace(/^(02)(\d{3,4})(\d{4})$/, '$1-$2-$3')
  if (/^\d{10,11}$/.test(digits)) return digits.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3')
  return digits
}

/** 입력창용: 숫자만 남기고 타이핑하는 동안 하이픈을 붙인다. 02는 최대 10자리, 그 밖에는 최대 11자리. */
export function formatPhoneInput(raw: string): string {
  const all = raw.replace(/\D/g, '')
  const prefixLength = all.startsWith('02') ? 2 : 3
  const digits = all.slice(0, prefixLength === 2 ? 10 : 11)
  if (digits.length <= prefixLength) return digits
  const prefix = digits.slice(0, prefixLength)
  const rest = digits.slice(prefixLength)
  if (rest.length <= 3) return `${prefix}-${rest}`
  if (rest.length <= 7) return `${prefix}-${rest.slice(0, 3)}-${rest.slice(3)}`
  return `${prefix}-${rest.slice(0, 4)}-${rest.slice(4)}`
}
