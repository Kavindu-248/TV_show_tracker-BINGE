import ShowCard from './ShowCard'

export function SkeletonGrid({ count = 12 }) {
  return (
    <div className="show-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="show-card skeleton">
          <div className="poster" />
          <div className="show-card-body">
            <div className="sk-line" />
            <div className="sk-line short" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function ShowGrid({ shows }) {
  return (
    <div className="show-grid">
      {shows.map((show, i) => (
        <ShowCard key={show.id} show={show} index={i} />
      ))}
    </div>
  )
}
