const express = require('express');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Configure Passport Google Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.NODE_ENV === 'production' ? process.env.PROD_BACKEND_URL : process.env.DEV_BACKEND_URL}/api/auth/google/callback`
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [profile.emails[0].value]);
        let user;

        if (rows.length === 0) {
          const [result] = await db.query(
            'INSERT INTO users (email, first_name, last_name, oauth_provider, isVerified, role) VALUES (?, ?, ?, ?, ?, ?)',
            [
              profile.emails[0].value,
              profile.name?.givenName || 'Google',
              profile.name?.familyName || 'User',
              'google',
              1,
              'admin'
            ]
          );
          user = {
            id: result.insertId,
            email: profile.emails[0].value,
            first_name: profile.name?.givenName || 'Google',
            last_name: profile.name?.familyName || 'User',
            oauth_provider: 'google',
            isVerified: 1,
            onboardingComplete: 0,
            role: 'admin'
          };
        } else {
          user = rows[0];
          if (!user.oauth_provider) {
            // When linking to an existing account by email,
            // clear any leftover verificationToken and
            // set isVerified = 1 so the user isn't blocked.
            await db.query(
              'UPDATE users SET oauth_provider = ?, isVerified = 1, verificationToken = NULL WHERE id = ?',
              ['google', user.id]
            );
            user.oauth_provider = 'google';
            user.isVerified = 1;
            user.verificationToken = null;
          }
        }

        done(null, user);
      } catch (err) {
        done(err, null);
      }
    }
  )
);

// Initiate Google OAuth (state includes locale)
router.get('/google', (req, res, next) => {
  const locale = req.query.locale || 'en';
  const state = Buffer.from(JSON.stringify({ locale })).toString('base64');
  const options = { scope: ['email', 'profile'], session: false, state };
  passport.authenticate('google', options)(req, res, next);
});

// Handle Google OAuth callback with defensive error handling
router.get(
  '/google/callback',
  (req, res, next) => {
    passport.authenticate('google', { session: false }, async (err, user, info) => {
      const frontendUrl = process.env.NODE_ENV === 'production'
        ? process.env.PROD_FRONTEND_URL
        : process.env.DEV_FRONTEND_URL;

      try {
        if (err) {
          console.error('Passport authenticate error:', err);
          return res.redirect(`${frontendUrl.replace(/\/$/, '')}/signin?oauth_error=1`);
        }

        if (!user) {
          console.error('Google callback: no user returned from passport', info);
          return res.redirect(`${frontendUrl.replace(/\/$/, '')}/signin?oauth_error=1`);
        }

        // sign JWT
        const token = jwt.sign(
          { id: user.id, email: user.email },
          JWT_SECRET,
          { expiresIn: '24h' }
        );

        // decode state to get locale
        let locale = 'en';
        try {
          const state = req.query.state;
          if (state) {
            const parsed = JSON.parse(Buffer.from(String(state), 'base64').toString());
            if (parsed && parsed.locale) locale = parsed.locale;
          }
        } catch (e) {
          // ignore state parsing errors
        }

        // redirect user to frontend with token
        res.redirect(`${frontendUrl.replace(/\/$/, '')}/${locale}/auth-success?token=${encodeURIComponent(token)}`);
      } catch (e) {
        console.error('Unhandled error in google callback handler:', e);
        res.redirect(`${frontendUrl.replace(/\/$/, '')}/signin?oauth_error=1`);
      }
    })(req, res, next);
  }
);

module.exports = router;