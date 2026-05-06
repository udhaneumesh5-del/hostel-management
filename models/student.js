const db = require('../config/db');

class Student {
    static async findAll(options = {}) {
        let query = `
            SELECT s.*, u.username, u.email as user_email, r.room_number
            FROM students s
            LEFT JOIN users u ON s.user_id = u.id
            LEFT JOIN rooms r ON s.room_id = r.id
            WHERE 1=1
        `;
        
        if (options.search) {
            query += ` AND (s.full_name LIKE '%${options.search}%' OR s.student_id LIKE '%${options.search}%')`;
        }
        
        if (options.status) {
            query += ` AND s.status = '${options.status}'`;
        }
        
        query += ` ORDER BY s.created_at DESC`;
        
        if (options.limit) {
            query += ` LIMIT ${options.limit}`;
            if (options.offset) {
                query += ` OFFSET ${options.offset}`;
            }
        }
        
        const [rows] = await db.query(query);
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.query(`
            SELECT s.*, u.username, u.email as user_email, r.room_number, r.room_type
            FROM students s
            LEFT JOIN users u ON s.user_id = u.id
            LEFT JOIN rooms r ON s.room_id = r.id
            WHERE s.id = ?
        `, [id]);
        return rows[0];
    }

    static async findByStudentId(studentId) {
        const [rows] = await db.query('SELECT * FROM students WHERE student_id = ?', [studentId]);
        return rows[0];
    }

    static async findByUserId(userId) {
        const [rows] = await db.query('SELECT * FROM students WHERE user_id = ?', [userId]);
        return rows[0];
    }

    static async create(studentData) {
        const {
            user_id, student_id, full_name, father_name, mother_name, date_of_birth,
            gender, phone, alternate_phone, email, address, city, state, pincode,
            course, branch, semester, admission_year, emergency_contact_name,
            emergency_contact_phone, blood_group, aadhar_number, room_id
        } = studentData;
        
        const [result] = await db.query(
            `INSERT INTO students (
                user_id, student_id, full_name, father_name, mother_name, date_of_birth,
                gender, phone, alternate_phone, email, address, city, state, pincode,
                course, branch, semester, admission_year, emergency_contact_name,
                emergency_contact_phone, blood_group, aadhar_number, room_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [user_id, student_id, full_name, father_name, mother_name, date_of_birth,
             gender, phone, alternate_phone, email, address, city, state, pincode,
             course, branch, semester, admission_year, emergency_contact_name,
             emergency_contact_phone, blood_group, aadhar_number, room_id]
        );
        return result.insertId;
    }

    static async update(id, studentData) {
        const {
            full_name, father_name, mother_name, date_of_birth, gender, phone,
            alternate_phone, email, address, city, state, pincode, course, branch,
            semester, emergency_contact_name, emergency_contact_phone, blood_group, status, room_id
        } = studentData;
        
        const [result] = await db.query(
            `UPDATE students SET 
                full_name = ?, father_name = ?, mother_name = ?, date_of_birth = ?,
                gender = ?, phone = ?, alternate_phone = ?, email = ?, address = ?,
                city = ?, state = ?, pincode = ?, course = ?, branch = ?, semester = ?,
                emergency_contact_name = ?, emergency_contact_phone = ?, blood_group = ?,
                status = ?, room_id = ?
            WHERE id = ?`,
            [full_name, father_name, mother_name, date_of_birth, gender, phone,
             alternate_phone, email, address, city, state, pincode, course, branch,
             semester, emergency_contact_name, emergency_contact_phone, blood_group,
             status, room_id, id]
        );
        return result.affectedRows;
    }

    static async delete(id) {
        const [result] = await db.query('DELETE FROM students WHERE id = ?', [id]);
        return result.affectedRows;
    }

    static async getCount() {
        const [rows] = await db.query('SELECT COUNT(*) as count FROM students');
        return rows[0].count;
    }

    static async getActiveCount() {
        const [rows] = await db.query('SELECT COUNT(*) as count FROM students WHERE status = "active"');
        return rows[0].count;
    }
}

module.exports = Student;