import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';

// Firebase Client Configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyMockApiKey1234567890',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'diacareai-739e6.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'diacareai-739e6',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'diacareai-739e6.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '112469357246462855876',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:112469357246462855876:web:abcdef1234567890',
};


let app = null;
let messaging = null;

try {
  app = initializeApp(firebaseConfig);
} catch (err) {
  console.warn('Firebase init warning:', err.message);
}

/**
 * Check if Web Push is supported by browser & Firebase
 */
export const isPushSupported = async () => {
  try {
    return (await isSupported()) && 'serviceWorker' in navigator && 'Notification' in window;
  } catch (error) {
    return false;
  }
};

/**
 * Get messaging instance safely
 */
export const getMessagingInstance = async () => {
  const supported = await isPushSupported();
  if (!supported || !app) return null;
  if (!messaging) {
    try {
      messaging = getMessaging(app);
    } catch (e) {
      console.warn('FCM getMessaging warning:', e.message);
    }
  }
  return messaging;
};

/**
 * Register Service Worker for FCM
 */
export const registerServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    console.log('✅ Firebase Messaging Service Worker registered:', registration.scope);
    return registration;
  } catch (error) {
    console.error('❌ Service Worker registration failed:', error);
    return null;
  }
};

/**
 * Request Notification Permission and retrieve FCM Registration Token
 */
export const requestFcmToken = async () => {
  try {
    const supported = await isPushSupported();
    if (!supported) {
      console.warn('Push notifications are not supported in this browser.');
      return null;
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      console.log('Notification permission denied or dismissed.');
      return null;
    }

    const swRegistration = await registerServiceWorker();
    const messagingInst = await getMessagingInstance();
    if (!messagingInst) return null;

    const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY || undefined;

    const token = await getToken(messagingInst, {
      vapidKey,
      serviceWorkerRegistration: swRegistration || undefined,
    });

    if (token) {
      console.log('✅ FCM Registration Token obtained:', token.substring(0, 15) + '...');
      return token;
    } else {
      console.warn('No registration token available. Request permission to generate one.');
      return null;
    }
  } catch (error) {
    console.error('An error occurred while retrieving token:', error);
    return null;
  }
};

/**
 * Attach foreground messaging listener
 */
export const onForegroundMessage = async (callback) => {
  const messagingInst = await getMessagingInstance();
  if (!messagingInst) return () => {};

  return onMessage(messagingInst, (payload) => {
    console.log('🔔 Foreground FCM Push Message received:', payload);
    if (callback) callback(payload);
  });
};
