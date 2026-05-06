const db = require('../config/db');

class Complaint {
    static async findAll(options = {}) {
        let query = `
            SELECT c.*, s.full_name, s.student_id, r.room_number, st.full_name as assigned_staff_name
            FROM complaints c
            JOIN students s ON c.student_id = s.id
            LEFT JOIN rooms r ON s.room_id = r.id
            LEFT JOIN staff st ON c.assigned_to = st.id
            WHERE 1=1
        `;
        
        if (options.status) {
            query += ` AND c.status = '${options.status}'`;
        }
        
        if (options.priority) {
            query += ` AND c.priority = '${options.priority}'`;
        }
        
        if (options.student_id) {
            query += ` AND c.student_id = ${options.student_id}`;
        }
        
        query += ` ORDER BY 
            CASE c.priority 
                WHEN 'urgent' THEN 1 
                WHEN 'high' THEN 2 
                WHEN 'medium' THEN 3 
                WHEN 'low' THEN 4 
            END, c.created_at DESC`;
        
        const [rows] = await db.query(query);
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.query(`
            SELECT c.*, s.full_name, s.student_id, s.phone, s.email, r.room_number,
                   st.full_name as assigned_staff_name
            FROM complaints c
            JOIN students s ON c.student_id = s.id
            LEFT JOIN rooms r ON s.room_id = r.id
            LEFT JOIN staff st ON c.assigned_to = st.id
            WHERE c.id = ?
        `, [id]);
        return rows[0];
    }

    static async create(complaintData) {
        const { student_id, complaint_type, subject, description, priority } = complaintData;
        const [result] = await db.query(
            'INSERT INTO complaints (student_id, complaint_type, subject, description, priority, status) VALUES (?, ?, ?, ?, ?, ?)',
            [student_id, complaint_type, subject, description, priority, 'pending']
        );
        return result.insertId;
    }

    static async update(id, complaintData) {
        const { status, assigned_to, feedback, rating, resolved_date } = complaintData;
        const [result] = await db.query(
            'UPDATE complaints SET status = ?, assigned_to = ?, feedback = ?, rating = ?, resolved_date = ? WHERE id = ?',
            [status, assigned_to, feedback, rating, resolved_date, id]
        );
        return result.affectedRows;
    }

    static async assignTo(id, staffId) {
        const [result] = await db.query(
            'UPDATE complaints SET assigned_to = ?, status = "in_progress" WHERE id = ?',
            [staffId, id]
        );
        return result.affectedRows;
    }

    static async resolve(id, feedback, rating) {
        const [result] = await db.query(
            'UPDATE complaints SET status = "resolved", resolved_date = NOW(), feedback = ?, rating = ? WHERE id = ?',
            [feedback, rating, id]
        );
        return result.affectedRows;
    }

    static async getStatistics() {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
                SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
                SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) as urgent,
                SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high,
                SUM(CASE WHEN priority = 'medium' THEN 1 ELSE 0 END) as medium,
                SUM(CASE WHEN priority = 'low' THEN 1 ELSE 0 END) as low
            FROM complaints
        `);
        return rows[0];
    }
}

module.exports = Complaint;