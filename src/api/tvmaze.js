// TVmaze public API — free, no API key required, CORS enabled.
// Docs: https://www.tvmaze.com/api
const BASE_URL = 'https://api.tvmaze.com'

const cache = new Map()

async function request(path) {
  if (cache.has(path)) return cache.get(path)

  const promise = fetch(`${BASE_URL}${path}`).then(async (res) => {
    if (res.status === 429) {
      // TVmaze rate limit: wait briefly and retry once
      await new Promise((r) => setTimeout(r, 1500))
      const retry = await fetch(`${BASE_URL}${path}`)
      if (!retry.ok) throw new Error(`TVmaze request failed (${retry.status})`)
      return retry.json()
    }
    if (!res.ok) throw new Error(`TVmaze request failed (${res.status})`)
    return res.json()
  })

  cache.set(path, promise)
  promise.catch(() => cache.delete(path))
  return promise
}

export async function searchShows(query) {
  const results = await request(`/search/shows?q=${encodeURIComponent(query)}`)
  return results.map((r) => r.show)
}

export async function getPopularShows(limit = 24) {
  // The show index is paged by id; page 0 contains many well-known series.
  // Sort by TVmaze's popularity weight then rating for a solid "popular" list.
  const shows = await request('/shows?page=0')
  return [...shows]
    .filter((s) => s.image && s.rating?.average)
    .sort((a, b) => b.weight - a.weight || b.rating.average - a.rating.average)
    .slice(0, limit)
}

export async function getAiringToday() {
  const episodes = await request('/schedule/web')
  const seen = new Set()
  const shows = []
  for (const ep of episodes) {
    const show = ep._embedded?.show
    if (show && show.image && !seen.has(show.id)) {
      seen.add(show.id)
      shows.push(show)
    }
  }
  return shows.sort((a, b) => b.weight - a.weight).slice(0, 12)
}

export function getShow(id) {
  return request(`/shows/${id}?embed[]=cast&embed[]=seasons&embed[]=nextepisode`)
}

// ---- helpers ----

export function stripHtml(html = '') {
  return html ? html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim() : ''
}

export function year(dateStr) {
  return dateStr ? dateStr.slice(0, 4) : '—'
}

// Keep only what we need in localStorage
export function toSummary(show) {
  return {
    id: show.id,
    name: show.name,
    image: show.image?.medium ?? show.image?.original ?? null,
    genres: show.genres ?? [],
    premiered: show.premiered ?? null,
    status: show.status ?? null,
    rating: show.rating?.average ?? null,
    network: show.network?.name ?? show.webChannel?.name ?? null,
  }
}
