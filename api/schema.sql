CREATE DATABASE IF NOT EXISTS cinemation; USE cinemation;
CREATE TABLE users(id INT AUTO_INCREMENT PRIMARY KEY, username VARCHAR(50) UNIQUE NOT NULL, password VARCHAR(100) NOT NULL, role ENUM('user','admin') DEFAULT 'user');
CREATE TABLE movies(id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(150) NOT NULL, poster_url TEXT, trailer_url TEXT, description TEXT, duration INT NOT NULL, genre VARCHAR(100), director VARCHAR(100), cast_list TEXT, rating VARCHAR(10), release_date DATE, status ENUM('now_playing','upcoming') NOT NULL, language VARCHAR(50), backdrop_url TEXT, score DECIMAL(3,1), likes INT, badge VARCHAR(20));
CREATE TABLE cinemas(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, city VARCHAR(80), address TEXT);
CREATE TABLE studios(id INT AUTO_INCREMENT PRIMARY KEY, cinema_id INT NOT NULL, name VARCHAR(50) NOT NULL, seat_rows INT NOT NULL, seat_cols INT NOT NULL, FOREIGN KEY(cinema_id) REFERENCES cinemas(id) ON DELETE CASCADE);
CREATE TABLE seats(id INT AUTO_INCREMENT PRIMARY KEY, studio_id INT NOT NULL, row_no INT, col_no INT, label VARCHAR(5), active BOOLEAN DEFAULT 1, UNIQUE(studio_id,row_no,col_no), FOREIGN KEY(studio_id) REFERENCES studios(id) ON DELETE CASCADE);
CREATE TABLE schedules(id INT AUTO_INCREMENT PRIMARY KEY, movie_id INT NOT NULL, studio_id INT NOT NULL, show_time DATETIME NOT NULL, price INT NOT NULL, FOREIGN KEY(movie_id) REFERENCES movies(id) ON DELETE CASCADE, FOREIGN KEY(studio_id) REFERENCES studios(id) ON DELETE CASCADE);
CREATE TABLE promos(id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(150) NOT NULL, body TEXT, image MEDIUMTEXT, category VARCHAR(20) DEFAULT 'hero');
CREATE TABLE bookings(id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(20) UNIQUE, user_id INT NOT NULL, schedule_id INT NOT NULL, total INT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(schedule_id) REFERENCES schedules(id));
CREATE TABLE booking_seats(booking_id INT, schedule_id INT, seat_id INT, PRIMARY KEY(schedule_id,seat_id), FOREIGN KEY(booking_id) REFERENCES bookings(id) ON DELETE CASCADE, FOREIGN KEY(seat_id) REFERENCES seats(id));
INSERT INTO movies(title,description,duration,genre,director,cast_list,rating,release_date,status) VALUES
('Senja di Braga','Dua sahabat lama bertemu kembali di Bandung.',112,'Drama','R. Pratama','Alya, Bimo','13+','2026-12-10','now_playing'),
('Orbit Terakhir','Misi penyelamatan di stasiun luar angkasa.',128,'Sci-Fi','D. Wijaya','Sinta, Raka','13+','2027-01-15','upcoming');
INSERT INTO cinemas(name,city,address) VALUES('Cinemation Braga','Bandung','Jl. Braga');
INSERT INTO promos(title,body) VALUES('Senin Hemat','Harga spesial untuk semua pertunjukan hari Senin.');
