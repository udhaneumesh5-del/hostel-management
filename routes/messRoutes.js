const express = require('express');
const router = express.Router();
const messController = require('../controllers/messController');
const { authMiddleware, isAdmin, isStaff } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, messController.getMessMenu);
router.get('/edit/:day/:meal_type', isAdmin, messController.showEditMenu);
router.post('/edit/:day/:meal_type', isAdmin, messController.updateMenu);
router.get('/feedback', isStaff, messController.getMessFeedback);

module.exports = router;