// Obsługa nieistniejących ścieżek (np. GET /api/cos-czego-nie-ma)
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Nie znaleziono endpointu: ${req.method} ${req.originalUrl}`,
  });
}

// Globalna obsługa błędów z całego backendu (Express rozpoznaje ją po 4 argumentach)
export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = status >= 500 ? 'Wewnętrzny błąd serwera' : err.message;

  if (status >= 500) {
    console.error('[ERROR]', err);
  }

  res.status(status).json({ error: message });
}
