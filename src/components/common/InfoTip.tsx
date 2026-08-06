import './InfoTip.css'

interface InfoTipProps {
  text: string
  label?: string
}

export function InfoTip({ text, label = 'More info' }: InfoTipProps) {
  return (
    <span className="info-tip">
      <button
        type="button"
        className="info-tip__btn"
        aria-label={label}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        i
      </button>
      <span className="info-tip__bubble" role="tooltip">
        {text}
      </span>
    </span>
  )
}
