export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Nie znaleziono endpointu: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = status >= 500 ? 'Wewnętrzny błąd serwera' : err.message;

  if (status >= 500) {
    console.error('[ERROR]', err);
  }

  res.status(status).json({ error: message });
}
