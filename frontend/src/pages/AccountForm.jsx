import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import TextField from '@mui/material/TextField'
import { useAuth } from '../hooks/useAuth'
import { validateLogin, validateRegister, hasErrors } from '../utils/validators'
import ErrorMessage from '../components/ErrorMessage'

export default function AccountForm({ register = false }) {
  const auth = useAuth()
  const { state } = useLocation()
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  if (auth.isLoading) return <p>Wczytywanie konta…</p>
  if (auth.isAuthenticated) {
    return <Navigate to={state?.from || '/profile'} state={{ quantity: state?.quantity }} replace />
  }

  async function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    const issues = register ? validateRegister(values) : validateLogin(values)
    setMessage('')
    setErrors(issues)
    if (hasErrors(issues)) return

    setBusy(true)
    try {
      if (register) await auth.register(values)
      else await auth.login(values)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  function field(name, label, type, autoComplete) {
    return <TextField name={name} label={label} type={type} autoComplete={autoComplete}
      error={!!errors[name]} helperText={errors[name]} required fullWidth />
  }

  return (
    <section className="account-page">
      <h2>{register ? 'Rejestracja' : 'Logowanie'}</h2>
      {state?.from === '/cart' && <p>Zaloguj się, aby otworzyć koszyk.</p>}
      <form noValidate onSubmit={submit} method="post">
        {register ? (
          <>
            {field('username', 'Nazwa użytkownika', 'text', 'username')}
            {field('email', 'E-mail', 'email', 'email')}
          </>
        ) : field('identifier', 'Nazwa użytkownika lub e-mail', 'text', 'username')}
        {field('password', 'Hasło', 'password', register ? 'new-password' : 'current-password')}
        {register && field('confirmPassword', 'Powtórz hasło', 'password', 'new-password')}
        <ErrorMessage message={message} />
        <button className="primary" disabled={busy}>{register ? 'Załóż konto' : 'Zaloguj się'}</button>
      </form>
      <p>
        {register ? 'Masz już konto?' : 'Nie masz konta?'}{' '}
        <Link to={register ? '/login' : '/register'} state={state}>
          {register ? 'Zaloguj się' : 'Zarejestruj się'}
        </Link>
      </p>
    </section>
  )
}
