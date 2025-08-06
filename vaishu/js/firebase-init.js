// Firebase App (the core Firebase SDK) is always required and must be listed first
// Add this script in your HTML before any Firebase services you want to use

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBVseMo6Z8AB3TpqgnwCpQ1rlR9pE_Q8Gk",
  authDomain: "restaurent-6fbfb.firebaseapp.com",
  projectId: "restaurent-6fbfb",
  storageBucket: "restaurent-6fbfb.firebasestorage.app",
  messagingSenderId: "713862394507",
  appId: "1:713862394507:web:11551d74f37695ce73da8e",
  measurementId: "G-BY4HBXJXXM"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
// Optional: Initialize Analytics if needed
if (firebase.analytics) {
  firebase.analytics();
}
// Now firebase.auth(), firebase.firestore(), etc. are available 