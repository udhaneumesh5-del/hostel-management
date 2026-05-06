const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { authMiddleware, isStaff } = require('../middleware/authMiddleware');

router.use(authMiddleware);
router.get('/', isStaff, attendanceController.getAttendance);
router.get('/take', isStaff, attendanceController.showTakeAttendance);
router.post('/take', isStaff, attendanceController.takeAttendance);
router.post('/:id/update', isStaff, attendanceController.updateAttendance);
router.get('/report/monthly', isStaff, attendanceController.getMonthlyReport);

module.exports = router;