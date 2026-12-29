import {pool, query} from "../config/db.js";
import {AppError} from "../utils/AppError.js";

export async function findOrdersByUserId(userId) {
    const result = await query(`SELECT id, user_id, total_price, status, created_at
                                FROM orders
                                WHERE user_id = $1
                                ORDER BY created_at DESC`, [userId]);
    return result.rows;
}

export async function findAllOrders() {
    const result = await query(`SELECT o.id, o.user_id, u.username, o.total_price, o.status, o.created_at
                                FROM orders o
                                         JOIN users u ON u.id = o.user_id
                                ORDER BY o.created_at DESC`);
    return result.rows;
}

export async function findOrderById(orderId) {
    const result = await query(`SELECT id, user_id, total_price, status, created_at
                                FROM orders
                                WHERE id = $1`, [orderId]);
    return result.rows[0] || null;
}

export async function findOrderItems(orderId) {
    const result = await query(`SELECT oi.id,
                                       oi.product_id,
                                       oi.quantity,
                                       oi.unit_price,
                                       p.title,
                                       p.artist,
                                       p.cover
                                FROM order_items oi
                                         LEFT JOIN products p ON p.id = oi.product_id
                                WHERE oi.order_id = $1
                                ORDER BY oi.id`, [orderId]);
    return result.rows;
}

export async function updateOrderStatus(orderId, status) {
    const result = await query(`UPDATE orders
                                SET status = $1
                                WHERE id = $2
                                RETURNING id,user_id,total_price,status,created_at`, [status, orderId]);
    return result.rows[0] || null;
}

export async function createOrderFromCartTransaction(userId) {
    const client = await pool.connect();
    try {
        await client.query(`BEGIN`);
        const cart = await client.query(`SELECT c.product_id, c.quantity, p.title, p.price, p.stock
                                         FROM cart_items c
                                                  JOIN products p ON p.id = c.product_id
                                         WHERE c.user_id = $1
                                             FOR UPDATE OF p`, [userId]);
        const cartRows = cart.rows;
        if (cartRows.length === 0) {
            throw new AppError('Koszyk jest pusty', 400);
        }
        let totalPrice = 0;
        for (const item of cartRows) {
            if (item.quantity > item.stock) {
                throw new AppError(`Niewystarczająca ilość w magazynie dla ${item.title}, dostępne: ${item.stock}`, 400);
            }
            totalPrice += Number(item.price) * item.quantity;
        }
        totalPrice = Number(totalPrice.toFixed(2));
        const orderResult = await client.query(`INSERT INTO orders (user_id, total_price, status)
                                                VALUES ($1, $2, 'Złożone')
                                                RETURNING id`, [userId, totalPrice]);
        const orderId = orderResult.rows[0].id;
        for (const item of cartRows) {
            await client.query(`INSERT INTO order_items (order_id, product_id, quantity, unit_price)
                                VALUES ($1, $2, $3, $4)`, [orderId, item.product_id, item.quantity, item.price]);

            await client.query(`UPDATE products
                                SET stock = stock - $1
                                WHERE id = $2`, [item.quantity, item.product_id]);
        }
        await client.query(`DELETE
                            FROM cart_items
                            WHERE user_id = $1`, [userId]);
        await client.query(`COMMIT`);
        return orderId;


    } catch (error) {
        await client.query(`ROLLBACK`);
        throw error;
    } finally {
        client.release();
    }
}