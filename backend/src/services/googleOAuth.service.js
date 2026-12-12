const { google } = require('googleapis');
const env = require('../config/env');
const GoogleConnection = require('../models/GoogleConnection');

const FITNESS_SCOPES = [
  'https://www.googleapis.com/auth/fitness.activity.read',
  'https://www.googleapis.com/auth/fitness.body.read',
  'https://www.googleapis.com/auth/fitness.heart_rate.read',
  'https://www.googleapis.com/auth/fitness.sleep.read',
  'https://www.googleapis.com/auth/fitness.location.read',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
];

class GoogleOAuthService {
  /**
   * Get configured OAuth2 client
   */
  getOAuthClient() {
    if (!env.google.clientId || !env.google.clientSecret) {
      throw new Error('Google OAuth credentials (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET) are missing in server configuration.');
    }
    return new google.auth.OAuth2(
      env.google.clientId,
      env.google.clientSecret,
      env.google.redirectUri
    );
  }

  /**
   * Generate authorization URL for Google Fit consent screen
   */
  generateAuthUrl(state = '') {
    const oauth2Client = this.getOAuthClient();
    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent', // Force refresh token issuance
      scope: FITNESS_SCOPES,
      state,
    });
  }

  /**
   * Exchange authorization code for tokens and store in GoogleConnection
   */
  async handleCallback(userId, code) {
    const oauth2Client = this.getOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Retrieve Google Account details
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userinfo = await oauth2.userinfo.get();

    let connection = await GoogleConnection.findOne({ userId }).select('+accessToken +refreshToken');
    if (!connection) {
      connection = new GoogleConnection({ userId });
    }

    connection.googleAccountId = userinfo.data.id || '';
    connection.googleEmail = userinfo.data.email || '';
    connection.accessToken = tokens.access_token;
    if (tokens.refresh_token) {
      connection.refreshToken = tokens.refresh_token;
    }
    connection.tokenExpiry = tokens.expiry_date ? new Date(tokens.expiry_date) : new Date(Date.now() + 3600 * 1000);
    connection.scopes = FITNESS_SCOPES;
    connection.isActive = true;
    connection.connectedAt = new Date();
    connection.lastSyncStatus = 'idle';

    await connection.save();
    return connection;
  }

  /**
   * Get an authenticated OAuth2 client for user, automatically refreshing expired tokens
   */
  async getAuthenticatedClient(userId) {
    const connection = await GoogleConnection.findOne({ userId, isActive: true }).select('+accessToken +refreshToken');
    if (!connection) {
      throw new Error('Google Fit account is not connected');
    }

    const oauth2Client = this.getOAuthClient();
    oauth2Client.setCredentials({
      access_token: connection.accessToken,
      refresh_token: connection.refreshToken,
    });

    // Check if token is expired or about to expire in 5 mins
    const now = Date.now();
    const expiry = connection.tokenExpiry ? new Date(connection.tokenExpiry).getTime() : 0;

    if (expiry <= now + 5 * 60 * 1000) {
      if (!connection.refreshToken) {
        connection.isActive = false;
        await connection.save();
        throw new Error('Google access token expired and no refresh token available. Please reconnect Google Fit.');
      }

      try {
        console.log(`[GoogleOAuthService] Refreshing access token for user ${userId}...`);
        const { credentials } = await oauth2Client.refreshAccessToken();
        oauth2Client.setCredentials(credentials);

        connection.accessToken = credentials.access_token;
        if (credentials.refresh_token) {
          connection.refreshToken = credentials.refresh_token;
        }
        connection.tokenExpiry = credentials.expiry_date ? new Date(credentials.expiry_date) : new Date(Date.now() + 3600 * 1000);
        await connection.save();
      } catch (err) {
        console.error(`❌ Token refresh failed for user ${userId}:`, err.message);
        connection.isActive = false;
        connection.lastSyncError = 'Authorization revoked or token expired';
        await connection.save();
        throw new Error('Google Fit authorization expired. Please reconnect your Google account.');
      }
    }

    return { oauth2Client, connection };
  }

  /**
   * Disconnect Google Fit
   */
  async disconnect(userId) {
    const connection = await GoogleConnection.findOne({ userId });
    if (connection) {
      connection.isActive = false;
      connection.accessToken = undefined;
      connection.refreshToken = undefined;
      await connection.save();
    }
    return { success: true, message: 'Google Fit account disconnected' };
  }
}

module.exports = new GoogleOAuthService();
