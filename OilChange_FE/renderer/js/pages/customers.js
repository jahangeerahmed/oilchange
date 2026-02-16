// ========================================
// Customers Page
// ========================================
window.Pages = window.Pages || {};

Pages.customers = {
  title: 'Customers',
  icon: '\u{1F465}',

  _data: [],
  _stats: { totalCustomers: 0, activeCustomers: 0, loyaltyMembers: 0, avgSpend: 0 },
  _searchQuery: '',
  _filterTier: 'all',
  _page: 1,
  _limit: 50,

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left"><h2 class="page-subtitle">Customer Management</h2></div>
        <div class="toolbar-right">
          <button class="btn btn-secondary btn-sm">Export CSV</button>
          <button class="btn btn-primary btn-sm" onclick="Pages.customers.openModal()">+ Add Customer</button>
        </div>
      </div>

      <!-- Stats Row -->
      <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:24px;" class="animate-fade-in-up">
        <div class="stat-card animate-fade-in-up stagger-1">
          <div class="stat-card-header"><div class="stat-icon">\u{1F465}</div><div class="stat-trend up" id="statTotalTrend"></div></div>
          <div class="stat-value" id="statTotalCustomers">--</div><div class="stat-label">Total Customers</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-2">
          <div class="stat-card-header"><div class="stat-icon">\u{1F7E2}</div><div class="stat-trend up" id="statActiveTrend"></div></div>
          <div class="stat-value" id="statActiveCustomers">--</div><div class="stat-label">Active Customers</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-3">
          <div class="stat-card-header"><div class="stat-icon">\u{1F3C6}</div><div class="stat-trend up" id="statLoyaltyTrend"></div></div>
          <div class="stat-value" id="statLoyaltyMembers">--</div><div class="stat-label">Loyalty Members</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-4">
          <div class="stat-card-header"><div class="stat-icon">\u{1F4B5}</div><div class="stat-trend up" id="statSpendTrend"></div></div>
          <div class="stat-value" id="statAvgSpend">--</div><div class="stat-label">Avg. Spend/Visit</div>
        </div>
      </div>

      <!-- Customer Table -->
      <div class="panel animate-fade-in-up" style="animation-delay:0.1s;">
        <div class="panel-header">
          <div class="panel-title"><span class="panel-title-icon">\u{1F4CB}</span> All Customers</div>
          <div class="panel-actions">
            <div class="header-search" style="width:auto;">
              <span class="header-search-icon">\u{1F50D}</span>
              <input type="text" placeholder="Search customers..." style="width:220px;" oninput="Pages.customers.search(this.value)">
            </div>
            <select class="form-select" style="padding:8px 12px;padding-left:12px;width:auto;font-size:12px;" onchange="Pages.customers.filterTier(this.value)">
              <option value="all">All Tiers</option><option value="Platinum">Platinum</option><option value="Gold">Gold</option><option value="Silver">Silver</option><option value="Bronze">Bronze</option>
            </select>
          </div>
        </div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr><th>Customer</th><th>Contact</th><th>Loyalty Tier</th><th>Vehicles</th><th>Visits</th><th>Total Spent</th><th>Last Visit</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody id="customersBody"></tbody>
          </table>
        </div>
      </div>

      <!-- Add Customer Modal -->
      <div class="modal-overlay" id="customerModal" style="display:none;">
        <div class="modal">
          <div class="modal-header"><h3>\u{1F464} Add Customer</h3><button class="modal-close" onclick="Pages.customers.closeModal()">\u2715</button></div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Full Name</label><span class="input-icon">\u{1F464}</span><input type="text" id="custName" class="form-input" placeholder="John Smith"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Email</label><span class="input-icon">\u{1F4E7}</span><input type="email" id="custEmail" class="form-input" placeholder="john@example.com"></div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Phone</label><span class="input-icon">\u{1F4F1}</span><input type="text" id="custPhone" class="form-input" placeholder="(555) 000-0000"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Loyalty Tier</label><span class="input-icon">\u{1F3F7}\u{FE0F}</span>
                <select id="custTier" class="form-select"><option>Bronze</option><option>Silver</option><option>Gold</option><option>Platinum</option></select>
              </div>
            </div>
            <div class="form-group"><label class="form-label">Notes</label><textarea id="custNotes" class="form-input" style="padding-left:16px;height:80px;resize:vertical;" placeholder="Additional information..."></textarea></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.customers.closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="Pages.customers.saveCustomer()">Add Customer</button>
          </div>
        </div>
      </div>

      <!-- View Customer Modal -->
      <div class="modal-overlay" id="customerViewModal" style="display:none;">
        <div class="modal modal-wide">
          <div class="modal-header">
            <h3>\u{1F464} Customer Details</h3>
            <button class="modal-close" onclick="Pages.customers.closeViewModal()">\u2715</button>
          </div>
          <div class="modal-body" id="customerViewBody">
            <div style="text-align:center;padding:40px;color:var(--text-muted);">Loading...</div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.customers.closeViewModal()">Close</button>
            <button class="btn btn-primary" id="viewToEditBtn">Edit Customer</button>
          </div>
        </div>
      </div>

      <!-- Edit Customer Modal -->
      <div class="modal-overlay" id="customerEditModal" style="display:none;">
        <div class="modal">
          <div class="modal-header">
            <h3>\u{270F}\u{FE0F} Edit Customer</h3>
            <button class="modal-close" onclick="Pages.customers.closeEditModal()">\u2715</button>
          </div>
          <div class="modal-body">
            <input type="hidden" id="editCustId">
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Full Name</label><span class="input-icon">\u{1F464}</span><input type="text" id="editCustName" class="form-input" placeholder="John Smith"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Email</label><span class="input-icon">\u{1F4E7}</span><input type="email" id="editCustEmail" class="form-input" placeholder="john@example.com"></div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Phone</label><span class="input-icon">\u{1F4F1}</span><input type="text" id="editCustPhone" class="form-input" placeholder="(555) 000-0000"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Loyalty Tier</label><span class="input-icon">\u{1F3F7}\u{FE0F}</span>
                <select id="editCustTier" class="form-select"><option>Bronze</option><option>Silver</option><option>Gold</option><option>Platinum</option></select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Status</label><span class="input-icon">\u{1F7E2}</span>
                <select id="editCustStatus" class="form-select"><option value="active">Active</option><option value="inactive">Inactive</option></select>
              </div>
            </div>
            <div class="form-group"><label class="form-label">Notes</label><textarea id="editCustNotes" class="form-input" style="padding-left:16px;height:80px;resize:vertical;" placeholder="Additional information..."></textarea></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.customers.closeEditModal()">Cancel</button>
            <button class="btn btn-primary" onclick="Pages.customers.updateCustomer()">Save Changes</button>
          </div>
        </div>
      </div>
    `;
  },

  async init() {
    await Promise.all([
      this._loadCustomers(),
      this._loadStats()
    ]);
  },

  async _loadCustomers() {
    try {
      const params = { page: this._page, limit: this._limit };
      if (this._searchQuery) params.search = this._searchQuery;
      if (this._filterTier !== 'all') params.loyaltyTier = this._filterTier;

      const res = await electronAPI.getCustomers(params);
      if (res.success) {
        this._data = res.data;
        this._renderTable();
      } else {
        showToast('error', 'Failed to load customers');
      }
    } catch (err) {
      console.error('Error loading customers:', err);
      showToast('error', 'Failed to load customers');
    }
  },

  async _loadStats() {
    try {
      const res = await electronAPI.getCustomerStats();
      if (res.success) {
        this._stats = res.data;
        this._renderStats();
      }
    } catch (err) {
      console.error('Error loading customer stats:', err);
    }
  },

  _renderStats() {
    const s = this._stats;
    const el = (id) => document.getElementById(id);
    if (el('statTotalCustomers')) el('statTotalCustomers').textContent = Number(s.totalCustomers).toLocaleString();
    if (el('statActiveCustomers')) el('statActiveCustomers').textContent = Number(s.activeCustomers).toLocaleString();
    if (el('statLoyaltyMembers')) el('statLoyaltyMembers').textContent = Number(s.loyaltyMembers).toLocaleString();
    if (el('statAvgSpend')) el('statAvgSpend').textContent = '$' + Number(s.avgSpend).toLocaleString();
  },

  _renderTable() {
    const tierColors = { Platinum: '#8b5cf6', Gold: 'var(--primary)', Silver: 'var(--text-secondary)', Bronze: '#cd7f32' };
    const body = document.getElementById('customersBody');
    if (!body) return;
    body.innerHTML = this._data.map(c => {
      const totalSpent = Number(c.totalSpent || 0);
      const visits = c.visits || 0;
      const vehicles = c.vehicles || 0;
      const name = c.name || '';
      const initials = name.split(' ').map(n => n[0]).join('');
      const id = c.id || '';
      const joinDate = c.joinDate || '';
      const email = c.email || '';
      const phone = c.phone || '';
      const loyaltyTier = c.loyaltyTier || 'Bronze';
      const lastVisit = c.lastVisit || '';
      const status = c.status || 'active';
      const tierColor = tierColors[loyaltyTier] || tierColors.Bronze;
      return `
      <tr data-tier="${loyaltyTier}">
        <td><div class="table-customer"><div class="table-avatar">${initials}</div><div><div class="table-name">${name}</div><div class="table-sub">${id} \u00B7 Since ${joinDate}</div></div></div></td>
        <td><div style="font-size:13px;">${email}</div><div style="font-size:11px;color:var(--text-muted);">${phone}</div></td>
        <td><span class="badge" style="background:${tierColor}20;color:${tierColor};border:1px solid ${tierColor}30;"><span class="badge-dot" style="background:${tierColor};"></span>${loyaltyTier}</span></td>
        <td>${vehicles}</td>
        <td><span class="font-mono">${visits}</span></td>
        <td><span class="table-amount">$${totalSpent.toLocaleString()}</span></td>
        <td>${lastVisit}</td>
        <td><span class="badge badge-${status === 'active' ? 'success' : 'warning'}"><span class="badge-dot"></span>${status === 'active' ? 'Active' : 'Inactive'}</span></td>
        <td><button class="btn btn-ghost btn-sm" onclick="Pages.customers.viewCustomer('${c._id || c.id}')">View</button><button class="btn btn-ghost btn-sm" onclick="Pages.customers.openEditModal('${c._id || c.id}')">Edit</button></td>
      </tr>`;
    }).join('');
  },

  search(q) {
    q = q.toLowerCase();
    document.querySelectorAll('#customersBody tr').forEach(r => {
      r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  },

  filterTier(tier) {
    document.querySelectorAll('#customersBody tr').forEach(r => {
      r.style.display = (tier === 'all' || r.dataset.tier === tier) ? '' : 'none';
    });
  },

  openModal() { document.getElementById('customerModal').style.display = 'flex'; },
  closeModal() {
    document.getElementById('customerModal').style.display = 'none';
    ['custName', 'custEmail', 'custPhone', 'custNotes'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    const tierEl = document.getElementById('custTier');
    if (tierEl) tierEl.selectedIndex = 0;
  },

  async saveCustomer() {
    const name = (document.getElementById('custName')?.value || '').trim();
    const email = (document.getElementById('custEmail')?.value || '').trim();
    const phone = (document.getElementById('custPhone')?.value || '').trim();
    const loyaltyTier = document.getElementById('custTier')?.value || 'Bronze';
    const notes = (document.getElementById('custNotes')?.value || '').trim();

    if (!name) {
      showToast('error', 'Customer name is required');
      return;
    }

    try {
      const res = await electronAPI.createCustomer({ name, email, phone, loyaltyTier, notes });
      if (res.success) {
        showToast('success', 'Customer added!');
        this.closeModal();
        await Promise.all([this._loadCustomers(), this._loadStats()]);
      } else {
        showToast('error', res.message || 'Failed to create customer');
      }
    } catch (err) {
      console.error('Error creating customer:', err);
      showToast('error', 'Failed to create customer');
    }
  },

  // ─── View Customer ─────────────────────────────────────────────────

  async viewCustomer(id) {
    const modal = document.getElementById('customerViewModal');
    const body = document.getElementById('customerViewBody');
    modal.style.display = 'flex';
    body.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-muted);">Loading...</div>';

    try {
      const res = await electronAPI.getCustomerById(id);
      if (!res.success) { showToast('error', res.message || 'Failed to load customer'); this.closeViewModal(); return; }

      const c = res.data;
      const tierColors = { Platinum: '#8b5cf6', Gold: 'var(--primary)', Silver: 'var(--text-secondary)', Bronze: '#cd7f32' };
      const tierColor = tierColors[c.loyaltyTier] || tierColors.Bronze;
      const initials = (c.name || '').split(' ').map(n => n[0]).join('');
      const joinDate = c.joinDate ? new Date(c.joinDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'N/A';
      const lastVisit = c.lastVisit ? new Date(c.lastVisit).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Never';
      const statusClass = c.status === 'active' ? 'success' : 'warning';
      const statusLabel = c.status === 'active' ? 'Active' : 'Inactive';

      body.innerHTML = `
        <div class="customer-view-header">
          <div class="customer-view-avatar">${initials}</div>
          <div class="customer-view-info">
            <div class="customer-view-name">${c.name}</div>
            <div class="customer-view-id">${c.customerId}</div>
            <div style="display:flex;gap:8px;margin-top:6px;">
              <span class="badge" style="background:${tierColor}20;color:${tierColor};border:1px solid ${tierColor}30;"><span class="badge-dot" style="background:${tierColor};"></span>${c.loyaltyTier}</span>
              <span class="badge badge-${statusClass}"><span class="badge-dot"></span>${statusLabel}</span>
            </div>
          </div>
        </div>
        <div class="customer-view-stats">
          <div class="customer-view-stat"><div class="customer-view-stat-value">${c.visits || 0}</div><div class="customer-view-stat-label">Total Visits</div></div>
          <div class="customer-view-stat"><div class="customer-view-stat-value">$${Number(c.totalSpent || 0).toLocaleString()}</div><div class="customer-view-stat-label">Total Spent</div></div>
          <div class="customer-view-stat"><div class="customer-view-stat-value">${c.vehicles || 0}</div><div class="customer-view-stat-label">Vehicles</div></div>
          <div class="customer-view-stat"><div class="customer-view-stat-value">${c.visits > 0 ? '$' + Math.round(c.totalSpent / c.visits) : '$0'}</div><div class="customer-view-stat-label">Avg/Visit</div></div>
        </div>
        <div class="customer-view-details">
          <div class="customer-view-detail"><span class="customer-view-detail-label">\u{1F4E7} Email</span><span class="customer-view-detail-value">${c.email || 'N/A'}</span></div>
          <div class="customer-view-detail"><span class="customer-view-detail-label">\u{1F4F1} Phone</span><span class="customer-view-detail-value">${c.phone || 'N/A'}</span></div>
          <div class="customer-view-detail"><span class="customer-view-detail-label">\u{1F4C5} Member Since</span><span class="customer-view-detail-value">${joinDate}</span></div>
          <div class="customer-view-detail"><span class="customer-view-detail-label">\u{1F504} Last Visit</span><span class="customer-view-detail-value">${lastVisit}</span></div>
          ${c.notes ? `<div class="customer-view-detail" style="grid-column:1/-1;"><span class="customer-view-detail-label">\u{1F4DD} Notes</span><span class="customer-view-detail-value">${c.notes}</span></div>` : ''}
        </div>
      `;

      // Wire "Edit Customer" button
      const editBtn = document.getElementById('viewToEditBtn');
      if (editBtn) {
        editBtn.onclick = () => { this.closeViewModal(); this.openEditModal(id); };
      }
    } catch (err) {
      console.error('Error fetching customer:', err);
      showToast('error', 'Failed to load customer details');
      this.closeViewModal();
    }
  },

  closeViewModal() {
    document.getElementById('customerViewModal').style.display = 'none';
  },

  // ─── Edit Customer ─────────────────────────────────────────────────

  async openEditModal(id) {
    const modal = document.getElementById('customerEditModal');
    modal.style.display = 'flex';

    try {
      const res = await electronAPI.getCustomerById(id);
      if (!res.success) { showToast('error', res.message || 'Failed to load customer'); this.closeEditModal(); return; }

      const c = res.data;
      document.getElementById('editCustId').value = c._id || c.id || id;
      document.getElementById('editCustName').value = c.name || '';
      document.getElementById('editCustEmail').value = c.email || '';
      document.getElementById('editCustPhone').value = c.phone || '';
      document.getElementById('editCustNotes').value = c.notes || '';

      const tierSelect = document.getElementById('editCustTier');
      if (tierSelect) { tierSelect.value = c.loyaltyTier || 'Bronze'; }

      const statusSelect = document.getElementById('editCustStatus');
      if (statusSelect) { statusSelect.value = c.status || 'active'; }
    } catch (err) {
      console.error('Error loading customer for edit:', err);
      showToast('error', 'Failed to load customer');
      this.closeEditModal();
    }
  },

  closeEditModal() {
    document.getElementById('customerEditModal').style.display = 'none';
    ['editCustName', 'editCustEmail', 'editCustPhone', 'editCustNotes', 'editCustId'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
  },

  async updateCustomer() {
    const id = (document.getElementById('editCustId')?.value || '').trim();
    const name = (document.getElementById('editCustName')?.value || '').trim();
    const email = (document.getElementById('editCustEmail')?.value || '').trim();
    const phone = (document.getElementById('editCustPhone')?.value || '').trim();
    const loyaltyTier = document.getElementById('editCustTier')?.value || 'Bronze';
    const status = document.getElementById('editCustStatus')?.value || 'active';
    const notes = (document.getElementById('editCustNotes')?.value || '').trim();

    if (!name) { showToast('error', 'Customer name is required'); return; }
    if (!id) { showToast('error', 'Customer ID is missing'); return; }

    try {
      const res = await electronAPI.updateCustomer(id, { name, email, phone, loyaltyTier, status, notes });
      if (res.success) {
        showToast('success', 'Customer updated!');
        this.closeEditModal();
        await Promise.all([this._loadCustomers(), this._loadStats()]);
      } else {
        showToast('error', res.message || 'Failed to update customer');
      }
    } catch (err) {
      console.error('Error updating customer:', err);
      showToast('error', 'Failed to update customer');
    }
  }
};