import jwt from 'jsonwebtoken';
import config from '../config/environment.js';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    // Default development fallback user for easy testing
    req.user = {
      userId: 'usr-operator-dev',
      username: 'operator',
      name: 'Development Operator',
      role: req.headers['x-user-role'] || 'OPERATOR'
    };
    return next();
  }

  try {
    const user = jwt.verify(token, config.jwtSecret);
    req.user = user;
    next();
  } catch (err) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'AUTHENTICATION_FAILURE',
        message: 'Invalid or expired token',
        timestamp: new Date().toISOString()
      }
    });
  }
};

export const requireRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'AUTHENTICATION_FAILURE', message: 'User not authenticated' }
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'PERMISSION_DENIED',
          message: `Role ${req.user.role} is not authorized to perform this operation. Required: [${allowedRoles.join(', ')}]`,
          timestamp: new Date().toISOString()
        }
      });
    }

    next();
  };
};
