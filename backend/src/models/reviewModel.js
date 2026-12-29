import {query} from "../config/db.js";

export async function findReviewsByProductId(productId) {
    const result = await query(`SELECT r.id,
                                       r.user_id,
                                       r.product_id,
                                       u.username AS author,
                                       r.email,
                                       r.rating,
                                       r.text,
                                       r.created_at,
                                       r.updated_at
                                FROM reviews r
                                         JOIN users u ON u.id = r.user_id
                                WHERE r.product_id = $1
                                ORDER BY r.created_at DESC`, [productId]);
    return result.rows;
}

export async function findReviewById(reviewId) {
    const result = await query(`SELECT r.id,
                                       r.user_id,
                                       r.product_id,
                                       u.username AS author,
                                       r.email,
                                       r.rating,
                                       r.text,
                                       r.created_at,
                                       r.updated_at
                                FROM reviews r
                                         JOIN users u ON u.id = r.user_id
                                WHERE r.id = $1
                                ORDER BY r.created_at DESC`, [reviewId]);
    return result.rows[0] || null;
}

export async function findReviewByUserAndProductId(userId, productId) {
    const result = await query(`SELECT r.id,
                                       r.user_id,
                                       r.product_id,
                                       u.username AS author,
                                       r.email,
                                       r.rating,
                                       r.text,
                                       r.created_at,
                                       r.updated_at
                                FROM reviews r
                                         JOIN users u ON u.id = r.user_id
                                WHERE r.user_id = $1
                                  AND r.product_id = $2
                                ORDER BY r.created_at DESC`, [userId, productId]);
    return result.rows[0] || null;
}

export async function createReview({userId, productId, email, rating, text}) {
    const result = await query(`INSERT INTO reviews(user_id,
                                                    product_id,
                                                    email,
                                                    rating,
                                                    text)
                                VALUES ($1, $2, $3, $4, $5)
                                RETURNING id`, [userId, productId, email, rating, text]);
    return await findReviewById(result.rows[0].id);
}

export async function updateReview(id, {email, rating, text}) {
    const result = await query(`UPDATE reviews
                                SET email      = $1,
                                    rating     = $2,
                                    text       = $3,
                                    updated_at = NOW()
                                WHERE id = $4
                                RETURNING id`, [email, rating, text, id]);
    if (result.rows.length > 0) {
        return await findReviewById(result.rows[0].id);
    }
    return null;
}

export async function deleteReview(id) {
    const result = await query(`DELETE
                                FROM reviews
                                WHERE id = $1
                                RETURNING id`, [id]);
    return result.rows[0] || null;
}