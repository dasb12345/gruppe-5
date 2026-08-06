import { useEffect, useRef, useState } from 'react'
import type { Team } from '@/types/tournament'
import { EditableText } from '@/components/common/EditableText'
import { ColorPicker } from '@/components/common/ColorPicker'
import { InfoTip } from '@/components/common/InfoTip'
import { isLightColor } from '@/utils/colors'
import './TeamCard.css'

interface TeamCardProps {
  team: Team
  index: number
  onUpdate: (patch: Partial<Pick<Team, 'name' | 'color'>>) => void
}

export function TeamCard({ team, index, onUpdate }: TeamCardProps) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pickerOpen) return
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) {
        setPickerOpen(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [pickerOpen])

  return (
    <article
      className={`team-card${pickerOpen ? ' is-picking' : ''}`}
      style={{ animationDelay: `${index * 40}ms`, ['--team-color' as string]: team.color }}
    >
      <div className="team-card__seed">
        #{team.seed}
        {index === 0 ? (
          <InfoTip text="Seed number places this team in the first round. Lower seeds sit higher in the opening column." />
        ) : null}
      </div>
      <div className="team-card__color-wrap" ref={wrapRef}>
        <button
          type="button"
          className="team-card__color"
          style={{ backgroundColor: team.color }}
          onDoubleClick={() => setPickerOpen(true)}
          title="Double-click to change color"
          aria-label={`Color for ${team.name}. Double-click to change.`}
        >
          <span
            className="team-card__color-hint"
            style={{ color: isLightColor(team.color) ? '#0b1f1a' : '#fff' }}
          >
            ●
          </span>
        </button>
        {pickerOpen && (
          <ColorPicker
            value={team.color}
            onChange={(color) => onUpdate({ color })}
            onClose={() => setPickerOpen(false)}
          />
        )}
      </div>
      <EditableText
        value={team.name}
        onChange={(name) => onUpdate({ name })}
        className="team-card__name"
        ariaLabel={`Team ${team.seed} name`}
      />
    </article>
  )
}
