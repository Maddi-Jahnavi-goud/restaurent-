// Firebase Order Management
class FirebaseOrderManager {
    constructor() {
        this.firebaseAPI = window.firebaseAPI;
        this.currentUser = null;
        this.orders = [];
    }

    // Initialize order system
    async init() {
        this.setupAuthListener();
        this.setupEventListeners();
    }

    // Setup authentication listener
    setupAuthListener() {
        this.firebaseAPI.onAuthStateChanged((user) => {
            this.currentUser = user;
            if (user) {
                this.loadOrders(user.uid);
                this.setupRealtimeUpdates();
            } else {
                this.orders = [];
                this.renderOrders();
            }
        });
    }

    // Load orders from Firebase
    async loadOrders(userId = null) {
        try {
            const result = await this.firebaseAPI.getOrders(userId);
            if (result.success) {
                this.orders = result.data;
                this.renderOrders();
            }
        } catch (error) {
            console.error('Error loading orders:', error);
        }
    }

    // Create new order
    async createOrder(orderData) {
        try {
            const result = await this.firebaseAPI.createOrder(orderData);
            if (result.success) {
                this.showMessage('Order placed successfully!', 'success');
                return result;
            } else {
                this.showMessage('Failed to place order: ' + result.error, 'error');
                return result;
            }
        } catch (error) {
            this.showMessage('Error creating order: ' + error.message, 'error');
            return { success: false, error: error.message };
        }
    }

    // Update order status (admin only)
    async updateOrderStatus(orderId, status) {
        try {
            const result = await this.firebaseAPI.updateOrderStatus(orderId, status);
            if (result.success) {
                this.showMessage('Order status updated!', 'success');
                return result;
            } else {
                this.showMessage('Failed to update order: ' + result.error, 'error');
                return result;
            }
        } catch (error) {
            this.showMessage('Error updating order: ' + error.message, 'error');
            return { success: false, error: error.message };
        }
    }

    // Render orders
    renderOrders() {
        const ordersContainer = document.getElementById('orders-container');
        if (!ordersContainer) return;

        if (this.orders.length === 0) {
            ordersContainer.innerHTML = '<div class="text-center py-5"><h4>No orders found</h4></div>';
            return;
        }

        let html = '';
        this.orders.forEach(order => {
            const statusClass = this.getStatusClass(order.status);
            const statusText = this.getStatusText(order.status);
            
            html += `
                <div class="order-item" data-id="${order.id}">
                    <div class="order-header">
                        <h5>Order #${order.id}</h5>
                        <span class="badge badge-${statusClass}">${statusText}</span>
                    </div>
                    <div class="order-details">
                        <p><strong>Total:</strong> ₹${order.total_amount}</p>
                        <p><strong>Type:</strong> ${order.order_type}</p>
                        <p><strong>Date:</strong> ${this.formatDate(order.createdAt)}</p>
                        ${order.delivery_address ? `<p><strong>Address:</strong> ${order.delivery_address}</p>` : ''}
                        ${order.special_instructions ? `<p><strong>Special Instructions:</strong> ${order.special_instructions}</p>` : ''}
                    </div>
                    <div class="order-actions">
                        <button class="btn btn-sm btn-info view-order" data-id="${order.id}">
                            <i class="fas fa-eye"></i> View Details
                        </button>
                        ${this.isAdmin() ? `
                            <div class="btn-group">
                                <button class="btn btn-sm btn-success update-status" data-id="${order.id}" data-status="confirmed">
                                    Confirm
                                </button>
                                <button class="btn btn-sm btn-warning update-status" data-id="${order.id}" data-status="preparing">
                                    Preparing
                                </button>
                                <button class="btn btn-sm btn-primary update-status" data-id="${order.id}" data-status="ready">
                                    Ready
                                </button>
                                <button class="btn btn-sm btn-success update-status" data-id="${order.id}" data-status="completed">
                                    Complete
                                </button>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        });

        ordersContainer.innerHTML = html;
    }

