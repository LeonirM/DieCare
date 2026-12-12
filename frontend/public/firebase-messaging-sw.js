// Firebase Messaging Service Worker for DiaCare AI Web Push Notifications

importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

// Initialize Firebase App in Service Worker without private server credentials
firebase.initializeApp({
  apiKey: "AIzaSyMockApiKey1234567890",
  authDomain: "diacareai-739e6.firebaseapp.com",
  projectId: "diacareai-739e6",
  storageBucket: "diacareai-739e6.appspot.com",
  messagingSenderId: "112469357246462855876",
  appId: "1:112469357246462855876:web:abcdef1234567890"
});


const messaging = firebase.messaging();

// Handle Background FCM Messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message: ', payload);

  const notificationTitle = payload.notification?.title || payload.data?.title || 'DiaCare AI Reminder';
  const notificationOptions = {
    body: payload.notification?.body || payload.data?.message || 'You have a new health reminder.',
    icon: '/icon-192.png',
    badge: '/badge-72.png',
    data: {
      actionUrl: payload.data?.actionUrl || payload.fcmOptions?.link || '/dashboard',
      notificationId: payload.data?.notificationId || '',
      type: payload.data?.type || 'REMINDER'
    },
    vibrate: [200, 100, 200],
    tag: payload.data?.notificationId || 'diacare-push-notification',
    renotify: true
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle Notification Click Event
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Notification click received.', event);
  event.notification.close();

  const actionUrl = event.notification.data?.actionUrl || '/dashboard';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if ('focus' in client) {
          if (client.url.includes(actionUrl) || actionUrl === '/dashboard') {
            client.navigate(actionUrl);
            return client.focus();
          }
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(actionUrl);
      }
    })
  );
});
