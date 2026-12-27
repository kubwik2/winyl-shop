import app from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  console.log(`Serwer winyl-shop działa na http://localhost:${env.port}`);
});
