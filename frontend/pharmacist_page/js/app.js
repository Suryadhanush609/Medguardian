/* MedGuardian Main Application */

const app = {
  currentPage: 'index',
  pages: ['index', 'inventory', 'orders', 'dispatch', 'reports', 'settings', 'history'],
  // Initialize the application
  init: () => {
    console.log('MedGuardian Pharmacist Portal initializing...');

    // Auth Check
    const user = storage.get('currentUser');
    if (!user) {
      window.location.href = 'login.html';
      return;
    }

    // Ensure form.validate and getValues are available if they aren't natively
    if (!HTMLFormElement.prototype.getValues) {
      HTMLFormElement.prototype.getValues = function () {
        const formData = new FormData(this);
        const values = {};
        for (let [key, value] of formData.entries()) {
          values[key] = value;
        }
        return values;
      }
    }
    if (!HTMLFormElement.prototype.validate) {
      HTMLFormElement.prototype.validate = function () {
        const required = this.querySelectorAll('[required]');
        const errors = {};
        required.forEach(field => {
          if (!field.value) {
            errors[field.name] = 'This field is required';
          }
        });
        return Object.keys(errors).length > 0 ? errors : null;
      }
    }
    if (!HTMLFormElement.prototype.showErrors) {
      HTMLFormElement.prototype.showErrors = function (form, errors) {
        // simple alert for now if UI helpers missing
        const msg = Object.entries(errors).map(([k, v]) => `${k}: ${v}`).join('\n');
        notification.error(msg, 'Validation Error');
      }
    }

    app.setupNavigation();
    app.setupEventListeners();
    app.updateHeaderProfile(); // Verify header on load
    app.loadCurrentPage();
    console.log('Application ready');
  },

  // Update header profile
  updateHeaderProfile: (profileData = null) => {
    const profile = profileData || storage.get('userProfile');
    if (profile) {
      const avatarEl = dom.query('.user-menu .avatar');
      const nameEl = dom.query('.user-menu .user-name');

      if (avatarEl && profile.name) {
        avatarEl.textContent = profile.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
      }
      if (nameEl && profile.name) {
        nameEl.textContent = profile.name;
      }
    }
  },

  // Logout
  logout: async () => {
    try {
      await api.logout();
      storage.remove('currentUser');
      window.location.href = 'login.html';
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout anyway
      storage.remove('currentUser');
      window.location.href = 'login.html';
    }
  },

  // Setup navigation
  setupNavigation: () => {
    const hamburger = dom.query('.hamburger');
    const navMenu = dom.query('.nav-menu');

    if (hamburger) {
      dom.on(hamburger, 'click', () => {
        dom.toggleClass(hamburger, 'active');
        dom.toggleClass(navMenu, 'active');
      });
    }

    // Nav item clicks
    const navItems = dom.queryAll('.nav-item');
    navItems.forEach(item => {
      dom.on(item, 'click', (e) => {
        const page = dom.getAttr(item, 'data-page');
        if (page) {
          e.preventDefault();
          app.navigateTo(page);

          // Close mobile menu
          if (hamburger && dom.hasClass(hamburger, 'active')) {
            dom.removeClass(hamburger, 'active');
            dom.removeClass(navMenu, 'active');
          }
        }
      });
    });

    // User menu
    const userMenu = dom.query('.user-menu');
    const dropdownContent = dom.query('.dropdown-content');
    if (userMenu && dropdownContent) {
      dom.on(userMenu, 'click', () => {
        dom.toggleClass(dropdownContent, 'active');
      });

      // Close on outside click
      document.addEventListener('click', (e) => {
        if (!userMenu.contains(e.target)) {
          dom.removeClass(dropdownContent, 'active');
        }
      });
    }
  },

  // Setup event listeners
  setupEventListeners: () => {
    // Notification bell
    const notificationBell = dom.query('.icon-button');
    if (notificationBell) {
      dom.on(notificationBell, 'click', () => {
        app.showNotifications();
      });
    }

    // Logout
    const logoutBtn = dom.query('[data-action="logout"]');
    if (logoutBtn) {
      dom.on(logoutBtn, 'click', async (e) => {
        e.preventDefault();
        modal.confirm('Are you sure you want to logout?', () => {
          app.logout();
        });
      });
    }
  },

  // Navigate to a page
  navigateTo: (page) => {
    if (!app.pages.includes(page)) {
      console.warn('Page not found:', page);
      return;
    }

    app.currentPage = page;

    // Update active nav item
    const navItems = dom.queryAll('.nav-item');
    navItems.forEach(item => {
      const itemPage = dom.getAttr(item, 'data-page');
      if (itemPage === page) {
        dom.addClass(item, 'active');
      } else {
        dom.removeClass(item, 'active');
      }
    });

    // Update browser history
    window.history.pushState({ page }, '', `${page}.html`);

    // Load page content
    app.loadPageContent(page);
  },

  // Load page content
  loadPageContent: (page) => {
    const mainContent = dom.query('.main-content');
    if (!mainContent) return;

    // Add fade animation
    dom.addClass(mainContent, 'page-transition');
    mainContent.style.opacity = '0';

    setTimeout(() => {
      app.loadPage(page);
      mainContent.style.opacity = '1';
    }, 150);
  },

  // Load page function
  loadPage: async (page) => {
    try {
      switch (page) {
        case 'index':
          await dashboardPage.load();
          break;
        case 'inventory':
          await inventoryPage.load();
          break;
        case 'orders':
          await ordersPage.load();
          break;
        case 'dispatch':
          await dispatchPage.load();
          break;
        case 'search':
          await searchPage.load();
          break;
        case 'reports':
          await reportsPage.load();
          break;
        case 'settings':
          await settingsPage.load();
          break;
        case 'history':
          await historyPage.load();
          break;
        default:
          await dashboardPage.load();
      }
    } catch (error) {
      console.error('Error loading page:', error);
      notification.error('Failed to load page', 'Error');
    }
  },

  // Load current page from URL or default to dashboard
  loadCurrentPage: () => {
    const path = window.location.pathname;
    let page = 'index';

    if (path.includes('inventory')) page = 'inventory';
    else if (path.includes('orders')) page = 'orders';
    else if (path.includes('dispatch')) page = 'dispatch';
    else if (path.includes('search')) page = 'search';
    else if (path.includes('reports')) page = 'reports';
    else if (path.includes('settings')) page = 'settings';
    else if (path.includes('history')) page = 'history';

    app.navigateTo(page);
  },

  // Show Notifications
  showNotifications: async () => {
    try {
      // Get settings
      const settings = storage.get('userSettings') || { email: true, order: true, stock: true };

      const [orders, inventory] = await Promise.all([
        api.getOrders(),
        api.getInventory()
      ]);

      let notifications = [];

      // 1. Order Updates
      if (settings.order) {
        const orderNotifs = orders
          .slice(0, 10) // Check last 10 orders
          .map(order => {
            let msg = '';
            const time = format.time(order.date);

            switch (order.status) {
              case 'new': msg = `New order #${order.id} received`; break;
              case 'processing': msg = `Order #${order.id} is being processed`; break;
              case 'ready': msg = `Order #${order.id} is ready for pickup`; break;
              case 'shipped': msg = `Driver is on the way for Order #${order.id}`; break;
              case 'delivered': msg = `Driver gave the package for Order #${order.id}`; break;
              default: msg = `Update on Order #${order.id}: ${order.status}`;
            }

            return {
              id: order.id,
              message: msg,
              time: time,
              status: order.status,
              priority: ['new', 'shipped'].includes(order.status) ? 'high' : 'normal',
              type: 'order'
            };
          })
          .filter(n => n.message);

        notifications = [...notifications, ...orderNotifs];
      }

      // 2. Low Stock Alerts
      if (settings.stock) {
        const stockNotifs = inventory
          .filter(item => item.quantity <= item.reorderLevel)
          .map(item => ({
            id: `stock-${item.id}`,
            message: `Low Stock Alert: ${item.name} is below reorder level (${item.quantity} left)`,
            time: 'Just now',
            status: 'warning',
            priority: 'high',
            type: 'stock'
          }));
        notifications = [...notifications, ...stockNotifs];
      }

      // Sort by priority then time (mock logic for time)
      notifications.sort((a, b) => (a.priority === 'high' ? -1 : 1));

      if (notifications.length === 0) {
        notification.info('No new notifications', 'Notifications');
        return;
      }

      const listHtml = notifications.map(n => {
        let icon = '📦';
        let color = '#0369a1'; // blue default
        let bg = '#e0f2fe';

        if (n.type === 'stock') {
          icon = '⚠️';
          color = '#b45309'; // amber
          bg = '#fef3c7';
        } else if (n.status === 'delivered') {
          icon = '✓';
          color = '#166534'; // green
          bg = '#dcfce7';
        }

        return `
        <div class="notification-item ${n.priority === 'high' ? 'priority-high' : ''}" style="padding: 12px; border-bottom: 1px solid #eee; display: flex; align-items: flex-start; gap: 12px;">
           <div class="notification-icon" style="background: ${bg}; color: ${color}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
             ${icon}
           </div>
           <div>
             <div class="notification-text" style="font-weight: 500; font-size: 0.95rem;">${n.message}</div>
             <div class="notification-time" style="font-size: 0.8rem; color: #64748b; margin-top: 4px;">${n.time}</div>
           </div>
        </div>
      `}).join('');

      const content = dom.create('div');
      content.innerHTML = `
        <div class="notifications-list" style="max-height: 400px; overflow-y: auto;">
          ${listHtml}
        </div>
      `;

      // Custom modal for notifications
      modal.create({
        title: 'Notifications 🔔',
        body: content,
        confirmText: 'Mark all as read',
        onConfirm: () => {
          notification.success('All notifications marked as read', 'Success');
        }
      }).open();

    } catch (error) {
      console.error(error);
      notification.error('Failed to load notifications', 'Error');
    }
  }
};

