import { Link, useParams } from 'react-router-dom'
import { getShow, stripHtml, year } from '../api/tvmaze'
import { useAsync } from '../hooks'
import { useTracker } from '../context/TrackerContext'
import TrackButtons from '../components/TrackButtons'
import StarRating from '../components/StarRating'
import { fadeIn } from '../components/ShowCard'

export default function ShowDetails() {
  const { id } = useParams()
  const { data: show, loading, error } = useAsync(() => getShow(id), [id])
  const { watched, isWatched, rate } = useTracker()

  if (loading || (!show && !error)) return <div className="container section"><div className="spinner" /></div>
  if (error) {
    return (
      <div className="container section empty">
        <p>Couldn’t load this show.</p>
        <Link to="/discover" className="btn btn-primary">Back to discover</Link>
      </div>
    )
  }

  const cast = show._embedded?.cast?.slice(0, 12) ?? []
  const seasons = show._embedded?.seasons ?? []
  const next = show._embedded?.nextepisode
  const myEntry = watched.find((w) => w.id === show.id)
  const backdrop = show.image?.original
  const channel = show.network?.name ?? show.webChannel?.name
  const runtime = show.runtime ?? show.averageRuntime

  return (
    <>
      <section className="details-hero" style={backdrop ? { '--backdrop': `url(${backdrop})` } : undefined}>
        <div className="container details-inner">
          {show.image ? (
            <img className="details-poster" src={show.image.original ?? show.image.medium} alt={show.name} {...fadeIn} />
          ) : (
            <div className="details-poster poster-fallback">{show.name}</div>
          )}
          <div className="details-info">
            <h1 className="reveal" style={{ '--i': 1 }}>{show.name}</h1>
            <div className="meta reveal" style={{ '--i': 2 }}>
              <span>{year(show.premiered)}{show.ended ? `–${year(show.ended)}` : ''}</span>
              {show.rating?.average ? <span>★ {show.rating.average}</span> : null}
              {channel ? <span>{channel}</span> : null}
              {show.status ? <span className={`status status-${show.status.toLowerCase().replace(/\s/g, '-')}`}>{show.status}</span> : null}
              {runtime ? <span>{runtime} min</span> : null}
            </div>
            <div className="genres reveal" style={{ '--i': 3 }}>
              {show.genres.map((g) => <span key={g} className="tag">{g}</span>)}
            </div>
            <p className="summary reveal" style={{ '--i': 4 }}>{stripHtml(show.summary) || 'No summary available.'}</p>
            <div className="reveal" style={{ '--i': 5 }}>
              <TrackButtons show={show} />
            </div>
            {isWatched(show.id) && (
              <div className="my-rating">
                <span className="muted">Your rating:</span>
                <StarRating value={myEntry?.myRating} onChange={(v) => rate(show.id, v)} />
              </div>
            )}
            {next && (
              <p className="next-ep">
                Next episode: <strong>S{next.season}E{next.number} “{next.name}”</strong> on{' '}
                {new Date(next.airstamp).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
        {seasons.length > 0 && (
          <>
            <h2>Seasons ({seasons.length})</h2>
            <div className="seasons">
              {seasons.map((s, i) => (
                <div key={s.id} className="season" style={{ '--i': Math.min(i, 12) }}>
                  <strong>Season {s.number}</strong>
                  <span className="muted small">
                    {s.episodeOrder ? `${s.episodeOrder} episodes` : 'Episodes TBA'}
                    {s.premiereDate ? ` · ${year(s.premiereDate)}` : ''}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {cast.length > 0 && (
          <>
            <h2>Cast</h2>
            <div className="cast">
              {cast.map(({ person, character }, i) => (
                <div key={`${person.id}-${character.id}`} className="cast-member" style={{ '--i': i }}>
                  {person.image ? (
                    <img src={person.image.medium} alt={person.name} loading="lazy" />
                  ) : (
                    <div className="avatar-fallback">{person.name[0]}</div>
                  )}
                  <strong>{person.name}</strong>
                  <span className="muted small">{character.name}</span>
                </div>
              ))}
            </div>
          </>
        )}
        </div>
      </section>
    </>
  )
}
