const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { authMiddleware, isAdmin, isStaff } = require('../middleware/authMiddleware');

router.use(authMiddleware);
router.get('/', isStaff, feedbackController.getAllFeedback);
router.get('/add', isStaff, feedbackController.showAddFeedback);
router.post('/add', isStaff, feedbackController.addFeedback);
router.get('/:id', isStaff, feedbackController.getFeedback);
router.post('/:id/respond', isAdmin, feedbackController.updateFeedbackResponse);

module.exports = router;