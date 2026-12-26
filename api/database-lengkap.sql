CREATE DATABASE IF NOT EXISTS cinemation;
USE cinemation;

-- 1. Tabel
CREATE TABLE IF NOT EXISTS users(id INT AUTO_INCREMENT PRIMARY KEY, username VARCHAR(50) UNIQUE NOT NULL, password VARCHAR(100) NOT NULL, role ENUM('user','admin') DEFAULT 'user');
CREATE TABLE IF NOT EXISTS movies(id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(150) NOT NULL, poster_url TEXT, trailer_url TEXT, description TEXT, duration INT NOT NULL, genre VARCHAR(100), director VARCHAR(100), cast_list TEXT, rating VARCHAR(10), release_date DATE, status ENUM('now_playing','upcoming') NOT NULL, language VARCHAR(50), backdrop_url TEXT, score DECIMAL(3,1), likes INT, badge VARCHAR(20));
CREATE TABLE IF NOT EXISTS cinemas(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, city VARCHAR(80), address TEXT);
CREATE TABLE IF NOT EXISTS studios(id INT AUTO_INCREMENT PRIMARY KEY, cinema_id INT NOT NULL, name VARCHAR(50) NOT NULL, seat_rows INT NOT NULL, seat_cols INT NOT NULL, FOREIGN KEY(cinema_id) REFERENCES cinemas(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS seats(id INT AUTO_INCREMENT PRIMARY KEY, studio_id INT NOT NULL, row_no INT, col_no INT, label VARCHAR(5), active BOOLEAN DEFAULT 1, UNIQUE(studio_id,row_no,col_no), FOREIGN KEY(studio_id) REFERENCES studios(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS schedules(id INT AUTO_INCREMENT PRIMARY KEY, movie_id INT NOT NULL, studio_id INT NOT NULL, show_time DATETIME NOT NULL, price INT NOT NULL, FOREIGN KEY(movie_id) REFERENCES movies(id) ON DELETE CASCADE, FOREIGN KEY(studio_id) REFERENCES studios(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS promos(id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(150) NOT NULL, body TEXT, image MEDIUMTEXT, category VARCHAR(20) DEFAULT 'hero');
CREATE TABLE IF NOT EXISTS bookings(id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(20) UNIQUE, user_id INT NOT NULL, schedule_id INT NOT NULL, total INT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(schedule_id) REFERENCES schedules(id));
CREATE TABLE IF NOT EXISTS booking_seats(booking_id INT, schedule_id INT, seat_id INT, PRIMARY KEY(schedule_id,seat_id), FOREIGN KEY(booking_id) REFERENCES bookings(id) ON DELETE CASCADE, FOREIGN KEY(seat_id) REFERENCES seats(id));

-- 2. Kolom yang belum ada (data lama tetap aman)
DROP PROCEDURE IF EXISTS tambah_kolom;
DELIMITER //
CREATE PROCEDURE tambah_kolom(t VARCHAR(64), k VARCHAR(64), d VARCHAR(100))
BEGIN
  IF NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name=t AND column_name=k) THEN
    SET @q=CONCAT('ALTER TABLE ',t,' ADD ',k,' ',d); PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;
  END IF;
END //
DELIMITER ;
CALL tambah_kolom('movies','language','VARCHAR(50)');
CALL tambah_kolom('movies','backdrop_url','TEXT');
CALL tambah_kolom('movies','score','DECIMAL(3,1)');
CALL tambah_kolom('movies','likes','INT');
CALL tambah_kolom('movies','badge','VARCHAR(20)');
CALL tambah_kolom('promos','image','MEDIUMTEXT');
CALL tambah_kolom('promos','category','VARCHAR(20) DEFAULT ''hero''');
DROP PROCEDURE tambah_kolom;

-- 3. Film
INSERT INTO movies(title,description,duration,genre,rating,language,release_date,status) SELECT 'Senja di Braga','Dua sahabat lama bertemu kembali di Bandung.',112,'Drama','13+','Bahasa Indonesia','2026-12-10','now_playing' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM movies WHERE title='Senja di Braga');
INSERT INTO movies(title,description,duration,genre,rating,language,release_date,status) SELECT 'Lari Pagi','Komedi tentang warga satu gang yang ikut lomba lari.',98,'Komedi','13+','Bahasa Indonesia','2026-12-18','now_playing' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM movies WHERE title='Lari Pagi');
INSERT INTO movies(title,description,duration,genre,rating,language,release_date,status) SELECT 'Orbit Terakhir','Misi penyelamatan di stasiun luar angkasa.',128,'Sci-Fi','13+','Bahasa Indonesia','2027-01-15','upcoming' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM movies WHERE title='Orbit Terakhir');

-- 4. Bioskop (menentukan daftar kota di header)
INSERT INTO cinemas(name,city,address) SELECT 'Cinemation Braga','Bandung','Jl. Braga' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM cinemas WHERE name='Cinemation Braga');
INSERT INTO cinemas(name,city,address) SELECT 'Cinemation Sudirman','Jakarta','Jl. Jenderal Sudirman' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM cinemas WHERE name='Cinemation Sudirman');
INSERT INTO cinemas(name,city,address) SELECT 'Cinemation Tunjungan','Surabaya','Jl. Tunjungan' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM cinemas WHERE name='Cinemation Tunjungan');
INSERT INTO cinemas(name,city,address) SELECT 'Cinemation Malioboro','Yogyakarta','Jl. Malioboro' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM cinemas WHERE name='Cinemation Malioboro');

