// 차트 색은 디자인 토큰의 남색 계열만 쓴다. 순위가 높을수록 진하다.
export const SHADES = ['var(--navy)', 'var(--navy-2)', 'var(--ctl)', 'var(--off)', 'var(--tint)'] as const

export function shadeAt(index: number): string {
  return SHADES[Math.min(index, SHADES.length - 1)]
}

export interface ShareItem {
  label: string
  count: number
}

/** 많은 순으로 정렬한다. 색과 범례가 같은 순서를 따른다. */
export function byRank(items: ShareItem[]): ShareItem[] {
  return [...items].sort((a, b) => b.count - a.count)
}
