// takeaway-1.js
const db = firebase.firestore();

// Helpers
function getCidFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('cid');
}

function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function setCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(item, quantity) {
  let cart = getCart();
  const idx = cart.findIndex(i => i.product_id === item.mid);
  if (idx > -1) {
    cart[idx].item_quantity += quantity;
  } else {
    cart.push({
      product_id: item.mid,
      item_name: item.name,
      product_price: item.price,
      item_quantity: quantity
    });
  }
  setCart(cart);
  renderCart();
}

function removeFromCart(mid) {
  let cart = getCart();
  cart = cart.filter(i => i.product_id !== mid);
  setCart(cart);
  renderCart();
}

function updateCartQuantity(mid, quantity) {
  let cart = getCart();
  const idx = cart.findIndex(i => i.product_id === mid);
  if (idx > -1) {
    cart[idx].item_quantity = quantity;
    if (cart[idx].item_quantity < 1) cart[idx].item_quantity = 1;
    setCart(cart);
    renderCart();
  }
}

// Render categories bar
async function renderCategories(selectedCid) {
  const bar = document.getElementById('category-bar');
  bar.innerHTML = '';
  const snapshot = await db.collection('categories').orderBy('name').get();
  snapshot.forEach(doc => {
    const cat = doc.data();
    const cid = doc.id;
    const div = document.createElement('div');
    div.className = 'categItem' + (cid === selectedCid ? ' active' : '');
    div.innerHTML = `<a class="btn btn-lg btn-circle btn-outline-new-white" style="font-size:14px; padding:10px; border-radius:8px;" href="takeaway-1.html?cid=${cid}">${cat.name}</a>`;
    bar.appendChild(div);
  });
}

// Render menu items
async function renderMenuItems(cid) {
  const menuDiv = document.getElementById('items-menu');
  menuDiv.innerHTML = '';
  const snapshot = await db.collection('menu').where('type', '==', cid).where('takeaway_show', '==', 'YES').orderBy('priority').get();
  snapshot.forEach(doc => {
    const item = doc.data();
    item.mid = doc.id;
    const mainDiv = document.createElement('div');
    mainDiv.className = 'mainItem';
    mainDiv.innerHTML = `
      <span class="itemName">${item.name}</span>
      <span class="verticalDevider">|</span>
      <span class="itemPrice">Rs. ${item.price}</span>
      <span class="verticalDevider">|</span>
      <span class="itemsCount">
        <button class="btn btn-success" onclick="changeQty('${item.mid}', 1)"> + </button>
        <span><input type="number" id="item${item.mid}" class="itemMainCount" value="1" min="1" max="10" readonly></span>
        <button class="btn btn-danger" onclick="changeQty('${item.mid}', -1)"> - </button>
      </span>
      <span class="verticalDevider">|</span>
      <button class="itemToCart" onclick="addMenuToCart('${item.mid}')"><i class="fa fa-shopping-cart"></i>Add To Cart</button>
    `;
    menuDiv.appendChild(mainDiv);
    // Store item data for later
    window.menuItems = window.menuItems || {};
    window.menuItems[item.mid] = item;
  });
}

// Quantity change for menu item
window.changeQty = function(mid, delta) {
  const input = document.getElementById('item' + mid);
  let val = parseInt(input.value) + delta;
  if (val < 1) val = 1;
  if (val > 10) val = 10;
  input.value = val;
};

// Add menu item to cart
window.addMenuToCart = function(mid) {
  const item = window.menuItems[mid];
  const qty = parseInt(document.getElementById('item' + mid).value);
  addToCart(item, qty);
};

// Render cart
function renderCart() {
  const cart = getCart();
  const tbody = document.querySelector('#cart-table tbody');
  const tfoot = document.querySelector('#cart-table tfoot');
  tbody.innerHTML = '';
  let total = 0;
  cart.forEach(item => {
    const tr = document.createElement('tr');
    const itemTotal = item.item_quantity * item.product_price;
    total += itemTotal;
    tr.innerHTML = `
      <td>${item.item_name}</td>
      <td><input type="number" min="1" max="10" value="${item.item_quantity}" onchange="window.updateCartQty('${item.product_id}', this.value)"></td>
      <td>&#8377; ${item.product_price}</td>
      <td>&#8377; ${itemTotal.toFixed(2)}</td>
      <td><a href="#" onclick="window.removeCartItem('${item.product_id}');return false;"><span class="text-danger">Remove Item</span></a></td>
    `;
    tbody.appendChild(tr);
  });
  // Totals
  let tax = total * 0.05;
  let grand = total + tax;
  tfoot.innerHTML = `
    <tr><td colspan="2"></td><td><b>Total</b></td><td>&#8377; ${total.toFixed(2)}</td><td></td></tr>
    <tr><td colspan="2"></td><td><b>Total (Inclusive Of Taxes)</b></td><td>&#8377; ${grand.toFixed(2)}</td><td></td></tr>
  `;
}

window.removeCartItem = function(mid) {
  removeFromCart(mid);
};
window.updateCartQty = function(mid, val) {
  updateCartQuantity(mid, parseInt(val));
};

document.getElementById('personal-details-btn').onclick = function() {
  // Save cart to localStorage and go to next page
  window.location.href = 'takeaway-2.html';
};

// On load
(async function() {
  const cid = getCidFromUrl();
  if (!cid) {
    window.location.href = 'takeaway.html';
    return;
  }
  await renderCategories(cid);
  await renderMenuItems(cid);
  renderCart();
})(); 