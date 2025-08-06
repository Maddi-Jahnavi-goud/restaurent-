# Firebase Backend Setup Guide

## Prerequisites

1. **Firebase Account** - Create a free account at [firebase.google.com](https://firebase.google.com)
2. **Web Browser** - For testing the application
3. **Basic JavaScript Knowledge** - For customization

## Step-by-Step Firebase Setup

### 1. Create Firebase Project

1. **Go to Firebase Console**:
   - Visit [console.firebase.google.com](https://console.firebase.google.com)
   - Click "Create a project"

2. **Project Setup**:
   - Enter project name: `restaurant-management-system`
   - Enable Google Analytics (optional)
   - Click "Create project"

3. **Add Web App**:
   - Click the web icon (`</>`)
   - Enter app nickname: `restaurant-web`
   - Click "Register app"

### 2. Configure Firebase Services

#### Authentication Setup
1. **Go to Authentication**:
   - In Firebase Console, click "Authentication"
   - Click "Get started"

2. **Enable Sign-in Methods**:
   - Click "Email/Password" and enable it
   - Click "Google" and enable it
   - Add your authorized domain (localhost for development)

#### Firestore Database Setup
1. **Create Database**:
   - Go to "Firestore Database"
   - Click "Create database"
   - Choose "Start in test mode" (for development)
   - Select a location close to your users

2. **Set up Security Rules**:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Users can read/write their own data
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       
       // Anyone can read menu items
       match /menu/{itemId} {
         allow read: if true;
         allow write: if request.auth != null && request.auth.token.email == 'admin@restaurant.com';
       }
       
       // Users can read/write their own orders
       match /orders/{orderId} {
         allow read, write: if request.auth != null && 
           (resource.data.userId == request.auth.uid || 
            request.auth.token.email == 'admin@restaurant.com');
       }
       
       // Anyone can read categories
       match /categories/{categoryId} {
         allow read: if true;
         allow write: if request.auth != null && request.auth.token.email == 'admin@restaurant.com';
       }
       
       // Anyone can create reservations and feedback
       match /reservations/{reservationId} {
         allow read, write: if true;
       }
       
       match /feedback/{feedbackId} {
         allow read, write: if true;
       }
     }
   }
   ```

### 3. Update Configuration

1. **Get Firebase Config**:
   - In your Firebase project, go to Project Settings
   - Scroll down to "Your apps"
   - Click the web app you created
   - Copy the config object

2. **Update firebase-config.js**:
   ```javascript
   const firebaseConfig = {
     apiKey: "your-api-key",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef"
   };
   ```

### 4. Initialize Sample Data

#### Add Categories
```javascript
// Run this in browser console after setting up Firebase
const categories = [
  { name: 'Starters', img: 'starters.jpg' },
  { name: 'Main Course', img: 'main_course.jpg' },
  { name: 'Desserts', img: 'desserts.jpg' },
  { name: 'Beverages', img: 'beverages.jpg' },
  { name: 'Breads', img: 'breads.jpg' },
  { name: 'Rice & Noodles', img: 'rice_noodles.jpg' }
];

categories.forEach(async (category) => {
  await firebase.firestore().collection('categories').add({
    ...category,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });
});
```

#### Add Menu Items
```javascript
// Run this in browser console after setting up Firebase
const menuItems = [
  {
    name: 'Chicken Tikka',
    description: 'Tender chicken pieces marinated in spices and grilled',
    price: 250.00,
    type: 'starters',
    img: 'chicken_tikka.jpg',
    status: 'active'
  },
  {
    name: 'Paneer Butter Masala',
    description: 'Cottage cheese in rich tomato gravy',
    price: 180.00,
    type: 'main_course',
    img: 'paneer_butter_masala.jpg',
    status: 'active'
  },
  {
    name: 'Gulab Jamun',
    description: 'Sweet dessert balls in sugar syrup',
    price: 80.00,
    type: 'desserts',
    img: 'gulab_jamun.jpg',
    status: 'active'
  }
];

menuItems.forEach(async (item) => {
  await firebase.firestore().collection('menu').add({
    ...item,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });
});
```

### 5. Test the Setup

1. **Test Authentication**:
   - Visit `http://localhost/vaishu/auth/firebase-login.html`
   - Try registering a new account
   - Try logging in

2. **Test Menu Loading**:
   - Visit your main page
   - Check if menu items load from Firebase

3. **Test Orders**:
   - Add items to cart
   - Try placing an order
   - Check if order appears in Firebase

### 6. File Structure

Ensure these files are in place:
```
vaishu/
├── firebase-config.js          # Firebase configuration
├── js/
│   ├── firebase-api.js         # Firebase API service
│   ├── firebase-menu.js        # Menu management
│   └── firebase-orders.js      # Order management
├── auth/
│   ├── firebase-login.html     # Firebase login page
│   └── firebase-register.html  # Firebase registration page
└── FIREBASE_SETUP.md          # This file
```

### 7. Include Firebase SDK

Add these scripts to your HTML pages:
```html
<!-- Firebase SDK (excluding storage as requested) -->
<script src="https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.0.0/firebase-auth-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.0.0/firebase-firestore-compat.js"></script>

<!-- Your Firebase config and API -->
<script src="firebase-config.js"></script>
<script src="js/firebase-api.js"></script>
```

### 8. Security Considerations

1. **Production Rules**:
   - Update Firestore rules for production
   - Set up proper authentication
   - Enable HTTPS

2. **API Keys**:
   - Never expose API keys in client-side code for production
   - Use environment variables
   - Set up proper domain restrictions

3. **Data Validation**:
   - Validate all data on the client side
   - Set up server-side validation
   - Use Firebase Functions for complex operations

### 9. Troubleshooting

#### Common Issues

1. **Firebase not initialized**:
   - Check if firebase-config.js is loaded
   - Verify config object is correct
   - Check browser console for errors

2. **Authentication errors**:
   - Verify Email/Password is enabled
   - Check authorized domains
   - Ensure Google sign-in is configured

3. **Database permission errors**:
   - Check Firestore rules
   - Verify user authentication
   - Check collection names

#### Debug Commands

```javascript
// Check if Firebase is initialized
console.log(firebase.app().name);

// Check authentication state
firebase.auth().onAuthStateChanged(user => {
  console.log('User:', user);
});

// Test database connection
firebase.firestore().collection('menu').get()
  .then(snapshot => console.log('Menu items:', snapshot.size))
  .catch(error => console.error('Error:', error));
```

### 10. Next Steps

1. **Customize the Design**:
   - Update CSS for your brand
   - Add custom images
   - Modify layout

2. **Add Features**:
   - Payment integration
   - Push notifications
   - Email notifications
   - Advanced analytics

3. **Deploy to Production**:
   - Set up custom domain
   - Configure SSL
   - Update security rules
   - Set up monitoring

## Support

For Firebase-specific issues:
1. Check [Firebase Documentation](https://firebase.google.com/docs)
2. Visit [Firebase Community](https://firebase.google.com/community)
3. Review error logs in Firebase Console

For application issues:
1. Check browser console for errors
2. Verify Firebase configuration
3. Test individual components 