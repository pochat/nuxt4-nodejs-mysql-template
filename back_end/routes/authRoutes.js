const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { generateVerificationToken, sendVerificationEmail, sendEmail } = require('../services/emailService');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
    try {
        const { email, password, first_name, last_name } = req.body;

        // Validate input in the back end
        if ( !email || !password || !first_name || !last_name ) {
            return res.status(400).json({ error: 'All fields required' })
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' })
        }

        // Check if user exists
        const [existingUser] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if ( existingUser.length > 0 ) {
            return res.status(409).json({ error: 'Email already exists' })
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate verification token
        const verificationToken = generateVerificationToken();

        // Write / Insert user into database with verification token
        const [result] = await db.query (
            'INSERT INTO users (email, password_hash, first_name, last_name, verificationToken, isVerified) VALUES (?, ?, ?, ?, ?, ?)'
            , [email, hashedPassword, first_name, last_name, verificationToken, 0]
        );

        // Send verification email
        try {
            await sendVerificationEmail(email, verificationToken);
        } catch (emailErr) {
            console.error('Failed to send verification email:', emailErr);
            // Don't fail signup if email fails, but log it
        }

        res.json({ 
            message: 'Signup successful! Check your email to verify your account.',
            email: email
        })
    
    } catch (err) {
        res.status(500).json ({ error: err.message })
    }
})

// POST Sign In
router.post('/signin', async (req, res) => {
    try {

        // Destructure these values
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ error: 'Missing email or password' })
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' })
        }

        // Join tables
        // Find user by email
        const [users] = await db.query(`
          SELECT users.*, organizations.name, organizations.country, organizations.street_address, organizations.city, organizations.state_province, organizations.postal_code, organizations.website
          FROM users
          LEFT JOIN organizations ON users.organization_id = organizations.id
          WHERE users.email = ?
        `, [email]);
        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password'});
        }

        const user = users[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            return res.status(401).json({ error: "Invalid email or password"})
        }

        // Check if email is verified - if isVerified is 0, user hasn't verified email yet
        if (user.isVerified === 0) {
            return res.status(403).json({ error: "Please verify your email before signing in. Check your inbox for the verification link." })
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '24h'}
        )

        res.json({ 
          token, 
          user: { 
            id: user.id, 
            email: user.email, 
            first_name: user.first_name, 
            last_name: user.last_name,
            role: user.role,
            organization_id: user.organization_id,
            onboardingComplete: user.onboardingComplete,
            organization: {
                name: user.name,
                country: user.country,
                street_address: user.street_address,
                city: user.city,
                state_province: user.state_province,
                postal_code: user.postal_code,
                website: user.website
            }
          } 
        });


    } catch (err) {

        res.status(500).json({ error: err.message });
    
    }
});

// POST /api/auth/verify - verify email using the token from email link
router.post('/verify', async (req, res) => {
    try {
        // Extract verification token from request body
        const { token } = req.body;

        // Check if token was provided in request
        if (!token) {
            return res.status(400).json({ error: 'Verification token required' });
        }

        // Query database: find user with matching verification token
        const [users] = await db.query(
            'SELECT id, email FROM users WHERE verificationToken = ?',
            [token]
        );

        // If no user found with this token, return 400 error (invalid or expired)
        if (users.length === 0) {
            return res.status(400).json({ error: 'Invalid or expired verification token' });
        }

        // Update user record: set isVerified = 1 (verified) and clear verificationToken to NULL
        await db.query(
            'UPDATE users SET isVerified = 1, verificationToken = NULL WHERE id = ?',
            [users[0].id]
        );

        // Return success response with the verified user's email
        res.json({ 
            message: 'Email verified successfully! You can now sign in.',
            email: users[0].email
        });

    } catch (err) {
        // Catch any database or server errors and return 500 error
        res.status(500).json({ error: err.message });
    }
});

// GET /api/auth/me - return current user based on Bearer token
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid Authorization header' });
    }

    const token = authHeader.split(' ')[1];
    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const userId = payload.id;
    const [users] = await db.query(`
      SELECT users.*, organizations.name, organizations.country, organizations.street_address, organizations.city, organizations.state_province, organizations.postal_code, organizations.website
      FROM users
      LEFT JOIN organizations ON users.organization_id = organizations.id
      WHERE users.id = ?
    `, [userId]);

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[0];
    res.json({
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        organization_id: user.organization_id,
        onboardingComplete: user.onboardingComplete,
        organization: {
          name: user.name,
          country: user.country,
          street_address: user.street_address,
          city: user.city,
          state_province: user.state_province,
          postal_code: user.postal_code,
          website: user.website
        }
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
  const { email, locale } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  try {
    // Check if user exists
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (!rows.length) {
      // Don't reveal if user exists or not (security best practice)
      return res.json({ message: 'If email exists, a password reset link has been sent.' });
    }

    const user = rows[0];
    
    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    const resetTokenExpires = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour expiry

    // Store reset token in database (use correct column names)
    await db.query(
      'UPDATE users SET resetPasswordToken = ?, resetPasswordTokenExpires = ? WHERE id = ?',
      [resetTokenHash, resetTokenExpires, user.id]
    );

    // Send reset email (link to frontend reset page)
    const resetUrl = `${process.env.NODE_ENV === 'production' ? process.env.PROD_FRONTEND_URL : process.env.DEV_FRONTEND_URL}/${locale}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;
    
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e40af;">Reset Your Password</h2>
        <p>Hi ${user.firstName || 'there'},</p>
        <p>We received a request to reset your password. Click the link below to create a new password:</p>
        <p style="margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Reset Password
          </a>
        </p>
        <p style="color: #666;">Or copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #666;"><small>${resetUrl}</small></p>
        <p style="color: #999; font-size: 12px;">This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="color: #999; font-size: 12px;">© ${new Date().getFullYear()} Pochat AI. All rights reserved.</p>
      </div>
    `;

    console.log("email:" + email);
    await sendEmail({
      to: email,
      subject: 'Password Reset Request',
      html: emailHtml
    });

    res.json({ message: 'If email exists, a password reset link has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});


// RESET PASSWORD
router.post('/reset-password', async (req, res) => {
  const { token, email, newPassword, locale } = req.body;
  
  if (!token || !email || !newPassword) {
    return res.status(400).json({ error: 'Token, email, and new password are required' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  try {
    // Hash the incoming token to compare with stored hash
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    // Find user by email
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    
    if (!rows.length) {
      return res.status(400).json({ error: 'User not found' });
    }

    const user = rows[0];

    // Verify token matches and hasn't expired
    if (user.resetPasswordToken !== tokenHash) {
      return res.status(400).json({ error: 'Invalid reset token or expired' });
    }

    const now = new Date();
    if (user.resetPasswordTokenExpires && now > new Date(user.resetPasswordTokenExpires)) {
      return res.status(400).json({ error: 'Reset token has expired. Please request a new one.' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password and clear reset token
    await db.query(
      'UPDATE users SET password_hash = ?, resetPasswordToken = NULL, resetPasswordTokenExpires = NULL WHERE id = ?',
      [hashedPassword, user.id]
    );

    res.json({ message: 'Password reset successfully. You can now sign in with your new password.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

module.exports = router;