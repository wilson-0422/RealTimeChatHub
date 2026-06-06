const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'realtimechathub_secret_key_2024';
const JWT_EXPIRES_IN = '24h';

class AuthService {
  async register({ username, password, nickname }) {
    const existing = User.findByUsername(username);
    if (existing) {
      throw new Error('用户名已存在');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = User.create({
      username,
      password: hashedPassword,
      nickname: nickname || username
    });

    const token = this._generateToken(user);
    return { user: this._sanitizeUser(user), token };
  }

  async login({ username, password }) {
    const user = User.findByUsername(username);
    if (!user) {
      throw new Error('用户名或密码错误');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('用户名或密码错误');
    }

    User.updateStatus(user.id, 'online');
    const token = this._generateToken(user);
    return { user: this._sanitizeUser(user), token };
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (e) {
      return null;
    }
  }

  getCurrentUser(userId) {
    return User.findById(userId);
  }

  _generateToken(user) {
    return jwt.sign(
      { id: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
  }

  _sanitizeUser(user) {
    const { password, ...rest } = user;
    return rest;
  }
}

module.exports = new AuthService();