import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTracker } from '../context/TrackerContext'
import ShowCard from '../components/ShowCard'
import StarRating from '../components/StarRating'

const COPY = {
  watched: {
    title: 'Watched shows',
    empty: 'You haven’t marked any shows as watched yet.',
  },
  wishlist: {
    title: 'My wishlist',
    empty: 'Your wishlist is empty. Find something you want to watch!',
  },
}

export default function MyList({ type }) {
  const tracker = useTracker()
  const items = tracker[type]
  const [sort, setSort] = useState('recent')
  const [genre, setGenre] = useState('all')

  const genres = useMemo(() => [...new Set(items.flatMap((s) => s.genres))].sort(), [items])

  const shown = useMemo(() => {
    let list = genre === 'all' ? items : items.filter((s) => s.genres.includes(genre))
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'rating') {
      list = [...list].sort((a, b) => (b.myRating ?? b.rating ?? 0) - (a.myRating ?? a.rating ?? 0))
    }
    return list
  }, [items, sort, genre])

  let avgMine = null
  if (type === 'watched') {
    const rated = items.filter((s) => s.myRating)
    avgMine = rated.length ? (rated.reduce((t, s) => t + s.myRating, 0) / rated.length).toFixed(1) : '—'
  }

  // Play the card's exit animation, then actually remove it from the list
  const [leaving, setLeaving] = useState(() => new Set())
  const act = (id, fn) => (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (leaving.has(id)) return
    setLeaving((s) => new Set(s).add(id))
    setTimeout(() => {
      fn()
      setLeaving((s) => {
        const next = new Set(s)
        next.delete(id)
        return next
      })
    }, 220)
  }

  return (
    <section className="section">
      <div className="container">
        <div className="list-header">
          <h1 className="page-title">{COPY[type].title}</h1>
          <div className="list-stats">
            <span><strong>{items.length}</strong> shows</span>
            {avgMine && <span><strong>{avgMine}</strong> avg. your rating</span>}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="empty">
            <p>{COPY[type].empty}</p>
            <Link to="/discover" className="btn btn-primary">Discover shows</Link>
          </div>
        ) : (
          <>
            <div className="toolbar">
              <select value={genre} onChange={(e) => setGenre(e.target.value)}>
                <option value="all">All genres</option>
                {genres.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="recent">Recently added</option>
                <option value="name">Name (A–Z)</option>
                <option value="rating">{type === 'watched' ? 'Your rating' : 'Rating'}</option>
              </select>
            </div>
            <div className="show-grid">
              {shown.map((show, i) => (
                <ShowCard key={show.id} show={show} index={i} className={leaving.has(show.id) ? 'leaving' : ''}>
                  {type === 'watched' ? (
                    <div className="card-actions">
                      <StarRating size="sm" value={show.myRating} onChange={(v) => tracker.rate(show.id, v)} />
                      <button className="text-btn" onClick={act(show.id, () => tracker.removeWatched(show.id))}>Remove</button>
                    </div>
                  ) : (
                    <div className="text-actions">
                      <button className="text-btn" onClick={act(show.id, () => tracker.toggleWatched(show))}>Mark watched</button>
                      <button className="text-btn" onClick={act(show.id, () => tracker.removeWishlist(show.id))}>Remove</button>
                    </div>
                  )}
                </ShowCard>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
