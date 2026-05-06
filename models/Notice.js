const db = require('../config/db');

class Notice {
    static async findAll(includeExpired = false) {
        let query = `
            SELECT n.*, s.full_name as posted_by_name
            FROM notices n
            LEFT JOIN staff s ON n.posted_by = s.id
        `;
        
        if (!includeExpired) {
            query += ` WHERE n.expiry_date IS NULL OR n.expiry_date >= CURDATE()`;
        }
        
        query += ` ORDER BY n.priority DESC, n.created_at DESC`;
        
        const [rows] = await db.query(query);
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.query(`
            SELECT n.*, s.full_name as posted_by_name
            FROM notices n
            LEFT JOIN staff s ON n.posted_by = s.id
            WHERE n.id = ?
        `, [id]);
        return rows[0];
    }

    static async create(noticeData) {
        const { title, content, category, priority, expiry_date, posted_by } = noticeData;
        const [result] = await db.query(
            'INSERT INTO notices (title, content, category, priority, expiry_date, posted_by, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [title, content, category, priority, expiry_date, posted_by, 1]
        );
        return result.insertId;
    }

    static async update(id, noticeData) {
        const { title, content, category, priority, expiry_date, is_active } = noticeData;
        const [result] = await db.query(
            'UPDATE notices SET title = ?, content = ?, category = ?, priority = ?, expiry_date = ?, is_active = ? WHERE id = ?',
            [title, content, category, priority, expiry_date, is_active, id]
        );
        return result.affectedRows;
    }

    static async delete(id) {
        const [result] = await db.query('DELETE FROM notices WHERE id = ?', [id]);
        return result.affectedRows;
    }

    static async getActiveNotices() {
        const [rows] = await db.query(`
            SELECT * FROM notices 
            WHERE is_active = 1 
            AND (expiry_date IS NULL OR expiry_date >= CURDATE())
            ORDER BY priority DESC, created_at DESC
        `);
        return rows;
    }
}

module.exports = Notice;