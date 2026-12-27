import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { notFoundHandler, errorHandler } from './middlewares/errorHandler.js';

const app = express();

// 1. CORS: pozwala frontendowi (React na localhost:5173) wysyłać zapytania do naszego API
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);

// 2. Parser JSON: dzięki temu w req.body mamy gotowy obiekt JS z danych wysłanych przez klienta
app.use(express.json());

// 3. Prosty endpoint sprawdzający, czy serwer żyje
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'winyl-shop-backend',
    timestamp: new Date().toISOString(),
  });
});

// 4. Obsługa nieznanych adresów i błędów (zawsze na samym końcu!)
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
