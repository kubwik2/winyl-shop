import Alert from '@mui/material/Alert'

export default function ErrorMessage({ message }) {
  if (!message) return null
  const networkError = /failed to fetch|networkerror|load failed/i.test(message)
  return (
    <Alert severity="error">
      {networkError ? 'Nie udało się połączyć z serwerem. Spróbuj ponownie.' : message}
    </Alert>
  )
}
