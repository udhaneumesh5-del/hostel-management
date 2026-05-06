const db = require('../config/db');

class User {
    static async findAll() {
        const [rows] = await db.query('SELECT * FROM users ORDER BY created_at DESC');
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
        return rows[0];
    }

    static async findByEmail(email) {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    }

    static async findByUsername(username) {
        const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        return rows[0];
    }

    static async create(userData) {
        const { username, email, password, role } = userData;
        const [result] = await db.query(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            [username, email, password, role || 'student']
        );
        return result.insertId;
    }

    static async update(id, userData) {
        const { username, email, role, status } = userData;
        const [result] = await db.query(
            'UPDATE users SET username = ?, email = ?, role = ?, status = ? WHERE id = ?',
            [username, email, role, status, id]
        );
        return result.affectedRows;
    }

    static async updatePassword(id, password) {
        const [result] = await db.query(
            'UPDATE users SET password = ? WHERE id = ?',
            [password, id]
        );
        return result.affectedRows;
    }

    static async updateLastLogin(id) {
        const [result] = await db.query(
            'UPDATE users SET last_login = NOW() WHERE id = ?',
            [id]
        );
        return result.affectedRows;
    }

    static async delete(id) {
        const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
        return result.affectedRows;
    }

    static async getCount() {
        const [rows] = await db.query('SELECT COUNT(*) as count FROM users');
        return rows[0].count;
    }
}

module.exports = User;