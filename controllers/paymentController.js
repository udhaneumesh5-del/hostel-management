const db = require('../config/db');

const getAllPayments = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const offset = (page - 1) * limit;
        
        let query = `
            SELECT p.*, s.full_name, s.student_id, r.room_number
            FROM payments p
            JOIN students s ON p.student_id = s.id
            LEFT JOIN bookings b ON p.booking_id = b.id
            LEFT JOIN rooms r ON b.room_id = r.id
            WHERE 1=1
        `;
        
        if (req.query.search) {
            query += ` AND (s.full_name LIKE '%${req.query.search}%' OR p.receipt_number LIKE '%${req.query.search}%')`;
        }
        
        if (req.query.status) {
            query += ` AND p.status = '${req.query.status}'`;
        }
        
        query += ` ORDER BY p.created_at DESC LIMIT ${limit} OFFSET ${offset}`;
        
        const [payments] = await db.query(query);
        
        const [countResult] = await db.query('SELECT COUNT(*) as total FROM payments');
        const total = countResult[0].total;
        
        // Get summary stats
        const [summary] = await db.query(`
            SELECT 
                SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as total_collected,
                SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) as pending_amount,
                COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_count,
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_count
            FROM payments
            WHERE MONTH(payment_date) = MONTH(CURRENT_DATE())
        `);
        
        res.render('payments/index', {
            title: 'Payment Management',
            payments,
            summary: summary[0],
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            search: req.query.search,
            statusFilter: req.query.status
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching payments' });
    }
};

const showAddPayment = async (req, res) => {
    try {
        const [students] = await db.query(`
            SELECT s.id, s.full_name, s.student_id, b.id as booking_id, r.room_number
            FROM students s
            LEFT JOIN bookings b ON s.id = b.student_id AND b.status = 'checked_in'
            LEFT JOIN rooms r ON b.room_id = r.id
            WHERE s.status = 'active'
        `);
        
        res.render('payments/add', { title: 'Add Payment', students });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading form' });
    }
};

const addPayment = async (req, res) => {
    const { student_id, booking_id, amount, payment_type, payment_mode, transaction_id, payment_date, due_date, remarks } = req.body;
    
    try {
        // Generate receipt number
        const receipt_number = `RCP${Date.now()}`;
        
        await db.query(
            `INSERT INTO payments (student_id, booking_id, amount, payment_type, payment_mode, 
             transaction_id, payment_date, due_date, receipt_number, remarks, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed')`,
            [student_id, booking_id || null, amount, payment_type, payment_mode, 
             transaction_id, payment_date, due_date, receipt_number, remarks]
        );
        
        res.redirect('/payments?success=Payment added successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/payments?error=Error adding payment');
    }
};

const getPayment = async (req, res) => {
    try {
        const [payments] = await db.query(`
            SELECT p.*, s.full_name, s.student_id, s.phone, s.email
            FROM payments p
            JOIN students s ON p.student_id = s.id
            WHERE p.id = ?
        `, [req.params.id]);
        
        if (payments.length === 0) {
            return res.status(404).render('error', { message: 'Payment not found' });
        }
        
        res.render('payments/view', { title: 'Payment Details', payment: payments[0] });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching payment details' });
    }
};

const generateReceipt = async (req, res) => {
    try {
        const [payments] = await db.query(`
            SELECT p.*, s.full_name, s.student_id, s.phone, s.email, s.address
            FROM payments p
            JOIN students s ON p.student_id = s.id
            WHERE p.id = ?
        `, [req.params.id]);
        
        if (payments.length === 0) {
            return res.status(404).render('error', { message: 'Payment not found' });
        }
        
        res.render('payments/receipt', { title: 'Payment Receipt', payment: payments[0] });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error generating receipt' });
    }
};

module.exports = { getAllPayments, showAddPayment, addPayment, getPayment, generateReceipt };