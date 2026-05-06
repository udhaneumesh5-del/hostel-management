const db = require('../config/db');

const getAllComplaints = async (req, res) => {
    try {
        let query = `
            SELECT c.*, s.full_name, s.room_id, r.room_number, st.full_name as assigned_staff_name
            FROM complaints c
            JOIN students s ON c.student_id = s.id
            LEFT JOIN rooms r ON s.room_id = r.id
            LEFT JOIN staff st ON c.assigned_to = st.id
            WHERE 1=1
        `;
        
        if (req.query.status) {
            query += ` AND c.status = '${req.query.status}'`;
        }
        
        if (req.query.priority) {
            query += ` AND c.priority = '${req.query.priority}'`;
        }
        
        query += ` ORDER BY 
            CASE c.priority 
                WHEN 'urgent' THEN 1 
                WHEN 'high' THEN 2 
                WHEN 'medium' THEN 3 
                WHEN 'low' THEN 4 
            END, c.created_at DESC`;
        
        const [complaints] = await db.query(query);
        
        // Get statistics
        const [stats] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
                SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
                SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) as urgent
            FROM complaints
        `);
        
        const [staff] = await db.query('SELECT id, full_name FROM staff WHERE status = "active"');
        
        res.render('complaints/index', {
            title: 'Complaint Management',
            complaints,
            stats: stats[0],
            staff,
            statusFilter: req.query.status,
            priorityFilter: req.query.priority
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching complaints' });
    }
};

const showAddComplaint = async (req, res) => {
    try {
        const [students] = await db.query('SELECT id, full_name, student_id FROM students WHERE status = "active"');
        res.render('complaints/add', { title: 'Register Complaint', students });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading form' });
    }
};

const addComplaint = async (req, res) => {
    const { student_id, complaint_type, subject, description, priority } = req.body;
    
    try {
        await db.query(
            `INSERT INTO complaints (student_id, complaint_type, subject, description, priority, status) 
             VALUES (?, ?, ?, ?, ?, 'pending')`,
            [student_id, complaint_type, subject, description, priority]
        );
        
        res.redirect('/complaints?success=Complaint registered successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/complaints?error=Error registering complaint');
    }
};

const updateComplaintStatus = async (req, res) => {
    const { status, assigned_to, feedback, rating } = req.body;
    
    try {
        const updateData = { status };
        if (assigned_to) updateData.assigned_to = assigned_to;
        if (status === 'resolved') updateData.resolved_date = new Date();
        if (feedback) updateData.feedback = feedback;
        if (rating) updateData.rating = rating;
        
        const setClause = Object.keys(updateData).map(key => `${key} = ?`).join(', ');
        const values = [...Object.values(updateData), req.params.id];
        
        await db.query(`UPDATE complaints SET ${setClause} WHERE id = ?`, values);
        
        res.redirect('/complaints?success=Complaint updated successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/complaints?error=Error updating complaint');
    }
};

const getComplaint = async (req, res) => {
    try {
        const [complaints] = await db.query(`
            SELECT c.*, s.full_name, s.student_id, s.phone, s.email, r.room_number,
                   st.full_name as assigned_staff_name
            FROM complaints c
            JOIN students s ON c.student_id = s.id
            LEFT JOIN rooms r ON s.room_id = r.id
            LEFT JOIN staff st ON c.assigned_to = st.id
            WHERE c.id = ?
        `, [req.params.id]);
        
        if (complaints.length === 0) {
            return res.status(404).render('error', { message: 'Complaint not found' });
        }
        
        const [staff] = await db.query('SELECT id, full_name FROM staff WHERE status = "active"');
        
        res.render('complaints/view', { 
            title: 'Complaint Details', 
            complaint: complaints[0],
            staff
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching complaint details' });
    }
};

module.exports = { getAllComplaints, showAddComplaint, addComplaint, updateComplaintStatus, getComplaint };