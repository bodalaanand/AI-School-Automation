// public/firebase-messaging-sw.js

importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBs7Eb3gAoTDq9dey-uSFTZDp4AICv4Zk0",
  authDomain: "schlbag-push-notifications.firebaseapp.com",
  projectId: "schlbag-push-notifications",
  storageBucket: "schlbag-push-notifications.firebasestorage.app",
  messagingSenderId: "163587013105",
  appId: "1:163587013105:web:d17d8f48caba23f0c82c50",
  measurementId: "G-EYBCJ0S1FB"
});

const messaging = firebase.messaging();

// Background push handler
messaging.onBackgroundMessage((payload) => {
  console.log("Background message received:", payload);

  const notificationTitle = payload.notification?.title || "New Message";
  const notificationOptions = {
    body: payload.notification?.body || "",
    icon: payload.notification?.image || "/logo192.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
