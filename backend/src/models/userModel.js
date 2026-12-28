import {query} from "../config/db.js";

export async function findUserById(id) {
    const result = await query(`SELECT id, username, email, role, created_at
                                FROM users
                                WHERE id = $1`, [id]);
    return result.rows[0] || null;
}

export async function findUserByUsernameOrEmail(identifier) {
    const result = await query(`SELECT *
                                FROM users
                                WHERE LOWER(username) = LOWER($1)
                                   OR LOWER(email) = LOWER($1)`, [identifier]);
    return result.rows[0] || null;
}

export async function createUser({username, email, passwordHash, role = 'user'}) {
    const result = await query(`INSERT INTO users (username, email, password_hash, role)
                                VALUES ($1, $2, $3, $4)
                                RETURNING id,username,email,role,created_at`, [username, email, passwordHash, role]);
    return result.rows[0];
}

export async function findAllUsers() {
    const result = await query(`SELECT id, username, email, role, created_at
                                FROM users
                                ORDER BY id `);
    return result.rows;
}

export async function updateUsername(id, username) {
    const result = await query(`UPDATE users
                                SET username = $1
                                WHERE id = $2
                                RETURNING id,username,email,role,created_at`, [username, id]);
    return result.rows[0] || null;
}

export async function updateUserRole(id, role) {
    const result = await query(`UPDATE users
                                SET role = $1
                                WHERE id = $2
                                RETURNING id,username,email,role,created_at`, [role, id]);
    return result.rows[0] || null;
}