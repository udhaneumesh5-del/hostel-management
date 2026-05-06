const db = require('../config/db');

const getAllNotices = async (req, res) => {
    try {
        const [notices] = await db.query(`
            SELECT n.*, s.full_name as posted_by_name
            FROM notices n
            LEFT JOIN staff s ON n.posted_by = s.id
            WHERE n.expiry_date IS NULL OR n.expiry_date >= CURDATE()
            ORDER BY n.priority DESC, n.created_at DESC
        `);
        
        res.render('notices/index', { title: 'Notices', notices });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching notices' });
    }
};

const showAddNotice = (req, res) => {
    res.render('notices/add', { title: 'Add Notice' });
};

const addNotice = async (req, res) => {
    const { title, content, category, priority, expiry_date } = req.body;
    
    try {
        await db.query(
            `INSERT INTO notices (title, content, category, priority, expiry_date, posted_by, is_active) 
             VALUES (?, ?, ?, ?, ?, ?, 1)`,
            [title, content, category, priority, expiry_date || null, req.user.id]
        );
        
        res.redirect('/notices?success=Notice published successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/notices?error=Error publishing notice');
    }
};

const deleteNotice = async (req, res) => {
    try {
        await db.query('DELETE FROM notices WHERE id = ?', [req.params.id]);
        res.redirect('/notices?success=Notice deleted successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/notices?error=Error deleting notice');
    }
};

module.exports = { getAllNotices, showAddNotice, addNotice, deleteNotice };