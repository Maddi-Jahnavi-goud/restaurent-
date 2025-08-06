// Firebase API Service
class FirebaseAPI {
    constructor() {
        this.db = firebase.firestore();
        this.auth = firebase.auth();
        // Removed storage initialization as requested
    }

    // Authentication Methods
    async signUp(email, password, userData) {
        try {
            const userCredential = await this.auth.createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;
            
            // Store additional user data
            await this.db.collection('users').doc(user.uid).set({
                ...userData,
                email: user.email,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            return { success: true, user: user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async signIn(email, password) {
        try {
            const userCredential = await this.auth.signInWithEmailAndPassword(email, password);
            return { success: true, user: userCredential.user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async signOut() {
        try {
            await this.auth.signOut();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Menu Methods
    async getMenu(categoryId = null) {
        try {
            let query = this.db.collection('menu').where('status', '==', 'active');
            
            if (categoryId) {
                query = query.where('type', '==', categoryId);
            }
            
            const snapshot = await query.orderBy('name').get();
            const menuItems = [];
            
            snapshot.forEach(doc => {
                menuItems.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            return { success: true, data: menuItems };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async addMenuItem(itemData) {
        try {
            const docRef = await this.db.collection('menu').add({
                ...itemData,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            return { success: true, id: docRef.id };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async updateMenuItem(itemId, itemData) {
        try {
            await this.db.collection('menu').doc(itemId).update({
                ...itemData,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async deleteMenuItem(itemId) {
        try {
            await this.db.collection('menu').doc(itemId).delete();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Category Methods
    async getCategories() {
        try {
            const snapshot = await this.db.collection('categories').orderBy('name').get();
            const categories = [];
            
            snapshot.forEach(doc => {
                categories.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            return { success: true, data: categories };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async addCategory(categoryData) {
        try {
            const docRef = await this.db.collection('categories').add({
                ...categoryData,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            return { success: true, id: docRef.id };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Order Methods
    async createOrder(orderData) {
        try {
            const user = this.auth.currentUser;
            const orderRef = await this.db.collection('orders').add({
                ...orderData,
                userId: user ? user.uid : null,
                status: 'pending',
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            // Add order items
            if (orderData.items && orderData.items.length > 0) {
                const batch = this.db.batch();
                
                orderData.items.forEach(item => {
                    const itemRef = this.db.collection('orderItems').doc();
                    batch.set(itemRef, {
                        orderId: orderRef.id,
                        menuId: item.menu_id,
                        quantity: item.quantity,
                        price: item.price,
                        subtotal: item.subtotal,
                        createdAt: firebase.firestore.FieldValue.serverTimestamp()
                    });
                });
                
                await batch.commit();
            }
            
            return { success: true, orderId: orderRef.id };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async getOrders(userId = null) {
        try {
            let query = this.db.collection('orders');
            
            if (userId) {
                query = query.where('userId', '==', userId);
            }
            
            const snapshot = await query.orderBy('createdAt', 'desc').get();
            const orders = [];
            
            snapshot.forEach(doc => {
                orders.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            return { success: true, data: orders };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async updateOrderStatus(orderId, status) {
        try {
            await this.db.collection('orders').doc(orderId).update({
                status: status,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Reservation Methods
    async createReservation(reservationData) {
        try {
            const docRef = await this.db.collection('reservations').add({
                ...reservationData,
                status: 'pending',
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            return { success: true, id: docRef.id };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async getReservations() {
        try {
            const snapshot = await this.db.collection('reservations').orderBy('createdAt', 'desc').get();
            const reservations = [];
            
            snapshot.forEach(doc => {
                reservations.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            return { success: true, data: reservations };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Feedback Methods
    async submitFeedback(feedbackData) {
        try {
            const docRef = await this.db.collection('feedback').add({
                ...feedbackData,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            return { success: true, id: docRef.id };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async getFeedback() {
        try {
            const snapshot = await this.db.collection('feedback').orderBy('createdAt', 'desc').get();
            const feedback = [];
            
            snapshot.forEach(doc => {
                feedback.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            return { success: true, data: feedback };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Real-time Listeners
    onAuthStateChanged(callback) {
        return this.auth.onAuthStateChanged(callback);
    }

    onOrdersUpdate(callback) {
        return this.db.collection('orders')
            .orderBy('createdAt', 'desc')
            .onSnapshot(callback);
    }

    onMenuUpdate(callback) {
        return this.db.collection('menu')
            .where('status', '==', 'active')
            .onSnapshot(callback);
    }
}

// Initialize Firebase API
const firebaseAPI = new FirebaseAPI();

// Export for use in other scripts
window.FirebaseAPI = FirebaseAPI;
window.firebaseAPI = firebaseAPI; 