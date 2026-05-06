const db = require('../config/db');

class Visitor {
    static async findAll(options = {}) {
        let query = `
            SELECT v.*, s.full_name as student_name, st.full_name as staff_name
            FROM visitors v
            LEFT JOIN students s ON v.student_id = s.id
            LEFT JOIN staff st ON v.staff_id = st.id
            WHERE 1=1
        `;
        
        if (options.status) {
            query += ` AND v.status = '${options.status}'`;
        }
        
        if (options.date) {
            query += ` AND DATE(v.check_in_time) = '${options.date}'`;
        }
        
        query += ` ORDER BY v.check_in_time DESC`;
        
        const [rows] = await db.query(query);
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.query(`
            SELECT v.*, s.full_name as student_name, s.room_id, r.room_number,
                   st.full_name as staff_name
            FROM visitors v
            LEFT JOIN students s ON v.student_id = s.id
            LEFT JOIN rooms r ON s.room_id = r.id
            LEFT JOIN staff st ON v.staff_id = st.id
            WHERE v.id = ?
        `, [id]);
        return rows[0];
    }

    static async create(visitorData) {
        const {
            visitor_name, phone, email, address, student_id, staff_id,
            visit_purpose, check_in_time, id_proof_type, id_proof_number, vehicle_number
        } = visitorData;
        
        const [result] = await db.query(
            `INSERT INTO visitors (
                visitor_name, phone, email, address, student_id, staff_id,
                visit_purpose, check_in_time, id_proof_type, id_proof_number, vehicle_number, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'inside')`,
            [visitor_name, phone, email, address, student_id, staff_id,
             visit_purpose, check_in_time, id_proof_type, id_proof_number, vehicle_number]
        );
        return result.insertId;
    }

    static async checkout(id, check_out_time) {
        const [result] = await db.query(
            'UPDATE visitors SET check_out_time = ?, status = "left" WHERE id = ?',
            [check_out_time, id]
        );
        return result.affectedRows;
    }

    static async getTodayCount() {
        const [rows] = await db.query(
            'SELECT COUNT(*) as count FROM visitors WHERE DATE(check_in_time) = CURDATE()'
        );
        return rows[0].count;
    }

    static async getCurrentVisitors() {
        const [rows] = await db.query(
            'SELECT * FROM visitors WHERE status = "inside" ORDER BY check_in_time DESC'
        );
        return rows;
    }
}

module.exports = Visitor;