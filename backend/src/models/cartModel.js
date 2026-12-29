import {query} from "../config/db.js";

export async function findCartItemsByUserId(userId) {
    const result = await query(`SELECT c.product_id,
                                       c.quantity,
                                       p.title,
                                       p.artist,
                                       p.price,
                                       p.stock,
                                       p.cover
                                FROM cart_items c
                                         JOIN products p ON p.id = c.product_id
                                WHERE c.user_id = $1
                                ORDER BY c.created_at `, [userId]);
    return result.rows;
}

export async function findCartItem(userId, productId) {
    const result = await query(`SELECT id, user_id, product_id, quantity
                                FROM cart_items
                                WHERE user_id = $1
                                  AND product_id = $2`, [userId, productId]);
    return result.rows[0] || null;
}

export async function upsertCartItem(userId, productId, quantity) {
    const result = await query(`INSERT INTO cart_items (user_id, product_id, quantity)
                                VALUES ($1, $2, $3)
                                ON CONFLICT (user_id, product_id)
                                    DO UPDATE SET quantity = $3
                                RETURNING *`, [userId, productId, quantity]);
    return result.rows[0] || null;
}

export async function deleteCartItem(userId, productId) {
    const result = await query(`DELETE
                                FROM cart_items
                                WHERE user_id = $1
                                  AND product_id = $2
                                RETURNING id`, [userId, productId]);
    return result.rows[0] || null;
}

export async function clearUserCart(userId) {
    await query(`DELETE
                 FROM cart_items
                 WHERE user_id = $1`, [userId]);
}