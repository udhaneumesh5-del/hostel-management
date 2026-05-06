const express = require('express');
const router = express.Router();

// Simple controller functions (directly defined here)
const renderLogin = (req, res) => {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    res.render('auth/login', { title: 'Login', error: null });
};

const login = async (req, res) => {
    const { username, password } = req.body;
    
    try {
        // Hardcoded admin check for testing
        if (username === 'admin' && password === 'admin123') {
            req.session.user = {
                id: 1,
                username: 'admin',
                email: 'admin@hostel.com',
                role: 'admin'
            };
            return res.redirect('/dashboard');
        }
        
        res.render('auth/login', { 
            title: 'Login', 
            error: 'Invalid username or password' 
        });
    } catch (error) {
        console.error(error);
        res.render('auth/login', { 
            title: 'Login', 
            error: 'An error occurred' 
        });
    }
};

const logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
};

const dashboard = (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    res.render('dashboard/index', {
        title: 'Dashboard',
        stats: {
            total_students: 0,
            occupied_rooms: 0,
            available_rooms: 0,
            pending_complaints: 0
        },
        user: req.session.user
    });
};

// Middleware
const authMiddleware = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    next();
};

// Routes
router.get('/login', renderLogin);
router.post('/login', login);
router.get('/logout', logout);
router.get('/dashboard', authMiddleware, dashboard);
router.get('/', (req, res) => {
    res.redirect('/login');
});

module.exports = router;