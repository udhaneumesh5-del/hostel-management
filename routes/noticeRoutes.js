const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/noticeController');
const { authMiddleware, isAdmin, isStaff } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, noticeController.getAllNotices);
router.get('/add', isStaff, noticeController.showAddNotice);
router.post('/add', isStaff, noticeController.addNotice);
router.delete('/:id/delete', isAdmin, noticeController.deleteNotice);

module.exports = router;