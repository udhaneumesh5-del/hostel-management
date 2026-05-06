const express = require('express');
const router = express.Router();
const Visitor = require('../models/Visitor');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, async (req, res) => {
    try {
        const visitors = await Visitor.findAll();
        res.render('visitors/index', { visitors, user: req.session.user });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

router.post('/checkin', authMiddleware, async (req, res) => {
    try {
        await Visitor.checkIn(req.body);
        res.redirect('/visitors');
    } catch (error) {
        res.status(500).send(error.message);
    }
});

router.post('/checkout/:id', authMiddleware, async (req, res) => {
    try {
        await Visitor.checkOut(req.params.id);
        res.redirect('/visitors');
    } catch (error) {
        res.status(500).send(error.message);
    }
});

module.exports = router;