    // Setup event listeners
    setupEventListeners() {
        // View order details
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('view-order')) {
                const orderId = e.target.dataset.id;
                this.viewOrderDetails(orderId);
            }
        });

        // Update order status
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('update-status')) {
                const orderId = e.target.dataset.id;
                const status = e.target.dataset.status;
                this.updateOrderStatus(orderId, status);
            }
        });

        // Checkout form
        const checkoutForm = document.getElementById('checkout-form');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.processCheckout();
            });
        }
    }

    // Process checkout
    async processCheckout() {
        const form = document.getElementById('checkout-form');
        const formData = new FormData(form);
        
        const orderData = {
            order_type: formData.get('order_type'),
            total_amount: parseFloat(formData.get('total_amount')),
            delivery_address: formData.get('delivery_address'),
            special_instructions: formData.get('special_instructions'),
            items: JSON.parse(localStorage.getItem('cart') || '[]')
        };

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Processing...';
        submitBtn.disabled = true;

        try {
            const result = await this.createOrder(orderData);
            if (result.success) {
                // Clear cart
                localStorage.removeItem('cart');
                if (window.api) {
                    window.api.clearCart();
                }
                
                // Redirect to order confirmation
                window.location.href = 'order-confirmation.html?orderId=' + result.orderId;
            }
        } catch (error) {
            this.showMessage('Checkout failed: ' + error.message, 'error');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    // View order details
    viewOrderDetails(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        // Create modal with order details
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Order #${order.id}</h5>
                        <button type="button" class="close" data-dismiss="modal">
                            <span>&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <h6>Order Information</h6>
                                <p><strong>Status:</strong> ${this.getStatusText(order.status)}</p>
                                <p><strong>Type:</strong> ${order.order_type}</p>
                                <p><strong>Total:</strong> ₹${order.total_amount}</p>
                                <p><strong>Date:</strong> ${this.formatDate(order.createdAt)}</p>
                            </div>
                            <div class="col-md-6">
                                <h6>Delivery Information</h6>
                                ${order.delivery_address ? `<p><strong>Address:</strong> ${order.delivery_address}</p>` : '<p>No delivery address</p>'}
                                ${order.special_instructions ? `<p><strong>Special Instructions:</strong> ${order.special_instructions}</p>` : ''}
                            </div>
                        </div>
                        <div class="order-items mt-3">
                            <h6>Order Items</h6>
                            <div id="order-items-list">
                                <!-- Items will be loaded here -->
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        $(modal).modal('show');

        // Load order items
        this.loadOrderItems(orderId, modal.querySelector('#order-items-list'));

        // Remove modal when hidden
        $(modal).on('hidden.bs.modal', function() {
            modal.remove();
        });
    }

    // Load order items
    async loadOrderItems(orderId, container) {
        try {
            // This would need to be implemented based on your data structure
            // For now, we'll show a placeholder
            container.innerHTML = '<p>Loading order items...</p>';
        } catch (error) {
            container.innerHTML = '<p>Error loading order items</p>';
        }
    }

    // Setup real-time updates
    setupRealtimeUpdates() {
        this.firebaseAPI.onOrdersUpdate((snapshot) => {
            const changes = snapshot.docChanges();
            changes.forEach(change => {
                if (change.type === 'added' || change.type === 'modified') {
                    const order = {
                        id: change.doc.id,
                        ...change.doc.data()
                    };
                    
                    // Update orders array
                    const index = this.orders.findIndex(o => o.id === order.id);
                    if (index !== -1) {
                        this.orders[index] = order;
                    } else {
                        this.orders.push(order);
                    }
                    
                    this.renderOrders();
                } else if (change.type === 'removed') {
                    this.orders = this.orders.filter(o => o.id !== change.doc.id);
                    this.renderOrders();
                }
            });
        });
    }

    // Utility methods
    getStatusClass(status) {
        const statusClasses = {
            'pending': 'secondary',
            'confirmed': 'info',
            'preparing': 'warning',
            'ready': 'primary',
            'completed': 'success',
            'cancelled': 'danger'
        };
        return statusClasses[status] || 'secondary';
    }

    getStatusText(status) {
        const statusTexts = {
            'pending': 'Pending',
            'confirmed': 'Confirmed',
            'preparing': 'Preparing',
            'ready': 'Ready',
            'completed': 'Completed',
            'cancelled': 'Cancelled'
        };
        return statusTexts[status] || 'Unknown';
    }

    formatDate(timestamp) {
        if (!timestamp) return 'N/A';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    }

    isAdmin() {
        // Check if current user is admin
        return this.currentUser && this.currentUser.email === 'admin@restaurant.com';
    }

    showMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `alert alert-${type === 'success' ? 'success' : 'danger'} alert-dismissible fade show`;
        messageDiv.innerHTML = `
            ${message}
            <button type="button" class="close" data-dismiss="alert">
                <span>&times;</span>
            </button>
        `;
        
        document.body.appendChild(messageDiv);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
}

// Initialize order manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (window.firebaseAPI) {
        const orderManager = new FirebaseOrderManager();
        orderManager.init();
        window.orderManager = orderManager;
    }
}); 