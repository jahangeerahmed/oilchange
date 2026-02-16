// ========================================
// Dashboard Page
// ========================================
window.Pages = window.Pages || {};

Pages.dashboard = {
  title: 'Dashboard',
  icon: '📊',

  render() {
    return `
      <!-- Quick Actions -->
      <div class="quick-actions animate-fade-in-up">
        <div class="quick-action" onclick="navigateToPage('services')">
          <div class="quick-action-icon">🆕</div>
          <span class="quick-action-label">New Service</span>
        </div>
        <div class="quick-action" onclick="navigateToPage('appointments')">
          <div class="quick-action-icon">📅</div>
          <span class="quick-action-label">Book Appointment</span>
        </div>
        <div class="quick-action" onclick="navigateToPage('customers')">
          <div class="quick-action-icon">👤</div>
          <span class="quick-action-label">Add Customer</span>
        </div>
        <div class="quick-action" onclick="navigateToPage('invoices')">
          <div class="quick-action-icon">🧾</div>
          <span class="quick-action-label">Create Invoice</span>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid" id="statsGrid"></div>

      <!-- Charts & Tables Row -->
      <div class="content-grid">
        <div class="panel animate-fade-in-up stagger-1">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon">📊</span> Weekly Services</div>
            <div class="panel-actions"><button class="btn btn-ghost btn-sm">This Week</button></div>
          </div>
          <div class="panel-body">
            <div class="chart-container" id="weeklyChart"></div>
          </div>
        </div>
        <div class="panel animate-fade-in-up stagger-2">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon">📅</span> Upcoming Appointments</div>
            <div class="panel-actions"><button class="btn btn-ghost btn-sm" onclick="navigateToPage('appointments')">View All</button></div>
          </div>
          <div class="panel-body">
            <div class="appointment-list" id="appointmentList"></div>
          </div>
        </div>
      </div>

      <!-- Recent Services Table -->
      <div class="content-grid" style="grid-template-columns: 1fr;">
        <div class="panel animate-fade-in-up stagger-3">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon">🔧</span> Recent Services</div>
            <div class="panel-actions">
              <button class="btn btn-secondary btn-sm">Export</button>
              <button class="btn btn-primary btn-sm" onclick="navigateToPage('services')">+ New Service</button>
            </div>
          </div>
          <div class="panel-body" style="padding: 0; overflow-x: auto;">
            <table class="data-table">
              <thead>
                <tr><th>Service ID</th><th>Customer</th><th>Vehicle</th><th>Service Type</th><th>Status</th><th>Amount</th><th>Time</th></tr>
              </thead>
              <tbody id="servicesBody"></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Bottom Grid: Inventory & Revenue -->
      <div class="content-grid">
        <div class="panel animate-fade-in-up stagger-4">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon">📦</span> Inventory Alerts</div>
            <div class="panel-actions"><button class="btn btn-ghost btn-sm" onclick="navigateToPage('inventory')">Manage</button></div>
          </div>
          <div class="panel-body">
            <div class="inventory-list" id="inventoryList"></div>
          </div>
        </div>
        <div class="panel animate-fade-in-up stagger-5">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon">💰</span> Revenue Overview</div>
            <div class="panel-actions"><button class="btn btn-ghost btn-sm" onclick="navigateToPage('revenue')">6 Months</button></div>
          </div>
          <div class="panel-body">
            <div style="display:flex;align-items:baseline;gap:12px;margin-bottom:8px;">
              <span class="stat-value" style="font-size:28px;" id="monthlyRevenue">$0</span>
              <span class="stat-trend up">↑ 12.5%</span>
            </div>
            <p class="stat-label" style="margin-bottom:16px;">Total revenue this month</p>
            <div class="revenue-chart" id="revenueChart"></div>
            <div style="display:flex;justify-content:space-between;margin-top:8px;">
              <span style="font-size:11px;color:var(--text-muted);">Jul</span>
              <span style="font-size:11px;color:var(--text-muted);">Aug</span>
              <span style="font-size:11px;color:var(--text-muted);">Sep</span>
              <span style="font-size:11px;color:var(--text-muted);">Oct</span>
              <span style="font-size:11px;color:var(--text-muted);">Nov</span>
              <span style="font-size:11px;color:var(--text-primary);font-weight:600;">Dec</span>
            </div>
            <div style="margin-top:24px;display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <div style="width:8px;height:8px;border-radius:50%;background:var(--primary);"></div>
                  <span style="font-size:12px;color:var(--text-secondary);">Synthetic Oil Changes</span>
                </div>
                <span class="font-mono" style="font-size:12px;font-weight:600;color:var(--text-primary);">$18,250</span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <div style="width:8px;height:8px;border-radius:50%;background:var(--info);"></div>
                  <span style="font-size:12px;color:var(--text-secondary);">Conventional Oil Changes</span>
                </div>
                <span class="font-mono" style="font-size:12px;font-weight:600;color:var(--text-primary);">$12,800</span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <div style="width:8px;height:8px;border-radius:50%;background:var(--success);"></div>
                  <span style="font-size:12px;color:var(--text-secondary);">Additional Services</span>
                </div>
                <span class="font-mono" style="font-size:12px;font-weight:600;color:var(--text-primary);">$7,700</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style="text-align:center;padding:20px 0;color:var(--text-muted);font-size:12px;">
        Oil Change Manager v1.0.0 &nbsp;·&nbsp; Built with ❤️ for service excellence
      </div>
    `;
  },

  async init() {
    updateGreeting();
    try {
      const d = await electronAPI.getDashboardData();
      this._data = d;
      this._renderStats(d);
      this._renderWeeklyChart(d);
      this._renderAppointments(d);
      this._renderServicesTable(d);
      this._renderInventory(d);
      this._renderRevenueChart(d);
    } catch (e) { console.error('Dashboard load error:', e); }
  },

  _renderStats(d) {
    const stats = [
      { icon: '🛢️', value: d.todayAppointments, label: "Today's Services", trend: '+18%', dir: 'up' },
      { icon: '✅', value: d.completedToday, label: 'Completed Today', trend: `${d.pendingServices} pending`, dir: 'up' },
      { icon: '👥', value: d.totalCustomers.toLocaleString(), label: 'Total Customers', trend: '+24 this month', dir: 'up' },
      { icon: '⭐', value: d.customerSatisfaction, label: 'Satisfaction Rating', trend: d.avgServiceTime + ' avg', dir: 'up' }
    ];
    document.getElementById('statsGrid').innerHTML = stats.map((s, i) => `
      <div class="stat-card animate-fade-in-up stagger-${i+1}">
        <div class="stat-card-header">
          <div class="stat-icon">${s.icon}</div>
          <div class="stat-trend ${s.dir}">${s.dir==='up'?'↑':'↓'} ${s.trend}</div>
        </div>
        <div class="stat-value">${s.value}</div>
        <div class="stat-label">${s.label}</div>
      </div>
    `).join('');
    document.querySelectorAll('.stat-value').forEach(el => {
      const txt = el.textContent, num = parseFloat(txt.replace(/[^0-9.]/g, ''));
      if (isNaN(num)) return;
      let cur = 0; const inc = num / 30, dec = txt.includes('.');
      const t = setInterval(() => {
        cur += inc;
        if (cur >= num) { el.textContent = txt; clearInterval(t); return; }
        el.textContent = dec ? cur.toFixed(1) : Math.floor(cur).toLocaleString();
      }, 30);
    });
  },

  _renderWeeklyChart(d) {
    const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], data = d.weeklyData, max = Math.max(...data);
    const colors = ['var(--primary)','var(--primary)','var(--success)','var(--success)','var(--info)','var(--info)','var(--primary-light)'];
    document.getElementById('weeklyChart').innerHTML = data.map((v,i) => `
      <div class="chart-bar-group">
        <div class="chart-bar" style="height:${(v/max)*200}px;background:${colors[i]};opacity:${i===data.indexOf(max)?1:0.6};" data-value="${v}"></div>
        <span class="chart-label">${days[i]}</span>
      </div>
    `).join('');
    setTimeout(() => {
      document.querySelectorAll('.chart-bar').forEach((bar,i) => {
        const t = bar.style.height; bar.style.height = '4px';
        setTimeout(() => { bar.style.height = t; }, i * 80);
      });
    }, 200);
  },

  _renderAppointments(d) {
    document.getElementById('appointmentList').innerHTML = d.upcomingAppointments.map(a => `
      <div class="appointment-item">
        <div class="appointment-time">${a.time}</div>
        <div class="appointment-divider"></div>
        <div class="appointment-details">
          <div class="appointment-customer">${a.customer}</div>
          <div class="appointment-vehicle">${a.vehicle}</div>
        </div>
        <div class="appointment-service-tag">${a.service}</div>
      </div>
    `).join('');
  },

  _renderServicesTable(d) {
    const sm = { 'Completed':'success','In Progress':'warning','Pending':'info','Scheduled':'info' };
    document.getElementById('servicesBody').innerHTML = d.recentServices.map(s => `
      <tr>
        <td><span class="service-id">${s.id}</span></td>
        <td><div class="table-customer"><div class="table-avatar">${s.customer.split(' ').map(n=>n[0]).join('')}</div><div><div class="table-name">${s.customer}</div></div></div></td>
        <td>${s.vehicle}</td><td>${s.service}</td>
        <td><span class="badge badge-${sm[s.status]}"><span class="badge-dot"></span>${s.status}</span></td>
        <td><span class="table-amount">$${s.amount.toFixed(2)}</span></td>
        <td>${s.time}</td>
      </tr>
    `).join('');
  },

  _renderInventory(d) {
    document.getElementById('inventoryList').innerHTML = d.inventoryAlerts.map(item => {
      const pct = (item.stock / item.threshold) * 100;
      const c = item.status==='critical'?'var(--danger)':item.status==='low'?'var(--warning)':'var(--success)';
      return `
        <div class="inventory-item">
          <div class="inventory-status-dot ${item.status}"></div>
          <div class="inventory-details">
            <div class="inventory-name">${item.item}</div>
            <div class="inventory-stock">${item.stock} of ${item.threshold} units</div>
          </div>
          <div class="inventory-progress"><div class="inventory-progress-bar" style="width:${Math.min(pct,100)}%;background:${c};"></div></div>
        </div>`;
    }).join('');
  },

  _renderRevenueChart(d) {
    const data = d.monthlyRevenueData, max = Math.max(...data);
    document.getElementById('monthlyRevenue').textContent = `$${d.monthlyRevenue.toLocaleString()}`;
    document.getElementById('revenueChart').innerHTML = data.map((v,i) => `<div class="revenue-bar" style="height:${(v/max)*100}%;" title="$${v.toLocaleString()}"></div>`).join('');
  }
};
