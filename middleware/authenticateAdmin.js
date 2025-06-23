
const jwt = require('jsonwebtoken');

const authenticateAdmin = (req, res, next) => {
  try {
    console.log('🔐 Authenticating admin request...');
    
    const authHeader = req.headers.authorization;
    console.log('📥 Auth header:', authHeader);
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ No valid auth header found');
      return res.status(401).json({ error: 'Nevažeći token' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    console.log('🔑 Extracted token:', token.substring(0, 20) + '...');

    // Use the same secret as in adminModel
    const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';
    
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('✅ Token decoded successfully:', decoded);
    
    // Attach admin info to request
    req.admin = decoded;
    
    next();
  } catch (error) {
    console.error('❌ Token verification failed:', error.message);
    return res.status(401).json({ error: 'Nevažeći token' });
  }
};

module.exports = authenticateAdmin;
