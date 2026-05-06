const db = require('../config/db');

const getAllFeedback = async (req, res) => {
    try {
        let query = `
            SELECT f.*, s.full_name, s.student_id
            FROM feedback f
            JOIN students s ON f.student_id = s.id
            WHERE 1=1
        `;
        
        if (req.query.status) {
            query += ` AND f.status = '${req.query.status}'`;
        }
        
        if (req.query.type) {
            query += ` AND f.feedback_type = '${req.query.type}'`;
        }
        
        query += ` ORDER BY f.created_at DESC`;
        
        const [feedback] = await db.query(query);
        
        // Get statistics
        const [stats] = await db.query(`
            SELECT 
                COUNT(*) as total,
                AVG(rating) as avg_rating,
                SUM(CASE WHEN feedback_type = 'complaint' THEN 1 ELSE 0 END) as complaints,
                SUM(CASE WHEN feedback_type = 'suggestion' THEN 1 ELSE 0 END) as suggestions,
                SUM(CASE WHEN feedback_type = 'appreciation' THEN 1 ELSE 0 END) as appreciations
            FROM feedback
        `);
        
        res.render('feedback/index', {
            title: 'Feedback Management',
            feedback,
            stats: stats[0],
            statusFilter: req.query.status,
            typeFilter: req.query.type
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching feedback' });
    }
};

const showAddFeedback = async (req, res) => {
    try {
        const [students] = await db.query('SELECT id, full_name, student_id FROM students WHERE status = "active"');
        res.render('feedback/add', { title: 'Add Feedback', students });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading form' });
    }
};

const addFeedback = async (req, res) => {
    const { student_id, feedback_type, subject, message, rating } = req.body;
    
    try {
        await db.query(
            `INSERT INTO feedback (student_id, feedback_type, subject, message, rating, status) 
             VALUES (?, ?, ?, ?, ?, 'pending')`,
            [student_id, feedback_type, subject, message, rating]
        );
        
        res.redirect('/feedback?success=Feedback submitted successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/feedback?error=Error submitting feedback');
    }
};

const getFeedback = async (req, res) => {
    try {
        const [feedback] = await db.query(`
            SELECT f.*, s.full_name, s.student_id, s.phone, s.email
            FROM feedback f
            JOIN students s ON f.student_id = s.id
            WHERE f.id = ?
        `, [req.params.id]);
        
        if (feedback.length === 0) {
            return res.status(404).render('error', { message: 'Feedback not found' });
        }
        
        res.render('feedback/view', { title: 'Feedback Details', feedback: feedback[0] });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching feedback' });
    }
};

const updateFeedbackResponse = async (req, res) => {
    const { admin_response, status } = req.body;
    
    try {
        await db.query(
            'UPDATE feedback SET admin_response = ?, status = ? WHERE id = ?',
            [admin_response, status, req.params.id]
        );
        
        res.redirect('/feedback?success=Response added successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/feedback?error=Error adding response');
    }
};

module.exports = { getAllFeedback, showAddFeedback, addFeedback, getFeedback, updateFeedbackResponse };