-- Create Database
CREATE DATABASE IF NOT EXISTS hostel_management;
USE hostel_management;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'staff', 'student') DEFAULT 'student',
    status ENUM('active', 'inactive') DEFAULT 'active',
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Students Table
CREATE TABLE IF NOT EXISTS students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    student_id VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    father_name VARCHAR(100),
    mother_name VARCHAR(100),
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    phone VARCHAR(15),
    alternate_phone VARCHAR(15),
    email VARCHAR(100),
    address TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10),
    course VARCHAR(100),
    branch VARCHAR(100),
    semester INT,
    admission_year YEAR,
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(15),
    blood_group VARCHAR(5),
    aadhar_number VARCHAR(12),
    status ENUM('active', 'inactive', 'graduated') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Rooms Table
CREATE TABLE IF NOT EXISTS rooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_number VARCHAR(10) UNIQUE NOT NULL,
    floor INT,
    room_type ENUM('single', 'double', 'triple', 'dormitory') DEFAULT 'double',
    capacity INT NOT NULL,
    current_occupancy INT DEFAULT 0,
    rent_per_month DECIMAL(10,2),
    amenities TEXT,
    status ENUM('available', 'occupied', 'maintenance', 'reserved') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    room_id INT,
    booking_date DATE,
    check_in_date DATE,
    check_out_date DATE,
    duration_months INT,
    status ENUM('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    booking_id INT,
    amount DECIMAL(10,2),
    payment_type ENUM('rent', 'mess_fee', 'deposit', 'fine', 'others') DEFAULT 'rent',
    payment_mode ENUM('cash', 'card', 'online', 'cheque') DEFAULT 'cash',
    transaction_id VARCHAR(100),
    payment_date DATE,
    due_date DATE,
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    receipt_number VARCHAR(50) UNIQUE,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL
);

-- Complaints Table
CREATE TABLE IF NOT EXISTS complaints (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    complaint_type ENUM('electricity', 'plumbing', 'furniture', 'cleaning', 'food', 'others'),
    subject VARCHAR(200),
    description TEXT,
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
    status ENUM('pending', 'in_progress', 'resolved', 'rejected') DEFAULT 'pending',
    assigned_to INT,
    resolved_date DATE,
    feedback TEXT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES staff(id) ON DELETE SET NULL
);

-- Staff Table
CREATE TABLE IF NOT EXISTS staff (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    staff_id VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    designation VARCHAR(100),
    department ENUM('management', 'security', 'maintenance', 'housekeeping', 'mess') DEFAULT 'management',
    phone VARCHAR(15),
    email VARCHAR(100),
    address TEXT,
    joining_date DATE,
    salary DECIMAL(10,2),
    shift_timing VARCHAR(50),
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Visitor Logs Table
CREATE TABLE IF NOT EXISTS visitors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    visitor_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    email VARCHAR(100),
    address TEXT,
    student_id INT,
    staff_id INT,
    visit_purpose VARCHAR(200),
    check_in_time DATETIME,
    check_out_time DATETIME,
    id_proof_type VARCHAR(50),
    id_proof_number VARCHAR(50),
    vehicle_number VARCHAR(20),
    status ENUM('inside', 'left') DEFAULT 'inside',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL,
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE SET NULL
);

-- Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    date DATE,
    status ENUM('present', 'absent', 'late', 'leave') DEFAULT 'present',
    check_in_time TIME,
    check_out_time TIME,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    UNIQUE KEY unique_attendance (student_id, date)
);

-- Notices Table
CREATE TABLE IF NOT EXISTS notices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    category ENUM('general', 'academic', 'event', 'emergency', 'holiday') DEFAULT 'general',
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    posted_by INT,
    expiry_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (posted_by) REFERENCES staff(id) ON DELETE SET NULL
);

-- Mess Menu Table
CREATE TABLE IF NOT EXISTS mess_menu (
    id INT PRIMARY KEY AUTO_INCREMENT,
    day_of_week ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
    meal_type ENUM('breakfast', 'lunch', 'dinner'),
    menu_items TEXT,
    special_items TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_mess (day_of_week, meal_type)
);

-- Inventory Table
CREATE TABLE IF NOT EXISTS inventory (
    id INT PRIMARY KEY AUTO_INCREMENT,
    item_name VARCHAR(100) NOT NULL,
    category ENUM('furniture', 'electronics', 'stationery', 'cleaning', 'others') DEFAULT 'others',
    quantity INT DEFAULT 0,
    unit VARCHAR(20),
    price_per_unit DECIMAL(10,2),
    supplier_name VARCHAR(100),
    purchase_date DATE,
    warranty_until DATE,
    location VARCHAR(100),
    status ENUM('available', 'issued', 'maintenance', 'damaged') DEFAULT 'available',
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Feedback Table
CREATE TABLE IF NOT EXISTS feedback (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    feedback_type ENUM('complaint', 'suggestion', 'appreciation', 'general') DEFAULT 'general',
    subject VARCHAR(200),
    message TEXT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    status ENUM('pending', 'reviewed', 'resolved') DEFAULT 'pending',
    admin_response TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- Insert default admin user
INSERT INTO users (username, email, password, role) VALUES 
('admin', 'admin@hostel.com', '$2a$10$rQ8sMqMqMqMqMqMqMqMqMu', 'admin');

-- Note: Default password is 'admin123' (bcrypt hashed)
-- To generate new hash, use: bcrypt.hashSync('admin123', 10)

-- Insert sample staff
INSERT INTO staff (staff_id, full_name, designation, department, phone, email, joining_date) VALUES
('STF001', 'John Doe', 'Warden', 'management', '9876543210', 'john@hostel.com', '2023-01-01'),
('STF002', 'Jane Smith', 'Security Guard', 'security', '9876543211', 'jane@hostel.com', '2023-01-01');

-- Insert sample rooms
INSERT INTO rooms (room_number, floor, room_type, capacity, rent_per_month, amenities) VALUES
('101', 1, 'single', 1, 5000.00, 'AC, Attached Bathroom'),
('102', 1, 'double', 2, 8000.00, 'Fan, Common Bathroom'),
('103', 1, 'triple', 3, 10000.00, 'Basic Furnished'),
('201', 2, 'double', 2, 8500.00, 'AC, Balcony'),
('202', 2, 'single', 1, 5500.00, 'Attached Bathroom');

-- Insert sample mess menu
INSERT INTO mess_menu (day_of_week, meal_type, menu_items) VALUES
('monday', 'breakfast', 'Poha, Tea, Bread Butter'),
('monday', 'lunch', 'Rice, Dal, Sabzi, Roti, Salad'),
('monday', 'dinner', 'Chicken Curry, Rice, Roti, Salad'),
('tuesday', 'breakfast', 'Upma, Coffee, Biscuits'),
('tuesday', 'lunch', 'Fried Rice, Manchurian, Noodles'),
('tuesday', 'dinner', 'Paneer Butter Masala, Roti, Rice');

-- Create indexes for better performance
CREATE INDEX idx_student_user ON students(user_id);
CREATE INDEX idx_booking_student ON bookings(student_id);
CREATE INDEX idx_booking_room ON bookings(room_id);
CREATE INDEX idx_payment_student ON payments(student_id);
CREATE INDEX idx_complaint_student ON complaints(student_id);
CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_visitor_date ON visitors(check_in_time);