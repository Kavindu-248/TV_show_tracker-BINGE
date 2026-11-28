import { Link } from 'react-router-dom'
import { getPopularShows, getAiringToday } from '../api/tvmaze'
import { useAsync } from '../hooks'
import { useTracker } from '../context/TrackerContext'
import ShowGrid, { SkeletonGrid } from '../components/ShowGrid'

const features = [
  { title: 'Search', text: 'Find any series from 80,000+ shows, powered by TVmaze.' },
  { title: 'Track', text: 'Mark what you’ve watched and rate it out of five.' },
  { title: 'Save', text: 'Keep a wishlist of what to start next.' },
]

export default function Landing() {
  const { watched, wishlist } = useTracker()
  const popular = useAsync(() => getPopularShows(12), [])
  const airing = useAsync(() => getAiringToday(), [])

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1 className="reveal" style={{ '--i': 0 }}>A quiet place to keep track of the shows you watch.</h1>
          <p className="lead reveal" style={{ '--i': 2 }}>
            Log what you’ve seen, save what’s next. No account, no noise.
          </p>
          <div className="hero-actions reveal" style={{ '--i': 4 }}>
            <Link to="/discover" className="btn btn-primary btn-lg">Find a show <span className="arrow">&nbsp;→</span></Link>
            <Link to="/wishlist" className="btn btn-lg">Your wishlist</Link>
          </div>
          <div className="hero-stats reveal" style={{ '--i': 6 }}>
            <div><strong>{watched.length}</strong><span>Watched</span></div>
            <div><strong>{wishlist.length}</strong><span>On wishlist</span></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="features">
            {features.map((f, i) => (
              <div key={f.title} className="feature reveal" style={{ '--i': 8 + i * 2 }}>
                <span className="feature-num">0{i + 1}</span>
                <h3>{f.title}</h3>
                <p className="muted">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Popular</h2>
            <Link to="/discover" className="link">View all <span className="arrow">→</span></Link>
          </div>
          {popular.error ? <p className="error">Couldn’t load shows.</p>
            : popular.loading ? <SkeletonGrid count={12} /> : <ShowGrid shows={popular.data} />}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Streaming today</h2>
          </div>
          {airing.error ? <p className="error">Couldn’t load today’s schedule.</p>
            : airing.loading ? <SkeletonGrid count={6} /> : <ShowGrid shows={airing.data} />}
        </div>
      </section>

      <section className="container">
        <div className="cta">
          <h2>Start your list.</h2>
          <p className="muted">Search for something you love.</p>
          <Link to="/discover" className="btn btn-primary btn-lg">Find a show</Link>
        </div>
      </section>
    </>
  )
}
