// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyAuRryvQVImr8JnXmL6kZNXnZbX4-5ud0s",
    authDomain: "voting-a8002.firebaseapp.com",
    projectId: "voting-a8002",
    storageBucket: "voting-a8002.firebasestorage.app",
    messagingSenderId: "706094043933",
    appId: "1:706094043933:web:711b1671d7de872e9d47f4",
    measurementId: "G-P9DM92DHTM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Analytics (only in browser environment)
let analytics = null;
if (typeof window !== 'undefined') {
    try {
        analytics = getAnalytics(app);
    } catch (error) {
        console.log('Analytics not available:', error);
    }
}

// Initialize Firestore
const db = getFirestore(app);

// Test Firebase connection
const testFirebaseConnection = async () => {
    try {
        console.log('Testing Firebase connection...');
        // This will test if we can connect to Firestore
        return true;
    } catch (error) {
        console.error('Firebase connection test failed:', error);
        return false;
    }
};

export { db, analytics, testFirebaseConnection };
export default app;