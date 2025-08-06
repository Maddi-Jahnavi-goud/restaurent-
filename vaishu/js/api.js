// API Communication Functions
class RestaurantAPI {
    constructor() {
        this.baseURL = window.location.origin + '/vaishu/api/';
    }

    // Generic API call function
    async apiCall(endpoint, method = 'GET', data = null) {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (data && method !== 'GET') {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(this.baseURL + endpoint, options);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'API call failed');
            }
            
            return result;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Menu API calls
    async getMenu(categoryId = null) {
        const endpoint = categoryId ? `menu.php?category_id=${categoryId}` : 'menu.php';
        return await this.apiCall(endpoint);
    }

    async addMenuItem(itemData) {
        return await this.apiCall('menu.php', 'POST', itemData);
    }

    // Order API calls
    async getOrders() {
        return await this.apiCall('orders.php');
    }

    async createOrder(orderData) {
        return await this.apiCall('orders.php', 'POST', orderData);
    }

    async updateOrderStatus(orderId, status) {
        return await this.apiCall('orders.php', 'PUT', {
            order_id: orderId,
            status: status
        });
    }

    // Cart management
    getCart() {
        return JSON.parse(localStorage.getItem('cart') || '[]');
    }

    addToCart(item) {
        const cart = this.getCart();
        const existingItem = cart.find(cartItem => cartItem.id === item.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: item.id,
                name: item.name,
                price: parseFloat(item.price),
                quantity: 1
            });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        this.updateCartDisplay();
    }

    removeFromCart(itemId) {
        const cart = this.getCart();
        const updatedCart = cart.filter(item => item.id !== itemId);
        localStorage.setItem('cart', JSON.stringify(updatedCart));
        this.updateCartDisplay();
    }

    updateCartQuantity(itemId, quantity) {
        const cart = this.getCart();
        const item = cart.find(item => item.id === itemId);
        
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(itemId);
            } else {
                item.quantity = quantity;
                localStorage.setItem('cart', JSON.stringify(cart));
            }
        }
        
        this.updateCartDisplay();
    }

    clearCart() {
        localStorage.removeItem('cart');
        this.updateCartDisplay();
    }

    getCartTotal() {
        const cart = this.getCart();
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    updateCartDisplay() {
        const cart = this.getCart();
        const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
        const cartTotal = this.getCartTotal();
        
        // Update cart count badge
        const cartBadge = document.getElementById('cart-count');
        if (cartBadge) {
            cartBadge.textContent = cartCount;
            cartBadge.style.display = cartCount > 0 ? 'block' : 'none';
        }
        
        // Update cart total
        const cartTotalElement = document.getElementById('cart-total');
        if (cartTotalElement) {
            cartTotalElement.textContent = '₹' + cartTotal.toFixed(2);
        }
        
        // Trigger custom event for other components
        document.dispatchEvent(new CustomEvent('cartUpdated', {
            detail: { cart, cartCount, cartTotal }
        }));
    }

    // Checkout process
    async checkout(orderData) {
        try {
            const result = await this.createOrder(orderData);
            if (result.success) {
                this.clearCart();
                return result;
            }
        } catch (error) {
            console.error('Checkout error:', error);
            throw error;
        }
    }
}

// Initialize API
const api = new RestaurantAPI();

// Update cart display on page load
document.addEventListener('DOMContentLoaded', function() {
    api.updateCartDisplay();
});

// Export for use in other scripts
window.RestaurantAPI = RestaurantAPI;
window.api = api; 