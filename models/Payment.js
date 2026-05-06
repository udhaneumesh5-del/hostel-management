const db = require('../config/db');

class Payment {
    static async findAll(options = {}) {
        let query = `
            SELECT p.*, s.full_name, s.student_id
            FROM payments p
            JOIN students s ON p.student_id = s.id
            WHERE 1=1
        `;
        
        if (options.status) {
            query += ` AND p.status = '${options.status}'`;
        }
        
        if (options.payment_type) {
            query += ` AND p.payment_type = '${options.payment_type}'`;
        }
        
        if (options.student_id) {
            query += ` AND p.student_id = ${options.student_id}`;
        }
        
        query += ` ORDER BY p.created_at DESC`;
        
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
            SELECT p.*, s.full_name, s.student_id, s.phone, s.email
            FROM payments p
            JOIN students s ON p.student_id = s.id
            WHERE p.id = ?
        `, [id]);
        return rows[0];
    }

    static async findByReceiptNumber(receiptNumber) {
        const [rows] = await db.query('SELECT * FROM payments WHERE receipt_number = ?', [receiptNumber]);
        return rows[0];
    }

    static async findByStudentId(studentId) {
        const [rows] = await db.query(`
            SELECT * FROM payments 
            WHERE student_id = ? 
            ORDER BY payment_date DESC
        `, [studentId]);
        return rows;
    }

    static async create(paymentData) {
        const {
            student_id, booking_id, amount, payment_type, payment_mode,
            transaction_id, payment_date, due_date, receipt_number, remarks, status
        } = paymentData;
        
        const [result] = await db.query(
            `INSERT INTO payments (
                student_id, booking_id, amount, payment_type, payment_mode,
                transaction_id, payment_date, due_date, receipt_number, remarks, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [student_id, booking_id, amount, payment_type, payment_mode,
             transaction_id, payment_date, due_date, receipt_number, remarks, status || 'pending']
        );
        return result.insertId;
    }

    static async update(id, paymentData) {
        const { status, transaction_id, remarks } = paymentData;
        const [result] = await db.query(
            'UPDATE payments SET status = ?, transaction_id = ?, remarks = ? WHERE id = ?',
            [status, transaction_id, remarks, id]
        );
        return result.affectedRows;
    }

    static async updateStatus(id, status) {
        const [result] = await db.query('UPDATE payments SET status = ? WHERE id = ?', [status, id]);
        return result.affectedRows;
    }

    static async getMonthlyRevenue(year, month) {
        const [rows] = await db.query(`
            SELECT SUM(amount) as total 
            FROM payments 
            WHERE status = 'completed' 
            AND YEAR(payment_date) = ? 
            AND MONTH(payment_date) = ?
        `, [year, month]);
        return rows[0].total || 0;
    }

    static async getPendingAmount() {
        const [rows] = await db.query(`
            SELECT SUM(amount) as total 
            FROM payments 
            WHERE status = 'pending'
        `);
        return rows[0].total || 0;
    }
}

module.exports = Payment;