import express from 'express';
import cors from 'cors';
import {env} from './config/env.js';
import {errorHandler, notFoundHandler} from './middlewares/errorHandler.js';
import {query} from "./config/db.js";
import productRoutes from "./routes/productRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

const app = express();

app.use(
    cors({
        origin: env.clientUrl,
        credentials: true,
    })
);

app.use(express.json());

app.get('/api/health', async (req, res, next) => {
    try {
        const result = await query('SELECT NOW() AS db_time');
        res.json({
            status: 'ok',
            service: 'winyl-shop-backend',
            timestamp: new Date().toISOString(),
            dbTime: result.rows[0].db_time,
        });
    } catch (error) {
        next(error);
    }
});
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
