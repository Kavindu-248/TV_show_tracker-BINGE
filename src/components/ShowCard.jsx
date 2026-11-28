import { Link } from 'react-router-dom'
import TrackButtons from './TrackButtons'
import { year } from '../api/tvmaze'

export function posterOf(show) {
  if (typeof show.image === 'string') return show.image
  return show.image?.medium ?? show.image?.original ?? null
}

// Fades an <img> in once it has loaded (also covers images already in the cache)
export const fadeIn = {
  ref: (el) => {
    if (el?.complete) el.classList.add('loaded')
  },
  onLoad: (e) => e.currentTarget.classList.add('loaded'),
  onError: (e) => e.currentTarget.classList.add('loaded'),
}

export default function ShowCard({ show, index = 0, className = '', children }) {
  const poster = posterOf(show)
  const rating = typeof show.rating === 'number' ? show.rating : show.rating?.average

  return (
    <Link to={`/show/${show.id}`} className={`show-card ${className}`} style={{ '--i': Math.min(index, 12) }}>
      <div className="poster">
        {poster ? <img src={poster} alt={show.name} loading="lazy" {...fadeIn} /> : <div className="poster-fallback">{show.name}</div>}
      </div>
      <div className="show-card-body">
        <h3 title={show.name}>{show.name}</h3>
        <p className="small">
          {year(show.premiered)}
          {rating ? ` · ★ ${rating.toFixed(1)}` : ''}
        </p>
        {children ?? <TrackButtons show={show} compact />}
      </div>
    </Link>
  )
}
