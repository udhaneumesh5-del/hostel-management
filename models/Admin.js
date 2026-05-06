const db = require('../config/db');
const User = require('./User');

class Admin {
    static async getDashboardStats() {
        const [rows] = await db.query(`
            SELECT 
                (SELECT COUNT(*) FROM students WHERE status = 'active') as total_students,
                (SELECT COUNT(*) FROM rooms WHERE status = 'occupied') as occupied_rooms,
                (SELECT COUNT(*) FROM rooms WHERE status = 'available') as available_rooms,
                (SELECT COUNT(*) FROM complaints WHERE status = 'pending') as pending_complaints,
                (SELECT COUNT(*) FROM payments WHERE status = 'pending') as pending_payments,
                (SELECT COUNT(*) FROM visitors WHERE DATE(check_in_time) = CURDATE()) as today_visitors,
                (SELECT COUNT(*) FROM attendance WHERE date = CURDATE() AND status = 'present') as today_present,
                (SELECT SUM(amount) FROM payments WHERE status = 'completed' AND MONTH(payment_date) = MONTH(CURRENT_DATE())) as monthly_revenue,
                (SELECT COUNT(*) FROM feedback WHERE status = 'pending') as pending_feedback
            FROM DUAL
        `);
        return rows[0];
    }

    static async getRecentActivities(limit = 10) {
        const [rows] = await db.query(`
            (SELECT 'payment' as type, p.id, p.amount, p.status, p.created_at, s.full_name as student_name
             FROM payments p
             JOIN students s ON p.student_id = s.id
             ORDER BY p.created_at DESC LIMIT ?)
            UNION ALL
            (SELECT 'complaint' as type, c.id, c.subject as amount, c.status, c.created_at, s.full_name as student_name
             FROM complaints c
             JOIN students s ON c.student_id = s.id
             ORDER BY c.created_at DESC LIMIT ?)
            UNION ALL
            (SELECT 'booking' as type, b.id, r.room_number as amount, b.status, b.created_at, s.full_name as student_name
             FROM bookings b
             JOIN students s ON b.student_id = s.id
             JOIN rooms r ON b.room_id = r.id
             ORDER BY b.created_at DESC LIMIT ?)
            ORDER BY created_at DESC LIMIT ?
        `, [limit, limit, limit, limit]);
        
        return rows;
    }

    static async getSystemSettings() {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total_users,
                SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins,
                SUM(CASE WHEN role = 'staff' THEN 1 ELSE 0 END) as staff,
                SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as students
            FROM users
        `);
        return rows[0];
    }

    static async updateSystemSettings(settings) {
        // This would typically update a settings table
        // For now, just return success
        return true;
    }
}

module.exports = Admin;