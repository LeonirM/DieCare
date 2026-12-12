const { initializeApp, cert } = require('firebase-admin/app');
const { getMessaging } = require('firebase-admin/messaging');
const env = require('../config/env');

let isInitialized = false;
let messaging = null;

try {
  if (env.firebase && env.firebase.projectId && env.firebase.clientEmail && env.firebase.privateKey) {
    const app = initializeApp({
      credential: cert({
        projectId: env.firebase.projectId,
        clientEmail: env.firebase.clientEmail,
        privateKey: env.firebase.privateKey,
      }),
    });
    messaging = getMessaging(app);
    isInitialized = true;
    console.log('✅ Firebase Admin SDK Initialized Successfully');
  } else {
    console.warn('⚠️ Firebase Admin SDK not fully configured in environment variables. Web Push will run in fallback mock mode.');
  }
} catch (error) {
  console.error('❌ Failed to initialize Firebase Admin SDK:', error.message);
}

/**
 * Send Web Push notification to multiple FCM registration tokens
 * @param {Array<string>} tokens 
 * @param {Object} notificationData { title, body, icon, badge, data }
 */
const sendPushToTokens = async (tokens, notificationData) => {
  if (!tokens || tokens.length === 0) {
    return { successCount: 0, failureCount: 0, invalidTokens: [] };
  }

  if (!isInitialized || !messaging) {
    console.log(`[Mock Push] Would send Web Push to ${tokens.length} tokens: "${notificationData.title}" - ${notificationData.body}`);
    return { successCount: tokens.length, failureCount: 0, invalidTokens: [] };
  }

  try {
    const message = {
      tokens,
      notification: {
        title: notificationData.title,
        body: notificationData.body,
      },
      webpush: {
        notification: {
          title: notificationData.title,
          body: notificationData.body,
          icon: notificationData.icon || '/icon-192.png',
          badge: notificationData.badge || '/badge-72.png',
          data: notificationData.data || {},
        },
        fcmOptions: {
          link: notificationData.data?.actionUrl || '/dashboard',
        },
      },
      data: {
        title: notificationData.title || '',
        message: notificationData.body || '',
        type: notificationData.data?.type || '',
        actionUrl: notificationData.data?.actionUrl || '/dashboard',
        notificationId: notificationData.data?.notificationId ? String(notificationData.data.notificationId) : '',
      },
    };

    const response = await messaging.sendEachForMulticast(message);
    const invalidTokens = [];

    response.responses.forEach((resp, idx) => {
      if (!resp.success) {
        const errorCode = resp.error?.code;
        if (
          errorCode === 'messaging/invalid-registration-token' ||
          errorCode === 'messaging/registration-token-not-registered'
        ) {
          invalidTokens.push(tokens[idx]);
        }
      }
    });

    return {
      successCount: response.successCount,
      failureCount: response.failureCount,
      invalidTokens,
    };
  } catch (error) {
    console.error('❌ Firebase Multicast Error:', error.message);
    return { successCount: 0, failureCount: tokens.length, invalidTokens: [] };
  }
};

module.exports = {
  isInitialized: () => isInitialized,
  sendPushToTokens,
};
