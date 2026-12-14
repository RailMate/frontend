// 인원(가격 종류)을 나이 많은 순으로 보여주기 위한 정렬. 서버가 주는 순서는 바꾸지 않고 화면에서만 정렬한다.
// 알 수 없는 코드(객실 R1·R2 등)는 서로의 순서를 그대로 두고 알려진 코드 뒤에 놓는다.

const AGE_RANK: Record<string, number> = { SENIOR: 0, ADULT: 1, CHILD: 2 }

export function sortByAgeDesc<T extends { code: string }>(prices: readonly T[]): T[] {
  const rank = (code: string) => AGE_RANK[code] ?? Number.MAX_SAFE_INTEGER
  return prices
    .map((price, index) => ({ price, index }))
    .sort((a, b) => rank(a.price.code) - rank(b.price.code) || a.index - b.index)
    .map(({ price }) => price)
}
