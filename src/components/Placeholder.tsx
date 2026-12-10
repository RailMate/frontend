interface PlaceholderProps {
  title: string
  stage: string
}

/** 아직 만들지 않은 화면의 자리. 해당 단계에서 실제 화면으로 바꾼다. */
export function Placeholder({ title, stage }: PlaceholderProps) {
  return (
    <main className="page">
      <h1 className="t24">{title}</h1>
      <p className="sub t14">{stage} 단계에서 만듭니다.</p>
    </main>
  )
}
