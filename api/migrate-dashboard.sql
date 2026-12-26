USE cinemation;
ALTER TABLE promos ADD category VARCHAR(20) DEFAULT 'hero';
INSERT INTO promos(title,body,category) VALUES
('Lebih Nikmat, Lebih Hemat','Paket popcorn dan minuman.','today'),
('Promo Kartu Debit','Cashback untuk pembelian tiket.','partner'),
('Skip Antri!','Jajan seru menanti.','food'),
('Layar Lebar','Nonton dengan layar dan suara maksimal.','feature');
