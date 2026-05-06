const dashboard = async (req, res) => {
    try {
        // Simple dashboard without complex queries
        const stats = {
            total_students: 0,
            occupied_rooms: 0,
            available_rooms: 0,
            pending_complaints: 0,
            pending_payments: 0,
            monthly_revenue: 0
        };
        
        // Try to get real data if tables exist
        try {
            const [studentCount] = await db.query('SELECT COUNT(*) as count FROM students');
            stats.total_students = studentCount[0].count || 0;
        } catch(e) { console.log('Students table error:', e.message); }
        
        try {
            const [roomCount] = await db.query('SELECT COUNT(*) as count FROM rooms WHERE status = "occupied"');
            stats.occupied_rooms = roomCount[0].count || 0;
        } catch(e) { console.log('Rooms table error:', e.message); }
        
        try {
            const [availableCount] = await db.query('SELECT COUNT(*) as count FROM rooms WHERE status = "available"');
            stats.available_rooms = availableCount[0].count || 0;
        } catch(e) { console.log('Available rooms error:', e.message); }
        
        try {
            const [complaintCount] = await db.query('SELECT COUNT(*) as count FROM complaints WHERE status = "pending"');
            stats.pending_complaints = complaintCount[0].count || 0;
        } catch(e) { console.log('Complaints error:', e.message); }
        
        res.render('dashboard/index', {
            title: 'Dashboard',
            stats: stats,
            recentComplaints: [],
            recentPayments: [],
            upcomingCheckouts: []
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        // Simple fallback dashboard
        res.render('dashboard/index', {
            title: 'Dashboard',
            stats: {
                total_students: 0,
                occupied_rooms: 0,
                available_rooms: 0,
                pending_complaints: 0,
                pending_payments: 0,
                monthly_revenue: 0
            },
            recentComplaints: [],
            recentPayments: [],
            upcomingCheckouts: []
        });
    }
};