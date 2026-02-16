// ========================================
// Inventory Page
// ========================================
window.Pages = window.Pages || {};

Pages.inventory = {
  title: 'Inventory',
  icon: '',

  _data: [],
  _stats: { totalProducts: 0, inStock: 0, lowStock: 0, critical: 0 },
  _activeCategory: 'all',
  _searchQuery: '',

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left"><h2 class="page-subtitle">Stock Management & Reordering</h2></div>
        <div class="toolbar-right">
          <button class="btn btn-secondary btn-sm">Export Report</button>
          <button class="btn btn-primary btn-sm" onclick="Pages.inventory.openModal()">+ Add Item</button>
        </div>
      </div>

      <!-- Alert Banner -->
      <div id="inventoryAlertBanner"></div>

      <!-- Stats -->
      <div id="inventoryStatsGrid" class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:24px;"></div>

      <!-- Category Filter -->
      <div class="filter-tabs animate-fade-in-up" style="animation-delay:0.1s;">
        <button class="filter-tab active" onclick="Pages.inventory.filterCat('all')">All</button>
        <button class="filter-tab" onclick="Pages.inventory.filterCat('Oil')"> Oils</button>
        <button class="filter-tab" onclick="Pages.inventory.filterCat('Filter')"> Filters</button>
        <button class="filter-tab" onclick="Pages.inventory.filterCat('Parts')"> Parts</button>
        <button class="filter-tab" onclick="Pages.inventory.filterCat('Tools')"> Tools</button>
        <button class="filter-tab" onclick="Pages.inventory.filterCat('Fluids')"> Fluids</button>
      </div>

      <!-- Inventory Table -->
      <div class="panel animate-fade-in-up" style="animation-delay:0.15s;">
        <div class="panel-header">
          <div class="panel-title"><span class="panel-title-icon"></span> Inventory Items</div>
          <div class="panel-actions">
            <div class="header-search" style="width:auto;">
              <span class="header-search-icon"></span>
              <input type="text" placeholder="Search inventory..." style="width:200px;" oninput="Pages.inventory.search(this.value)">
            </div>
          </div>
        </div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr><th>Item</th><th>Category</th><th>Stock Level</th><th>Unit Price</th><th>Value</th><th>Supplier</th><th>Last Restock</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody id="inventoryBody"></tbody>
          </table>
        </div>
      </div>

      <!-- Add Item Modal -->
      <div class="modal-overlay" id="inventoryModal" style="display:none;">
        <div class="modal">
          <div class="modal-header"><h3> Add Inventory Item</h3><button class="modal-close" onclick="Pages.inventory.closeModal()"></button></div>
          <div class="modal-body">
            <div class="form-group"><label class="form-label">Item Name</label><span class="input-icon"></span><input type="text" class="form-input" id="invName" placeholder="Product name"></div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Category</label><span class="input-icon"></span>
                <select class="form-select" id="invCategory"><option>Oil</option><option>Filter</option><option>Parts</option><option>Tools</option><option>Fluids</option></select>
              </div>
              <div class="form-group" style="flex:1;"><label class="form-label">Unit</label><span class="input-icon"></span><input type="text" class="form-input" id="invUnit" placeholder="Quarts, Units, etc."></div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Current Stock</label><span class="input-icon"></span><input type="number" class="form-input" id="invStock" placeholder="0"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Min Stock Level</label><span class="input-icon"></span><input type="number" class="form-input" id="invMinStock" placeholder="10"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Unit Price ($)</label><span class="input-icon"></span><input type="number" class="form-input" id="invPrice" placeholder="0.00" step="0.01"></div>
            </div>
            <div class="form-group"><label class="form-label">Supplier</label><span class="input-icon"></span><input type="text" class="form-input" id="invSupplier" placeholder="Supplier name"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.inventory.closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="Pages.inventory.saveItem()">Add Item</button>
          </div>
        </div>
      </div>
    `;
  },

  async init() {
    await this._loadData();
  },

  async _loadData() {
    try {
      const params = {};
      if (this._activeCategory !== 'all') params.category = this._activeCategory;
      if (this._searchQuery) params.search = this._searchQuery;

      const [invRes, statsRes] = await Promise.all([
        electronAPI.getInventory(params),
        electronAPI.getInventoryStats()
      ]);

      if (invRes.success) {
        this._data = invRes.data || [];
      } else {
        showToast('error', invRes.message || 'Failed to load inventory');
        this._data = [];
      }

      if (statsRes.success) {
        this._stats = statsRes.data || { totalProducts: 0, inStock: 0, lowStock: 0, critical: 0 };
      }
    } catch (err) {
      showToast('error', 'Failed to load inventory');
      this._data = [];
    }

    this._renderStats();
    this._renderAlertBanner();
    this._renderTable();
  },

  _renderStats() {
    const s = this._stats;
    const el = document.getElementById('inventoryStatsGrid');
    if (!el) return;
    el.innerHTML = `
      <div class="stat-card animate-fade-in-up stagger-1">
        <div class="stat-card-header"><div class="stat-icon"></div></div>
        <div class="stat-value">${s.totalProducts}</div><div class="stat-label">Total Products</div>
      </div>
      <div class="stat-card animate-fade-in-up stagger-2">
        <div class="stat-card-header"><div class="stat-icon"></div><div class="stat-trend up">${s.inStock} items</div></div>
        <div class="stat-value">${s.inStock}</div><div class="stat-label">In Stock</div>
      </div>
      <div class="stat-card animate-fade-in-up stagger-3">
        <div class="stat-card-header"><div class="stat-icon"></div></div>
        <div class="stat-value">${s.lowStock}</div><div class="stat-label">Low Stock</div>
      </div>
      <div class="stat-card animate-fade-in-up stagger-4">
        <div class="stat-card-header"><div class="stat-icon"></div></div>
        <div class="stat-value">${s.critical}</div><div class="stat-label">Critical</div>
      </div>
    `;
  },

  _renderAlertBanner() {
    const el = document.getElementById('inventoryAlertBanner');
    if (!el) return;

    const criticalItems = this._data.filter(i => i.status === 'critical');
    if (criticalItems.length === 0) {
      el.innerHTML = '';
      return;
    }

    const names = criticalItems.map(i => i.name).join(', ');
    el.innerHTML = `
      <div class="alert-banner critical animate-fade-in-up" style="animation-delay:0.05s;">
        <div class="alert-banner-icon"></div>
        <div class="alert-banner-content">
          <strong>${criticalItems.length} item${criticalItems.length > 1 ? 's' : ''} critically low</strong>  ${names} need${criticalItems.length === 1 ? 's' : ''} immediate reordering.
        </div>
        <button class="btn btn-sm btn-danger" onclick="Pages.inventory.reorderAllCritical()">Reorder All</button>
      </div>
    `;
  },

  _formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  },

  _renderTable() {
    const statusInfo = { ok: { badge: 'success', label: 'In Stock' }, low: { badge: 'warning', label: 'Low Stock' }, critical: { badge: 'danger', label: 'Critical' } };
    const body = document.getElementById('inventoryBody');
    if (!body) return;

    if (this._data.length === 0) {
      body.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--text-secondary);">No inventory items found</td></tr>';
      return;
    }

    body.innerHTML = this._data.map(item => {
      const s = statusInfo[item.status] || statusInfo.ok;
      const pct = item.maxStock ? Math.min((item.stock / item.maxStock) * 100, 100) : 0;
      const barColor = item.status === 'critical' ? 'var(--danger)' : item.status === 'low' ? 'var(--warning)' : 'var(--success)';
      const price = item.price || 0;
      const id = item._id;
      return `
        <tr data-category="${item.category}">
          <td><div><div class="table-name">${item.name}</div><div class="table-sub">${item.itemId}</div></div></td>
          <td><span class="badge badge-info" style="font-size:10px;">${item.category}</span></td>
          <td>
            <div style="display:flex;align-items:center;gap:10px;min-width:160px;">
              <div class="inventory-progress" style="flex:1;"><div class="inventory-progress-bar" style="width:${pct}%;background:${barColor};"></div></div>
              <span class="font-mono" style="font-size:12px;min-width:60px;">${item.stock}/${item.maxStock}</span>
            </div>
          </td>
          <td><span class="font-mono">$${price.toFixed(2)}</span></td>
          <td><span class="table-amount">$${(item.stock * price).toFixed(2)}</span></td>
          <td style="font-size:12px;">${item.supplier || ''}</td>
          <td style="font-size:12px;">${this._formatDate(item.lastRestock)}</td>
          <td><span class="badge badge-${s.badge}"><span class="badge-dot"></span>${s.label}</span></td>
          <td>
            <div style="display:flex;gap:4px;">
              ${item.status !== 'ok' ? `<button class="btn btn-primary btn-sm" onclick="Pages.inventory.reorderItem('${id}')">Reorder</button>` : `<button class="btn btn-ghost btn-sm" onclick="Pages.inventory.reorderItem('${id}')">Restock</button>`}
              <button class="btn btn-ghost btn-sm">Edit</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  },

  search(q) {
    this._searchQuery = q;
    this._loadData();
  },

  filterCat(cat) {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    this._activeCategory = cat;
    this._loadData();
  },

  async reorderItem(id) {
    try {
      const res = await electronAPI.reorderInventoryItem(id);
      if (res.success) {
        showToast('success', 'Item reordered successfully!');
        await this._loadData();
      } else {
        showToast('error', res.message || 'Failed to reorder item');
      }
    } catch (err) {
      showToast('error', 'Failed to reorder item');
    }
  },

  async reorderAllCritical() {
    const criticalItems = this._data.filter(i => i.status === 'critical');
    if (criticalItems.length === 0) return;

    try {
      for (const item of criticalItems) {
        await electronAPI.reorderInventoryItem(item._id);
      }
      showToast('success', `${criticalItems.length} critical item${criticalItems.length > 1 ? 's' : ''} reordered!`);
      await this._loadData();
    } catch (err) {
      showToast('error', 'Failed to reorder some items');
      await this._loadData();
    }
  },

  async saveItem() {
    const name = document.getElementById('invName')?.value?.trim();
    const category = document.getElementById('invCategory')?.value;
    const unit = document.getElementById('invUnit')?.value?.trim();
    const stock = parseInt(document.getElementById('invStock')?.value) || 0;
    const minStock = parseInt(document.getElementById('invMinStock')?.value) || 0;
    const price = parseFloat(document.getElementById('invPrice')?.value) || 0;
    const supplier = document.getElementById('invSupplier')?.value?.trim();

    if (!name) { showToast('error', 'Item name is required'); return; }
    if (!unit) { showToast('error', 'Unit is required'); return; }

    try {
      const res = await electronAPI.createInventoryItem({ name, category, unit, stock, minStock, price, supplier });
      if (res.success) {
        showToast('success', 'Item added to inventory!');
        this.closeModal();
        await this._loadData();
      } else {
        showToast('error', res.message || 'Failed to add item');
      }
    } catch (err) {
      showToast('error', 'Failed to add item');
    }
  },

  openModal() { document.getElementById('inventoryModal').style.display = 'flex'; },
  closeModal() {
    document.getElementById('inventoryModal').style.display = 'none';
    // Clear form
    ['invName', 'invUnit', 'invStock', 'invMinStock', 'invPrice', 'invSupplier'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    const catEl = document.getElementById('invCategory');
    if (catEl) catEl.selectedIndex = 0;
  }
};
