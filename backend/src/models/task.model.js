const { pool } = require('../config/db');
const xss = require('xss');

const Task = {
  async create({ title, description, status, priority, due_date, user_id }) {
    const [result] = await pool.query(
      `INSERT INTO tasks (title, description, status, priority, due_date, user_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        xss(title),
        description ? xss(description) : null,
        status || 'todo',
        priority || 'medium',
        due_date || null,
        user_id,
      ]
    );
    return result.insertId;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT t.*, u.name AS owner_name
       FROM tasks t JOIN users u ON t.user_id = u.id
       WHERE t.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  /**
   * List tasks – admins see all, users see own
   */
  async findAll({ page = 1, limit = 10, status, priority, user_id, isAdmin = false } = {}) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];

    if (!isAdmin) { conditions.push('t.user_id = ?'); params.push(user_id); }
    if (status)   { conditions.push('t.status = ?');  params.push(status); }
    if (priority) { conditions.push('t.priority = ?'); params.push(priority); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT t.*, u.name AS owner_name
       FROM tasks t JOIN users u ON t.user_id = u.id
       ${where} ORDER BY t.created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM tasks t ${where}`,
      params
    );
    return { rows, total };
  },

  async update(id, fields) {
    const allowed = ['title', 'description', 'status', 'priority', 'due_date'];
    const sets = Object.keys(fields).filter((k) => allowed.includes(k));
    if (!sets.length) return false;
    const values = sets.map((k) =>
      ['title', 'description'].includes(k) && fields[k] ? xss(fields[k]) : fields[k]
    );
    await pool.query(
      `UPDATE tasks SET ${sets.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`,
      [...values, id]
    );
    return true;
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};

module.exports = Task;
