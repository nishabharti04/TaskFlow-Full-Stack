const User = require('../models/user.model');
const { success, error } = require('../utils/response');

/**
 * GET /api/v1/users  (admin only)
 */
const listUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role } = req.query;
    const { rows, total } = await User.findAll({ page: +page, limit: +limit, role });
    return success(res, {
      users: rows,
      pagination: { total, page: +page, limit: +limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) { next(err); }
};

/**
 * GET /api/v1/users/:id  (admin only)
 */
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return error(res, 'User not found', 404);
    return success(res, { user });
  } catch (err) { next(err); }
};

/**
 * PATCH /api/v1/users/:id  (admin only) — toggle active, change role
 */
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return error(res, 'User not found', 404);

    const { is_active, role } = req.body;
    await User.update(req.params.id, { is_active, role });
    const updated = await User.findById(req.params.id);
    return success(res, { user: updated }, 'User updated');
  } catch (err) { next(err); }
};

module.exports = { listUsers, getUser, updateUser };