// Page Implementations

/* Inventory Page */
const inventoryPage = {
  viewMode: 'table', // 'table' or 'card'

  load: async () => {
    const mainContent = dom.query('.main-content');
    dom.empty(mainContent);

    const html = `
      <div class="page-header" style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h1 class="page-title">Inventory Management</h1>
          <p class="page-subtitle">Manage medicine stock and reorder levels</p>
        </div>
        <button id="inventory-view-btn" class="button button-secondary" onclick="inventoryPage.toggleView()">Change View</button>
      </div>

      <div class="action-bar">
        <div class="action-bar-left">
          <div class="search-box">
            <input type="text" id="inventory-search" placeholder="Search medicines..." class="form-input">
          </div>
          <select id="inventory-filter" class="form-select" style="width: 180px;">
            <option value="">All Status</option>
            <option value="in-stock">In Stock</option>
            <option value="low-stock">Low Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        </div>
        <button class="button button-primary" onclick="inventoryPage.showAddModal()">+ Add Medicine</button>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="table-responsive">
            <table class="table" id="inventory-table">
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Quantity</th>
                  <th>Reorder Level</th>
                  <th>Stock Level</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody id="inventory-body"></tbody>
            </table>
          </div>
          <div id="inventory-empty" class="empty-state hidden">
            <div class="empty-state-icon">📦</div>
            <h3 class="empty-state-title">No medicines found</h3>
            <p class="empty-state-description">Add your first medicine to get started</p>
          </div>
        </div>
      </div>
    `;

    mainContent.innerHTML = html;
    await inventoryPage.init();
  },

  init: async () => {
    try {
      const medicines = await api.getInventory();
      inventoryPage.renderTable(medicines);
      inventoryPage.setupFilters();
    } catch (error) {
      notification.error('Failed to load inventory', 'Error');
    }
  },

  renderTable: (medicines) => {
    if (inventoryPage.viewMode === 'card') {
      inventoryPage.renderCardView(medicines);
    } else {
      inventoryPage.renderListView(medicines);
    }
  },

  renderListView: (medicines) => {
    const tbody = dom.query('#inventory-body');
    const emptyState = dom.query('#inventory-empty');

    if (!medicines || medicines.length === 0) {
      dom.removeClass(emptyState, 'hidden');
      dom.empty(tbody);
      return;
    }

    dom.addClass(emptyState, 'hidden');
    dom.empty(tbody);

    medicines.forEach(medicine => {
      const row = dom.create('tr');

      const percentage = (medicine.quantity / (medicine.quantity + medicine.reorderLevel)) * 100;

      const statusClass = {
        'in-stock': 'success',
        'low-stock': 'warning',
        'out-of-stock': 'danger'
      }[medicine.status];

      const stockLevelHtml = `
        <div class="stock-level">
          <div class="stock-bar">
            <div class="stock-bar-fill" style="width: ${percentage}%"></div>
          </div>
          <div class="stock-percentage">${Math.round(percentage)}%</div>
        </div>
      `;

      const actionsHtml = `
        <div class="gap-sm flex">
          <button class="button button-secondary button-small" onclick="inventoryPage.showEditModal(${medicine.id})">Edit</button>
          <button class="button button-danger button-small" onclick="inventoryPage.deleteMedicine(${medicine.id})">Delete</button>
        </div>
      `;

      const cells = [
        dom.create('td', { text: medicine.name }),
        dom.create('td', { text: medicine.quantity.toString() }),
        dom.create('td', { text: medicine.reorderLevel.toString() }),
        dom.create('td', { html: stockLevelHtml }),
        dom.create('td', { html: `<span class="badge badge-${statusClass}">${medicine.status}</span>` }),
        dom.create('td', { html: actionsHtml })
      ];

      dom.append(row, cells);
      dom.query('#inventory-body').appendChild(row);
    });
  },

  renderCardView: (medicines) => {
    const grid = dom.query('#inventory-grid');

    if (!grid) return;

    if (!medicines || medicines.length === 0) {
      grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📦</div><h3 class="empty-state-title">No medicines found</h3></div>';
      return;
    }

    dom.empty(grid);

    medicines.forEach(medicine => {
      const card = dom.create('div', { class: 'medicine-card' });

      const percentage = (medicine.quantity / (medicine.quantity + medicine.reorderLevel)) * 100;
      const statusClass = {
        'in-stock': 'success',
        'low-stock': 'warning',
        'out-of-stock': 'danger'
      }[medicine.status];

      card.innerHTML = `
        <div class="medicine-image">💊</div>
        <div class="medicine-header">
          <span class="medicine-category-badge">${medicine.status}</span>
        </div>
        <div class="medicine-content">
          <div class="medicine-name">${medicine.name}</div>
          <div class="medicine-dosage">${medicine.dosage}</div>
          <div style="font-size: 12px; color: #666; margin-top: 8px;">Qty: ${medicine.quantity}</div>
        </div>
        <div class="medicine-footer">
          <span class="medicine-price">${medicine.quantity} units</span>
        </div>
        <div style="padding: 0 12px 12px 12px;">
          <button class="button button-primary button-small" style="width: 100%; margin-bottom: 6px;" onclick="inventoryPage.showEditModal(${medicine.id})">Edit</button>
          <button class="button button-danger button-small" style="width: 100%;" onclick="inventoryPage.deleteMedicine(${medicine.id})">Delete</button>
        </div>
      `;

      grid.appendChild(card);
    });
  },

  setupFilters: () => {
    const searchInput = dom.query('#inventory-search');
    const filterSelect = dom.query('#inventory-filter');

    const filterData = debounce(async () => {
      const search = searchInput.value.toLowerCase();
      const filter = filterSelect.value;

      const allMedicines = await api.getInventory();
      let filtered = allMedicines;

      if (search) {
        filtered = filtered.filter(m => m.name.toLowerCase().includes(search));
      }
      if (filter) {
        filtered = filtered.filter(m => m.status === filter);
      }

      inventoryPage.renderTable(filtered);
    }, 300);

    dom.on(searchInput, 'input', filterData);
    dom.on(filterSelect, 'change', filterData);
  },

  showAddModal: () => {
    const formEl = dom.create('form', { id: 'medicine-form' });
    formEl.innerHTML = `
      <div class="form-group">
        <label class="form-label required">Medicine Name</label>
        <input type="text" name="name" required class="form-input" placeholder="e.g. Paracetamol">
      </div>
      <div class="form-group grid-2">
        <div>
           <label class="form-label required">Category</label>
           <select name="category" required class="form-select">
             <option value="Tablets">Tablets</option>
             <option value="Syrups">Syrups</option>
             <option value="Injections">Injections</option>
             <option value="Medical Devices">Medical Devices</option>
             <option value="First Aid">First Aid</option>
             <option value="PPE">PPE</option>
             <option value="Baby Care">Baby Care</option>
             <option value="Women Care">Women Care</option>
             <option value="Elderly Care">Elderly Care</option>
             <option value="Supplements">Supplements</option>
             <option value="Misc">Misc</option>
           </select>
        </div>
        <div>
          <label class="form-label required">Dosage</label>
          <input type="text" name="dosage" placeholder="e.g., 500mg" class="form-input">
        </div>
      </div>
      <div class="form-group grid-2">
        <div>
          <label class="form-label required">Price (₹)</label>
          <input type="number" name="price" required min="0" step="0.01" class="form-input">
        </div>
        <div>
           <label class="form-label required">Quantity</label>
           <input type="number" name="quantity" required min="0" class="form-input">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label required">Reorder Level</label>
        <input type="number" name="reorderLevel" required min="0" class="form-input">
        <small style="color: #666">Stock status will update automatically based on this level</small>
      </div>
    `;

    const mdl = modal.create({
      title: 'Add New Medicine',
      body: formEl,
      confirmText: 'Add Medicine',
      onConfirm: async () => {
        const errors = form.validate(formEl);
        if (errors) {
          form.showErrors(formEl, errors);
          return;
        }
        try {
          const values = form.getValues(formEl);
          await api.addMedicine(values);
          notification.success('Medicine added successfully', 'Success');
          mdl.close();
          await inventoryPage.init();
        } catch (error) {
          notification.error('Failed to add medicine', 'Error');
        }
      }
    });

    mdl.open();
  },

  showEditModal: async (medicineId) => {
    try {
      const allMedicines = await api.getInventory();
      const medicine = allMedicines.find(m => m.id == medicineId);

      if (!medicine) {
        notification.error('Medicine not found', 'Error');
        return;
      }

      const formEl = dom.create('form', { id: 'edit-medicine-form' });
      formEl.innerHTML = `
        <div class="form-group">
          <label class="form-label required">Medicine Name</label>
          <input type="text" name="name" required class="form-input" value="${medicine.name}">
        </div>
        <div class="form-group grid-2">
          <div>
            <label class="form-label required">Category</label>
            <select name="category" required class="form-select">
               <option value="Tablets" ${medicine.category === 'Tablets' ? 'selected' : ''}>Tablets</option>
               <option value="Syrups" ${medicine.category === 'Syrups' ? 'selected' : ''}>Syrups</option>
               <option value="Injections" ${medicine.category === 'Injections' ? 'selected' : ''}>Injections</option>
               <option value="Medical Devices" ${medicine.category === 'Medical Devices' ? 'selected' : ''}>Medical Devices</option>
               <option value="First Aid" ${medicine.category === 'First Aid' ? 'selected' : ''}>First Aid</option>
               <option value="PPE" ${medicine.category === 'PPE' ? 'selected' : ''}>PPE</option>
               <option value="Baby Care" ${medicine.category === 'Baby Care' ? 'selected' : ''}>Baby Care</option>
               <option value="Women Care" ${medicine.category === 'Women Care' ? 'selected' : ''}>Women Care</option>
               <option value="Elderly Care" ${medicine.category === 'Elderly Care' ? 'selected' : ''}>Elderly Care</option>
               <option value="Supplements" ${medicine.category === 'Supplements' ? 'selected' : ''}>Supplements</option>
               <option value="Misc" ${medicine.category === 'Misc' ? 'selected' : ''}>Misc</option>
            </select>
          </div>
          <div>
             <label class="form-label required">Price (₹)</label>
             <input type="number" name="price" required min="0" step="0.01" class="form-input" value="${medicine.price || 0}">
          </div>
        </div>
        <div class="form-group grid-2">
          <div>
            <label class="form-label required">Quantity</label>
            <input type="number" name="quantity" required min="0" class="form-input" value="${medicine.quantity}">
          </div>
          <div>
            <label class="form-label required">Reorder Level</label>
            <input type="number" name="reorderLevel" required min="0" class="form-input" value="${medicine.reorderLevel}">
          </div>
        </div>
      `;

      const mdl = modal.create({
        title: 'Edit Medicine',
        body: formEl,
        confirmText: 'Update Medicine',
        onConfirm: async () => {
          const errors = form.validate(formEl);
          if (errors) {
            form.showErrors(formEl, errors);
            return;
          }
          try {
            const values = form.getValues(formEl);
            await api.updateMedicine(medicine.id, values);
            notification.success('Medicine updated successfully', 'Success');
            mdl.close();
            await inventoryPage.init();
          } catch (error) {
            console.error(error);
            notification.error('Failed to update medicine', 'Error');
          }
        }
      });

      mdl.open();
    } catch (error) {
      console.error(error);
      notification.error('Failed to load medicine details', 'Error');
    }
  },

  deleteMedicine: (medicineId) => {
    modal.confirm(`Are you sure you want to delete this medicine?`, async () => {
      try {
        await api.deleteMedicine(medicineId);
        notification.success('Medicine deleted successfully', 'Success');
        await inventoryPage.init();
      } catch (error) {
        notification.error('Failed to delete medicine', 'Error');
      }
    });
  },

  toggleView: () => {
    inventoryPage.viewMode = inventoryPage.viewMode === 'table' ? 'card' : 'table';
    storage.set('inventoryViewMode', inventoryPage.viewMode);
    const medicinesHtml = dom.query('.card');
    if (inventoryPage.viewMode === 'card') {
      medicinesHtml.innerHTML = '<div id="inventory-grid" class="content-grid-3"></div>';
    } else {
      medicinesHtml.innerHTML = `
        <div class="card-body">
          <div class="table-responsive">
            <table class="table" id="inventory-table">
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Quantity</th>
                  <th>Reorder Level</th>
                  <th>Stock Level</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody id="inventory-body"></tbody>
            </table>
          </div>
          <div id="inventory-empty" class="empty-state hidden">
            <div class="empty-state-icon">📦</div>
            <h3 class="empty-state-title">No medicines found</h3>
            <p class="empty-state-description">Add your first medicine to get started</p>
          </div>
        </div>
      `;
    }
    inventoryPage.loadCurrentView();
  },

  loadCurrentView: async () => {
    try {
      const medicines = await api.getInventory();
      inventoryPage.renderTable(medicines);
      inventoryPage.setupFilters();
    } catch (error) {
      notification.error('Failed to load inventory', 'Error');
    }
  }
};

