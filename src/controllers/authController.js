import jwt from 'jsonwebtoken';
import config from '../config/environment.js';
import User from '../models/User.js';

export const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Standard demo credentials map for instant testing across all roles
    const demoUsers = {
      admin: { userId: 'usr-admin', username: 'admin', name: 'System Administrator', role: 'ADMIN' },
      operator: { userId: 'usr-operator', username: 'operator', name: 'Plant Operator', role: 'OPERATOR' },
      tech: { userId: 'usr-maintenance', username: 'tech', name: 'Maintenance Engineer', role: 'MAINTENANCE' },
      viewer: { userId: 'usr-viewer', username: 'viewer', name: 'Guest Viewer', role: 'VIEWER' }
    };

    const foundUser = demoUsers[username.toLowerCase()] || {
      userId: `usr-${username}`,
      username,
      name: username,
      role: 'OPERATOR'
    };

    const token = jwt.sign(foundUser, config.jwtSecret, { expiresIn: '24h' });

    res.json({
      success: true,
      token,
      user: foundUser
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};
