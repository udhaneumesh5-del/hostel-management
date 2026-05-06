const db = require('../config/db');

class Attendance {
    static async findByDate(date) {
        const [rows] = await db.query(`
            SELECT a.*, s.full_name, s.student_id, s.course, s.semester
            FROM attendance a
            JOIN students s ON a.student_id = s.id
            WHERE a.date = ?
            ORDER BY s.full_name
        `, [date]);
        return rows;
    }

    static async findByStudentId(studentId, startDate, endDate) {
        let query = `
            SELECT * FROM attendance 
            WHERE student_id = ?
        `;
        const params = [studentId];
        
        if (startDate) {
            query += ` AND date >= ?`;
            params.push(startDate);
        }
        
        if (endDate) {
            query += ` AND date <= ?`;
            params.push(endDate);
        }
        
        query += ` ORDER BY date DESC`;
        
        const [rows] = await db.query(query, params);
        return rows;
    }

    static async create(attendanceData) {
        const { student_id, date, status, check_in_time, check_out_time, remarks } = attendanceData;
        const [result] = await db.query(
            'INSERT INTO attendance (student_id, date, status, check_in_time, check_out_time, remarks) VALUES (?, ?, ?, ?, ?, ?)',
            [student_id, date, status, check_in_time, check_out_time, remarks]
        );
        return result.insertId;
    }

    static async update(id, attendanceData) {
        const { status, check_in_time, check_out_time, remarks } = attendanceData;
        const [result] = await db.query(
            'UPDATE attendance SET status = ?, check_in_time = ?, check_out_time = ?, remarks = ? WHERE id = ?',
            [status, check_in_time, check_out_time, remarks, id]
        );
        return result.affectedRows;
    }

    static async getMonthlyReport(month, year) {
        const [rows] = await db.query(`
            SELECT 
                s.id, s.full_name, s.student_id,
                COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present_days,
                COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent_days,
                COUNT(CASE WHEN a.status = 'late' THEN 1 END) as late_days,
                COUNT(CASE WHEN a.status = 'leave' THEN 1 END) as leave_days,
                COUNT(*) as total_days,
                ROUND((COUNT(CASE WHEN a.status = 'present' THEN 1 END) * 100.0 / COUNT(*)), 2) as percentage
            FROM students s
            LEFT JOIN attendance a ON s.id = a.student_id 
                AND MONTH(a.date) = ? AND YEAR(a.date) = ?
            WHERE s.status = 'active'
            GROUP BY s.id, s.full_name, s.student_id
            ORDER BY percentage DESC
        `, [month, year]);
        return rows;
    }

    static async getDailyStats(date) {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
                SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
                SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late,
                SUM(CASE WHEN status = 'leave' THEN 1 ELSE 0 END) as leave
            FROM attendance
            WHERE date = ?
        `, [date]);
        return rows[0];
    }

    static async checkExists(studentId, date) {
        const [rows] = await db.query(
            'SELECT id FROM attendance WHERE student_id = ? AND date = ?',
            [studentId, date]
        );
        return rows.length > 0;
    }
}

module.exports = Attendance;