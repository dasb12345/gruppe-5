import { useEffect, useRef, useState } from 'react'
import './EditableText.css'

interface EditableTextProps {
  value: string
  onChange: (value: string) => void
  className?: string
  ariaLabel?: string
}

export function EditableText({
  value,
  onChange,
  className = '',
  ariaLabel = 'Editable text',
}: EditableTextProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setDraft(value)
  }, [value])

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  const commit = () => {
    const next = draft.trim() || value
    onChange(next)
    setDraft(next)
    setEditing(false)
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        className={`editable-text__input ${className}`}
        value={draft}
        aria-label={ariaLabel}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit()
          if (e.key === 'Escape') {
            setDraft(value)
            setEditing(false)
          }
        }}
      />
    )
  }

  return (
    <button
      type="button"
      className={`editable-text ${className}`}
      onDoubleClick={() => setEditing(true)}
      title="Double-click to rename"
      aria-label={`${ariaLabel}: ${value}. Double-click to edit.`}
    >
      {value}
    </button>
  )
}
