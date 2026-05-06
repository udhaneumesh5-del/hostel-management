const db = require('../config/db');

const authMiddleware = async (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    
    try {
        const [users] = await db.query(
            'SELECT * FROM users WHERE id = ? AND status = "active"',
            [req.session.user.id]
        );
        
        if (users.length === 0) {
            req.session.destroy();
            return res.redirect('/login');
        }
        
        req.user = users[0];
        next();
    } catch (error) {
        console.error(error);
        res.redirect('/login');
    }
};

const isAdmin = async (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).render('error', {
            title: 'Access Denied',
            message: 'You do not have permission to access this page.'
        });
    }
};

const isStaff = async (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.role === 'staff')) {
        next();
    } else {
        res.status(403).render('error', {
            title: 'Access Denied',
            message: 'Staff privileges required.'
        });
    }
};

module.exports = { authMiddleware, isAdmin, isStaff };