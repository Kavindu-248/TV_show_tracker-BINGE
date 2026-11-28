import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { toSummary } from '../api/tvmaze'

const STORAGE_KEY = 'binge-tracker-v1'
const TrackerContext = createContext(null)

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      return { watched: data.watched ?? {}, wishlist: data.wishlist ?? {} }
    }
  } catch {
    /* ignore corrupt storage */
  }
  return { watched: {}, wishlist: {} }
}

export function TrackerProvider({ children }) {
  const [state, setState] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage full or blocked */
    }
  }, [state])

  const api = useMemo(() => {
    const isWatched = (id) => Boolean(state.watched[id])
    const inWishlist = (id) => Boolean(state.wishlist[id])

    const markWatched = (show) =>
      setState((s) => {
        const wishlist = { ...s.wishlist }
        delete wishlist[show.id]
        return {
          watched: { ...s.watched, [show.id]: { ...toSummary(show), addedAt: Date.now(), myRating: null } },
          wishlist,
        }
      })

    const addToWishlist = (show) =>
      setState((s) => ({
        ...s,
        wishlist: { ...s.wishlist, [show.id]: { ...toSummary(show), addedAt: Date.now() } },
      }))

    const remove = (list, id) =>
      setState((s) => {
        const next = { ...s[list] }
        delete next[id]
        return { ...s, [list]: next }
      })

    const toggleWatched = (show) => (isWatched(show.id) ? remove('watched', show.id) : markWatched(show))
    const toggleWishlist = (show) => (inWishlist(show.id) ? remove('wishlist', show.id) : addToWishlist(show))

    const rate = (id, myRating) =>
      setState((s) =>
        s.watched[id] ? { ...s, watched: { ...s.watched, [id]: { ...s.watched[id], myRating } } } : s,
      )

    const sortByNewest = (obj) => Object.values(obj).sort((a, b) => b.addedAt - a.addedAt)

    return {
      watched: sortByNewest(state.watched),
      wishlist: sortByNewest(state.wishlist),
      isWatched,
      inWishlist,
      toggleWatched,
      toggleWishlist,
      removeWatched: (id) => remove('watched', id),
      removeWishlist: (id) => remove('wishlist', id),
      rate,
    }
  }, [state])

  return <TrackerContext.Provider value={api}>{children}</TrackerContext.Provider>
}

export function useTracker() {
  const ctx = useContext(TrackerContext)
  if (!ctx) throw new Error('useTracker must be used inside TrackerProvider')
  return ctx
}
