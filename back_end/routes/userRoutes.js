const express = require('express');
const router = express.Router();
const db = require('../config/db');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// PUT is used to update
router.put('/organization', async (req, res) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'No authorization header' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) { 
      return res.status(401).json({ error: 'No token in authorization header' });
    }

    // Decode token to get userId
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const userId = decoded.id;

      const { organizationId } = req.body;

      if (!organizationId) {
        return res.status(400).json({ error: 'organizationId required' });
      }

      const [result] = await db.query(
        'UPDATE users SET organization_id = ?, onboardingComplete = 1 WHERE id = ?',
        [organizationId, userId]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ success: true, message: 'Organization linked to user' });
    } catch (jwtError) {
      return res.status(401).json({ error: `JWT verification failed: ${jwtError.message}` });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;