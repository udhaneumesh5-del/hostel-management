const db = require('../config/db');

class Inventory {
    static async findAll(options = {}) {
        let query = `SELECT * FROM inventory WHERE 1=1`;
        
        if (options.category) {
            query += ` AND category = '${options.category}'`;
        }
        
        if (options.status) {
            query += ` AND status = '${options.status}'`;
        }
        
        query += ` ORDER BY item_name`;
        
        const [rows] = await db.query(query);
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.query('SELECT * FROM inventory WHERE id = ?', [id]);
        return rows[0];
    }

    static async create(itemData) {
        const {
            item_name, category, quantity, unit, price_per_unit, supplier_name,
            purchase_date, warranty_until, location, status
        } = itemData;
        
        const [result] = await db.query(
            `INSERT INTO inventory (
                item_name, category, quantity, unit, price_per_unit, supplier_name,
                purchase_date, warranty_until, location, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [item_name, category, quantity, unit, price_per_unit, supplier_name,
             purchase_date, warranty_until, location, status || 'available']
        );
        return result.insertId;
    }

    static async update(id, itemData) {
        const {
            item_name, category, quantity, unit, price_per_unit, supplier_name,
            purchase_date, warranty_until, location, status
        } = itemData;
        
        const [result] = await db.query(
            `UPDATE inventory SET 
                item_name = ?, category = ?, quantity = ?, unit = ?, price_per_unit = ?,
                supplier_name = ?, purchase_date = ?, warranty_until = ?, location = ?, status = ?
            WHERE id = ?`,
            [item_name, category, quantity, unit, price_per_unit, supplier_name,
             purchase_date, warranty_until, location, status, id]
        );
        return result.affectedRows;
    }

    static async updateStock(id, quantity, operation = 'set') {
        let query;
        if (operation === 'add') {
            query = 'UPDATE inventory SET quantity = quantity + ? WHERE id = ?';
        } else if (operation === 'remove') {
            query = 'UPDATE inventory SET quantity = quantity - ? WHERE id = ?';
        } else {
            query = 'UPDATE inventory SET quantity = ? WHERE id = ?';
        }
        
        const [result] = await db.query(query, [quantity, id]);
        return result.affectedRows;
    }

    static async delete(id) {
        const [result] = await db.query('DELETE FROM inventory WHERE id = ?', [id]);
        return result.affectedRows;
    }

    static async getStatistics() {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total_items,
                SUM(quantity) as total_quantity,
                SUM(CASE WHEN status = 'available' THEN quantity ELSE 0 END) as available_quantity,
                SUM(CASE WHEN status = 'issued' THEN quantity ELSE 0 END) as issued_quantity,
                SUM(CASE WHEN status = 'maintenance' THEN quantity ELSE 0 END) as maintenance_items,
                SUM(CASE WHEN status = 'damaged' THEN quantity ELSE 0 END) as damaged_items
            FROM inventory
        `);
        return rows[0];
    }
}

module.exports = Inventory;