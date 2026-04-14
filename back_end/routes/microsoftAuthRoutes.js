// back_end/routes/microsoftAuthRoutes.js
// Microsoft OAuth using MSAL (Authorization Code flow).
// - Initiates auth at GET /api/auth/microsoft
// - Handles callback at GET /api/auth/microsoft/callback
// - Exchanges code for tokens, queries MS Graph /me, finds/creates user, issues JWT, redirects to frontend

const express = require('express');
const { ConfidentialClientApplication } = require('@azure/msal-node');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';


// Ensure we have a `fetch`-compatible function available as `fetchFn`
// - Prefer the global fetch (Node 18+).
// - Fall back to the `node-fetch` package for older Node versions.
// - If neither exists, `fetchFn` will be `null` and callers should handle that case.
let fetchFn;
if (typeof globalThis.fetch === 'function') {
  // Use the global fetch and bind its `this` to preserve behavior when called standalone.
  fetchFn = globalThis.fetch.bind(globalThis);
} else {
  try {
    // Try to require node-fetch. Support both v2 (function) and v3 (default export).
    const nodeFetch = require('node-fetch');
    fetchFn = nodeFetch.default || nodeFetch;
  } catch (e) {
    // No fetch available: log an explicit message so it's easy to debug in servers.
    // Callers should check `if (!fetchFn) { /* handle or redirect */ }` before using it.
    console.error('No fetch available. Install node-fetch or upgrade Node to 18+.', e);
    fetchFn = null;
  }
}

// MSAL configuration: clientId, clientSecret, and authority (tenant)
const msalConfig = {
  auth: {
    clientId: process.env.MICROSOFT_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT || 'common'}`,
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
  }
};
const cca = new ConfidentialClientApplication(msalConfig);

// Build redirectUri depending on environment (DEV vs PROD)
const backendBase = process.env.NODE_ENV === 'production' ? process.env.PROD_BACKEND_URL : process.env.DEV_BACKEND_URL;
const redirectUri = `${backendBase.replace(/\/$/, '')}/api/auth/microsoft/callback`;

/*
  Route: GET /api/auth/microsoft
  Purpose: Start the Microsoft sign-in flow by generating an authorization URL and redirecting the browser.
  - We include a `state` value (base64 JSON) that carries the frontend `locale` so we can restore locale after callback.
*/
router.get('/microsoft', async (req, res) => {
  try {
    const locale = req.query.locale || 'en';
    const state = Buffer.from(JSON.stringify({ locale })).toString('base64');

    // Build auth URL (scopes: openid profile email)
    const authUrl = await cca.getAuthCodeUrl({
      scopes: ['openid', 'profile', 'email'],
      redirectUri,
      state,
    });

    // Redirect browser to Microsoft's consent/login page
    res.redirect(authUrl);
  } catch (err) {
    console.error('Microsoft getAuthCodeUrl error:', err);
    res.status(500).send('Auth init error');
  }
});

/*
  Route: GET /api/auth/microsoft/callback
  Purpose: Handle Microsoft's redirect back to our server with an authorization code.
  Steps:
  1. Exchange the authorization code for tokens using MSAL.
  2. Call Microsoft Graph /me with the access token to obtain user profile (email, names).
  3. Find or create a local user record in `users` table (mark isVerified=1 for OAuth).
  4. Issue our own JWT (id + email) and redirect to frontend `/{locale}/auth-success?token=...`.
  Error handling redirects to frontend sign-in with an `oauth_error` flag.
*/
router.get('/microsoft/callback', async (req, res) => {
  const frontendUrl = process.env.NODE_ENV === 'production' ? process.env.PROD_FRONTEND_URL : process.env.DEV_FRONTEND_URL;

  try {
    const code = req.query.code;
    if (!code) {
      console.error('Microsoft callback missing code', req.query);
      return res.redirect(`${frontendUrl.replace(/\/$/, '')}/signin?oauth_error=1`);
    }

    // Exchange the code for tokens (id token + access token)
    const tokenResponse = await cca.acquireTokenByCode({
      code,
      scopes: ['openid', 'profile', 'email'],
      redirectUri
    });

    const accessToken = tokenResponse?.accessToken;
    if (!accessToken) {
      console.error('No access token from MSAL', tokenResponse);
      return res.redirect(`${frontendUrl.replace(/\/$/, '')}/signin?oauth_error=1`);
    }

    // Query Microsoft Graph for /me to obtain email and names
    const graphResp = await fetchFn('https://graph.microsoft.com/v1.0/me', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!graphResp.ok) {
      console.error('Graph /me failed', await graphResp.text());
      return res.redirect(`${frontendUrl.replace(/\/$/, '')}/signin?oauth_error=1`);
    }
    const profile = await graphResp.json();

    // Prefer common email fields returned by Graph
    const email = extractEmailFromMsGraphProfile(profile);
    const firstName = profile.givenName || (profile.displayName ? profile.displayName.split(' ')[0] : 'Microsoft');
    const lastName = profile.surname || (profile.displayName ? profile.displayName.split(' ').slice(1).join(' ') : 'User');

    if (!email) {
      console.error('Microsoft profile has no email', profile);
      return res.redirect(`${frontendUrl.replace(/\/$/, '')}/signin?oauth_error=1`);
    }

    // Find existing user by email or create one
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    let user;
    if (rows.length === 0) {
      // Insert new OAuth user: set isVerified=1 and mark oauth_provider
      const [result] = await db.query(
        'INSERT INTO users (email, first_name, last_name, oauth_provider, isVerified, role) VALUES (?, ?, ?, ?, ?, ?)',
        [email, firstName, lastName, 'microsoft', 1, 'admin']
      );
      user = {
        id: result.insertId,
        email,
        first_name: firstName,
        last_name: lastName,
        oauth_provider: 'microsoft',
        isVerified: 1,
        onboardingComplete: 0,
        role: 'admin'
      };
    } else {
      // Existing user: ensure oauth_provider/isVerified/verificationToken are set appropriately
      user = rows[0];
      if (!user.oauth_provider) {
        await db.query('UPDATE users SET oauth_provider = ?, isVerified = 1, verificationToken = NULL WHERE id = ?', ['microsoft', user.id]);
        user.oauth_provider = 'microsoft';
        user.isVerified = 1;
        user.verificationToken = null;
      }
    }

    // Issue our JWT (keep payload small: id + email)
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });

    // Restore locale from state (if present) so we can redirect user to localized frontend page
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

    // Redirect to frontend auth-success route which will store the token and fetch /api/auth/me
    res.redirect(`${frontendUrl.replace(/\/$/, '')}/${locale}/auth-success?token=${encodeURIComponent(token)}`);
  } catch (err) {
    console.error('Microsoft callback error:', err);
    // On error, redirect to frontend sign-in (do not expose internal error details)
    res.redirect(`${frontendUrl.replace(/\/$/, '')}/${locale}/signin?oauth_error=1`);
  }
});

function extractEmailFromMsGraphProfile(profile) {
  if (profile.mail) return profile.mail;
  if (Array.isArray(profile.otherMails) && profile.otherMails.length) return profile.otherMails[0];
  const upn = profile.userPrincipalName || profile.userName || '';
  if (!upn) return null;
  if (upn.includes('#EXT#')) {
    // e.g. "mariopochat_gmail.com#EXT#@tenant.onmicrosoft.com"
    const left = upn.split('#EXT#')[0]; // "mariopochat_gmail.com"
    const i = left.lastIndexOf('_');
    if (i > 0) return left.slice(0, i) + '@' + left.slice(i + 1); // "mariopochat@gmail.com"
  }
  return upn;
}

module.exports = router;
