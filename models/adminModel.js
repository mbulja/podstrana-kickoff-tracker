
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'tajni_kljuc_za_potpis';

class Admin {
  static async findByUsername(username) {
    try {
      const result = await pool.query(
        'SELECT admin_id, username, password_hash FROM admins WHERE username = $1',
        [username]
      );
      return result.rows[0] || null;
    } catch (err) {
      console.error('Error finding admin by username:', err);
      throw err;
    }
  }

  static async validatePassword(plainPassword, hashedPassword) {
    try {
      return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (err) {
      console.error('Error validating password:', err);
      throw err;
    }
  }

  static generateAuthToken(adminId) {
    return jwt.sign(
      { adminId, type: 'admin' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
  }
}

module.exports = Admin;
