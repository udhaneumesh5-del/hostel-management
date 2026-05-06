const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authMiddleware, isAdmin, isStaff } = require('../middleware/authMiddleware');

router.use(authMiddleware);
router.get('/', isStaff, bookingController.getAllBookings);
router.get('/add', isAdmin, bookingController.showAddBooking);
router.post('/add', isAdmin, bookingController.addBooking);
router.get('/:id', isStaff, bookingController.getBooking);
router.post('/:id/update', isStaff, bookingController.updateBookingStatus);
router.delete('/:id/delete', isAdmin, bookingController.deleteBooking);

module.exports = router;