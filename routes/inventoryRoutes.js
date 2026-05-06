const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authMiddleware, isAdmin } = require('../middleware/authMiddleware');

router.use(authMiddleware);
router.get('/', isAdmin, inventoryController.getAllInventory);
router.get('/add', isAdmin, inventoryController.showAddItem);
router.post('/add', isAdmin, inventoryController.addItem);
router.get('/:id', isAdmin, inventoryController.getItem);
router.get('/:id/edit', isAdmin, inventoryController.showEditItem);
router.post('/:id/edit', isAdmin, inventoryController.updateItem);
router.delete('/:id/delete', isAdmin, inventoryController.deleteItem);
router.post('/:id/stock', isAdmin, inventoryController.updateStock);

module.exports = router;