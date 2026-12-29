import {query} from "../config/db.js";

export async function findGenres() {
    const result = await query('SELECT DISTINCT genre FROM products ORDER BY genre ASC');
    return result.rows.map(row => row.genre);
}

export async function findProductById(id) {
    const result = await query('SELECT * FROM products WHERE id = $1', [id]);
    if (result.rows.length === 0) {
        return null;
    }
    return result.rows[0];
}

export async function findAll({search, genre, sort} = {}) {
    const conditions = [];
    const params = [];
    if (search && search.trim()) {
        params.push(`%${search.trim()}%`);
        const idx = params.length;
        conditions.push(`(title ILIKE $${idx} OR artist ILIKE $${idx})`);
    }
    if (genre && genre.trim()) {
        params.push(genre.trim());
        conditions.push(`genre = $${params.length}`);
    }
    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : ' ';
    const sortMap = {
        price_asc: 'price ASC',
        price_desc: 'price DESC',
        year_desc: 'year DESC',
        newest: 'created_at DESC'
    };
    const orderBy = sortMap[sort] || 'id ASC';
    const sql = `SELECT *
                 FROM products ${whereClause}
                 ORDER BY ${orderBy}`;

    const {rows} = await query(sql, params);
    return rows;
}

export async function createProduct({
                                        title,
                                        artist,
                                        genre,
                                        year,
                                        description,
                                        features,
                                        price,
                                        stock,
                                        cover,
                                        featured
                                    }) {
    const result = await query(`INSERT INTO products (title, artist, genre, year, description, features, price, stock,
                                                      cover, featured)
                                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                                RETURNING *`, [title, artist, genre, year, description, JSON.stringify(features), price, stock, cover, featured]);
    return result.rows[0];
}

export async function updateProduct(id, {
    title,
    artist,
    genre,
    year,
    description,
    features,
    price,
    stock,
    cover,
    featured
}) {
    const result = await query(`UPDATE products
                                SET title       = $1,
                                    artist      = $2,
                                    genre       = $3,
                                    year        = $4,
                                    description = $5,
                                    features    = $6,
                                    price       = $7,
                                    stock       = $8,
                                    cover       = $9,
                                    featured    = $10
                                WHERE id = $11
                                RETURNING *`, [title, artist, genre, year, description, JSON.stringify(features), price, stock, cover, featured, id]);
    return result.rows[0] || null;
}

export async function deleteProduct(id) {
    const result = await query(`DELETE
                                FROM products
                                WHERE id = $1
                                RETURNING id`, [id]);
    return result.rows[0] || null;
}