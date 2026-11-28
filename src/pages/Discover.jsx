import { useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { searchShows, getPopularShows } from '../api/tvmaze'
import { useAsync, useDebounced } from '../hooks'
import ShowGrid, { SkeletonGrid } from '../components/ShowGrid'

export default function Discover() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const debounced = useDebounced(query.trim())

  useEffect(() => {
    setParams(debounced ? { q: debounced } : {}, { replace: true })
  }, [debounced, setParams])

  const { data, loading, error } = useAsync(
    () => (debounced ? searchShows(debounced) : getPopularShows(36)),
    [debounced],
  )

  return (
    <section className="section">
      <div className="container">
        <h1 className="page-title">Discover shows</h1>
        <div className="search-box">
          <input
            autoFocus
            type="search"
            placeholder="Search shows…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <h2 className="sub-title">{debounced ? `Results for “${debounced}”` : 'Popular'}</h2>
        {error ? (
          <p className="error">Something went wrong: {error.message}</p>
        ) : loading || !data ? (
          <SkeletonGrid />
        ) : data.length === 0 ? (
          <div className="empty"><p>No shows found for “{debounced}”. Try another title.</p></div>
        ) : (
          <ShowGrid shows={data} />
        )}
      </div>
    </section>
  )
}
