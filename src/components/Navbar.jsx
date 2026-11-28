import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useTracker } from '../context/TrackerContext'

export default function Navbar() {
  const { watched, wishlist } = useTracker()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo" onClick={close}>Binge</Link>
        <button className="nav-toggle" aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/discover" onClick={close}>Discover</NavLink>
          <NavLink to="/watched" onClick={close}>
            Watched<span className="count" key={watched.length}>{watched.length}</span>
          </NavLink>
          <NavLink to="/wishlist" onClick={close}>
            Wishlist<span className="count" key={wishlist.length}>{wishlist.length}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
