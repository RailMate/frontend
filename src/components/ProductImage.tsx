import { useState } from 'react'

interface ProductImageProps {
  url: string | null
  /** .pic 에 더할 클래스(크기·모양) */
  className?: string
}

/** 상품 사진. 없거나 불러오지 못하면 기본 자리표시를 보여준다(docs/06 2.4절). */
export function ProductImage({ url, className }: ProductImageProps) {
  const [failed, setFailed] = useState(false)
  const classes = className ? `pic ${className}` : 'pic'

  if (!url || failed) {
    return <div className={classes}>이미지 준비 중</div>
  }
  return (
    <div className={classes}>
      <img src={url} alt="" loading="lazy" onError={() => setFailed(true)} />
    </div>
  )
}
