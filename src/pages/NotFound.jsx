import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="container empty">
      <h1>404</h1>
      <p>This page went off the air.</p>
      <Link to="/" className="btn btn-primary">Go home</Link>
    </section>
  )
}
