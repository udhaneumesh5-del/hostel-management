const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Middleware to check if logged in
const authMiddleware = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    next();
};

// Get all staff
router.get('/', authMiddleware, async (req, res) => {
    try {
        const [staff] = await db.query(`
            SELECT s.*, u.username, u.email as user_email
            FROM staff s
            LEFT JOIN users u ON s.user_id = u.id
            ORDER BY s.created_at DESC
        `);
        
        res.render('staff/index', { 
            title: 'Staff Management', 
            staff,
            user: req.session.user
        });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Error fetching staff' });
    }
});

// Show add form
router.get('/add', authMiddleware, (req, res) => {
    res.render('staff/add', { title: 'Add Staff', user: req.session.user });
});

// Add staff
router.post('/add', authMiddleware, async (req, res) => {
    const { full_name, designation, department, phone, email, address, joining_date, salary, shift_timing } = req.body;
    
    try {
        const staffId = `STF${Date.now()}`;
        
        await db.query(`
            INSERT INTO staff (staff_id, full_name, designation, department, phone, email, address, joining_date, salary, shift_timing, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
        `, [staffId, full_name, designation, department, phone, email, address, joining_date, salary, shift_timing]);
        
        res.redirect('/staff');
    } catch (error) {
        console.error(error);
        res.redirect('/staff/add');
    }
});

// Get single staff
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const [staff] = await db.query('SELECT * FROM staff WHERE id = ?', [req.params.id]);
        if (staff.length === 0) {
            return res.render('error', { message: 'Staff not found' });
        }
        res.render('staff/view', { title: 'Staff Details', staff: staff[0], user: req.session.user });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Error fetching staff' });
    }
});

// Show edit form
router.get('/:id/edit', authMiddleware, async (req, res) => {
    try {
        const [staff] = await db.query('SELECT * FROM staff WHERE id = ?', [req.params.id]);
        if (staff.length === 0) {
            return res.render('error', { message: 'Staff not found' });
        }
        res.render('staff/edit', { title: 'Edit Staff', staff: staff[0], user: req.session.user });
    } catch (error) {
        console.error(error);
        res.render('error', { message: 'Error loading staff' });
    }
});

// Update staff
router.post('/:id/edit', authMiddleware, async (req, res) => {
    const { full_name, designation, department, phone, email, address, joining_date, salary, shift_timing, status } = req.body;
    
    try {
        await db.query(`
            UPDATE staff SET 
                full_name = ?, designation = ?, department = ?, phone = ?, 
                email = ?, address = ?, joining_date = ?, salary = ?, 
                shift_timing = ?, status = ?
            WHERE id = ?
        `, [full_name, designation, department, phone, email, address, joining_date, salary, shift_timing, status, req.params.id]);
        
        res.redirect('/staff');
    } catch (error) {
        console.error(error);
        res.redirect(`/staff/${req.params.id}/edit`);
    }
});

// Delete staff
router.delete('/:id/delete', authMiddleware, async (req, res) => {
    try {
        await db.query('DELETE FROM staff WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.json({ success: false });
    }
});

module.exports = router;