import { useTracker } from '../context/TrackerContext'

// The check mark remounts (and plays its pop animation) each time a toggle turns on
const Check = () => <span className="check">✓</span>

// compact = quiet text links on cards; otherwise outlined buttons on the details page
export default function TrackButtons({ show, compact = false }) {
  const { isWatched, inWishlist, toggleWatched, toggleWishlist } = useTracker()
  const watched = isWatched(show.id)
  const wished = inWishlist(show.id)

  const stop = (fn) => (e) => {
    e.preventDefault()
    e.stopPropagation()
    fn(show)
  }

  if (compact) {
    return (
      <div className="text-actions">
        <button className={`text-btn ${watched ? 'on' : ''}`} onClick={stop(toggleWatched)} title={watched ? 'Remove from watched' : 'Mark as watched'}>
          {watched ? <><Check /> Watched</> : 'Watched'}
        </button>
        {!watched && (
          <button className={`text-btn ${wished ? 'on' : ''}`} onClick={stop(toggleWishlist)} title={wished ? 'Remove from wishlist' : 'Add to wishlist'}>
            {wished ? <><Check /> Wishlist</> : 'Wishlist'}
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="track-buttons">
      <button className={`btn ${watched ? 'btn-active' : ''}`} onClick={stop(toggleWatched)} title={watched ? 'Remove from watched' : 'Mark as watched'}>
        {watched ? <><Check />&nbsp;Watched</> : 'Mark as watched'}
      </button>
      {!watched && (
        <button className={`btn ${wished ? 'btn-active' : ''}`} onClick={stop(toggleWishlist)} title={wished ? 'Remove from wishlist' : 'Add to wishlist'}>
          {wished ? <><Check />&nbsp;On wishlist</> : 'Add to wishlist'}
        </button>
      )}
    </div>
  )
}
