// takeaway-2.js
const db = firebase.firestore();

function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function clearCart() {
  localStorage.removeItem('cart');
}

function calculateTotal(cart) {
  let total = 0;
  cart.forEach(item => {
    total += item.item_quantity * item.product_price;
  });
  let tax = total * 0.05;
  return (total + tax).toFixed(2);
}

function checkCartAndRedirect() {
  const cart = getCart();
  if (!cart || cart.length === 0) {
    window.location.href = 'takeaway.html';
  }
}

function fillTotal() {
  const cart = getCart();
  document.getElementById('total-bill').value = calculateTotal(cart);
}

document.addEventListener('DOMContentLoaded', function() {
  checkCartAndRedirect();
  fillTotal();

  document.getElementById('orderForm').onsubmit = async function(e) {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('mail').value.trim();
    const mobile = document.getElementById('mobile').value.trim();
    const address = document.getElementById('address').value.trim();
    const time = document.getElementById('time').value;
    const total = document.getElementById('total-bill').value;
    const cart = getCart();

    // Validate time (10:30-15:30 or 19:00-23:00)
    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(time) ||
      !((time >= '10:30' && time <= '15:30') || (time >= '19:00' && time <= '23:00'))
    ) {
      alert('Please select a valid pickup time (10:30-15:30 or 19:00-23:00)');
      return;
    }

    // Save order to Firestore
    try {
      await db.collection('takeaway_orders').add({
        name,
        email,
        mobile,
        address,
        time,
        total,
        cart,
        status: 0,
        createdAt: new Date()
      });
      clearCart();
      document.getElementById('orderForm').style.display = 'none';
      document.getElementById('orderConfirmation').style.display = 'block';
    } catch (err) {
      alert('Error placing order: ' + err.message);
    }
  };
}); 