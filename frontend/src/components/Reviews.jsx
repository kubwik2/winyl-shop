import { useState } from 'react'
import { Link } from 'react-router-dom'
import Rating from '@mui/material/Rating'
import { useAuth } from '../hooks/useAuth'
import { useReviews } from '../hooks/useReviews'
import ReviewForm from './ReviewForm'
import ErrorMessage from './ErrorMessage'

export default function Reviews({ productId }) {
  const { user } = useAuth()
  const { reviews, isLoading, error, userReview, canEditReview, canDeleteReview,
    addReview, editReview, removeReview } = useReviews(productId)
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')

  async function save(data) {
    if (editing) await editReview(userReview.id, data)
    else await addReview(data)
    setEditing(false)
  }

  async function remove(id) {
    if (!window.confirm('Usunąć tę opinię?')) return
    setMessage('')
    try {
      await removeReview(id)
      if (id === userReview?.id) setEditing(false)
    } catch (err) {
      setMessage(err.message)
    }
  }

  if (isLoading) return <p>Wczytywanie opinii…</p>
  if (error) return <ErrorMessage message={error} />

  return (
    <section className="reviews">
      <div>
        <h3>Opinie o płycie ({reviews.length})</h3>
        {!reviews.length && <p>Ta płyta nie ma jeszcze opinii.</p>}
        <ErrorMessage message={message} />
        {reviews.map(review => (
          <article key={review.id}>
            <strong>{review.author}</strong>
            <Rating size="small" readOnly value={review.rating} getLabelText={value => `${value} z 5`} />
            <p>{review.text}</p>
            {canEditReview(review) && (
              <button className="text-button" onClick={() => setEditing(true)}>Edytuj</button>
            )}
            {canDeleteReview(review) && (
              <button className="text-button remove" onClick={() => remove(review.id)}>Usuń</button>
            )}
          </article>
        ))}
      </div>
      {!user && (
        <p><Link to="/login" state={{ from: `/products/${productId}` }}>Zaloguj się</Link>, aby dodać opinię.</p>
      )}
      {user && (!userReview || editing) && (
        <ReviewForm key={user.id} review={userReview} onSave={save} onCancel={() => setEditing(false)} />
      )}
    </section>
  )
}
