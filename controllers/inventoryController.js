const db = require('../config/db');

const getAllInventory = async (req, res) => {
    try {
        let query = `
            SELECT * FROM inventory
            WHERE 1=1
        `;
        
        if (req.query.category) {
            query += ` AND category = '${req.query.category}'`;
        }
        
        if (req.query.status) {
            query += ` AND status = '${req.query.status}'`;
        }
        
        query += ` ORDER BY item_name`;
        
        const [items] = await db.query(query);
        
        // Get summary
        const [summary] = await db.query(`
            SELECT 
                COUNT(*) as total_items,
                SUM(quantity) as total_quantity,
                SUM(CASE WHEN status = 'available' THEN quantity ELSE 0 END) as available_quantity,
                SUM(CASE WHEN status = 'issued' THEN quantity ELSE 0 END) as issued_quantity,
                SUM(CASE WHEN status = 'maintenance' THEN quantity ELSE 0 END) as maintenance_items
            FROM inventory
        `);
        
        res.render('inventory/index', {
            title: 'Inventory Management',
            items,
            summary: summary[0],
            categoryFilter: req.query.category,
            statusFilter: req.query.status
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching inventory' });
    }
};

const showAddItem = (req, res) => {
    res.render('inventory/add', { title: 'Add Inventory Item' });
};

const addItem = async (req, res) => {
    const { item_name, category, quantity, unit, price_per_unit, supplier_name, purchase_date, warranty_until, location, status } = req.body;
    
    try {
        await db.query(`
            INSERT INTO inventory (item_name, category, quantity, unit, price_per_unit, 
            supplier_name, purchase_date, warranty_until, location, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [item_name, category, quantity, unit, price_per_unit, supplier_name, purchase_date, warranty_until, location, status]);
        
        res.redirect('/inventory?success=Item added successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/inventory?error=Error adding item');
    }
};

const getItem = async (req, res) => {
    try {
        const [items] = await db.query('SELECT * FROM inventory WHERE id = ?', [req.params.id]);
        if (items.length === 0) {
            return res.status(404).render('error', { message: 'Item not found' });
        }
        
        res.render('inventory/view', { title: 'Item Details', item: items[0] });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching item details' });
    }
};

const showEditItem = async (req, res) => {
    try {
        const [items] = await db.query('SELECT * FROM inventory WHERE id = ?', [req.params.id]);
        if (items.length === 0) {
            return res.status(404).render('error', { message: 'Item not found' });
        }
        res.render('inventory/edit', { title: 'Edit Item', item: items[0] });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading item' });
    }
};

const updateItem = async (req, res) => {
    const { item_name, category, quantity, unit, price_per_unit, supplier_name, purchase_date, warranty_until, location, status } = req.body;
    
    try {
        await db.query(`
            UPDATE inventory SET 
                item_name = ?, category = ?, quantity = ?, unit = ?, price_per_unit = ?,
                supplier_name = ?, purchase_date = ?, warranty_until = ?, location = ?, status = ?
            WHERE id = ?
        `, [item_name, category, quantity, unit, price_per_unit, supplier_name, purchase_date, warranty_until, location, status, req.params.id]);
        
        res.redirect('/inventory?success=Item updated successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/inventory?error=Error updating item');
    }
};

const deleteItem = async (req, res) => {
    try {
        await db.query('DELETE FROM inventory WHERE id = ?', [req.params.id]);
        res.redirect('/inventory?success=Item deleted successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/inventory?error=Error deleting item');
    }
};

const updateStock = async (req, res) => {
    const { quantity, operation } = req.body;
    
    try {
        const [item] = await db.query('SELECT quantity FROM inventory WHERE id = ?', [req.params.id]);
        let newQuantity = item[0].quantity;
        
        if (operation === 'add') {
            newQuantity += parseInt(quantity);
        } else if (operation === 'remove') {
            newQuantity -= parseInt(quantity);
        }
        
        await db.query('UPDATE inventory SET quantity = ? WHERE id = ?', [newQuantity, req.params.id]);
        
        res.redirect(`/inventory/${req.params.id}?success=Stock updated successfully`);
    } catch (error) {
        console.error(error);
        res.redirect(`/inventory/${req.params.id}?error=Error updating stock`);
    }
};

module.exports = { getAllInventory, showAddItem, addItem, getItem, showEditItem, updateItem, deleteItem, updateStock };