-- Sample Students
INSERT INTO students (student_id, name, email, phone, parent_phone, address, room_number, joining_date, course, semester, emergency_contact, password) VALUES
('S001', 'Rajesh Kumar', 'rajesh@example.com', '9876543210', '9876543211', 'Delhi', '101', '2024-01-15', 'Computer Science', 3, '9876543212', '$2a$10$rQz5xGqH5xYxLxKxLxKxLu'),
('S002', 'Priya Sharma', 'priya@example.com', '9876543213', '9876543214', 'Mumbai', '102', '2024-01-15', 'Information Technology', 3, '9876543215', '$2a$10$rQz5xGqH5xYxLxKxLxKxLu');

-- Sample Rooms
INSERT INTO rooms (room_number, floor, capacity, current_occupancy, room_type, rent_per_month, status, facilities) VALUES
('101', 1, 2, 1, 'double', 5000.00, 'occupied', 'AC, WiFi, Attached Bathroom'),
('102', 1, 2, 1, 'double', 5000.00, 'occupied', 'AC, WiFi, Attached Bathroom'),
('103', 1, 3, 0, 'triple', 4000.00, 'available', 'Non-AC, WiFi, Common Bathroom'),
('104', 1, 1, 0, 'single', 7000.00, 'available', 'AC, WiFi, Attached Bathroom, TV');

-- Sample Mess Menu
INSERT INTO mess_menu (day_of_week, meal_type, item_name, description, price) VALUES
('Monday', 'breakfast', 'Idli Sambhar', '4 Idli with Sambhar and Chutney', 30.00),
('Monday', 'lunch', 'North Indian Thali', 'Roti, Sabzi, Dal, Rice, Salad', 60.00),
('Monday', 'dinner', 'South Indian Thali', 'Dosa, Sambhar, Rice, Pickle', 60.00),
('Tuesday', 'breakfast', 'Poha', 'Poha with Sev and Lemon', 25.00),
('Tuesday', 'lunch', 'Chinese', 'Fried Rice, Manchurian, Noodles', 70.00);

-- Sample Complaints
INSERT INTO complaints (complaint_id, student_id, title, description, category, status) VALUES
('C001', 'S001', 'Water Leakage', 'Water leaking from bathroom pipe', 'maintenance', 'pending');

-- Sample Notices
INSERT INTO notices (title, content, posted_by, expiry_date, target_audience, status) VALUES
('Hostel Meeting', 'All students must attend hostel meeting on 20th Jan at 6 PM', 'Admin Warden', '2024-01-20', 'all', 'active'),
('Mess Timings', 'Breakfast: 7-9 AM, Lunch: 12-2 PM, Dinner: 7-9 PM', 'Mess Manager', '2024-12-31', 'students', 'active');

-- Sample Staff
INSERT INTO staff (staff_id, name, role, phone, email, salary, joining_date, shift_timing) VALUES
('ST001', 'Mohan Singh', 'Security Guard', '9988776655', 'mohan@hostel.com', 15000.00, '2024-01-01', 'Night Shift'),
('ST002', 'Ramesh Kumar', 'Cleaner', '9988776644', 'ramesh@hostel.com', 12000.00, '2024-01-01', 'Morning Shift');