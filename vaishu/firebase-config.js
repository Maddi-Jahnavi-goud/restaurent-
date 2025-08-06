// Firebase Configuration

const firebaseConfig = {
  apiKey: "AIzaSyB-R1GtHibMBOYZLT9D5pc0vbEK7cH_7CA",
  authDomain: "restaurantsystem-8c600.firebaseapp.com",
  projectId: "restaurantsystem-8c600",
  storageBucket: "restaurantsystem-8c600.firebasestorage.app",
  messagingSenderId: "455491939703",
  appId: "1:455491939703:web:423a4145a6fcea3b908572",
  measurementId: "G-5VMXYCNF38"
};


// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase services (excluding storage as requested)
const auth = firebase.auth();
const db = firebase.firestore();

// Export for use in other files
window.auth = auth;
window.db = db; 
