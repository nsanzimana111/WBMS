CREATE DATABASE IF NOT EXISTS Washing_Bay;
USE Washing_Bay;

CREATE TABLE IF NOT EXISTS Users (
  UserId INT AUTO_INCREMENT PRIMARY KEY,
  Username VARCHAR(100) NOT NULL UNIQUE,
  Password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Package (
  package_id INT AUTO_INCREMENT PRIMARY KEY,
  package_name VARCHAR(50) NOT NULL UNIQUE,
  fee_charged DECIMAL(10, 2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS Vehicles (
  vehicle_id INT AUTO_INCREMENT PRIMARY KEY,
  license_plate VARCHAR(50) NOT NULL,
  vehicle_type VARCHAR(100) NOT NULL,
  vehicle_size ENUM('Small', 'Medium', 'Big/Long') NOT NULL,
  owner_name VARCHAR(120) NOT NULL,
  owner_phone VARCHAR(30) NOT NULL,
  package_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (package_id) REFERENCES Package(package_id)
);

CREATE TABLE IF NOT EXISTS Payment (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  package_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  payment_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES Vehicles(vehicle_id) ON DELETE CASCADE,
  FOREIGN KEY (package_id) REFERENCES Package(package_id)
);

INSERT INTO Package (package_name, fee_charged)
VALUES ('Basic', 2000), ('Special', 3500), ('Vip', 9000)
ON DUPLICATE KEY UPDATE fee_charged = IF(fee_charged = 0, VALUES(fee_charged), fee_charged);

INSERT IGNORE INTO Users (Username, Password)
VALUES ('admin', '$2a$10$MxTdbVu0LSB2JeXsiWR3Du5gB3.R6FjXtiblso8aHeTv6.BzK1ADm');
