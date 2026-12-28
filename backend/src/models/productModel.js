import {query} from "../config/db.js";

export async function findGenres() {
    const result = await query('SELECT DISTINCT genre FROM products ORDER BY genre ASC');
    return result.rows.map(row => row.genre);
}

export async function findById(id) {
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
        params.push(`%${search.trim()}%`)
        const idx = params.length;
        conditions.push(`(title ILIKE $${idx} OR artist ILIKE $${idx})`)
    }
    if (genre && genre.trim()) {
        params.push(genre.trim());
        conditions.push(`genre = $${params.length}`)
    }
    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : ' '
    const sortMap = {
        price_asc: 'price ASC',
        price_desc: 'price DESC',
        year_desc: 'year DESC',
        newest: 'created_at DESC'
    }
    const orderBy = sortMap[sort] || 'id ASC';
    const sql = `SELECT *
                 FROM products ${whereClause}
                 ORDER BY ${orderBy}`;

    const {rows} = await query(sql, params);
    return rows;
}