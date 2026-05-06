const db = require('../config/db');

class Booking {
    static async findAll(options = {}) {
        let query = `
            SELECT b.*, s.full_name, s.student_id, r.room_number, r.room_type
            FROM bookings b
            JOIN students s ON b.student_id = s.id
            JOIN rooms r ON b.room_id = r.id
            WHERE 1=1
        `;
        
        if (options.status) {
            query += ` AND b.status = '${options.status}'`;
        }
        
        if (options.student_id) {
            query += ` AND b.student_id = ${options.student_id}`;
        }
        
        query += ` ORDER BY b.created_at DESC`;
        
        if (options.limit) {
            query += ` LIMIT ${options.limit}`;
            if (options.offset) {
                query += ` OFFSET ${options.offset}`;
            }
        }
        
        const [rows] = await db.query(query);
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.query(`
            SELECT b.*, s.full_name, s.student_id, s.phone, s.email, 
                   r.room_number, r.room_type, r.rent_per_month
            FROM bookings b
            JOIN students s ON b.student_id = s.id
            JOIN rooms r ON b.room_id = r.id
            WHERE b.id = ?
        `, [id]);
        return rows[0];
    }

    static async findByStudentId(studentId) {
        const [rows] = await db.query(`
            SELECT b.*, r.room_number, r.room_type
            FROM bookings b
            JOIN rooms r ON b.room_id = r.id
            WHERE b.student_id = ?
            ORDER BY b.created_at DESC
        `, [studentId]);
        return rows;
    }

    static async create(bookingData) {
        const { student_id, room_id, booking_date, check_in_date, check_out_date, duration_months, status } = bookingData;
        const [result] = await db.query(
            'INSERT INTO bookings (student_id, room_id, booking_date, check_in_date, check_out_date, duration_months, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [student_id, room_id, booking_date, check_in_date, check_out_date, duration_months, status || 'pending']
        );
        return result.insertId;
    }

    static async update(id, bookingData) {
        const { check_in_date, check_out_date, duration_months, status } = bookingData;
        const [result] = await db.query(
            'UPDATE bookings SET check_in_date = ?, check_out_date = ?, duration_months = ?, status = ? WHERE id = ?',
            [check_in_date, check_out_date, duration_months, status, id]
        );
        return result.affectedRows;
    }

    static async updateStatus(id, status) {
        const [result] = await db.query('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);
        return result.affectedRows;
    }

    static async delete(id) {
        const [result] = await db.query('DELETE FROM bookings WHERE id = ?', [id]);
        return result.affectedRows;
    }

    static async getActiveBookings() {
        const [rows] = await db.query(`
            SELECT b.*, s.full_name, r.room_number
            FROM bookings b
            JOIN students s ON b.student_id = s.id
            JOIN rooms r ON b.room_id = r.id
            WHERE b.status IN ('confirmed', 'checked_in')
        `);
        return rows;
    }

    static async getUpcomingCheckouts(days = 7) {
        const [rows] = await db.query(`
            SELECT b.*, s.full_name, s.student_id, r.room_number
            FROM bookings b
            JOIN students s ON b.student_id = s.id
            JOIN rooms r ON b.room_id = r.id
            WHERE b.check_out_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL ? DAY)
            AND b.status = 'checked_in'
            ORDER BY b.check_out_date ASC
        `, [days]);
        return rows;
    }
}

module.exports = Booking;