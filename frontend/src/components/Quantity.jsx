import { useState } from 'react'

export default function Quantity({ title, stock, value, onChange, disabled }) {
  const [draft, setDraft] = useState(null)

  function commit() {
    if (draft === null) return
    const next = Math.max(1, Math.min(stock, Math.trunc(Number(draft)) || 1))
    setDraft(null)
    if (next !== value) onChange(next)
  }

  if (stock <= 0) return <span>Brak dostępnych sztuk</span>

  return (
    <div className="quantity" role="group" aria-label={`Liczba sztuk: ${title}`}>
      <button type="button" aria-label="Zmniejsz ilość" disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}>−</button>
      <input
        type="number" min="1" max={stock} disabled={disabled}
        value={draft ?? value}
        aria-label={`Liczba sztuk płyty ${title}`}
        onChange={event => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }}
      />
      <button type="button" aria-label="Zwiększ ilość" disabled={disabled || value >= stock}
        onClick={() => onChange(value + 1)}>+</button>
    </div>
  )
}
