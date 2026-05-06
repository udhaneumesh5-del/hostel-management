const db = require('../config/db');
const bcrypt = require('bcryptjs');

const getAllStaff = async (req, res) => {
    try {
        const [staff] = await db.query(`
            SELECT s.*, u.username, u.email as user_email, u.last_login
            FROM staff s
            LEFT JOIN users u ON s.user_id = u.id
            ORDER BY s.created_at DESC
        `);
        
        res.render('staff/index', { title: 'Staff Management', staff });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching staff' });
    }
};

const showAddStaff = (req, res) => {
    res.render('staff/add', { title: 'Add New Staff' });
};

const addStaff = async (req, res) => {
    const { full_name, designation, department, phone, email, address, joining_date, salary, shift_timing } = req.body;
    
    try {
        // Generate staff ID
        const staffId = `STF${Date.now()}`;
        
        // Create user account
        const hashedPassword = await bcrypt.hash('staff123', 10);
        const [userResult] = await db.query(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            [staffId, email, hashedPassword, 'staff']
        );
        
        // Create staff record
        await db.query(`
            INSERT INTO staff (user_id, staff_id, full_name, designation, department, 
            phone, email, address, joining_date, salary, shift_timing, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
        `, [userResult.insertId, staffId, full_name, designation, department, 
            phone, email, address, joining_date, salary, shift_timing]);
        
        res.redirect('/staff?success=Staff added successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/staff?error=Error adding staff');
    }
};

const getStaff = async (req, res) => {
    try {
        const [staff] = await db.query(`
            SELECT s.*, u.username, u.email as user_email, u.last_login
            FROM staff s
            LEFT JOIN users u ON s.user_id = u.id
            WHERE s.id = ?
        `, [req.params.id]);
        
        if (staff.length === 0) {
            return res.status(404).render('error', { message: 'Staff not found' });
        }
        
        res.render('staff/view', { title: 'Staff Details', staff: staff[0] });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching staff details' });
    }
};

const showEditStaff = async (req, res) => {
    try {
        const [staff] = await db.query('SELECT * FROM staff WHERE id = ?', [req.params.id]);
        if (staff.length === 0) {
            return res.status(404).render('error', { message: 'Staff not found' });
        }
        res.render('staff/edit', { title: 'Edit Staff', staff: staff[0] });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading staff' });
    }
};

const updateStaff = async (req, res) => {
    const { full_name, designation, department, phone, email, address, joining_date, salary, shift_timing, status } = req.body;
    
    try {
        await db.query(`
            UPDATE staff SET 
                full_name = ?, designation = ?, department = ?, phone = ?, 
                email = ?, address = ?, joining_date = ?, salary = ?, 
                shift_timing = ?, status = ?
            WHERE id = ?
        `, [full_name, designation, department, phone, email, address, joining_date, salary, shift_timing, status, req.params.id]);
        
        res.redirect('/staff?success=Staff updated successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/staff?error=Error updating staff');
    }
};

const deleteStaff = async (req, res) => {
    try {
        const [staff] = await db.query('SELECT user_id FROM staff WHERE id = ?', [req.params.id]);
        if (staff[0] && staff[0].user_id) {
            await db.query('DELETE FROM users WHERE id = ?', [staff[0].user_id]);
        }
        
        await db.query('DELETE FROM staff WHERE id = ?', [req.params.id]);
        res.redirect('/staff?success=Staff deleted successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/staff?error=Error deleting staff');
    }
};

module.exports = { getAllStaff, showAddStaff, addStaff, getStaff, showEditStaff, updateStaff, deleteStaff };