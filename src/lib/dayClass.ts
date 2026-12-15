import { dayOfWeek, parseYmd } from './date'
import { HOLIDAYS } from './holidays'

/** 일요일·공휴일은 빨강("sun"), 토요일은 파랑("sat"). 공휴일이 토요일이어도 빨강이 우선한다. */
export function dayClass(date: string): string {
  const { year, month, day } = parseYmd(date)
  const dow = dayOfWeek(year, month, day)
  if (dow === 0 || HOLIDAYS.has(date)) return ' sun'
  if (dow === 6) return ' sat'
  return ''
}
