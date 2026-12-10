import { recordExternalClick } from '../api/products'

interface ExternalLinkButtonProps {
  productId: number
  url: string
  /** 추천 세션 id (있으면 이동 기록에 함께 보낸다) */
  sessionId?: string | null
}

/** "코레일에서 예매하기": 이동 기록을 남기고 새 탭으로 연다. 기록이 실패해도 이동은 막지 않는다. */
export function ExternalLinkButton({ productId, url, sessionId }: ExternalLinkButtonProps) {
  return (
    <a
      className="btn btn-primary"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        recordExternalClick(productId, sessionId ?? undefined).catch(() => undefined)
      }}
    >
      코레일에서 예매하기
    </a>
  )
}
