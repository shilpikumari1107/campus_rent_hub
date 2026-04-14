const pool = require('../config/db');
const { resolveItemImageUrl } = require('../utils/itemImageResolver');

class Item {
    static async findAll(filters) {
        let query = 'SELECT items.*, users.name as owner_name FROM items JOIN users ON items.owner_id = users.id WHERE 1=1';
        let params = [];

        if (filters.category) {
            query += ' AND category = ?';
            params.push(filters.category);
        }
        if (filters.condition_level) {
            query += ' AND condition_level = ?';
            params.push(filters.condition_level);
        }
        if (filters.search) {
            query += ' AND (items.name LIKE ? OR items.description LIKE ?)';
            params.push(`%${filters.search}%`, `%${filters.search}%`);
        }

        query += ' ORDER BY created_at DESC';

        const [rows] = await pool.execute(query, params);
        return rows;
    }

    static async findById(id) {
        const [rows] = await pool.execute('SELECT items.*, users.name as owner_name FROM items JOIN users ON items.owner_id = users.id WHERE items.id = ?', [id]);
        return rows[0];
    }

    static async create(itemData) {
        const { owner_id, name, description, category, condition_level, daily_rate, deposit_amount, image_url } = itemData;
        const resolvedImage = resolveItemImageUrl(name, category, image_url);
        const [result] = await pool.execute(
            'INSERT INTO items (owner_id, name, description, category, condition_level, daily_rate, deposit_amount, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [owner_id, name, description, category, condition_level, daily_rate, deposit_amount, resolvedImage]
        );
        return result.insertId;
    }
    
    static async update(id, itemData) {
        const { name, description, category, condition_level, daily_rate, deposit_amount, is_available } = itemData;
        await pool.execute(
            'UPDATE items SET name = ?, description = ?, category = ?, condition_level = ?, daily_rate = ?, deposit_amount = ?, is_available = ? WHERE id = ?',
            [name, description, category, condition_level, daily_rate, deposit_amount, is_available, id]
        );
    }

    static async delete(id) {
        await pool.execute('DELETE FROM items WHERE id = ?', [id]);
    }
}

module.exports = Item;
