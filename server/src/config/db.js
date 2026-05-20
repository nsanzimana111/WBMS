import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const dbName = process.env.DB_NAME || 'Washing_Bay';
const defaultAdminUsername = process.env.ADMIN_USERNAME || 'admin';
const defaultAdminPassword = process.env.ADMIN_PASSWORD || 'admin123';

export const pool = mysql.createPool({
  ...dbConfig,
  database: dbName
});

export async function initializeDatabase() {
  const connection = await mysql.createConnection(dbConfig);
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await connection.end();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Users (
      UserId INT AUTO_INCREMENT PRIMARY KEY,
      Username VARCHAR(100) NOT NULL UNIQUE,
      Password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Package (
      package_id INT AUTO_INCREMENT PRIMARY KEY,
      package_name VARCHAR(50) NOT NULL UNIQUE,
      fee_charged DECIMAL(10, 2) NOT NULL DEFAULT 0
    )
  `);

  await pool.query(`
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
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Payment (
      payment_id INT AUTO_INCREMENT PRIMARY KEY,
      vehicle_id INT NOT NULL,
      package_id INT NOT NULL,
      amount DECIMAL(10, 2) NOT NULL,
      payment_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (vehicle_id) REFERENCES Vehicles(vehicle_id) ON DELETE CASCADE,
      FOREIGN KEY (package_id) REFERENCES Package(package_id)
    )
  `);

  await pool.query(`
    INSERT INTO Package (package_name, fee_charged)
    VALUES ('Basic', 2000), ('Special', 3500), ('Vip', 9000)
    ON DUPLICATE KEY UPDATE fee_charged = IF(fee_charged = 0, VALUES(fee_charged), fee_charged)
  `);

  const hashedAdminPassword = await bcrypt.hash(defaultAdminPassword, 10);
  await pool.query(
    'INSERT IGNORE INTO Users (Username, Password) VALUES (?, ?)',
    [defaultAdminUsername, hashedAdminPassword]
  );
}
