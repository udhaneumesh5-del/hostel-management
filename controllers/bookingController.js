const db = require('../config/db');

const getAllBookings = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const offset = (page - 1) * limit;
        
        let query = `
            SELECT b.*, s.full_name, s.student_id, r.room_number, r.room_type
            FROM bookings b
            JOIN students s ON b.student_id = s.id
            JOIN rooms r ON b.room_id = r.id
            WHERE 1=1
        `;
        
        if (req.query.status) {
            query += ` AND b.status = '${req.query.status}'`;
        }
        
        query += ` ORDER BY b.created_at DESC LIMIT ${limit} OFFSET ${offset}`;
        
        const [bookings] = await db.query(query);
        
        const [countResult] = await db.query('SELECT COUNT(*) as total FROM bookings');
        const total = countResult[0].total;
        
        // Get statistics
        const [stats] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
                SUM(CASE WHEN status = 'checked_in' THEN 1 ELSE 0 END) as checked_in,
                SUM(CASE WHEN status = 'checked_out' THEN 1 ELSE 0 END) as checked_out
            FROM bookings
        `);
        
        res.render('bookings/index', {
            title: 'Booking Management',
            bookings,
            stats: stats[0],
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            statusFilter: req.query.status
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching bookings' });
    }
};

const showAddBooking = async (req, res) => {
    try {
        const [students] = await db.query('SELECT id, full_name, student_id FROM students WHERE status = "active"');
        const [rooms] = await db.query('SELECT id, room_number, room_type, rent_per_month FROM rooms WHERE status = "available"');
        
        res.render('bookings/add', { title: 'New Booking', students, rooms });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading form' });
    }
};

const addBooking = async (req, res) => {
    const { student_id, room_id, check_in_date, check_out_date, duration_months } = req.body;
    
    try {
        // Check if room is available
        const [roomCheck] = await db.query(
            'SELECT status FROM rooms WHERE id = ? AND status = "available"',
            [room_id]
        );
        
        if (roomCheck.length === 0) {
            return res.redirect('/bookings?error=Room is not available');
        }
        
        // Check if student already has active booking
        const [studentBooking] = await db.query(
            'SELECT id FROM bookings WHERE student_id = ? AND status IN ("confirmed", "checked_in")',
            [student_id]
        );
        
        if (studentBooking.length > 0) {
            return res.redirect('/bookings?error=Student already has an active booking');
        }
        
        const booking_date = new Date();
        
        await db.query(
            `INSERT INTO bookings (student_id, room_id, booking_date, check_in_date, check_out_date, duration_months, status) 
             VALUES (?, ?, ?, ?, ?, ?, 'confirmed')`,
            [student_id, room_id, booking_date, check_in_date, check_out_date, duration_months]
        );
        
        // Update room status
        await db.query('UPDATE rooms SET status = "occupied" WHERE id = ?', [room_id]);
        
        res.redirect('/bookings?success=Booking created successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/bookings?error=Error creating booking');
    }
};

const getBooking = async (req, res) => {
    try {
        const [bookings] = await db.query(`
            SELECT b.*, s.full_name, s.student_id, s.phone, s.email, 
                   r.room_number, r.room_type, r.rent_per_month
            FROM bookings b
            JOIN students s ON b.student_id = s.id
            JOIN rooms r ON b.room_id = r.id
            WHERE b.id = ?
        `, [req.params.id]);
        
        if (bookings.length === 0) {
            return res.status(404).render('error', { message: 'Booking not found' });
        }
        
        // Get payment details
        const [payments] = await db.query(
            'SELECT * FROM payments WHERE booking_id = ? ORDER BY payment_date DESC',
            [req.params.id]
        );
        
        res.render('bookings/view', { 
            title: 'Booking Details', 
            booking: bookings[0],
            payments
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching booking details' });
    }
};

const updateBookingStatus = async (req, res) => {
    const { status } = req.body;
    
    try {
        await db.query('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id]);
        
        // Update room status based on booking status
        if (status === 'checked_in') {
            const [booking] = await db.query('SELECT room_id FROM bookings WHERE id = ?', [req.params.id]);
            if (booking[0]) {
                await db.query('UPDATE rooms SET status = "occupied" WHERE id = ?', [booking[0].room_id]);
            }
        } else if (status === 'checked_out' || status === 'cancelled') {
            const [booking] = await db.query('SELECT room_id FROM bookings WHERE id = ?', [req.params.id]);
            if (booking[0]) {
                await db.query('UPDATE rooms SET status = "available" WHERE id = ?', [booking[0].room_id]);
            }
        }
        
        res.redirect('/bookings?success=Booking status updated');
    } catch (error) {
        console.error(error);
        res.redirect('/bookings?error=Error updating status');
    }
};

const deleteBooking = async (req, res) => {
    try {
        const [booking] = await db.query('SELECT room_id FROM bookings WHERE id = ?', [req.params.id]);
        if (booking[0]) {
            await db.query('UPDATE rooms SET status = "available" WHERE id = ?', [booking[0].room_id]);
        }
        
        await db.query('DELETE FROM bookings WHERE id = ?', [req.params.id]);
        res.redirect('/bookings?success=Booking deleted successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/bookings?error=Error deleting booking');
    }
};

module.exports = { getAllBookings, showAddBooking, addBooking, getBooking, updateBookingStatus, deleteBooking };