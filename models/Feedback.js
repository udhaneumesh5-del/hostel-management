const db = require('../config/db');

class Feedback {
    static async findAll(options = {}) {
        let query = `
            SELECT f.*, s.full_name, s.student_id
            FROM feedback f
            JOIN students s ON f.student_id = s.id
            WHERE 1=1
        `;
        
        if (options.status) {
            query += ` AND f.status = '${options.status}'`;
        }
        
        if (options.type) {
            query += ` AND f.feedback_type = '${options.type}'`;
        }
        
        query += ` ORDER BY f.created_at DESC`;
        
        const [rows] = await db.query(query);
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.query(`
            SELECT f.*, s.full_name, s.student_id, s.phone, s.email
            FROM feedback f
            JOIN students s ON f.student_id = s.id
            WHERE f.id = ?
        `, [id]);
        return rows[0];
    }

    static async findByStudentId(studentId) {
        const [rows] = await db.query(`
            SELECT * FROM feedback 
            WHERE student_id = ? 
            ORDER BY created_at DESC
        `, [studentId]);
        return rows;
    }

    static async create(feedbackData) {
        const { student_id, feedback_type, subject, message, rating } = feedbackData;
        const [result] = await db.query(
            'INSERT INTO feedback (student_id, feedback_type, subject, message, rating, status) VALUES (?, ?, ?, ?, ?, ?)',
            [student_id, feedback_type, subject, message, rating, 'pending']
        );
        return result.insertId;
    }

    static async update(id, feedbackData) {
        const { admin_response, status } = feedbackData;
        const [result] = await db.query(
            'UPDATE feedback SET admin_response = ?, status = ? WHERE id = ?',
            [admin_response, status, id]
        );
        return result.affectedRows;
    }

    static async getStatistics() {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total,
                AVG(rating) as avg_rating,
                SUM(CASE WHEN feedback_type = 'complaint' THEN 1 ELSE 0 END) as complaints,
                SUM(CASE WHEN feedback_type = 'suggestion' THEN 1 ELSE 0 END) as suggestions,
                SUM(CASE WHEN feedback_type = 'appreciation' THEN 1 ELSE 0 END) as appreciations,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'reviewed' THEN 1 ELSE 0 END) as reviewed,
                SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved
            FROM feedback
        `);
        return rows[0];
    }
}

module.exports = Feedback;