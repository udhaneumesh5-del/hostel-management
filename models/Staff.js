const db = require('../config/db');

class Staff {
    static async findAll() {
        const [rows] = await db.execute('SELECT * FROM staff ORDER BY joining_date DESC');
        return rows;
    }

    static async create(staffData) {
        const { staff_id, name, role, phone, email, salary, joining_date, shift_timing, address } = staffData;
        await db.execute(
            `INSERT INTO staff (staff_id, name, role, phone, email, salary, joining_date, shift_timing, address) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [staff_id, name, role, phone, email, salary, joining_date, shift_timing, address]
        );
    }
}

module.exports = Staff;