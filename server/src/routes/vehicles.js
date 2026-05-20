import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

const vehicleSelect = `
  SELECT v.*, p.package_name
  FROM Vehicles v
  JOIN Package p ON p.package_id = v.package_id
`;

router.get('/', async (_req, res, next) => {
  try {
    const [vehicles] = await pool.query(`${vehicleSelect} ORDER BY v.vehicle_id DESC`);
    res.json(vehicles);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { license_plate, vehicle_type, vehicle_size, owner_name, owner_phone, package_id } = req.body;
    if (!license_plate || !vehicle_type || !vehicle_size || !owner_name || !owner_phone || !package_id) {
      return res.status(400).json({ message: 'All vehicle fields are required.' });
    }

    const [result] = await pool.query(
      `INSERT INTO Vehicles
       (license_plate, vehicle_type, vehicle_size, owner_name, owner_phone, package_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [license_plate.trim(), vehicle_type.trim(), vehicle_size, owner_name.trim(), owner_phone.trim(), package_id]
    );

    const [rows] = await pool.query(`${vehicleSelect} WHERE v.vehicle_id = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { license_plate, vehicle_type, vehicle_size, owner_name, owner_phone, package_id } = req.body;
    await pool.query(
      `UPDATE Vehicles
       SET license_plate = ?, vehicle_type = ?, vehicle_size = ?, owner_name = ?, owner_phone = ?, package_id = ?
       WHERE vehicle_id = ?`,
      [license_plate.trim(), vehicle_type.trim(), vehicle_size, owner_name.trim(), owner_phone.trim(), package_id, req.params.id]
    );
    res.json({ message: 'Vehicle updated.' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM Vehicles WHERE vehicle_id = ?', [req.params.id]);
    res.json({ message: 'Vehicle deleted.' });
  } catch (error) {
    next(error);
  }
});

export default router;
