const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const { authMiddleware, isAdmin } = require('../middleware/authMiddleware');

router.use(authMiddleware);
router.get('/', isAdmin, roomController.getAllRooms);
router.get('/add', isAdmin, roomController.showAddRoom);
router.post('/add', isAdmin, roomController.addRoom);
router.get('/:id', isAdmin, roomController.getRoom);
router.get('/:id/edit', isAdmin, roomController.showEditRoom);
router.post('/:id/edit', isAdmin, roomController.updateRoom);
router.delete('/:id/delete', isAdmin, roomController.deleteRoom);

module.exports = router;