const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authMiddleware, isAdmin, isStaff } = require('../middleware/authMiddleware');

router.use(authMiddleware);
router.get('/', isAdmin, studentController.getAllStudents);
router.get('/add', isAdmin, studentController.showAddStudent);
router.post('/add', isAdmin, studentController.addStudent);
router.get('/:id', isStaff, studentController.getStudent);
router.get('/:id/edit', isAdmin, studentController.showEditStudent);
router.post('/:id/edit', isAdmin, studentController.updateStudent);
router.delete('/:id/delete', isAdmin, studentController.deleteStudent);

module.exports = router;