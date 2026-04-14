// require('dotenv').config();  // line 1 - must be first
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Get services
const express = require('express');
const cors = require('cors');
const db = require('./config/db');

// Initialize route variables
const studentRoutes = require('./routes/studentRoutes');
const marioTestRoutes = require('./routes/marioTestRoutes');
const authRoutes = require('./routes/authRoutes')
const organizationRoutes = require('./routes/organizationRoutes')
const userRoutes = require('./routes/userRoutes')
const googleAuthRoutes = require('./routes/googleAuthRoutes')
const microsoftAuthRoutes = require('./routes/microsoftAuthRoutes')

const app = express();

app.use(cors());
app.use(express.json());

// Support legacy reset links that point directly to backend path
app.get('/api/reset-password', (req, res) => {
  const frontend = process.env.NODE_ENV === 'production' ? process.env.PROD_FRONTEND_URL : process.env.DEV_FRONTEND_URL;
  const { token, email } = req.query;
  const redirectUrl = `${frontend.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(token || '')}&email=${encodeURIComponent(email || '')}`;
  return res.redirect(redirectUrl);
});

// Test DB route
app.get('/api/db-test', async (req, res) => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS test_table (
        id INT AUTO_INCREMENT PRIMARY KEY,
        message VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await db.query(`INSERT INTO test_table (message) VALUES (?)`, ['Hello from Express! Hola']);
    const [rows] = await db.query(`SELECT * FROM test_table`);
    res.json({ success: true, rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Mario test
app.use('/api/mario', marioTestRoutes);

// Authentication JWT
app.use('/api/auth', authRoutes)

// Organization information
app.use('/api/organization', organizationRoutes)

// User routes
app.use('/api/users', userRoutes)

// Google Signin
app.use('/api/auth', googleAuthRoutes)

// Microsoft Signin
app.use('/api/auth', microsoftAuthRoutes)

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Backend is working 🚀' });
});


app.use('/api/students', studentRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});