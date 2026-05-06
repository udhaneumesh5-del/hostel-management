const db = require('../config/db');

const getAllRooms = async (req, res) => {
    try {
        const [rooms] = await db.query(`
            SELECT r.*, 
                   COUNT(b.id) as total_bookings
            FROM rooms r
            LEFT JOIN bookings b ON r.id = b.room_id AND b.status != 'cancelled'
            GROUP BY r.id
            ORDER BY r.floor, r.room_number
        `);
        
        res.render('rooms/index', { 
            title: 'Room Management', 
            rooms,
            success: req.query.success,
            error: req.query.error
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching rooms' });
    }
};

const showAddRoom = (req, res) => {
    res.render('rooms/add', { title: 'Add New Room' });
};

const addRoom = async (req, res) => {
    const { room_number, floor, room_type, capacity, rent_per_month, amenities, status } = req.body;
    
    try {
        await db.query(
            `INSERT INTO rooms (room_number, floor, room_type, capacity, rent_per_month, amenities, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [room_number, floor, room_type, capacity, rent_per_month, amenities, status]
        );
        
        res.redirect('/rooms?success=Room added successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/rooms?error=Error adding room');
    }
};

const getRoom = async (req, res) => {
    try {
        const [rooms] = await db.query('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
        if (rooms.length === 0) {
            return res.status(404).render('error', { message: 'Room not found' });
        }
        
        const [currentOccupants] = await db.query(`
            SELECT s.full_name, s.student_id, b.check_in_date, b.check_out_date
            FROM bookings b
            JOIN students s ON b.student_id = s.id
            WHERE b.room_id = ? AND b.status = 'checked_in'
        `, [req.params.id]);
        
        res.render('rooms/view', { 
            title: 'Room Details', 
            room: rooms[0],
            currentOccupants
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching room details' });
    }
};

const showEditRoom = async (req, res) => {
    try {
        const [rooms] = await db.query('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
        if (rooms.length === 0) {
            return res.status(404).render('error', { message: 'Room not found' });
        }
        res.render('rooms/edit', { title: 'Edit Room', room: rooms[0] });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading room' });
    }
};

const updateRoom = async (req, res) => {
    const { room_number, floor, room_type, capacity, rent_per_month, amenities, status } = req.body;
    
    try {
        await db.query(
            `UPDATE rooms SET room_number=?, floor=?, room_type=?, capacity=?, 
             rent_per_month=?, amenities=?, status=? WHERE id=?`,
            [room_number, floor, room_type, capacity, rent_per_month, amenities, status, req.params.id]
        );
        
        res.redirect('/rooms?success=Room updated successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/rooms?error=Error updating room');
    }
};

const deleteRoom = async (req, res) => {
    try {
        await db.query('DELETE FROM rooms WHERE id = ?', [req.params.id]);
        res.redirect('/rooms?success=Room deleted successfully');
    } catch (error) {
        console.error(error);
        res.redirect('/rooms?error=Error deleting room');
    }
};

module.exports = { getAllRooms, showAddRoom, addRoom, getRoom, showEditRoom, updateRoom, deleteRoom };