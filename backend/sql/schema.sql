CREATE DATABASE IF NOT EXISTS codomax_fullstack_sms;
USE codomax_fullstack_sms;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  roll_number VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(15) NOT NULL,
  department VARCHAR(40) NOT NULL,
  year TINYINT NOT NULL,
  cgpa DECIMAL(4, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO students (full_name, roll_number, email, phone, department, year, cgpa)
VALUES
  ('Akthar Ahamed SR', '211423104001', 'aktharahamed08@gmail.com', '9876543210', 'CSE', 3, 8.85),
  ('Priya Dharshini R', '211423205014', 'priya.r@example.edu', '9840123456', 'IT', 3, 9.10),
  ('Karthik Subramanian', '211423106022', 'karthik.s@example.edu', '9790112233', 'ECE', 2, 8.40)
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);
