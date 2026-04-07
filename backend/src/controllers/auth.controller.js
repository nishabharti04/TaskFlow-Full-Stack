const User = require('../models/user.model');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  revokeRefreshToken,
  revokeAllUserTokens,
} = require('../utils/jwt');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');

/**
 * POST /api/v1/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (await User.emailExists(email)) {
      return error(res, 'Email already registered', 409);
    }

    const userId = await User.create({ name, email, password });
    const user = await User.findById(userId);

    logger.info('User registered', { userId, email });
    return success(res, { user }, 'Registration successful', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findByEmail(email);
    if (!user || !(await User.comparePassword(password, user.password))) {
      return error(res, 'Invalid email or password', 401);
    }
    if (!user.is_active) {
      return error(res, 'Account deactivated. Contact support.', 403);
    }

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken  = generateAccessToken(payload);
    const refreshToken = await generateRefreshToken(payload);

    logger.info('User logged in', { userId: user.id });
    return success(res, {
      accessToken,
      refreshToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/auth/refresh
 */
const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const decoded = await verifyRefreshToken(refreshToken);

    // Rotate: revoke old, issue new
    await revokeRefreshToken(refreshToken);

    const payload = { id: decoded.id, email: decoded.email, role: decoded.role };
    const accessToken     = generateAccessToken(payload);
    const newRefreshToken = await generateRefreshToken(payload);

    return success(res, { accessToken, refreshToken: newRefreshToken }, 'Tokens refreshed');
  } catch (err) {
    return error(res, 'Invalid or expired refresh token', 401);
  }
};

/**
 * POST /api/v1/auth/logout
 */
const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) await revokeRefreshToken(refreshToken);
    return success(res, {}, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/auth/me
 */
const me = async (req, res) => {
  return success(res, { user: req.user }, 'User profile fetched');
};

module.exports = { register, login, refresh, logout, me };
