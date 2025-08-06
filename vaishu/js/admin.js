// js/admin.js
const allowedAdmins = [
  'vaishuadmin@yourdomain.com',
  'admin@example.com',
  // 'anotheradmin@example.com',
];

const auth = firebase.auth();
const db = firebase.firestore();

const loginSection = document.getElementById('login-section');
const dashboardSection = document.getElementById('dashboard-section');
const loginForm = document.getElementById('admin-login-form');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('admin-logout-btn');
const adminContent = document.getElementById('admin-content');

function showDashboard() {
  loginSection.style.display = 'none';
  dashboardSection.style.display = 'block';
}
function showLogin() {
  loginSection.style.display = 'block';
  dashboardSection.style.display = 'none';
}

// Login
loginForm.onsubmit = async function(e) {
  e.preventDefault();
  const email = document.getElementById('admin-email').value.trim();
  const password = document.getElementById('admin-password').value;
  loginError.textContent = '';
  try {
    const userCred = await auth.signInWithEmailAndPassword(email, password);
    if (!allowedAdmins.includes(email)) {
      await auth.signOut();
      loginError.textContent = 'Access denied: not an admin.';
      return;
    }
    showDashboard();
  } catch (err) {
    loginError.textContent = err.message;
  }
};

// Logout
logoutBtn.onclick = async function() {
  await auth.signOut();
  showLogin();
};

// Auth state
auth.onAuthStateChanged(user => {
  if (user && allowedAdmins.includes(user.email)) {
    showDashboard();
  } else {
    showLogin();
  }
});

// Dashboard navigation (placeholders)
document.getElementById('manage-categories-btn').onclick = function() {
  renderCategoryManagement();
};
document.getElementById('manage-menu-btn').onclick = function() {
  renderMenuManagement();
};
document.getElementById('view-orders-btn').onclick = function() {
  renderOrderManagement();
};
document.getElementById('manage-reservations-btn').onclick = function() {
  renderReservationManagement();
};
document.getElementById('manage-feedback-btn').onclick = function() {
  renderFeedbackManagement();
};

async function renderCategoryManagement() {
  adminContent.innerHTML = `
    <h4>Category Management</h4>
    <form id="add-category-form" class="mb-4">
      <div class="form-row">
        <div class="col">
          <input type="text" class="form-control" id="cat-name" placeholder="Category Name" required>
        </div>
        <div class="col">
          <input type="text" class="form-control" id="cat-img" placeholder="Image URL (optional)">
        </div>
        <div class="col-auto">
          <button type="submit" class="btn btn-success">Add Category</button>
        </div>
      </div>
      <div id="cat-form-error" class="text-danger mt-2"></div>
    </form>
    <table class="table table-bordered" id="cat-table">
      <thead><tr><th>Name</th><th>Image</th><th>Actions</th></tr></thead>
      <tbody id="cat-table-body"></tbody>
    </table>
  `;
  loadCategoriesTable();
  document.getElementById('add-category-form').onsubmit = async function(e) {
    e.preventDefault();
    const name = document.getElementById('cat-name').value.trim();
    const img = document.getElementById('cat-img').value.trim();
    const errorDiv = document.getElementById('cat-form-error');
    errorDiv.textContent = '';
    if (!name) {
      errorDiv.textContent = 'Category name is required.';
      return;
    }
    try {
      await db.collection('categories').add({ name, img });
      document.getElementById('cat-name').value = '';
      document.getElementById('cat-img').value = '';
      loadCategoriesTable();
    } catch (err) {
      errorDiv.textContent = err.message;
    }
  };
}

