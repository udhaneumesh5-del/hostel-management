const db = require('../config/db');

const getAllVisitors = async (req, res) => {
    try {
        let query = `
            SELECT v.*, s.full_name as student_name, st.full_name as staff_name
            FROM visitors v
            LEFT JOIN students s ON v.student_id = s.id
            LEFT JOIN staff st ON v.staff_id = st.id
            WHERE 1=1
        `;
        
        if (req.query.status) {
            query += ` AND v.status = '${req.query.status}'`;
        }
        
        query += ` ORDER BY v.check_in_time DESC`;
        
        const [visitors] = await db.query(query);
        
        // Get today's visitors count
        const [todayCount] = await db.query(`
            SELECT COUNT(*) as count 
            FROM visitors 
            WHERE DATE(check_in_time) = CURDATE()
        `);
        
        res.render('visitors/index', {
            title: 'Visitor Management',
            visitors,
            todayCount: todayCount[0].count,
            statusFilter: req.query.status
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching visitors' });
    }
};

const showAddVisitor = async (req, res) => {
    try {
        const [students] = await db.query('SELECT id, full_name FROM students WHERE status = "active"');
        const [staff] = await db.query('SELECT id, full_name FROM staff WHERE status = "active"');
        
        res.render('visitors/add', { title: 'Add Visitor', students, staff });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading form' });
    }
};

const addVisitor = async (req, res) => {
    const { 
        visitor_name, phone, email, address, student_id, staff_id, 
        visit_purpose, id_proof_type, id_proof_number, vehicle_number 
    } = req.body;
    
    try {
        const check_in_time = new Date();
        
        await db.query(
            `INSERT INTO visitors (visitor_name, phone, email, address, student_id, staff_id, 
             visit_purpose, check_in_time, id_proof_type, id_proof_number, vehicle_number, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'inside')`,
            [visitor_name, phone, email, address, student_id || null, staff_id || null, 
             visit_purpose, check_in_time, id_proof_type, id_proof_number, vehicle_number]
        );
        
        res.redirect('/visitors?success=Visitor checked in successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/visitors?error=Error adding visitor');
    }
};

const checkoutVisitor = async (req, res) => {
    try {
        const check_out_time = new Date();
        
        await db.query(
            'UPDATE visitors SET check_out_time = ?, status = "left" WHERE id = ?',
            [check_out_time, req.params.id]
        );
        
        res.redirect('/visitors?success=Visitor checked out successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/visitors?error=Error checking out visitor');
    }
};

const getVisitor = async (req, res) => {
    try {
        const [visitors] = await db.query(`
            SELECT v.*, s.full_name as student_name, s.room_id, r.room_number,
                   st.full_name as staff_name
            FROM visitors v
            LEFT JOIN students s ON v.student_id = s.id
            LEFT JOIN rooms r ON s.room_id = r.id
            LEFT JOIN staff st ON v.staff_id = st.id
            WHERE v.id = ?
        `, [req.params.id]);
        
        if (visitors.length === 0) {
            return res.status(404).render('error', { message: 'Visitor not found' });
        }
        
        res.render('visitors/view', { title: 'Visitor Details', visitor: visitors[0] });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching visitor details' });
    }
};

module.exports = { getAllVisitors, showAddVisitor, addVisitor, checkoutVisitor, getVisitor };