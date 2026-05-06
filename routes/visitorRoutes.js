const express = require('express');
const router = express.Router();
const visitorController = require('../controllers/visitorController');
const { authMiddleware, isAdmin, isStaff } = require('../middleware/authMiddleware');

router.use(authMiddleware);
router.get('/', isStaff, visitorController.getAllVisitors);
router.get('/add', isStaff, visitorController.showAddVisitor);
router.post('/add', isStaff, visitorController.addVisitor);
router.post('/:id/checkout', isStaff, visitorController.checkoutVisitor);
router.get('/:id', isStaff, visitorController.getVisitor);

module.exports = router;