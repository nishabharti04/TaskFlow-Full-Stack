const { body, query, param } = require('express-validator');

const createTaskValidator = [
  body('title')
    .trim().notEmpty().withMessage('Title is required')
    .isLength({ max: 200 }).withMessage('Title max 200 chars'),
  body('description')
    .optional().trim().isLength({ max: 2000 }).withMessage('Description max 2000 chars'),
  body('status')
    .optional()
    .isIn(['todo', 'in_progress', 'done']).withMessage('Invalid status'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('due_date')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('due_date must be YYYY-MM-DD'),
];

const updateTaskValidator = [
  param('id').isInt({ min: 1 }).withMessage('Invalid task ID'),
  body('title').optional().trim().notEmpty().isLength({ max: 200 }),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('status').optional().isIn(['todo', 'in_progress', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('due_date').optional().isDate({ format: 'YYYY-MM-DD' }),
];

const listTaskValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit 1–100'),
  query('status').optional().isIn(['todo', 'in_progress', 'done']),
  query('priority').optional().isIn(['low', 'medium', 'high']),
];

module.exports = { createTaskValidator, updateTaskValidator, listTaskValidator };
