import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { calculateAmount } from '../pricing.js';

const router = Router();

router.use(requireAuth);

const paymentSelect = `
  SELECT pay.*, v.license_plate, v.vehicle_type, v.vehicle_size, v.owner_name, p.package_name
  FROM Payment pay
  JOIN Vehicles v ON v.vehicle_id = pay.vehicle_id
  JOIN Package p ON p.package_id = pay.package_id
`;

router.get('/', async (_req, res, next) => {
  try {
    const [payments] = await pool.query(`${paymentSelect} ORDER BY pay.payment_date DESC, pay.payment_id DESC`);
    res.json(payments);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { vehicle_id, payment_date } = req.body;
    if (!vehicle_id) {
      return res.status(400).json({ message: 'Vehicle is required.' });
    }

    const [vehicles] = await pool.query(`
      SELECT v.vehicle_id, v.vehicle_size, v.package_id, p.package_name, p.fee_charged
      FROM Vehicles v
      JOIN Package p ON p.package_id = v.package_id
      WHERE v.vehicle_id = ?
    `, [vehicle_id]);
    const vehicle = vehicles[0];

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }

    const amount = calculateAmount(vehicle.vehicle_size, vehicle.package_name, vehicle.fee_charged);
    const [result] = await pool.query(
      'INSERT INTO Payment (vehicle_id, package_id, amount, payment_date) VALUES (?, ?, ?, ?)',
      [vehicle.vehicle_id, vehicle.package_id, amount, payment_date || new Date()]
    );

    const [rows] = await pool.query(`${paymentSelect} WHERE pay.payment_id = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { vehicle_id, payment_date } = req.body;
    const [vehicles] = await pool.query(`
      SELECT v.vehicle_id, v.vehicle_size, v.package_id, p.package_name, p.fee_charged
      FROM Vehicles v
      JOIN Package p ON p.package_id = v.package_id
      WHERE v.vehicle_id = ?
    `, [vehicle_id]);
    const vehicle = vehicles[0];

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }

    const amount = calculateAmount(vehicle.vehicle_size, vehicle.package_name, vehicle.fee_charged);
    await pool.query(
      'UPDATE Payment SET vehicle_id = ?, package_id = ?, amount = ?, payment_date = ? WHERE payment_id = ?',
      [vehicle.vehicle_id, vehicle.package_id, amount, payment_date || new Date(), req.params.id]
    );
    res.json({ message: 'Payment updated.' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM Payment WHERE payment_id = ?', [req.params.id]);
    res.json({ message: 'Payment deleted.' });
  } catch (error) {
    next(error);
  }
});

export default router;