async function loadCategoriesTable() {
  const tbody = document.getElementById('cat-table-body');
  tbody.innerHTML = '';
  const snapshot = await db.collection('categories').orderBy('name').get();
  snapshot.forEach(doc => {
    const cat = doc.data();
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="cat-name-text">${cat.name}</span></td>
      <td>${cat.img ? `<img src="${cat.img}" alt="img" style="max-width:60px;max-height:40px;">` : ''}</td>
      <td>
        <button class="btn btn-sm btn-info" onclick="window.editCategory('${doc.id}', '${cat.name.replace(/'/g, "&#39;")}', '${(cat.img||'').replace(/'/g, "&#39;")}' )">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="window.deleteCategory('${doc.id}')">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.deleteCategory = async function(id) {
  if (confirm('Delete this category?')) {
    await db.collection('categories').doc(id).delete();
    loadCategoriesTable();
  }
};

window.editCategory = function(id, name, img) {
  const row = Array.from(document.querySelectorAll('#cat-table-body tr')).find(tr => tr.querySelector('.btn-info').onclick.toString().includes(id));
  if (!row) return;
  row.innerHTML = `
    <td><input type="text" class="form-control" id="edit-cat-name" value="${name}"></td>
    <td><input type="text" class="form-control" id="edit-cat-img" value="${img}"></td>
    <td>
      <button class="btn btn-sm btn-success" onclick="window.saveCategoryEdit('${id}')">Save</button>
      <button class="btn btn-sm btn-secondary" onclick="loadCategoriesTable()">Cancel</button>
    </td>
  `;
};

window.saveCategoryEdit = async function(id) {
  const name = document.getElementById('edit-cat-name').value.trim();
  const img = document.getElementById('edit-cat-img').value.trim();
  if (!name) {
    alert('Category name is required.');
    return;
  }
  await db.collection('categories').doc(id).update({ name, img });
  loadCategoriesTable();
};

async function renderMenuManagement() {
  adminContent.innerHTML = `<h4>Menu Item Management</h4>
    <div class="mb-3">
      <label>Filter by Category:</label>
      <select id="menu-category-filter" class="form-control" style="max-width:300px;display:inline-block;"></select>
    </div>
    <form id="add-menu-form" class="mb-4">
      <div class="form-row">
        <div class="col"><input type="text" class="form-control" id="menu-name" placeholder="Name" required></div>
        <div class="col"><input type="text" class="form-control" id="menu-desc" placeholder="Description"></div>
        <div class="col"><input type="number" class="form-control" id="menu-price" placeholder="Price" required></div>
        <div class="col"><input type="text" class="form-control" id="menu-img" placeholder="Image URL (optional)"></div>
      </div>
      <div class="form-row mt-2">
        <div class="col">
          <select id="menu-category" class="form-control" required></select>
        </div>
        <div class="col">
          <select id="menu-priority" class="form-control" required>
            <option value="" disabled selected>Priority</option>
            <option value="1">1 (Highest)</option>
            <option value="2">2 (High)</option>
            <option value="3">3 (Medium)</option>
            <option value="4">4 (Low)</option>
            <option value="5">5 (Lowest)</option>
          </select>
        </div>
        <div class="col">
          <select id="menu-restaurant" class="form-control" required>
            <option value="" disabled selected>Show in Restaurant</option>
            <option value="YES">YES</option>
            <option value="NO">NO</option>
          </select>
        </div>
        <div class="col">
          <select id="menu-takeaway" class="form-control" required>
            <option value="" disabled selected>Show in Takeaway</option>
            <option value="YES">YES</option>
            <option value="NO">NO</option>
          </select>
        </div>
        <div class="col-auto">
          <button type="submit" class="btn btn-success">Add Menu Item</button>
        </div>
      </div>
      <div id="menu-form-error" class="text-danger mt-2"></div>
    </form>
    <table class="table table-bordered" id="menu-table">
      <thead><tr><th>Name</th><th>Description</th><th>Price</th><th>Category</th><th>Priority</th><th>Restaurant</th><th>Takeaway</th><th>Image</th><th>Actions</th></tr></thead>
      <tbody id="menu-table-body"></tbody>
    </table>`;
  await loadMenuCategories();
  loadMenuTable();
  document.getElementById('add-menu-form').onsubmit = async function(e) {
    e.preventDefault();
    const name = document.getElementById('menu-name').value.trim();
    const description = document.getElementById('menu-desc').value.trim();
    const price = parseFloat(document.getElementById('menu-price').value);
    const img = document.getElementById('menu-img').value.trim();
    const type = document.getElementById('menu-category').value;
    const priority = parseInt(document.getElementById('menu-priority').value);
    const restaurant_show = document.getElementById('menu-restaurant').value;
    const takeaway_show = document.getElementById('menu-takeaway').value;
    const errorDiv = document.getElementById('menu-form-error');
    errorDiv.textContent = '';
    if (!name || !type || !priority || !restaurant_show || !takeaway_show || isNaN(price)) {
      errorDiv.textContent = 'All fields except image are required.';
      return;
    }
    try {
      await db.collection('menu').add({ name, description, price, img, type, priority, restaurant_show, takeaway_show });
      document.getElementById('add-menu-form').reset();
      loadMenuTable();
    } catch (err) {
      errorDiv.textContent = err.message;
    }
  };
  document.getElementById('menu-category-filter').onchange = loadMenuTable;
}

async function loadMenuCategories() {
  const catSnap = await db.collection('categories').orderBy('name').get();
  const catSelect = document.getElementById('menu-category');
  const filterSelect = document.getElementById('menu-category-filter');
  catSelect.innerHTML = '<option value="" disabled selected>Select Category</option>';
  filterSelect.innerHTML = '<option value="">All Categories</option>';
  catSnap.forEach(doc => {
    const cat = doc.data();
    catSelect.innerHTML += `<option value="${doc.id}">${cat.name}</option>`;
    filterSelect.innerHTML += `<option value="${doc.id}">${cat.name}</option>`;
  });
}

async function loadMenuTable() {
  const tbody = document.getElementById('menu-table-body');
  tbody.innerHTML = '';
  const filter = document.getElementById('menu-category-filter').value;
  let query = db.collection('menu');
  if (filter) query = query.where('type', '==', filter);
  const catSnap = await db.collection('categories').get();
  const catMap = {};
  catSnap.forEach(doc => catMap[doc.id] = doc.data().name);
  const snapshot = await query.orderBy('priority').get();
  snapshot.forEach(doc => {
    const item = doc.data();
    item.mid = doc.id;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="menu-name-text">${item.name}</span></td>
      <td>${item.description || ''}</td>
      <td>${item.price}</td>
      <td>${catMap[item.type] || ''}</td>
      <td>${priorityLabel(item.priority)}</td>
      <td>${item.restaurant_show}</td>
      <td>${item.takeaway_show}</td>
      <td>${item.img ? `<img src="${item.img}" alt="img" style="max-width:60px;max-height:40px;">` : ''}</td>
      <td>
        <button class="btn btn-sm btn-info" onclick="window.editMenuItem('${item.mid}')">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="window.deleteMenuItem('${item.mid}')">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function priorityLabel(p) {
  if (p == 1) return '1 (Highest)';
  if (p == 2) return '2 (High)';
  if (p == 3) return '3 (Medium)';
  if (p == 4) return '4 (Low)';
  if (p == 5) return '5 (Lowest)';
  return p;
}

window.deleteMenuItem = async function(id) {
  if (confirm('Delete this menu item?')) {
    await db.collection('menu').doc(id).delete();
    loadMenuTable();
  }
};

window.editMenuItem = async function(id) {
  const doc = await db.collection('menu').doc(id).get();
  const item = doc.data();
  const catSnap = await db.collection('categories').orderBy('name').get();
  let catOptions = '';
  catSnap.forEach(catDoc => {
    catOptions += `<option value="${catDoc.id}" ${catDoc.id === item.type ? 'selected' : ''}>${catDoc.data().name}</option>`;
  });
  const tr = Array.from(document.querySelectorAll('#menu-table-body tr')).find(tr => tr.querySelector('.btn-info').onclick.toString().includes(id));
  if (!tr) return;
  tr.innerHTML = `
    <td><input type="text" class="form-control" id="edit-menu-name" value="${item.name}"></td>
    <td><input type="text" class="form-control" id="edit-menu-desc" value="${item.description || ''}"></td>
    <td><input type="number" class="form-control" id="edit-menu-price" value="${item.price}"></td>
    <td><select id="edit-menu-category" class="form-control">${catOptions}</select></td>
    <td><select id="edit-menu-priority" class="form-control">
      <option value="1" ${item.priority==1?'selected':''}>1 (Highest)</option>
      <option value="2" ${item.priority==2?'selected':''}>2 (High)</option>
      <option value="3" ${item.priority==3?'selected':''}>3 (Medium)</option>
      <option value="4" ${item.priority==4?'selected':''}>4 (Low)</option>
      <option value="5" ${item.priority==5?'selected':''}>5 (Lowest)</option>
    </select></td>
    <td><select id="edit-menu-restaurant" class="form-control">
      <option value="YES" ${item.restaurant_show==='YES'?'selected':''}>YES</option>
      <option value="NO" ${item.restaurant_show==='NO'?'selected':''}>NO</option>
    </select></td>
    <td><select id="edit-menu-takeaway" class="form-control">
      <option value="YES" ${item.takeaway_show==='YES'?'selected':''}>YES</option>
      <option value="NO" ${item.takeaway_show==='NO'?'selected':''}>NO</option>
    </select></td>
    <td><input type="text" class="form-control" id="edit-menu-img" value="${item.img||''}"></td>
    <td>
      <button class="btn btn-sm btn-success" onclick="window.saveMenuEdit('${id}')">Save</button>
      <button class="btn btn-sm btn-secondary" onclick="loadMenuTable()">Cancel</button>
    </td>
  `;
};

window.saveMenuEdit = async function(id) {
  const name = document.getElementById('edit-menu-name').value.trim();
  const description = document.getElementById('edit-menu-desc').value.trim();
  const price = parseFloat(document.getElementById('edit-menu-price').value);
  const img = document.getElementById('edit-menu-img').value.trim();
  const type = document.getElementById('edit-menu-category').value;
  const priority = parseInt(document.getElementById('edit-menu-priority').value);
  const restaurant_show = document.getElementById('edit-menu-restaurant').value;
  const takeaway_show = document.getElementById('edit-menu-takeaway').value;
  if (!name || !type || !priority || !restaurant_show || !takeaway_show || isNaN(price)) {
    alert('All fields except image are required.');
    return;
  }
  await db.collection('menu').doc(id).update({ name, description, price, img, type, priority, restaurant_show, takeaway_show });
  loadMenuTable();
}

async function renderOrderManagement() {
  adminContent.innerHTML = `<h4>Order Management</h4>
    <table class="table table-bordered" id="orders-table">
      <thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Total</th><th>Pickup Time</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody id="orders-table-body"></tbody>
    </table>
    <div id="order-details-modal" style="display:none;"></div>`;
  loadOrdersTable();
}

async function loadOrdersTable() {
  const tbody = document.getElementById('orders-table-body');
  tbody.innerHTML = '';
  const snapshot = await db.collection('takeaway_orders').orderBy('createdAt', 'desc').get();
  snapshot.forEach(doc => {
    const order = doc.data();
    order.id = doc.id;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${order.name}</td>
      <td>${order.email}</td>
      <td>${order.mobile}</td>
      <td>${order.total}</td>
      <td>${order.time}</td>
      <td>${orderStatusLabel(order.status)}</td>
      <td>
        <button class="btn btn-sm btn-info" onclick="window.viewOrderDetails('${order.id}')">View</button>
        <select class="form-control form-control-sm d-inline-block" style="width:auto;" onchange="window.updateOrderStatus('${order.id}', this.value)">
          <option value="">Change Status</option>
          <option value="0">Pending</option>
          <option value="1">Completed</option>
          <option value="2">Cancelled</option>
        </select>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function orderStatusLabel(status) {
  if (status == 1) return '<span class="badge badge-success">Completed</span>';
  if (status == 2) return '<span class="badge badge-danger">Cancelled</span>';
  return '<span class="badge badge-warning">Pending</span>';
}

window.updateOrderStatus = async function(id, status) {
  if (status === '') return;
  await db.collection('takeaway_orders').doc(id).update({ status: parseInt(status) });
  loadOrdersTable();
};

window.viewOrderDetails = async function(id) {
  const doc = await db.collection('takeaway_orders').doc(id).get();
  const order = doc.data();
  let itemsHtml = '';
  if (order.cart && Array.isArray(order.cart)) {
    itemsHtml = '<table class="table"><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>';
    order.cart.forEach(item => {
      itemsHtml += `<tr><td>${item.item_name}</td><td>${item.item_quantity}</td><td>${item.product_price}</td><td>${(item.item_quantity * item.product_price).toFixed(2)}</td></tr>`;
    });
    itemsHtml += '</tbody></table>';
  }
  const modal = document.getElementById('order-details-modal');
  modal.innerHTML = `
    <div class="card" style="max-width:600px;margin:20px auto;">
      <div class="card-header"><b>Order Details</b> <button class="close" onclick="window.closeOrderDetails()">&times;</button></div>
      <div class="card-body">
        <p><b>Name:</b> ${order.name}</p>
        <p><b>Email:</b> ${order.email}</p>
        <p><b>Mobile:</b> ${order.mobile}</p>
        <p><b>Address:</b> ${order.address}</p>
        <p><b>Pickup Time:</b> ${order.time}</p>
        <p><b>Total:</b> ${order.total}</p>
        <p><b>Status:</b> ${orderStatusLabel(order.status)}</p>
        <h5>Items:</h5>
        ${itemsHtml}
      </div>
    </div>
  `;
  modal.style.display = 'block';
  window.scrollTo({ top: modal.offsetTop, behavior: 'smooth' });
};

window.closeOrderDetails = function() {
  document.getElementById('order-details-modal').style.display = 'none';
};

async function renderReservationManagement() {
  adminContent.innerHTML = `<h4>Reservation Management</h4>
    <table class="table table-bordered" id="reservations-table">
      <thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody id="reservations-table-body"></tbody>
    </table>
    <div id="reservation-details-modal" style="display:none;"></div>`;
  loadReservationsTable();
}

async function loadReservationsTable() {
  const tbody = document.getElementById('reservations-table-body');
  tbody.innerHTML = '';
  const snapshot = await db.collection('reservations').orderBy('date', 'desc').get();
  snapshot.forEach(doc => {
    const res = doc.data();
    res.id = doc.id;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${res.name || ''}</td>
      <td>${res.email || ''}</td>
      <td>${res.mobile || ''}</td>
      <td>${res.date || ''}</td>
      <td>${res.time || ''}</td>
      <td>${reservationStatusLabel(res.status)}</td>
      <td>
        <button class="btn btn-sm btn-info" onclick="window.viewReservationDetails('${res.id}')">View</button>
        <select class="form-control form-control-sm d-inline-block" style="width:auto;" onchange="window.updateReservationStatus('${res.id}', this.value)">
          <option value="">Change Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function reservationStatusLabel(status) {
  if (status === 'confirmed') return '<span class="badge badge-success">Confirmed</span>';
  if (status === 'completed') return '<span class="badge badge-primary">Completed</span>';
  if (status === 'cancelled') return '<span class="badge badge-danger">Cancelled</span>';
  return '<span class="badge badge-warning">Pending</span>';
}

window.updateReservationStatus = async function(id, status) {
  if (!status) return;
  await db.collection('reservations').doc(id).update({ status });
  loadReservationsTable();
};

window.viewReservationDetails = async function(id) {
  const doc = await db.collection('reservations').doc(id).get();
  const res = doc.data();
  const modal = document.getElementById('reservation-details-modal');
  modal.innerHTML = `
    <div class="card" style="max-width:600px;margin:20px auto;">
      <div class="card-header"><b>Reservation Details</b> <button class="close" onclick="window.closeReservationDetails()">&times;</button></div>
      <div class="card-body">
        <p><b>Name:</b> ${res.name || ''}</p>
        <p><b>Email:</b> ${res.email || ''}</p>
        <p><b>Mobile:</b> ${res.mobile || ''}</p>
        <p><b>Date:</b> ${res.date || ''}</p>
        <p><b>Time:</b> ${res.time || ''}</p>
        <p><b>Guests:</b> ${res.guests || ''}</p>
        <p><b>Table:</b> ${res.table || ''}</p>
        <p><b>Status:</b> ${reservationStatusLabel(res.status)}</p>
        <p><b>Notes:</b> ${res.notes || ''}</p>
      </div>
    </div>
  `;
  modal.style.display = 'block';
  window.scrollTo({ top: modal.offsetTop, behavior: 'smooth' });
};

window.closeReservationDetails = function() {
  document.getElementById('reservation-details-modal').style.display = 'none';
};

async function renderFeedbackManagement() {
  adminContent.innerHTML = `<h4>Feedback Management</h4>
    <table class="table table-bordered" id="feedback-table">
      <thead><tr><th>User</th><th>Rating</th><th>Comment</th><th>Date</th><th>Actions</th></tr></thead>
      <tbody id="feedback-table-body"></tbody>
    </table>
    <div id="feedback-details-modal" style="display:none;"></div>`;
  loadFeedbackTable();
}

async function loadFeedbackTable() {
  const tbody = document.getElementById('feedback-table-body');
  tbody.innerHTML = '';
  const snapshot = await db.collection('feedback').orderBy('createdAt', 'desc').get();
  snapshot.forEach(doc => {
    const fb = doc.data();
    fb.id = doc.id;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${fb.user || ''}</td>
      <td>${fb.rating || ''}</td>
      <td>${(fb.comment || '').substring(0, 40)}${(fb.comment && fb.comment.length > 40 ? '...' : '')}</td>
      <td>${fb.createdAt && fb.createdAt.toDate ? fb.createdAt.toDate().toLocaleString() : ''}</td>
      <td>
        <button class="btn btn-sm btn-info" onclick="window.viewFeedbackDetails('${fb.id}')">View</button>
        <button class="btn btn-sm btn-danger" onclick="window.deleteFeedback('${fb.id}')">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.viewFeedbackDetails = async function(id) {
  const doc = await db.collection('feedback').doc(id).get();
  const fb = doc.data();
  const modal = document.getElementById('feedback-details-modal');
  modal.innerHTML = `
    <div class="card" style="max-width:600px;margin:20px auto;">
      <div class="card-header"><b>Feedback Details</b> <button class="close" onclick="window.closeFeedbackDetails()">&times;</button></div>
      <div class="card-body">
        <p><b>User:</b> ${fb.user || ''}</p>
        <p><b>Rating:</b> ${fb.rating || ''}</p>
        <p><b>Comment:</b> ${fb.comment || ''}</p>
        <p><b>Date:</b> ${fb.createdAt && fb.createdAt.toDate ? fb.createdAt.toDate().toLocaleString() : ''}</p>
      </div>
    </div>
  `;
  modal.style.display = 'block';
  window.scrollTo({ top: modal.offsetTop, behavior: 'smooth' });
};

window.closeFeedbackDetails = function() {
  document.getElementById('feedback-details-modal').style.display = 'none';
};

window.deleteFeedback = async function(id) {
  if (confirm('Delete this feedback?')) {
    await db.collection('feedback').doc(id).delete();
    loadFeedbackTable();
  }
}; 