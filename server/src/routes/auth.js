import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';

const router = Router();

router.post('/register', async (req, res, next) => {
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

    req.session.user = { UserId: result.insertId, Username: username.trim() };
    res.status(201).json({ user: req.session.user });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Username already exists.' });
    }
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;

    const [users] = await pool.query('SELECT * FROM Users WHERE Username = ?', [username]);
    const user = users[0];

    if (!user || !(await bcrypt.compare(password || '', user.Password))) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    req.session.user = { UserId: user.UserId, Username: user.Username };
    res.json({ user: req.session.user });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('washing_bay_sid');
    res.json({ message: 'Logged out.' });
  });
});

router.get('/me', (req, res) => {
  res.json({ user: req.session.user || null });
});

export default router;
