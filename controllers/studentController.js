const db = require('../config/db');
const bcrypt = require('bcryptjs');

// Get all students
const getAllStudents = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const offset = (page - 1) * limit;
        
        let query = `
            SELECT s.*, u.username, u.email as user_email 
            FROM students s
            LEFT JOIN users u ON s.user_id = u.id
            WHERE 1=1
        `;
        
        if (req.query.search) {
            query += ` AND (s.full_name LIKE '%${req.query.search}%' OR s.student_id LIKE '%${req.query.search}%')`;
        }
        
        query += ` ORDER BY s.created_at DESC LIMIT ${limit} OFFSET ${offset}`;
        
        const [students] = await db.query(query);
        
        // Get total count
        const [countResult] = await db.query('SELECT COUNT(*) as total FROM students');
        const total = countResult[0].total;
        
        res.render('students/index', {
            title: 'Students Management',
            students,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            search: req.query.search
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching students' });
    }
};

// Get single student
const getStudent = async (req, res) => {
    try {
        const [students] = await db.query(`
            SELECT s.*, u.username, u.email as user_email 
            FROM students s
            LEFT JOIN users u ON s.user_id = u.id
            WHERE s.id = ?
        `, [req.params.id]);
        
        if (students.length === 0) {
            return res.status(404).render('error', { message: 'Student not found' });
        }
        
        const student = students[0];
        
        // Get student's booking history
        const [bookings] = await db.query(`
            SELECT b.*, r.room_number, r.room_type 
            FROM bookings b
            JOIN rooms r ON b.room_id = r.id
            WHERE b.student_id = ?
            ORDER BY b.created_at DESC
        `, [student.id]);
        
        // Get payment history
        const [payments] = await db.query(`
            SELECT * FROM payments 
            WHERE student_id = ? 
            ORDER BY payment_date DESC LIMIT 10
        `, [student.id]);
        
        // Get complaint history
        const [complaints] = await db.query(`
            SELECT * FROM complaints 
            WHERE student_id = ? 
            ORDER BY created_at DESC LIMIT 10
        `, [student.id]);
        
        res.render('students/view', {
            title: 'Student Details',
            student,
            bookings,
            payments,
            complaints
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching student details' });
    }
};

// Show add student form
const showAddStudent = (req, res) => {
    res.render('students/add', { title: 'Add New Student' });
};

// Add new student
const addStudent = async (req, res) => {
    const {
        full_name, father_name, mother_name, date_of_birth, gender,
        phone, alternate_phone, email, address, city, state, pincode,
        course, branch, semester, admission_year, emergency_contact_name,
        emergency_contact_phone, blood_group, aadhar_number
    } = req.body;
    
    try {
        // Generate student ID
        const studentId = `STU${Date.now()}`;
        
        // Create user account
        const hashedPassword = await bcrypt.hash('student123', 10);
        const [userResult] = await db.query(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            [studentId, email, hashedPassword, 'student']
        );
        
        // Create student record
        await db.query(`
            INSERT INTO students (
                user_id, student_id, full_name, father_name, mother_name,
                date_of_birth, gender, phone, alternate_phone, email,
                address, city, state, pincode, course, branch, semester,
                admission_year, emergency_contact_name, emergency_contact_phone,
                blood_group, aadhar_number
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            userResult.insertId, studentId, full_name, father_name, mother_name,
            date_of_birth, gender, phone, alternate_phone, email, address,
            city, state, pincode, course, branch, semester, admission_year,
            emergency_contact_name, emergency_contact_phone, blood_group, aadhar_number
        ]);
        
        req.session.message = { type: 'success', text: 'Student added successfully!' };
        res.redirect('/students');
    } catch (error) {
        console.error(error);
        req.session.message = { type: 'danger', text: 'Error adding student' };
        res.redirect('/students/add');
    }
};

// Show edit student form
const showEditStudent = async (req, res) => {
    try {
        const [students] = await db.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
        if (students.length === 0) {
            return res.status(404).render('error', { message: 'Student not found' });
        }
        res.render('students/edit', { title: 'Edit Student', student: students[0] });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading student' });
    }
};

// Update student
const updateStudent = async (req, res) => {
    const {
        full_name, father_name, mother_name, date_of_birth, gender,
        phone, alternate_phone, email, address, city, state, pincode,
        course, branch, semester, emergency_contact_name,
        emergency_contact_phone, blood_group, status
    } = req.body;
    
    try {
        await db.query(`
            UPDATE students SET
                full_name = ?, father_name = ?, mother_name = ?,
                date_of_birth = ?, gender = ?, phone = ?, alternate_phone = ?,
                email = ?, address = ?, city = ?, state = ?, pincode = ?,
                course = ?, branch = ?, semester = ?, emergency_contact_name = ?,
                emergency_contact_phone = ?, blood_group = ?, status = ?
            WHERE id = ?
        `, [
            full_name, father_name, mother_name, date_of_birth, gender,
            phone, alternate_phone, email, address, city, state, pincode,
            course, branch, semester, emergency_contact_name,
            emergency_contact_phone, blood_group, status, req.params.id
        ]);
        
        req.session.message = { type: 'success', text: 'Student updated successfully!' };
        res.redirect(`/students/${req.params.id}`);
    } catch (error) {
        console.error(error);
        req.session.message = { type: 'danger', text: 'Error updating student' };
        res.redirect(`/students/${req.params.id}/edit`);
    }
};

// Delete student
const deleteStudent = async (req, res) => {
    try {
        // Get user_id before deleting student
        const [students] = await db.query('SELECT user_id FROM students WHERE id = ?', [req.params.id]);
        
        if (students.length > 0 && students[0].user_id) {
            await db.query('DELETE FROM users WHERE id = ?', [students[0].user_id]);
        }
        
        await db.query('DELETE FROM students WHERE id = ?', [req.params.id]);
        
        req.session.message = { type: 'success', text: 'Student deleted successfully!' };
        res.redirect('/students');
    } catch (error) {
        console.error(error);
        req.session.message = { type: 'danger', text: 'Error deleting student' };
        res.redirect('/students');
    }
};

module.exports = {
    getAllStudents,
    getStudent,
    showAddStudent,
    addStudent,
    showEditStudent,
    updateStudent,
    deleteStudent
};