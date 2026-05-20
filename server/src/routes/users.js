import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (_req, res, next) => {
  try {
    const [users] = await pool.query('SELECT UserId, Username, created_at FROM Users ORDER BY UserId DESC');
    res.json(users);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO Users (Username, Password) VALUES (?, ?)',
      [username.trim(), hashedPassword]
    );
    res.status(201).json({ UserId: result.insertId, Username: username.trim() });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Username already exists.' });
    }
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username) {
      return res.status(400).json({ message: 'Username is required.' });
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await pool.query('UPDATE Users SET Username = ?, Password = ? WHERE UserId = ?', [username.trim(), hashedPassword, req.params.id]);
    } else {
      await pool.query('UPDATE Users SET Username = ? WHERE UserId = ?', [username.trim(), req.params.id]);
    }

    res.json({ message: 'User updated.' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM Users WHERE UserId = ?', [req.params.id]);
    res.json({ message: 'User deleted.' });
  } catch (error) {
    next(error);
  }
});

export default router;