-- 5. Studio dan bangku
INSERT INTO studios(cinema_id,name,seat_rows,seat_cols) SELECT id,'Studio 1',6,10 FROM cinemas c WHERE NOT EXISTS(SELECT 1 FROM studios s WHERE s.cinema_id=c.id);
INSERT IGNORE INTO seats(studio_id,row_no,col_no,label) SELECT s.id,r.n,k.n,CONCAT(CHAR(64+r.n USING utf8mb4),k.n) FROM studios s JOIN (SELECT 1 n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12 UNION ALL SELECT 13 UNION ALL SELECT 14 UNION ALL SELECT 15 UNION ALL SELECT 16 UNION ALL SELECT 17 UNION ALL SELECT 18 UNION ALL SELECT 19 UNION ALL SELECT 20) r ON r.n<=s.seat_rows JOIN (SELECT 1 n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12 UNION ALL SELECT 13 UNION ALL SELECT 14 UNION ALL SELECT 15 UNION ALL SELECT 16 UNION ALL SELECT 17 UNION ALL SELECT 18 UNION ALL SELECT 19 UNION ALL SELECT 20) k ON k.n<=s.seat_cols;

-- 6. Jadwal 7 hari ke depan, untuk studio yang belum punya jadwal mendatang
INSERT INTO schedules(movie_id,studio_id,show_time,price)
SELECT IF(j.jam=13,f.a,f.b), s.id, TIMESTAMP(CURDATE()+INTERVAL h.n DAY, MAKETIME(j.jam,0,0)), 40000
FROM studios s
JOIN (SELECT MIN(id) a, MAX(id) b FROM movies WHERE status='now_playing') f
JOIN (SELECT 1 n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7) h
JOIN (SELECT 13 jam UNION ALL SELECT 19) j
WHERE NOT EXISTS(SELECT 1 FROM schedules x WHERE x.studio_id=s.id AND x.show_time>NOW());

-- 7. Promo untuk tiap bagian halaman depan
INSERT INTO promos(title,body,category) SELECT 'Liburan di Cinemation','Film seru untuk akhir tahun.','hero' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM promos WHERE category='hero');
INSERT INTO promos(title,body,category) SELECT 'Senin Hemat','Harga spesial setiap Senin.','today' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM promos WHERE category='today');
INSERT INTO promos(title,body,category) SELECT 'Promo Kartu Debit','Cashback pembelian tiket.','partner' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM promos WHERE category='partner');
INSERT INTO promos(title,body,category) SELECT 'Skip Antri!','Jajan seru menanti.','food' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM promos WHERE category='food');
INSERT INTO promos(title,body,category) SELECT 'Layar Lebar','Layar dan suara maksimal.','feature' FROM DUAL WHERE NOT EXISTS(SELECT 1 FROM promos WHERE category='feature');
