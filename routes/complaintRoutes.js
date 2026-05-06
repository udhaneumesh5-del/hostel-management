const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const { authMiddleware, isAdmin, isStaff } = require('../middleware/authMiddleware');

router.use(authMiddleware);
router.get('/', isStaff, complaintController.getAllComplaints);
router.get('/add', isStaff, complaintController.showAddComplaint);
router.post('/add', isStaff, complaintController.addComplaint);
router.get('/:id', isStaff, complaintController.getComplaint);
router.post('/:id/update', isStaff, complaintController.updateComplaintStatus);

module.exports = router;