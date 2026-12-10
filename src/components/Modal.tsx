import type { ReactNode } from 'react'

interface ModalProps {
  /** 스크린 리더용 이름 */
  label: string
  children: ReactNode
}

/**
 * 화면 안 모달. 브라우저 기본 alert·confirm 은 쓰지 않는다(CLAUDE.md).
 * 안에 버튼을 두고, 닫는 동작은 호출하는 쪽이 정한다.
 */
export function Modal({ label, children }: ModalProps) {
  return (
    <div className="scrim">
      <div className="modal" role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
    </div>
  )
}
