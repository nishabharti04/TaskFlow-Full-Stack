const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

const User = {
  async create({ name, email, password, role = 'user' }) {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hash, role]
    );
    return result.insertId;
  },

  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  async findAll({ page = 1, limit = 10, role } = {}) {
    const offset = (page - 1) * limit;
    let query = 'SELECT id, name, email, role, is_active, created_at FROM users';
    const params = [];
    if (role) { query += ' WHERE role = ?'; params.push(role); }
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await pool.query(query, params);
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM users${role ? ' WHERE role = ?' : ''}`,
      role ? [role] : []
    );
    return { rows, total };
  },

  async update(id, fields) {
    const allowed = ['name', 'email', 'is_active', 'role'];
    const sets = Object.keys(fields).filter((k) => allowed.includes(k));
    if (!sets.length) return false;
    const values = sets.map((k) => fields[k]);
    await pool.query(
      `UPDATE users SET ${sets.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`,
      [...values, id]
    );
    return true;
  },

  async comparePassword(plain, hash) {
    return bcrypt.compare(plain, hash);
  },

  async emailExists(email) {
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    return rows.length > 0;
  },
};

module.exports = User;
