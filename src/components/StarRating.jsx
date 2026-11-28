import { useState } from 'react'

export default function StarRating({ value, onChange, size = 'md' }) {
  const [hover, setHover] = useState(0)
  const [popped, setPopped] = useState(0)
  const shown = hover || value || 0

  return (
    <div className={`stars stars-${size}`} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={[n <= shown && 'on', n <= hover && 'hovered', n === popped && 'popped'].filter(Boolean).join(' ')}
          onMouseEnter={() => setHover(n)}
          onAnimationEnd={() => setPopped(0)}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            const next = n === value ? null : n
            if (next) setPopped(n)
            onChange(next)
          }}
          aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </div>
  )
}