/* Orders Page */
const ordersPage = {
  load: async () => {
    const mainContent = dom.query('.main-content');
    dom.empty(mainContent);

    const html = `
      <div class="page-header">
        <h1 class="page-title">Orders</h1>
        <p class="page-subtitle">Manage orders and track fulfillment</p>
      </div>

      <div class="action-bar">
        <div class="action-bar-left">
          <select id="status-filter" class="form-select" style="width: 180px;">
            <option value="">All Status</option>
            <option value="new">New</option>
            <option value="processing">Processing</option>
            <option value="ready">Delivered to Driver</option>
            <option value="shipped">In-Transit</option>
          </select>
        </div>
      </div>

      <div id="orders-container"></div>
    `;

    mainContent.innerHTML = html;
    await ordersPage.init();
  },

  init: async () => {
    try {
      const allOrders = await api.getOrders();
      // Filter out delivered orders (history)
      const activeOrders = allOrders.filter(o => o.status !== 'delivered');

      ordersPage.renderOrders(activeOrders);
      ordersPage.setupFilters();
    } catch (error) {
      notification.error('Failed to load orders', 'Error');
    }
  },

  renderOrders: (orders) => {
    const container = dom.query('#orders-container');
    if (!container) return;
    dom.empty(container);

    if (!orders || orders.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📋</div><h3 class="empty-state-title">No orders found</h3></div>';
      return;
    }

    const statusColors = {
      new: 'info',
      processing: 'warning',
      ready: 'success',
      shipped: 'info',
      delivered: 'success'
    };

    const statusLabels = {
      new: 'New',
      processing: 'Processing',
      ready: 'Delivered to Driver',
      shipped: 'In-Transit',
      delivered: 'Shipped Successfully'
    };

    orders.forEach(order => {
      const card = dom.create('div', { class: 'card mb-lg' });
      const cardBody = dom.create('div', { class: 'card-body' });

      const itemCount = Array.isArray(order.items) ? order.items.length : order.items;

      cardBody.innerHTML = `
        <div class="flex-between mb-md">
          <div>
            <div class="order-id">${order.id}</div>
            <div class="order-details">${order.customer}</div>
          </div>
          <span class="badge badge-${statusColors[order.status] || 'default'}">${statusLabels[order.status] || order.status}</span>
        </div>
        <div class="order-details">Items: ${itemCount} | Date: ${format.date(order.date)}</div>
        <div class="order-total">${format.currency(order.total)}</div>
        <div class="order-actions" style="margin-top: var(--spacing-lg);">
          <button class="button button-primary button-small" onclick="ordersPage.viewDetails('${order.id}')">View Details</button>
          <button class="button button-secondary button-small" onclick="ordersPage.updateStatus('${order.id}')">Update Status</button>
        </div>
      `;

      card.appendChild(cardBody);
      container.appendChild(card);
    });
  },

  setupFilters: () => {
    const filterSelect = dom.query('#status-filter');
    if (!filterSelect) return;

    dom.on(filterSelect, 'change', debounce(async () => {
      const status = filterSelect.value;
      const allOrders = await api.getOrders();
      let filtered = allOrders.filter(o => o.status !== 'delivered');

      if (status && status !== 'All Status') {
        filtered = filtered.filter(o => o.status === status);
      }
      ordersPage.renderOrders(filtered);
    }, 300));
  },

  viewDetails: async (orderId) => {
    const orders = await api.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const itemsHtml = (order.items || []).map(item => `
       <tr>
         <td>${item.name}</td>
         <td>${item.quantity}</td>
         <td>${format.currency(item.price)}</td>
         <td>${format.currency(item.quantity * item.price)}</td>
       </tr>
    `).join('');

    const content = dom.create('div');
    content.innerHTML = `
       <div class="mb-md">
         <strong>Customer:</strong> ${order.customer}<br>
         <strong>Date:</strong> ${format.datetime(order.date)}<br>
         <strong>Total:</strong> ${format.currency(order.total)}
       </div>
       <table class="table">
         <thead>
           <tr>
             <th>Item</th>
             <th>Qty</th>
             <th>Price</th>
             <th>Total</th>
           </tr>
         </thead>
         <tbody>${itemsHtml}</tbody>
       </table>
    `;

    modal.create({
      title: `Order Details - ${order.id}`,
      body: content,
      confirmText: 'Close',
      onConfirm: () => { }
    }).open();
  },

  updateStatus: (orderId) => {
    const formEl = dom.create('form');
    formEl.innerHTML = `
      <div class="form-group">
        <label class="form-label">Update Status</label>
        <select name="status" class="form-select">
          <option value="processing">Processing</option>
          <option value="ready">Delivered to Driver</option>
          <option value="shipped">In-Transit</option>
          <option value="delivered">Shipped Successfully (Delivered)</option>
        </select>
      </div>
    `;

    const mdl = modal.create({
      title: `Update Status - ${orderId}`,
      body: formEl,
      confirmText: 'Update',
      onConfirm: async () => {
        const newStatus = formEl.querySelector('select').value;
        try {
          await api.updateOrderStatus(orderId, newStatus);
          notification.success('Order status updated', 'Success');
          mdl.close();
          await ordersPage.init();
        } catch (e) {
          notification.error('Failed to update status', 'Error');
        }
      }
    });
    mdl.open();
  },
};

