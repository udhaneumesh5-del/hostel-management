const db = require('../config/db');

class Mess {
    static async getMenu(day = null, mealType = null) {
        let query = `SELECT * FROM mess_menu WHERE 1=1`;
        const params = [];
        
        if (day) {
            query += ` AND day_of_week = ?`;
            params.push(day);
        }
        
        if (mealType) {
            query += ` AND meal_type = ?`;
            params.push(mealType);
        }
        
        query += ` ORDER BY FIELD(day_of_week, 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
                         FIELD(meal_type, 'breakfast', 'lunch', 'dinner')`;
        
        const [rows] = await db.query(query, params);
        return rows;
    }

    static async getMenuByDay(day) {
        const [rows] = await db.query(`
            SELECT * FROM mess_menu 
            WHERE day_of_week = ?
            ORDER BY FIELD(meal_type, 'breakfast', 'lunch', 'dinner')
        `, [day]);
        
        const menu = {
            breakfast: null,
            lunch: null,
            dinner: null
        };
        
        rows.forEach(item => {
            menu[item.meal_type] = item;
        });
        
        return menu;
    }

    static async updateMenu(day, mealType, menuData) {
        const { menu_items, special_items } = menuData;
        
        const [existing] = await db.query(
            'SELECT id FROM mess_menu WHERE day_of_week = ? AND meal_type = ?',
            [day, mealType]
        );
        
        if (existing.length > 0) {
            const [result] = await db.query(
                'UPDATE mess_menu SET menu_items = ?, special_items = ? WHERE day_of_week = ? AND meal_type = ?',
                [menu_items, special_items, day, mealType]
            );
            return result.affectedRows;
        } else {
            const [result] = await db.query(
                'INSERT INTO mess_menu (day_of_week, meal_type, menu_items, special_items) VALUES (?, ?, ?, ?)',
                [day, mealType, menu_items, special_items]
            );
            return result.insertId;
        }
    }

    static async getTodaysMenu() {
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const today = days[new Date().getDay()];
        return await this.getMenuByDay(today);
    }
}

module.exports = Mess;