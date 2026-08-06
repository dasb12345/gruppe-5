import { TEAM_COLOR_PALETTE } from '@/utils/colors'
import './ColorPicker.css'

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
  onClose: () => void
}

export function ColorPicker({ value, onChange, onClose }: ColorPickerProps) {
  return (
    <div className="color-picker" role="dialog" aria-label="Pick team color">
      <div className="color-picker__header">
        <span>Team color</span>
        <button type="button" className="color-picker__close" onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>
      <div className="color-picker__grid">
        {TEAM_COLOR_PALETTE.map((color) => (
          <button
            key={color}
            type="button"
            className={`color-picker__swatch${color === value ? ' is-active' : ''}`}
            style={{ backgroundColor: color }}
            onClick={() => {
              onChange(color)
              onClose()
            }}
            aria-label={`Select ${color}`}
          />
        ))}
      </div>
      <label className="color-picker__custom">
        <span>Custom</span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  )
}