/* Dispatch Page */
const dispatchPage = {
  load: async () => {
    const mainContent = dom.query('.main-content');
    dom.empty(mainContent);

    const html = `
      <div class="page-header">
        <h1 class="page-title">Dispatch & Delivery</h1>
        <p class="page-subtitle">Track deliveries and coordination</p>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="table-responsive">
            <table class="table" id="dispatch-table">
              <thead>
                <tr>
                  <th>Delivery ID</th>
                  <th>Order ID</th>
                  <th>Destination</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody id="dispatch-body"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    mainContent.innerHTML = html;
    await dispatchPage.init();
  },

  init: async () => {
    try {
      const deliveries = await api.getDispatch();
      dispatchPage.renderTable(deliveries);
    } catch (error) {
      notification.error('Failed to load dispatch data', 'Error');
    }
  },

  renderTable: (deliveries) => {
    const tbody = dom.query('#dispatch-body');
    dom.empty(tbody);

    const statusColors = {
      new: 'info',
      processing: 'warning',
      ready: 'success',
      shipped: 'info',
      delivered: 'success'
    };

    const statusLabels = {
      new: 'New',
      processing: 'Processing',
      ready: 'Delivered to Driver',
      shipped: 'In-Transit',
      delivered: 'Shipped Successfully'
    };

    deliveries.forEach(delivery => {
      const row = dom.create('tr');
      const cells = [
        dom.create('td', { text: delivery.id }),
        dom.create('td', { text: delivery.orderId }),
        dom.create('td', { text: delivery.destination }),
        dom.create('td', { html: `<span class="badge badge-${statusColors[delivery.status] || 'default'}">${statusLabels[delivery.status] || delivery.status}</span>` }),
        dom.create('td', { text: format.date(delivery.date) }),
        dom.create('td', { html: '<button class="button button-primary button-small">Track</button>' })
      ];

      dom.append(row, cells);
      tbody.appendChild(row);
    });
  }
};

/* Search Page */
const searchPage = {
  viewMode: 'card',
  load: async () => {
    const mainContent = dom.query('.main-content');
    dom.empty(mainContent);

    const html = `
  < div class="page-header" style = "display: flex; justify-content: space-between; align-items: center;" >
        <div>
          <h1 class="page-title">Search & Catalog</h1>
          <p class="page-subtitle">Search for medicines and view details</p>
        </div>
        <div class="flex gap-sm">
          <button class="button button-white" id="search-view-btn" onclick="searchPage.toggleView()">
            <span class="icon">List View</span>
          </button>
        </div>
      </div >

      <div class="action-bar mb-lg">
        <div class="search-box" style="width: 100%; max-width: 600px;">
          <input type="text" id="catalog-search" placeholder="Search by name, brand, or category..." class="form-input">
        </div>
      </div>

      <div id="search-results-container"></div>
`;

    mainContent.innerHTML = html;
    await searchPage.init();
  },

  init: async () => {
    try {
      const medicines = await api.getInventory(); // Reusing inventory API for now
      searchPage.renderResults(medicines);
      searchPage.setupSearch();
    } catch (error) {
      notification.error('Failed to load catalog', 'Error');
    }
  },

  renderResults: (medicines) => {
    const container = dom.query('#search-results-container');
    dom.empty(container);

    if (!medicines || medicines.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🔍</div><h3 class="empty-state-title">No medicines found</h3></div>';
      return;
    }

    if (searchPage.viewMode === 'list') {
      const table = dom.create('table', { class: 'table' });
      table.innerHTML = `
  < thead >
  <tr>
    <th>Name</th>
    <th>Dosage</th>
    <th>Category</th>
    <th>Price</th>
    <th>Stock</th>
    <th>Action</th>
  </tr>
      </thead >
  <tbody></tbody>
`;

      const tbody = table.querySelector('tbody');

      medicines.forEach(med => {
        const row = dom.create('tr');
        row.innerHTML = `
  < td > ${med.name}</td >
      <td>${med.dosage || '-'}</td>
      <td>${med.category || 'General'}</td>
      <td>${format.currency(med.price || 0)}</td>
      <td>${med.quantity}</td>
      <td><button class="button button-primary button-small">Details</button></td>
`;
        tbody.appendChild(row);
      });

      container.appendChild(table);
    } else {
      const grid = dom.create('div', { class: 'content-grid-3' });

      medicines.forEach(med => {
        const card = dom.create('div', { class: 'medicine-card' });
        card.innerHTML = `
  < div class="medicine-image" >💊</div >
      <div class="medicine-header">
        <span class="medicine-category-badge">${med.category || 'Medicine'}</span>
      </div>
      <div class="medicine-content">
        <div class="medicine-name">${med.name}</div>
        <div class="medicine-dosage">${med.dosage || ''}</div>
        <div class="medicine-price">${format.currency(med.price || 0)}</div>
      </div>
      <div style="padding: 12px;">
        <button class="button button-primary button-small" style="width: 100%;">View Details</button>
      </div>
`;
        grid.appendChild(card);
      });

      container.appendChild(grid);
    }
  },

  setupSearch: () => {
    const searchInput = dom.query('#catalog-search');
    dom.on(searchInput, 'input', debounce(async () => {
      const query = searchInput.value.toLowerCase();
      const allMedicines = await api.getInventory();
      const filtered = allMedicines.filter(m =>
        m.name.toLowerCase().includes(query) ||
        (m.category && m.category.toLowerCase().includes(query))
      );
      searchPage.renderResults(filtered);
    }, 300));
  },

  toggleView: () => {
    searchPage.viewMode = searchPage.viewMode === 'card' ? 'list' : 'card';
    searchPage.renderResults([]); // Will be repopulated by reload or just re-render
    searchPage.init();
  }
};

/* Reports Page */
const reportsPage = {
  load: async () => {
    const mainContent = dom.query('.main-content');
    dom.empty(mainContent);

    const html = `
    <div class="page-header">
        <h1 class="page-title">Reports & Analytics</h1>
        <p class="page-subtitle">Performance metrics and insights</p>
    </div>

  <div class="action-bar mb-lg">
    <div class="date-range-picker">
      <input type="date" id="date-from" class="date-input">
        <span class="date-range-separator">to</span>
        <input type="date" id="date-to" class="date-input">
          <button class="button button-primary" onclick="reportsPage.generateReport()">Generate Report</button>
          <button class="button button-secondary" onclick="window.print()">Export PDF</button>
        </div>
    </div>

    <div class="grid-4 mb-lg">
      <div class="card">
        <div class="card-body text-center">
          <div class="stat-value" id="report-total-orders">-</div>
          <div class="stat-label">Total Orders</div>
        </div>
      </div>
      <div class="card">
        <div class="card-body text-center">
          <div class="stat-value" id="report-total-revenue">-</div>
          <div class="stat-label">Total Revenue</div>
        </div>
      </div>
      <div class="card">
        <div class="card-body text-center">
          <div class="stat-value" id="report-avg-value">-</div>
          <div class="stat-label">Avg Order Value</div>
        </div>
      </div>
      <div class="card">
        <div class="card-body text-center">
          <div class="stat-value" id="report-success-rate">-</div>
          <div class="stat-label">Success Rate</div>
        </div>
      </div>
    </div>

    <div class="card mb-lg">
      <div class="card-body">
        <h3 class="chart-title">Orders & Revenue Trend</h3>
        <div class="chart-placeholder">Chart visualization would load here</div>
      </div>
    </div>
    `;

    mainContent.innerHTML = html;
    await reportsPage.init();
  },

  init: async () => {
    try {
      const today = new Date();
      const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

      const dateFrom = dom.query('#date-from');
      const dateTo = dom.query('#date-to');

      if (dateFrom) dateFrom.value = lastWeek.toISOString().split('T')[0];
      if (dateTo) dateTo.value = today.toISOString().split('T')[0];

      // Calculate Stats
      const orders = await api.getOrders();

      const totalOrders = orders.length;
      const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      const deliveredCount = orders.filter(o => o.status === 'delivered').length; // Matches 'Shipped Successfully'

      // Rule: For every successful delivery, success rate increases by 0.5%
      // Base: 94.5%
      let successRate = 94.5 + (deliveredCount * 0.5);
      if (successRate > 100) successRate = 100;

      // Update UI
      const els = {
        totalOrders: dom.query('#report-total-orders'),
        totalRevenue: dom.query('#report-total-revenue'),
        avgValue: dom.query('#report-avg-value'),
        successRate: dom.query('#report-success-rate')
      };

      if (els.totalOrders) els.totalOrders.textContent = totalOrders;
      if (els.totalRevenue) els.totalRevenue.textContent = format.currency(totalRevenue);
      if (els.avgValue) els.avgValue.textContent = format.currency(avgOrderValue);
      if (els.successRate) els.successRate.textContent = successRate.toFixed(1) + '%';

    } catch (error) {
      console.error(error);
      notification.error('Failed to load reports', 'Error');
    }
  },

  generateReport: () => {
    notification.success('Report generated successfully', 'Success', 2000);
  }
};

/* History Page */
const historyPage = {
  selectedOrderId: null,
  orders: [],

  load: async () => {
    const mainContent = dom.query('.main-content');
    dom.empty(mainContent);

    // Using inline styles to ensure "don't touch anything else" compliance while achieving the layout
    const html = `
    <style>
      .history-layout {
        display: grid;
        grid-template-columns: 1.8fr 1.2fr;
        gap: var(--spacing-lg);
        height: calc(100vh - 140px);
        overflow: hidden;
      }
      .history-list-panel {
        background: var(--bg-card);
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-sm);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .history-details-panel {
        background: var(--bg-card);
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-sm);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border: 1px solid var(--border-color);
      }
      .history-list-content {
        overflow-y: auto;
        flex: 1;
      }
      .history-details-content {
        padding: var(--spacing-lg);
        overflow-y: auto;
        flex: 1;
      }
      .detail-section {
        margin-bottom: var(--spacing-lg);
        padding-bottom: var(--spacing-md);
        border-bottom: 1px solid var(--border-color);
      }
      .detail-section:last-child {
        border-bottom: none;
      }
      .detail-title {
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: var(--spacing-sm);
        font-size: 1.1em;
      }
      .detail-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
        font-size: 0.95em;
      }
      .detail-label {
        color: var(--text-secondary);
      }
      .detail-value {
        color: var(--text-primary);
        font-weight: 500;
        text-align: right;
      }
      .driver-card {
        background: var(--bg-background);
        padding: var(--spacing-md);
        border-radius: var(--radius-sm);
        margin-top: var(--spacing-sm);
      }
       /* Scrollbar styling for these specific panels */
      .history-list-content::-webkit-scrollbar, .history-details-content::-webkit-scrollbar {
        width: 6px;
      }
      .history-list-content::-webkit-scrollbar-thumb, .history-details-content::-webkit-scrollbar-thumb {
        background-color: #cbd5e1;
        border-radius: 4px;
      }

      /* Print Styling */
      @media print {
        body * {
          visibility: hidden;
        }
        .history-details-panel, .history-details-panel * {
          visibility: visible;
        }
        .history-details-panel {
          position: fixed;
          left: 0;
          top: 0;
          width: 100%;
          height: 100%;
          border: none;
          z-index: 9999;
          background: white;
        }
        .page-header, .history-list-panel, .nav-menu, .header, button {
          display: none !important;
        }
        .history-layout {
          display: block;
          height: auto;
        }
      }
    </style>

    <div class="page-header">
      <h1 class="page-title">Order History</h1>
      <p class="page-subtitle">View details of completed orders</p>
    </div>

    <div class="history-layout">
      <!-- Left Column: List -->
      <div class="history-list-panel">
        <div class="table-responsive" style="margin: 0;">
          <table class="table" id="history-table" style="margin-bottom: 0;">
            <thead style="position: sticky; top: 0; background: var(--bg-card); z-index: 1;">
              <tr>
                <th>Order ID</th>
                <th>Status</th>
                <th>Date/Time</th>
                <th>Total Price</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody id="history-body"></tbody>
          </table>
        </div>
      </div>

      <!-- Right Column: Details -->
      <div class="history-details-panel" id="history-details-panel">
        <div class="card-header border-bottom">
          <h3 class="card-title" id="detail-panel-title">Order Details</h3>
        </div>
        <div id="history-details-content" class="history-details-content">
          <div class="empty-state">
            <h3 class="empty-state-title" style="color: var(--text-secondary);">Select "View Details" to see info</h3>
          </div>
        </div>
      </div>
    </div>
    `;

    mainContent.innerHTML = html;
    await historyPage.init();
  },

  init: async () => {
    try {
      const allOrders = await api.getOrders();
      // Filter for delivered/completed orders
      const historyOrders = allOrders.filter(o => o.status === 'delivered');

      // Sort by date descending
      historyPage.orders = historyOrders.sort((a, b) => new Date(b.date) - new Date(a.date));

      historyPage.renderTable(historyPage.orders);
    } catch (error) {
      console.error(error);
      notification.error('Failed to load history', 'Error');
    }
  },

  renderTable: (orders) => {
    const tbody = dom.query('#history-body');
    dom.empty(tbody);

    if (!orders || orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center p-lg">No completed orders found</td></tr>';
      return;
    }

    orders.forEach(order => {
      const row = dom.create('tr');
      row.style.cursor = 'pointer';
      row.onclick = () => historyPage.selectOrder(order.id);
      row.id = `row-${order.id}`;

      row.innerHTML = `
        <td class="font-medium">${order.id}</td>
        <td><span class="badge badge-success">${order.status}</span></td>
        <td>
          <div>${format.date(order.date)}</div>
          <div class="text-muted text-sm">${format.time(order.date)}</div>
        </td>
        <td class="font-medium">${format.currency(order.total)}</td>
        <td>
          <button class="button button-secondary button-small">View Details ></button>
        </td>
      `;
      tbody.appendChild(row);
    });
  },

  selectOrder: (orderId) => {
    historyPage.selectedOrderId = orderId;
    const order = historyPage.orders.find(o => o.id === orderId);

    // Highlight selected row
    const rows = document.querySelectorAll('#history-body tr');
    rows.forEach(r => r.style.backgroundColor = '');
    const selectedRow = document.getElementById(`row-${orderId}`);
    if (selectedRow) selectedRow.style.backgroundColor = 'var(--bg-background)';

    historyPage.renderDetails(order);
  },

  renderDetails: (order) => {
    const container = dom.query('#history-details-content');
    const title = dom.query('#detail-panel-title');

    if (!order) return;

    title.textContent = `Order Details: ${order.id}`;

    dom.empty(container);

    let driver = order.driver;
    if (!driver) {
      driver = {
        name: 'Rajesh Kumar',
        phone: '9876543210'
      };
    }

    const driverSection = `
      <div class="driver-card">
        <div class="detail-row">
          <span class="detail-label">Driver Name:</span>
          <span class="detail-value">${driver.name}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Driver Phone:</span>
          <span class="detail-value">${driver.phone}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Vehicle ID:</span>
          <span class="detail-value">TS09AB1234</span>
        </div>
      </div>`;

    const itemsHtml = (order.items || []).map(item => `
      <div class="detail-row">
        <span>${item.name} x${item.quantity}</span>
        <span class="font-medium">${format.currency(item.price * item.quantity)}</span>
      </div>
    `).join('');

    const html = `
      <div class="detail-section">
        <h4 class="detail-title">A. Customer & Delivery Details</h4>
        <div class="detail-row">
          <span class="detail-label">Ordered Person Name:</span>
          <span class="detail-value">${order.customer}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Phone Number:</span>
          <span class="detail-value">${order.customerPhone || 'N/A'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Delivery Location:</span>
          <span class="detail-value" style="max-width: 60%; text-align: right;">${order.destination}</span>
        </div>
      </div>

      <div class="detail-section">
        <h4 class="detail-title">B. Order & Tracking Information</h4>
        <div class="detail-row">
          <span class="detail-label">Order ID:</span>
          <span class="detail-value">${order.id}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Order Date/Time:</span>
          <span class="detail-value">${format.datetime(order.date)}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Status:</span>
          <span class="detail-value text-success">${order.status.toUpperCase()}</span>
        </div>
      </div>

      <div class="detail-section">
        <h4 class="detail-title">C. Order Items</h4>
        ${itemsHtml}
        <div class="detail-row border-top pt-sm mt-sm">
          <span class="detail-label font-bold">Total Amount:</span>
          <span class="detail-value font-bold text-primary">${format.currency(order.total)}</span>
        </div>
      </div>

      <div class="detail-section">
        <h4 class="detail-title">D. Driver & Shipping Details</h4>
        ${driverSection}
      </div>

      <div style="margin-top: auto; padding-top: var(--spacing-lg);">
        <button class="button button-white" style="width: 100%; border: 1px solid var(--border-color);" onclick="window.print()">
          Print Invoice
        </button>
      </div>
    `;

    container.innerHTML = html;
  }
};

/* Settings Page */
const settingsPage = {
  load: async () => {
    const mainContent = dom.query('.main-content');
    dom.empty(mainContent);

    // Get saved settings
    const settings = storage.get('userSettings') || { email: true, order: true, stock: true };
    const savedProfile = storage.get('userProfile');

    const html = `
      <div class="page-header">
        <h1 class="page-title">Settings</h1>
        <p class="page-subtitle">Manage your profile and preferences</p>
      </div>

      <div class="layout-main-sidebar">
        <div>
          <div class="settings-section">
            <h3 class="settings-section-title">Profile Information</h3>
            <div class="profile-section">
              <div class="profile-avatar" id="profile-avatar">SJ</div>
              <div>
                <h3 id="profile-name">Dr. Sarah Johnson</h3>
                <p id="profile-role">Pharmacy Manager</p>
                <p id="profile-email">sarah.johnson@medguardian.com</p>
              </div>
            </div>
            <button class="button button-secondary" onclick="settingsPage.showEditProfileModal()">Edit Profile</button>
          </div>
        </div>

        <div>
          <div class="settings-section">
            <h3 class="settings-section-title">Notification Preferences</h3>
            <div class="settings-row">
              <div class="settings-label">
                <div class="settings-label-title">Email Notifications</div>
                <div class="settings-label-description">Receive email updates</div>
              </div>
              <div class="settings-control">
                <div class="toggle-switch ${settings.email ? 'active' : ''}" data-type="email" onclick="settingsPage.toggleNotifications(this)"></div>
              </div>
            </div>
            <div class="settings-row">
              <div class="settings-label">
                <div class="settings-label-title">Order Updates</div>
                <div class="settings-label-description">Notifications for order changes</div>
              </div>
              <div class="settings-control">
                <div class="toggle-switch ${settings.order ? 'active' : ''}" data-type="order" onclick="settingsPage.toggleNotifications(this)"></div>
              </div>
            </div>
            <div class="settings-row">
              <div class="settings-label">
                <div class="settings-label-title">Low Stock Alerts</div>
                <div class="settings-label-description">Alerts when stock is low</div>
              </div>
              <div class="settings-control">
                <div class="toggle-switch ${settings.stock ? 'active' : ''}" data-type="stock" onclick="settingsPage.toggleNotifications(this)"></div>
              </div>
            </div>
          </div>

          <div class="settings-section">
            <h3 class="settings-section-title">Danger Zone</h3>
            <button class="button button-danger" onclick="settingsPage.logout()">Logout</button>
          </div>
        </div>
      </div>
    `;

    mainContent.innerHTML = html;
    await settingsPage.init();
  },

  init: async () => {
    try {
      const savedProfile = storage.get('userProfile');
      if (savedProfile) {
        settingsPage.displayProfile(savedProfile);
      } else {
        const profile = await api.getUserProfile();
        settingsPage.displayProfile(profile);
      }
    } catch (error) {
      notification.error('Failed to load settings', 'Error');
    }
  },

  displayProfile: (profile) => {
    const avatar = profile.name.split(' ').map(n => n[0]).join('');
    dom.query('#profile-avatar').textContent = avatar;
    dom.query('#profile-name').textContent = profile.name;
    dom.query('#profile-role').textContent = profile.role;
    dom.query('#profile-email').textContent = profile.email;
  },

  showEditProfileModal: () => {
    const currentName = dom.query('#profile-name').textContent;
    const currentEmail = dom.query('#profile-email').textContent;
    // Try to get phone/location from storage or defaults
    const savedProfile = storage.get('userProfile') || {};
    const currentPhone = savedProfile.phone || '+91 98765 43210';
    const currentLocation = savedProfile.location || 'Hyderabad, India';

    const formEl = dom.create('form');
    // Inline styles for password toggle
    formEl.innerHTML = `
      <style>
        .password-wrapper { position: relative; }
        .password-toggle {
          position: absolute;
          right: 10px;
          top: 38px;
          cursor: pointer;
          font-size: 1.1rem;
          color: #64748b;
          user-select: none;
          z-index: 10;
        }
        .password-toggle:hover { color: #334155; }
      </style>
      <div class="form-group">
        <label class="form-label">Full Name</label>
        <input type="text" name="name" class="form-input" value="${currentName}" placeholder="Enter full name">
      </div>
      <div class="form-group">
        <label class="form-label">Email Address</label>
        <input type="email" name="email" class="form-input" value="${currentEmail}" placeholder="Enter email address">
      </div>
      <div class="form-group">
        <label class="form-label">Phone Number</label>
        <input type="tel" name="phone" class="form-input" value="${currentPhone}" placeholder="10 digit mobile number">
      </div>
      <div class="form-group">
        <label class="form-label">Location</label>
        <input type="text" name="location" class="form-input" value="${currentLocation}" placeholder="City, Country">
      </div>
      
      <div class="detail-section" style="margin-top: 20px; border-top: 1px solid #eee; padding-top: 15px;">
        <h4 style="margin-bottom: 10px; font-size: 0.9em; color: var(--text-secondary);">Change Password (Optional)</h4>
        <div class="form-group password-wrapper">
          <label class="form-label">New Password</label>
          <input type="password" name="newPassword" id="intro-new-password" class="form-input" placeholder="Min 6 chars, A-Z, a-z, 0-9, symbol">
          <span class="password-toggle" onclick="settingsPage.togglePasswordVisibility('intro-new-password', this)">👁️</span>
        </div>
        <div class="form-group password-wrapper">
          <label class="form-label">Confirm Password</label>
          <input type="password" name="confirmPassword" id="intro-confirm-password" class="form-input" placeholder="Confirm new password">
          <span class="password-toggle" onclick="settingsPage.togglePasswordVisibility('intro-confirm-password', this)">👁️</span>
        </div>
      </div>
    `;

    modal.create({
      title: 'Edit Profile',
      body: formEl,
      confirmText: 'Save Changes',
      onConfirm: async () => {
        const values = form.getValues(formEl);

        // Strict Validation
        if (!values.name || values.name.trim().length < 2) {
          notification.error('Valid Name is required', 'Validation Error');
          return;
        }

        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
        if (!emailRegex.test(values.email)) {
          notification.error('Please enter a valid email address', 'Validation Error');
          return;
        }

        const phoneRegex = /^\d{10}$/;
        const cleanPhone = values.phone.replace(/\D/g, '').slice(-10);
        if (!phoneRegex.test(cleanPhone)) {
          notification.error('Please enter a valid 10-digit phone number', 'Validation Error');
          return;
        }

        // Password Validation
        if (values.newPassword) {
          if (values.newPassword.length < 6) {
            notification.error('Password must be at least 6 characters', 'Validation Error');
            return;
          }
          if (values.newPassword !== values.confirmPassword) {
            notification.error('Passwords do not match', 'Validation Error');
            return;
          }

          // Strict Complexity Check
          const hasUpper = /[A-Z]/.test(values.newPassword);
          const hasLower = /[a-z]/.test(values.newPassword);
          const hasNumber = /[0-9]/.test(values.newPassword);
          const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(values.newPassword);

          if (!hasUpper || !hasLower || !hasNumber || !hasSpecial) {
            notification.error('Password must contain Uppercase, Lowercase, Number, and Special Character', 'Weak Password');
            return;
          }
        }

        // Object to save
        const newProfile = {
          name: values.name,
          email: values.email,
          phone: values.phone,
          location: values.location,
          role: dom.query('#profile-role').textContent // Keep existing role
        };

        // Update UI
        dom.query('#profile-name').textContent = newProfile.name;
        dom.query('#profile-email').textContent = newProfile.email;
        const avatar = newProfile.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        dom.query('#profile-avatar').textContent = avatar;

        // Save to Storage
        storage.set('userProfile', newProfile);

        // Update Header
        app.updateHeaderProfile(newProfile);

        let msg = 'Profile updated successfully';
        if (values.newPassword) {
          msg += ' and password changed';
          // In a real app: api.changePassword(values.newPassword);
        }
        notification.success(msg, 'Success');
      }
    }).open();
  },

  togglePasswordVisibility: (inputId, iconElement) => {
    const input = document.getElementById(inputId);
    if (!input) return;

    if (input.type === 'password') {
      input.type = 'text';
      iconElement.textContent = '🔒';
      iconElement.style.opacity = '1';
    } else {
      input.type = 'password';
      iconElement.textContent = '👁️';
      iconElement.style.opacity = '0.7';
    }
  },

  changePassword: () => {
    const formEl = dom.query('#password-form');
    const values = form.getValues(formEl);

    if (values.newPassword !== values.confirmPassword) {
      notification.error('Passwords do not match', 'Error');
      return;
    }

    notification.success('Password changed successfully', 'Success', 2000);
    form.reset(formEl);
  },

  toggleNotifications: (element) => {
    dom.toggleClass(element, 'active');

    const type = element.getAttribute('data-type');
    const isActive = dom.hasClass(element, 'active');

    // Save to storage
    const settings = storage.get('userSettings') || { email: true, order: true, stock: true };
    settings[type] = isActive;
    storage.set('userSettings', settings);

    const status = isActive ? 'enabled' : 'disabled';
    const label = type.charAt(0).toUpperCase() + type.slice(1);
    notification.info(`${label} notifications ${status}`, 'Preferences Updated');
  },

  logout: () => {
    modal.confirm('Are you sure you want to logout?', () => {
      app.logout();
    });
  }
};

// Initialize app on page load
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});

// Handle browser back/forward
window.addEventListener('popstate', (event) => {
  if (event.state && event.state.page) {
    app.navigateTo(event.state.page);
  }
});

console.log('Main app loaded');
