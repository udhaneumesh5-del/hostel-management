const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authMiddleware, isAdmin, isStaff } = require('../middleware/authMiddleware');

router.use(authMiddleware);
router.get('/', isStaff, paymentController.getAllPayments);
router.get('/add', isAdmin, paymentController.showAddPayment);
router.post('/add', isAdmin, paymentController.addPayment);
router.get('/:id', isStaff, paymentController.getPayment);
router.get('/:id/receipt', isStaff, paymentController.generateReceipt);

module.exports = router;