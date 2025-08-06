// Fetch and display categories from Firestore using our Firebase API
const categoriesList = document.getElementById('categories-list');

function renderCategory(category, itemCount) {
  const div = document.createElement('div');
  div.className = 'item';
  div.style.borderRadius = '10px';
  div.style.border = '1px solid #b13476';
  div.innerHTML = `
    <div class="cntBx">
      <div class="item-title" style="color : #b13476;">${category.name}</div>
      <div class="description">
        <p>Total Items :  ${itemCount} </p>
      </div>
      <div style="padding-top:15px;">
        <a class="btn btn-lg btn-circle btn-outline-new-white" style="font-size:14px; padding:10px; border-radius:8px;" href="takeaway-1.html?cid=${category.id}">Order Now</a>
      </div>
    </div>
  `;
  categoriesList.appendChild(div);
}

async function loadCategories() {
  try {
    categoriesList.innerHTML = '';
    
    // Use our Firebase API to get categories
    const categoriesResult = await firebaseAPI.getCategories();
    
    if (categoriesResult.success) {
      for (const category of categoriesResult.data) {
        // Count menu items for this category
        const menuResult = await firebaseAPI.getMenu(category.id);
        const itemCount = menuResult.success ? menuResult.data.length : 0;
        renderCategory(category, itemCount);
      }
    } else {
      console.error('Failed to load categories:', categoriesResult.error);
      categoriesList.innerHTML = '<p class="text-center">Failed to load categories. Please try again.</p>';
    }
  } catch (error) {
    console.error('Error loading categories:', error);
    categoriesList.innerHTML = '<p class="text-center">Error loading categories. Please try again.</p>';
  }
}

document.addEventListener('DOMContentLoaded', loadCategories); 