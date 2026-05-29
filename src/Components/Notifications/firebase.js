// src/firebase.js
import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import axiosInstance from "../Services/axioxInstance";

const firebaseConfig = {
  apiKey: "AIzaSyBs7Eb3gAoTDq9dey-uSFTZDp4AICv4Zk0",
  authDomain: "schlbag-push-notifications.firebaseapp.com",
  projectId: "schlbag-push-notifications",
  storageBucket: "schlbag-push-notifications.firebasestorage.app",
  messagingSenderId: "163587013105",
  appId: "1:163587013105:web:d17d8f48caba23f0c82c50",
  measurementId: "G-EYBCJ0S1FB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const getMessagingInstance = getMessaging(app);

// Request permission + generate token
export const generateToken = async () => {
    try {
        const permission = await Notification.requestPermission();
        console.log("Notification Permission:", permission);

        if (permission === "granted") {
          const messaging = getMessagingInstance();
            const token = await getToken(messaging, {
                vapidKey: "BE45A8zaQs04bU0hcrCgilQMGFKmXJ1A4fwM0jYKJP5dRm55qcUzVeQNM6VKhzZtLlOqXYIeMLvhjKCFI0p3RYc", // 🔥 Replace with your generated key
            });

            console.log("Web FCM Token:", token);

            // Store token in backend (optional)
            const userId = localStorage.getItem("userId");
            if (userId && token) {
                await axiosInstance.post(`fcm/create?userId=${userId}&token=${token}`);
                console.log("Token saved successfully");
            }

            return token;
        } else {
            console.warn("Notifications permission denied");
        }
    } catch (error) {
        console.error("Error generating token:", error);
    }
};

// Handle foreground messages
export const SetupOnMessage = (callback) => {
  try {
    const messaging = getMessagingInstance();
    onMessage(messaging, callback);
  } catch (error) {
    console.error("Error setting up onMessage listener:", error);
  } 
};
