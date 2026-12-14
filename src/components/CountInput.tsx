import { useState } from 'react'

interface CountInputProps {
  value: number
  min: number
  max: number
  onChange: (next: number) => void
  /** 스크린 리더용 이름 (예: "성인 인원") */
  label: string
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))

/** 숫자를 눌러 바로 입력하는 칸. 두 자리까지, 범위를 벗어나면 가까운 값으로 맞춘다. */
export function CountInput({ value, min, max, onChange, label }: CountInputProps) {
  // 입력하는 동안만 쓰는 글자. null이면 value를 그대로 보여준다(비워 두고 새로 쓸 수 있게).
  const [text, setText] = useState<string | null>(null)

  return (
    <input
      className="count-input num"
      type="text"
      inputMode="numeric"
      autoComplete="off"
      aria-label={label}
      value={text ?? String(value)}
      onFocus={(event) => event.currentTarget.select()}
      onClick={(event) => event.currentTarget.select()}
      onChange={(event) => {
        let digits = event.target.value.replace(/\D/g, '')
        // 두 자리가 찬 칸에서 숫자를 더 누르면 그 숫자로 다시 시작한다.
        if (digits.length > 2) digits = digits.slice(-1)
        if (digits === '') {
          setText('')
          return
        }
        const next = clamp(Number(digits), min, max)
        setText(String(next))
        onChange(next)
      }}
      onBlur={() => {
        if (text === '') onChange(min)
        setText(null)
      }}
      onKeyDown={(event) => {
        // 예약 폼 안에서 Enter가 예약하기로 이어지지 않게 한다.
        if (event.key === 'Enter') {
          event.preventDefault()
          event.currentTarget.blur()
        }
      }}
    />
  )
}
