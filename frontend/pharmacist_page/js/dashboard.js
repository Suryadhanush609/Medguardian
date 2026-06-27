/* Dashboard Logic */

const dashboard = {
  init: async () => {
    try {
      // Load real data
      const [allOrders, inventory] = await Promise.all([
        api.getOrders(),
        api.getInventory()
      ]);

      // --- Calculate Stats ---

      // 1. Inventory Count (Total items in stock)
      const totalInventory = inventory.reduce((sum, item) => sum + parseInt(item.quantity || 0), 0);

      // 2. Total Orders
      const totalOrders = allOrders.length;

      // 3. Total Revenue
      const totalRevenue = allOrders.reduce((sum, order) => sum + parseFloat(order.total || 0), 0);

      // 4. Dispatch Count (Processing + Ready + Shipped)
      const dispatchCount = allOrders.filter(o => ['processing', 'ready', 'shipped'].includes(o.status)).length;

      // Stats Data
      const statsData = [
        {
          icon: '📦',
          value: totalInventory.toLocaleString(),
          label: 'Total Inventory',
          trend: 0 // No history validation available yet
        },
        {
          icon: '📋',
          value: totalOrders.toString(),
          label: 'Total Orders',
          trend: 0
        },
        {
          icon: '⚡',
          value: dispatchCount.toString(),
          label: 'Active Dispatch',
          trend: 0
        },
        {
          icon: '💰',
          value: format.currency(totalRevenue),
          label: 'Total Revenue',
          trend: 0
        }
      ];

      dashboard.renderStats(statsData);

      // --- Recent Activity ---
      // Sort by date desc and take top 5
      const recentOrders = [...allOrders]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5)
        .map(order => {
          // Flatten items for display (just show first item name or count)
          const medicineName = Array.isArray(order.items) && order.items.length > 0
            ? (order.items.length > 1 ? `${order.items[0].name} +${order.items.length - 1} more` : order.items[0].name)
            : 'Multiple Items';

          const quantity = Array.isArray(order.items)
            ? order.items.reduce((q, i) => q + i.quantity, 0)
            : 1;

          return {
            id: order.id,
            medicine: medicineName,
            quantity: quantity,
            status: order.status,
            time: format.datetime(order.date)
          };
        });

      dashboard.renderRecentActivity(recentOrders);

      // --- Quick Stats ---

      // 1. Low Stock Items
      const lowStockCount = inventory.filter(m => m.quantity <= m.reorderLevel).length;

      // 2. Orders This Week (last 7 days)
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const ordersThisWeek = allOrders.filter(o => new Date(o.date) >= oneWeekAgo).length;

      // 3. Delivery Success Rate
      const deliveredCount = allOrders.filter(o => o.status === 'delivered').length;
      const successRate = totalOrders > 0 ? ((deliveredCount / totalOrders) * 100).toFixed(1) : 0;

      const quickStatsData = {
        lowStock: lowStockCount,
        ordersThisWeek: ordersThisWeek,
        deliverySuccess: successRate
      };

      dashboard.renderQuickStats(quickStatsData);

      notification.success('Dashboard updated', 'Success', 1000);
    } catch (error) {
      notification.error('Failed to load dashboard data', 'Error');
      console.error(error);
    }
  },

  renderStats: (stats) => {
    const statsContainer = dom.query('.stats-grid');
    if (!statsContainer) return;

    dom.empty(statsContainer);

    stats.forEach(stat => {
      const statCard = dom.create('div', { class: 'stat-card' });

      const icon = dom.create('span', { class: 'stat-icon', text: stat.icon });
      const value = dom.create('div', { class: 'stat-value', text: stat.value });
      const label = dom.create('div', { class: 'stat-label', text: stat.label });

      // Simplified trend for now since we don't have historical data comparison
      const trend = dom.create('div', {
        class: 'stat-trend positive',
        text: 'Updated just now'
      });

      dom.append(statCard, [icon, value, label, trend]);
      statsContainer.appendChild(statCard);
    });
  },

  renderRecentActivity: (activity) => {
    const tableBody = dom.query('.recent-activity tbody');
    if (!tableBody) return;

    dom.empty(tableBody);

    if (activity.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No recent activity</td></tr>';
      return;
    }

    activity.forEach(item => {
      const row = dom.create('tr');

      const statusColors = {
        delivered: 'success',
        shipped: 'info',
        processing: 'warning',
        new: 'primary',
        ready: 'success'
      };

      const cells = [
        dom.create('td', { text: item.id }),
        dom.create('td', { text: item.medicine }),
        dom.create('td', { text: item.quantity.toString() }),
        dom.create('td', { html: `<span class="badge badge-${statusColors[item.status] || 'default'}">${item.status}</span>` }),
        dom.create('td', { text: item.time })
      ];

      dom.append(row, cells);
      tableBody.appendChild(row);
    });
  },

  renderQuickStats: (stats) => {
    const container = dom.query('.quick-stats');
    if (!container) return;

    dom.empty(container);

    const items = [
      { label: 'Low Stock Items', value: stats.lowStock, icon: '⚠️', color: stats.lowStock > 0 ? 'var(--error-color)' : 'var(--text-primary)' },
      { label: 'Orders This Week', value: stats.ordersThisWeek, icon: '📋' },
      { label: 'Delivery Success', value: stats.deliverySuccess + '%', icon: '✓', color: 'var(--success-color)' }
    ];

    items.forEach(item => {
      const stat = dom.create('div', { class: 'inventory-stat' });
      const icon = dom.create('div', { class: 'inventory-stat-icon', text: item.icon });
      const value = dom.create('div', { class: 'inventory-stat-value', text: item.value.toString() });
      if (item.color) value.style.color = item.color;

      const label = dom.create('div', { class: 'inventory-stat-label', text: item.label });

      dom.append(stat, [icon, value, label]);
      container.appendChild(stat);
    });
  }
};

/* Dashboard Page Handler */

const dashboardPage = {
  load: async () => {
    const mainContent = dom.query('.main-content');
    dom.empty(mainContent);

    const html = `
      <div class="page-header">
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Welcome back to MedGuardian Pharmacy Management Portal</p>
      </div>

      <div class="section">
        <h2 class="section-title">Key Statistics</h2>
        <div class="stats-grid layout-stats"></div>
      </div>

      <div class="layout-two-column">
        <div class="section">
          <h2 class="section-title">Recent Activity</h2>
          <div class="card">
            <div class="card-body">
              <div class="table-responsive">
                <table class="table recent-activity">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Medicine Name</th>
                      <th>Quantity</th>
                      <th>Status</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody></tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title">Quick Stats</h2>
          <div class="quick-stats"></div>
        </div>
      </div>
    `;

    mainContent.innerHTML = html;
    await dashboard.init();
  }
};

console.log('Dashboard loaded');
