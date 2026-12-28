import {query} from "../config/db.js";

export async function saveRefreshToken({userId, tokenHash, expiresAt}) {
    return await query(`INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
                        VALUES ($1, $2, $3)`, [userId, tokenHash, expiresAt]);
}

export async function findRefreshToken(tokenHash) {
    const result = await query(`SELECT *
                                FROM refresh_tokens
                                WHERE token_hash = $1
                                  AND expires_at > NOW()`, [tokenHash]);
    return result.rows[0] || null;
}

export async function deleteRefreshToken(tokenHash) {
    return await query(`DELETE
                        FROM refresh_tokens
                        WHERE token_hash = $1`, [tokenHash]);
}