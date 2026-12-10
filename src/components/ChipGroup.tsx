interface ChipOption {
  code: string
  label: string
}

interface ChipGroupProps {
  options: ChipOption[]
  value: string | null
  onChange: (code: string) => void
  ariaLabel: string
  /** true 면 버튼이 한 줄을 같은 폭으로 나눠 채운다(항목이 3개 이하일 때). */
  fill?: boolean
}

/** 하나만 고르는 버튼 묶음. 처음엔 아무것도 선택되지 않는다. */
export function ChipGroup({ options, value, onChange, ariaLabel, fill = false }: ChipGroupProps) {
  return (
    <div className={fill ? 'chips chips-fill' : 'chips'} role="group" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.code}
          type="button"
          className="chip"
          aria-pressed={option.code === value}
          onClick={() => onChange(option.code)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
