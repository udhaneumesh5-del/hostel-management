const db = require('../config/db');

const getMessMenu = async (req, res) => {
    try {
        const [menu] = await db.query(`
            SELECT * FROM mess_menu 
            ORDER BY FIELD(day_of_week, 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
                     FIELD(meal_type, 'breakfast', 'lunch', 'dinner')
        `);
        
        // Organize menu by day
        const organizedMenu = {};
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        
        days.forEach(day => {
            organizedMenu[day] = {
                breakfast: null,
                lunch: null,
                dinner: null
            };
        });
        
        menu.forEach(item => {
            organizedMenu[item.day_of_week][item.meal_type] = item;
        });
        
        res.render('mess/index', { title: 'Mess Menu', menu: organizedMenu, days });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching mess menu' });
    }
};

const showEditMenu = async (req, res) => {
    try {
        const day = req.params.day;
        const meal_type = req.params.meal_type;
        
        const [menu] = await db.query(
            'SELECT * FROM mess_menu WHERE day_of_week = ? AND meal_type = ?',
            [day, meal_type]
        );
        
        res.render('mess/edit', { 
            title: 'Edit Menu', 
            day, 
            meal_type,
            menu: menu[0] || null
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading menu' });
    }
};

const updateMenu = async (req, res) => {
    const { day, meal_type } = req.params;
    const { menu_items, special_items } = req.body;
    
    try {
        const [existing] = await db.query(
            'SELECT id FROM mess_menu WHERE day_of_week = ? AND meal_type = ?',
            [day, meal_type]
        );
        
        if (existing.length > 0) {
            await db.query(
                'UPDATE mess_menu SET menu_items = ?, special_items = ? WHERE day_of_week = ? AND meal_type = ?',
                [menu_items, special_items, day, meal_type]
            );
        } else {
            await db.query(
                'INSERT INTO mess_menu (day_of_week, meal_type, menu_items, special_items) VALUES (?, ?, ?, ?)',
                [day, meal_type, menu_items, special_items]
            );
        }
        
        res.redirect('/mess?success=Menu updated successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/mess?error=Error updating menu');
    }
};

const getMessFeedback = async (req, res) => {
    try {
        const [feedback] = await db.query(`
            SELECT f.*, s.full_name, s.student_id
            FROM feedback f
            JOIN students s ON f.student_id = s.id
            WHERE f.feedback_type = 'suggestion' OR f.subject LIKE '%mess%' OR f.subject LIKE '%food%'
            ORDER BY f.created_at DESC
            LIMIT 20
        `);
        
        res.render('mess/feedback', { title: 'Mess Feedback', feedback });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching feedback' });
    }
};

module.exports = { getMessMenu, showEditMenu, updateMenu, getMessFeedback };