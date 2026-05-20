import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

async function reportForPeriod(period) {
  const dateFilter = period === 'weekly'
    ? 'YEARWEEK(pay.payment_date, 1) = YEARWEEK(CURDATE(), 1)'
    : 'DATE(pay.payment_date) = CURDATE()';

  const [summaryRows] = await pool.query(`
    SELECT COUNT(*) AS total_payments, COALESCE(SUM(pay.amount), 0) AS total_amount
    FROM Payment pay
    WHERE ${dateFilter}
  `);

  const [byPackage] = await pool.query(`
    SELECT p.package_name, COUNT(*) AS total_payments, COALESCE(SUM(pay.amount), 0) AS total_amount
    FROM Payment pay
    JOIN Package p ON p.package_id = pay.package_id
    WHERE ${dateFilter}
    GROUP BY p.package_id, p.package_name
    ORDER BY p.package_name
  `);

  const [records] = await pool.query(`
    SELECT pay.payment_id, pay.amount, pay.payment_date, v.license_plate, v.vehicle_size, v.owner_name, p.package_name
    FROM Payment pay
    JOIN Vehicles v ON v.vehicle_id = pay.vehicle_id
    JOIN Package p ON p.package_id = pay.package_id
    WHERE ${dateFilter}
    ORDER BY pay.payment_date DESC
  `);

  return {
    period,
    summary: summaryRows[0],
    byPackage,
    records
  };
}

router.get('/daily', async (_req, res, next) => {
  try {
    res.json(await reportForPeriod('daily'));
  } catch (error) {
    next(error);
  }
});

router.get('/weekly', async (_req, res, next) => {
  try {
    res.json(await reportForPeriod('weekly'));
  } catch (error) {
    next(error);
  }
});

export default router;
