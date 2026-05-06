const db = require('../config/db');

class Room {
    static async findAll(options = {}) {
        let query = `
            SELECT r.*, 
                   COUNT(DISTINCT b.id) as total_bookings,
                   COUNT(DISTINCT CASE WHEN b.status = 'checked_in' THEN b.id END) as current_occupants
            FROM rooms r
            LEFT JOIN bookings b ON r.id = b.room_id
            WHERE 1=1
        `;
        
        if (options.status) {
            query += ` AND r.status = '${options.status}'`;
        }
        
        if (options.room_type) {
            query += ` AND r.room_type = '${options.room_type}'`;
        }
        
        query += ` GROUP BY r.id ORDER BY r.floor, r.room_number`;
        
        const [rows] = await db.query(query);
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.query(`
            SELECT r.*, 
                   COUNT(DISTINCT b.id) as total_bookings,
                   COUNT(DISTINCT CASE WHEN b.status = 'checked_in' THEN b.id END) as current_occupants
            FROM rooms r
            LEFT JOIN bookings b ON r.id = b.room_id
            WHERE r.id = ?
            GROUP BY r.id
        `, [id]);
        return rows[0];
    }

    static async findByRoomNumber(roomNumber) {
        const [rows] = await db.query('SELECT * FROM rooms WHERE room_number = ?', [roomNumber]);
        return rows[0];
    }

    static async create(roomData) {
        const { room_number, floor, room_type, capacity, rent_per_month, amenities, status } = roomData;
        const [result] = await db.query(
            'INSERT INTO rooms (room_number, floor, room_type, capacity, rent_per_month, amenities, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [room_number, floor, room_type, capacity, rent_per_month, amenities, status || 'available']
        );
        return result.insertId;
    }

    static async update(id, roomData) {
        const { room_number, floor, room_type, capacity, rent_per_month, amenities, status } = roomData;
        const [result] = await db.query(
            'UPDATE rooms SET room_number = ?, floor = ?, room_type = ?, capacity = ?, rent_per_month = ?, amenities = ?, status = ? WHERE id = ?',
            [room_number, floor, room_type, capacity, rent_per_month, amenities, status, id]
        );
        return result.affectedRows;
    }

    static async updateStatus(id, status) {
        const [result] = await db.query('UPDATE rooms SET status = ? WHERE id = ?', [status, id]);
        return result.affectedRows;
    }

    static async delete(id) {
        const [result] = await db.query('DELETE FROM rooms WHERE id = ?', [id]);
        return result.affectedRows;
    }

    static async getAvailableRooms() {
        const [rows] = await db.query('SELECT * FROM rooms WHERE status = "available"');
        return rows;
    }

    static async getOccupiedRooms() {
        const [rows] = await db.query('SELECT * FROM rooms WHERE status = "occupied"');
        return rows;
    }

    static async getCount() {
        const [rows] = await db.query('SELECT COUNT(*) as count FROM rooms');
        return rows[0].count;
    }

    static async getAvailableCount() {
        const [rows] = await db.query('SELECT COUNT(*) as count FROM rooms WHERE status = "available"');
        return rows[0].count;
    }
}

module.exports = Room;