const db = require('../config/db');

const getAttendance = async (req, res) => {
    try {
        const date = req.query.date || new Date().toISOString().split('T')[0];
        
        const [attendance] = await db.query(`
            SELECT a.*, s.full_name, s.student_id, s.course, s.semester, r.room_number
            FROM attendance a
            JOIN students s ON a.student_id = s.id
            LEFT JOIN rooms r ON s.room_id = r.id
            WHERE a.date = ?
            ORDER BY s.full_name
        `, [date]);
        
        // Get statistics for the date
        const [stats] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
                SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
                SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late,
                SUM(CASE WHEN status = 'leave' THEN 1 ELSE 0 END) as leave
            FROM attendance
            WHERE date = ?
        `, [date]);
        
        res.render('attendance/index', {
            title: 'Attendance Management',
            attendance,
            stats: stats[0],
            selectedDate: date
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error fetching attendance' });
    }
};

const showTakeAttendance = async (req, res) => {
    try {
        const date = req.query.date || new Date().toISOString().split('T')[0];
        
        // Check if attendance already taken for this date
        const [existing] = await db.query(
            'SELECT COUNT(*) as count FROM attendance WHERE date = ?',
            [date]
        );
        
        if (existing[0].count > 0) {
            return res.redirect(`/attendance?date=${date}&error=Attendance already taken for this date`);
        }
        
        const [students] = await db.query(`
            SELECT s.*, r.room_number
            FROM students s
            LEFT JOIN rooms r ON s.room_id = r.id
            WHERE s.status = 'active'
            ORDER BY s.full_name
        `);
        
        res.render('attendance/take', { title: 'Take Attendance', students, date });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading students' });
    }
};

const takeAttendance = async (req, res) => {
    const { date, attendance: attendanceData } = req.body;
    
    try {
        for (const [studentId, status] of Object.entries(attendanceData)) {
            await db.query(
                'INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?)',
                [studentId, date, status]
            );
        }
        
        res.redirect(`/attendance?date=${date}&success=Attendance recorded successfully`);
    } catch (error) {
        console.error(error);
        res.redirect(`/attendance?date=${date}&error=Error recording attendance`);
    }
};

const updateAttendance = async (req, res) => {
    const { id } = req.params;
    const { status, remarks } = req.body;
    
    try {
        await db.query(
            'UPDATE attendance SET status = ?, remarks = ? WHERE id = ?',
            [status, remarks, id]
        );
        
        res.redirect('back');
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error updating attendance' });
    }
};

const getMonthlyReport = async (req, res) => {
    try {
        const month = req.query.month || new Date().getMonth() + 1;
        const year = req.query.year || new Date().getFullYear();
        
        const [report] = await db.query(`
            SELECT 
                s.id, s.full_name, s.student_id,
                COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present_days,
                COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent_days,
                COUNT(CASE WHEN a.status = 'late' THEN 1 END) as late_days,
                COUNT(CASE WHEN a.status = 'leave' THEN 1 END) as leave_days,
                COUNT(*) as total_days,
                ROUND((COUNT(CASE WHEN a.status = 'present' THEN 1 END) * 100.0 / COUNT(*)), 2) as percentage
            FROM students s
            LEFT JOIN attendance a ON s.id = a.student_id 
                AND MONTH(a.date) = ? AND YEAR(a.date) = ?
            WHERE s.status = 'active'
            GROUP BY s.id, s.full_name, s.student_id
            ORDER BY percentage DESC
        `, [month, year]);
        
        res.render('attendance/report', {
            title: 'Attendance Report',
            report,
            month,
            year,
            months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error generating report' });
    }
};

module.exports = { getAttendance, showTakeAttendance, takeAttendance, updateAttendance, getMonthlyReport };