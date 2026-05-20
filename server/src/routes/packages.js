import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (_req, res, next) => {
  try {
    const [packages] = await pool.query('SELECT * FROM Package ORDER BY package_id');
    res.json(packages);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { package_name, fee_charged = 0 } = req.body;
    if (!package_name) {
      return res.status(400).json({ message: 'Package name is required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO Package (package_name, fee_charged) VALUES (?, ?)',
      [package_name.trim(), Number(fee_charged)]
    );
    res.status(201).json({ package_id: result.insertId, package_name: package_name.trim(), fee_charged });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { package_name, fee_charged = 0 } = req.body;
    await pool.query(
      'UPDATE Package SET package_name = ?, fee_charged = ? WHERE package_id = ?',
      [package_name.trim(), Number(fee_charged), req.params.id]
    );
    res.json({ message: 'Package updated.' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM Package WHERE package_id = ?', [req.params.id]);
    res.json({ message: 'Package deleted.' });
  } catch (error) {
    next(error);
  }
});

export default router;
