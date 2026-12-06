// ===== SELLER DASHBOARD =====
// Wires the seller dashboard UI to the API
// Depends on: api.js, nav.js

(function () {
  let products = [];
  let orders = [];

  // Load seller's shop profile
  async function loadShopProfile() {
    if (!window.LFAPI || !LFAPI.available()) return;
    try {
      const res = await LFAPI.shop.get();
      if (res.ok && res.shop) {
        const shop = res.shop;
        document.querySelector('.dash-sidebar__name').textContent = shop.shop_name || shop.name;
        document.querySelector('.dash-sidebar__role').textContent = 'Seller · ' + (shop.municipality_name || 'Laguna');
        document.querySelector('.dash-main__sub').textContent = (shop.shop_name || shop.name) + ' · ' + (shop.municipality_name || 'Laguna');
      }
    } catch (e) {
      console.error('Failed to load shop profile:', e);
    }
  }

  // Load products
  async function loadProducts() {
    if (!window.LFAPI || !LFAPI.available()) {
      // Fallback to mock data if offline
      products = [
        { id: 1, name: 'Hand-Carved Wooden Figure', price: 450, stock: 24, category: 'Woodcarving', municipality_name: 'Paete', is_active: 1 },
        { id: 2, name: 'Carved Paete Cross', price: 280, stock: 3, category: 'Woodcarving', municipality_name: 'Paete', is_active: 1 },
        { id: 3, name: 'Miniature Paete Diorama', price: 1200, stock: 0, category: 'Woodcarving', municipality_name: 'Paete', is_active: 0 }
      ];
      renderProducts();
      return;
    }

    try {
      const res = await LFAPI.products.list();
      if (res.ok && res.products) {
        products = res.products;
        renderProducts();
      }
    } catch (e) {
      console.error('Failed to load products:', e);
    }
  }

  // Render products grid
  function renderProducts() {
    const grid = document.querySelector('.products-grid');
    if (!grid) return;

    grid.innerHTML = products.map(p => {
      const badge = p.stock === 0 ? 'Hidden' : p.stock < 5 ? 'Low Stock' : 'Active';
      const badgeClass = p.stock === 0 ? 'product-card__badge--hidden' : p.stock < 5 ? 'product-card__badge--low' : '';
      return `
        <div class="product-card" data-id="${p.id}">
          <div class="product-card__img-wrap" style="background: linear-gradient(135deg, #c8a87a, #e8d5b0);">
            <div class="product-card__badge ${badgeClass}">${badge}</div>
            <div class="product-card__actions">
              <button class="product-card__action-btn product-card__action-btn--edit" onclick="editProduct(${p.id})">Edit</button>
              <button class="product-card__action-btn product-card__action-btn--delete" onclick="deleteProduct(${p.id})">Delete</button>
            </div>
          </div>
          <div class="product-card__meta">
            <span class="product-card__municipality">${p.category} · Stock: ${p.stock}</span>
            <span class="product-card__name">${p.name}</span>
            <span class="product-card__price">₱ ${Number(p.price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      `;
    }).join('');

    // Update stats
    const activeCount = products.filter(p => p.is_active).length;
    const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'confirmed').length;
    document.querySelector('.stat-card:nth-child(1) .stat-card__num').textContent = activeCount;
    document.querySelector('.stat-card:nth-child(2) .stat-card__num').textContent = pendingOrders;
  }

  // Load orders
  async function loadOrders() {
    if (!window.LFAPI || !LFAPI.available()) {
      // Fallback mock orders
      orders = [
        { id: 'LF-48291', buyer_name: 'Juan dela Cruz', product_name: 'Hand-Carved Wooden Figure', quantity: 1, price: 450, status: 'packed' },
        { id: 'LF-48190', buyer_name: 'Maria Santos', product_name: 'Carved Paete Cross', quantity: 2, price: 560, status: 'pending' }
      ];
      renderOrders();
      return;
    }

    try {
      const res = await LFAPI.orders.list();
      if (res.ok && res.orders) {
        orders = res.orders;
        renderOrders();
      }
    } catch (e) {
      console.error('Failed to load orders:', e);
    }
  }

  // Render orders table
  function renderOrders() {
    const tbody = document.querySelector('.data-table tbody');
    if (!tbody) return;

    tbody.innerHTML = orders.map(o => {
      const statusMap = {
        'pending': 'status-pending',
        'confirmed': 'status-confirmed',
        'packed': 'status-packing',
        'out_for_delivery': 'status-transit',
        'delivered': 'status-delivered',
        'cancelled': 'status-cancelled'
      };
      const statusClass = statusMap[o.status] || '';
      const statusLabel = o.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());

      return `
        <tr>
          <td style="font-weight:600;">#${o.id}</td>
          <td>${o.buyer_name || 'Unknown'}</td>
          <td>${o.product_name || 'Mixed'}</td>
          <td>${o.quantity || 1}</td>
          <td>₱ ${Number(o.price || 0).toLocaleString('en-PH')}</td>
          <td><span class="status-pill ${statusClass}">${statusLabel}</span></td>
          <td>
            <select onchange="updateOrderStatus(this, '${o.id}')" style="padding:5px 8px;border:1px solid #c8d8de;border-radius:3px;font-size:0.78rem;">
              <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Pending</option>
              <option value="confirmed" ${o.status === 'confirmed' ? 'selected' : ''}>Confirm</option>
              <option value="packed" ${o.status === 'packed' ? 'selected' : ''}>Packing</option>
              <option value="out_for_delivery" ${o.status === 'out_for_delivery' ? 'selected' : ''}>Handed to Rider</option>
            </select>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Update order status
  async function updateOrderStatus(select, orderId) {
    const newStatus = select.value;
    if (!window.LFAPI || !LFAPI.available()) {
      alert('Order #' + orderId + ' status updated to: ' + newStatus);
      // Update local mock
      const order = orders.find(o => o.id === orderId);
      if (order) order.status = newStatus;
      renderOrders();
      return;
    }

    try {
      await LFAPI.orders.updateStatus(orderId, newStatus);
      alert('Order #' + orderId + ' status updated to: ' + newStatus);
      // Reload orders
      await loadOrders();
      renderProducts(); // Update stats
    } catch (e) {
      alert('Failed to update order: ' + (e.data?.error || e.message));
      select.value = orders.find(o => o.id === orderId)?.status || 'pending';
    }
  }

  // Submit new product
  async function submitProduct() {
    const form = document.getElementById('addModal');
    const name = form.querySelector('input[type="text"]').value.trim();
    const price = parseFloat(form.querySelector('input[type="number"]:nth-of-type(1)').value) || 0;
    const stock = parseInt(form.querySelector('input[type="number"]:nth-of-type(2)').value) || 0;
    const category = form.querySelector('select:nth-of-type(1)').value;
    const municipality = form.querySelector('select:nth-of-type(2)').value;
    const description = form.querySelector('textarea').value.trim();

    if (!name || price <= 0 || stock < 0) {
      alert('Please fill in all required fields');
      return;
    }

    // Resolve municipality name to ID
    let municipality_id = 0;
    if (window.LAGUNA_MUNICIPALITIES) {
      const muni = LAGUNA_MUNICIPALITIES.find(m => m.name === municipality);
      if (muni) municipality_id = muni.id;
    }

    if (!window.LFAPI || !LFAPI.available()) {
      // Mock add
      products.push({
        id: products.length + 1,
        name, price, stock, category,
        municipality_name: municipality,
        is_active: 1
      });
      renderProducts();
      form.classList.remove('show');
      alert('Product added! (mock mode)');
      return;
    }

    try {
      await LFAPI.products.create({
        name, price, stock, category,
        municipality_id, description
      });
      alert('Product added successfully!');
      form.classList.remove('show');
      await loadProducts();
    } catch (e) {
      alert('Failed to add product: ' + (e.data?.error || e.message));
    }
  }

  // Edit product (load into modal)
  function editProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const form = document.getElementById('addModal');
    form.querySelector('input[type="text"]').value = product.name;
    form.querySelector('input[type="number"]:nth-of-type(1)').value = product.price;
    form.querySelector('input[type="number"]:nth-of-type(2)').value = product.stock;
    form.querySelector('select:nth-of-type(1)').value = product.category;
    form.querySelector('textarea').value = product.description || '';

    // Change button to "Update"
    const submitBtn = form.querySelector('.btn-primary');
    submitBtn.textContent = 'Update Product';
    submitBtn.onclick = async () => {
      const name = form.querySelector('input[type="text"]').value.trim();
      const price = parseFloat(form.querySelector('input[type="number"]:nth-of-type(1)').value) || 0;
      const stock = parseInt(form.querySelector('input[type="number"]:nth-of-type(2)').value) || 0;
      const category = form.querySelector('select:nth-of-type(1)').value;
      const description = form.querySelector('textarea').value.trim();

      if (!window.LFAPI || !LFAPI.available()) {
        const idx = products.findIndex(p => p.id === productId);
        if (idx >= 0) {
          products[idx] = { ...products[idx], name, price, stock, category, description };
          renderProducts();
        }
        form.classList.remove('show');
        submitBtn.textContent = 'Add Product';
        submitBtn.onclick = submitProduct;
        alert('Product updated! (mock mode)');
        return;
      }

      try {
        await LFAPI.products.update({
          product_id: productId,
          name, price, stock, category, description
        });
        alert('Product updated successfully!');
        form.classList.remove('show');
        submitBtn.textContent = 'Add Product';
        submitBtn.onclick = submitProduct;
        await loadProducts();
      } catch (e) {
        alert('Failed to update product: ' + (e.data?.error || e.message));
      }
    };

    form.classList.add('show');
  }

  // Delete product
  async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    if (!window.LFAPI || !LFAPI.available()) {
      products = products.filter(p => p.id !== productId);
      renderProducts();
      alert('Product deleted! (mock mode)');
      return;
    }

    try {
      await LFAPI.products.delete(productId);
      alert('Product deleted successfully!');
      await loadProducts();
    } catch (e) {
      alert('Failed to delete product: ' + (e.data?.error || e.message));
    }
  }

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    loadShopProfile();
    loadProducts();
    loadOrders();

    // Modal close on overlay click
    const modal = document.getElementById('addModal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('show');
      });
    }

    // Expose functions globally
    window.updateOrderStatus = updateOrderStatus;
    window.submitProduct = submitProduct;
    window.editProduct = editProduct;
    window.deleteProduct = deleteProduct;
  });
})();
