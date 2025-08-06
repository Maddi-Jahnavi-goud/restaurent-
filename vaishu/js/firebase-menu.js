// Firebase Menu Management
class FirebaseMenuManager {
    constructor() {
        this.firebaseAPI = window.firebaseAPI;
        this.currentCategory = null;
        this.menuItems = [];
        this.categories = [];
    }

    // Initialize menu system
    async init() {
        await this.loadCategories();
        await this.loadMenu();
        this.setupEventListeners();
        this.renderMenu();
    }

    // Load categories from Firebase
    async loadCategories() {
        try {
            const result = await this.firebaseAPI.getCategories();
            if (result.success) {
                this.categories = result.data;
                this.renderCategories();
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    // Load menu items from Firebase
    async loadMenu(categoryId = null) {
        try {
            const result = await this.firebaseAPI.getMenu(categoryId);
            if (result.success) {
                this.menuItems = result.data;
                this.currentCategory = categoryId;
            }
        } catch (error) {
            console.error('Error loading menu:', error);
        }
    }

    // Render categories
    renderCategories() {
        const categoriesContainer = document.getElementById('categories-container');
        if (!categoriesContainer) return;

        let html = '<div class="category-item active" data-category="all">All Items</div>';
        
        this.categories.forEach(category => {
            html += `
                <div class="category-item" data-category="${category.id}">
                    ${category.name}
                </div>
            `;
        });

        categoriesContainer.innerHTML = html;
    }

    // Render menu items
    renderMenu() {
        const menuContainer = document.getElementById('menu-container');
        if (!menuContainer) return;

        if (this.menuItems.length === 0) {
            menuContainer.innerHTML = '<div class="text-center py-5"><h4>No menu items found</h4></div>';
            return;
        }

        let html = '';
        this.menuItems.forEach(item => {
            html += `
                <div class="menu-item" data-id="${item.id}">
                    <div class="menu-item-image">
                        <img src="${item.img || '../images/default-food.jpg'}" alt="${item.name}">
                    </div>
                    <div class="menu-item-content">
                        <h4>${item.name}</h4>
                        <p>${item.description || ''}</p>
                        <div class="menu-item-price">₹${item.price}</div>
                        <button class="btn btn-primary btn-sm add-to-cart" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}">
                            <i class="fas fa-plus"></i> Add to Cart
                        </button>
                    </div>
                </div>
            `;
        });

        menuContainer.innerHTML = html;
    }

    // Setup event listeners
    setupEventListeners() {
        // Category selection
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('category-item')) {
                const categoryId = e.target.dataset.category;
                
                // Update active category
                document.querySelectorAll('.category-item').forEach(item => {
                    item.classList.remove('active');
                });
                e.target.classList.add('active');
                
                // Load menu for selected category
                if (categoryId === 'all') {
                    this.loadMenu();
                } else {
                    this.loadMenu(categoryId);
                }
            }
        });

        // Add to cart
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart')) {
                const itemId = e.target.dataset.id;
                const itemName = e.target.dataset.name;
                const itemPrice = parseFloat(e.target.dataset.price);
                
                this.addToCart({
                    id: itemId,
                    name: itemName,
                    price: itemPrice
                });
                
                // Show success message
                this.showMessage(`${itemName} added to cart!`, 'success');
            }
        });
    }

    // Add item to cart
    addToCart(item) {
        if (window.api) {
            window.api.addToCart(item);
        } else {
            // Fallback to localStorage
            const cart = JSON.parse(localStorage.getItem('cart') || '[]');
            const existingItem = cart.find(cartItem => cartItem.id === item.id);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    ...item,
                    quantity: 1
                });
            }
            
            localStorage.setItem('cart', JSON.stringify(cart));
        }
    }

    // Show message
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

    // Real-time menu updates
    setupRealtimeUpdates() {
        this.firebaseAPI.onMenuUpdate((snapshot) => {
            const changes = snapshot.docChanges();
            changes.forEach(change => {
                if (change.type === 'added' || change.type === 'modified') {
                    const item = {
                        id: change.doc.id,
                        ...change.doc.data()
                    };
                    
                    // Update menu items array
                    const index = this.menuItems.findIndex(m => m.id === item.id);
                    if (index !== -1) {
                        this.menuItems[index] = item;
                    } else {
                        this.menuItems.push(item);
                    }
                    
                    this.renderMenu();
                } else if (change.type === 'removed') {
                    this.menuItems = this.menuItems.filter(m => m.id !== change.doc.id);
                    this.renderMenu();
                }
            });
        });
    }
}

// Initialize menu manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (window.firebaseAPI) {
        const menuManager = new FirebaseMenuManager();
        menuManager.init();
        menuManager.setupRealtimeUpdates();
        window.menuManager = menuManager;
    }
}); 