const Task = require('../models/task.model');
const { success, error } = require('../utils/response');

/**
 * POST /api/v1/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const id = await Task.create({ ...req.body, user_id: req.user.id });
    const task = await Task.findById(id);
    return success(res, { task }, 'Task created', 201);
  } catch (err) { next(err); }
};

/**
 * GET /api/v1/tasks
 */
const listTasks = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, priority } = req.query;
    const isAdmin = req.user.role === 'admin';
    const { rows, total } = await Task.findAll({
      page: +page, limit: +limit,
      status, priority,
      user_id: req.user.id,
      isAdmin,
    });

    return success(res, {
      tasks: rows,
      pagination: {
        total, page: +page, limit: +limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) { next(err); }
};

/**
 * GET /api/v1/tasks/:id
 */
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return error(res, 'Task not found', 404);

    // Users can only see their own tasks
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return error(res, 'Forbidden', 403);
    }
    return success(res, { task });
  } catch (err) { next(err); }
};

/**
 * PATCH /api/v1/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return error(res, 'Task not found', 404);
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return error(res, 'Forbidden', 403);
    }

    await Task.update(req.params.id, req.body);
    const updated = await Task.findById(req.params.id);
    return success(res, { task: updated }, 'Task updated');
  } catch (err) { next(err); }
};

/**
 * DELETE /api/v1/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return error(res, 'Task not found', 404);
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return error(res, 'Forbidden', 403);
    }

    await Task.delete(req.params.id);
    return success(res, {}, 'Task deleted');
  } catch (err) { next(err); }
};

module.exports = { createTask, listTasks, getTask, updateTask, deleteTask };
