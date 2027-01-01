import { useState } from 'react'
import Rating from '@mui/material/Rating'
import TextField from '@mui/material/TextField'
import { useAuth } from '../hooks/useAuth'
import { validateReview, hasErrors } from '../utils/validators'
import ErrorMessage from './ErrorMessage'

export default function ReviewForm({ review, onSave, onCancel }) {
  const { user } = useAuth()
  const [rating, setRating] = useState(review?.rating ?? null)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const data = { rating, email: form.get('email').trim(), text: form.get('text').trim() }
    const issues = validateReview(data)
    setErrors(issues)
    setMessage('')
    if (hasErrors(issues)) return
    setBusy(true)
    try {
      await onSave(data)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="review-form" onSubmit={submit} noValidate>
      <h3>{review ? 'Edytuj opinię' : 'Dodaj opinię'}</h3>
      <div>
        <div>Twoja ocena</div>
        <Rating name="rating" value={rating} onChange={(_, value) => setRating(value)}
          getLabelText={value => `${value} z 5`} emptyLabelText="Brak oceny" />
        {errors.rating && <div role="alert" className="field-error">{errors.rating}</div>}
      </div>
      <TextField name="email" label="E-mail" type="email" required defaultValue={review?.email ?? user.email}
        error={!!errors.email} helperText={errors.email} />
      <TextField name="text" label="Treść opinii" multiline rows={4} required defaultValue={review?.text}
        error={!!errors.text} helperText={errors.text} />
      <ErrorMessage message={message} />
      <button className="primary" disabled={busy}>{review ? 'Zapisz zmiany' : 'Dodaj opinię'}</button>
      {review && <button className="text-button" type="button" onClick={onCancel}>Anuluj</button>}
    </form>
  )
}
