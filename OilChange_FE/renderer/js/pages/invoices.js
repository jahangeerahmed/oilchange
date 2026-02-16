// ========================================
// Invoices Page
// ========================================
window.Pages = window.Pages || {};

Pages.invoices = {
  title: 'Invoices',
  icon: '',

  _data: [],
  _stats: { totalInvoices: 0, collected: 0, pending: 0, overdue: 0 },
  _searchQuery: '',
  _filterStatus: 'all',
  _page: 1,
  _limit: 50,

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left"><h2 class="page-subtitle">Billing & Invoice Management</h2></div>
        <div class="toolbar-right">
          <button class="btn btn-secondary btn-sm">Export All</button>
          <button class="btn btn-primary btn-sm" onclick="Pages.invoices.openModal()">+ Create Invoice</button>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:24px;">
        <div class="stat-card animate-fade-in-up stagger-1">
          <div class="stat-card-header"><div class="stat-icon"></div></div>
          <div class="stat-value" id="statTotalInvoices">0</div><div class="stat-label">Total Invoices</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-2">
          <div class="stat-card-header"><div class="stat-icon"></div><div class="stat-trend up" id="statPaidCount"></div></div>
          <div class="stat-value" id="statCollected">$0</div><div class="stat-label">Collected</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-3">
          <div class="stat-card-header"><div class="stat-icon"></div></div>
          <div class="stat-value" id="statPending">$0</div><div class="stat-label">Pending</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-4">
          <div class="stat-card-header"><div class="stat-icon"></div></div>
          <div class="stat-value" id="statOverdue">$0</div><div class="stat-label">Overdue</div>
        </div>
      </div>

      <!-- Filter Tabs -->
      <div class="filter-tabs animate-fade-in-up" style="animation-delay:0.1s;">
        <button class="filter-tab active" onclick="Pages.invoices.filter('all')">All <span class="filter-count" id="countAll">0</span></button>
        <button class="filter-tab" onclick="Pages.invoices.filter('paid')">Paid <span class="filter-count" id="countPaid">0</span></button>
        <button class="filter-tab" onclick="Pages.invoices.filter('pending')">Pending <span class="filter-count" id="countPending">0</span></button>
        <button class="filter-tab" onclick="Pages.invoices.filter('overdue')">Overdue <span class="filter-count" id="countOverdue">0</span></button>
      </div>

      <!-- Invoices Table -->
      <div class="panel animate-fade-in-up" style="animation-delay:0.15s;">
        <div class="panel-header">
          <div class="panel-title"><span class="panel-title-icon"></span> All Invoices</div>
          <div class="panel-actions">
            <div class="header-search" style="width:auto;"><span class="header-search-icon"></span><input type="text" placeholder="Search invoices..." style="width:200px;" oninput="Pages.invoices.search(this.value)"></div>
          </div>
        </div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="data-table">
            <thead><tr><th>Invoice #</th><th>Date</th><th>Customer</th><th>Vehicle</th><th>Service</th><th>Amount</th><th>Tax</th><th>Total</th><th>Status</th><th>Payment</th><th>Actions</th></tr></thead>
            <tbody id="invoicesBody"></tbody>
          </table>
        </div>
      </div>

      <!-- Invoice Detail / Preview -->
      <div class="modal-overlay" id="invoiceDetailModal" style="display:none;">
        <div class="modal" style="max-width:600px;">
          <div class="modal-header"><h3> Invoice Preview</h3><button class="modal-close" onclick="Pages.invoices.closeDetail()"></button></div>
          <div class="modal-body" id="invoicePreview"></div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.invoices.closeDetail()">Close</button>
            <button class="btn btn-primary" onclick="showToast('info','Printing invoice...')"> Print</button>
          </div>
        </div>
      </div>

      <!-- Create Invoice Modal -->
      <div class="modal-overlay" id="invoiceModal" style="display:none;">
        <div class="modal">
          <div class="modal-header"><h3> Create Invoice</h3><button class="modal-close" onclick="Pages.invoices.closeModal()"></button></div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Customer</label><span class="input-icon"></span><input type="text" class="form-input" id="invCustomer" placeholder="Customer name"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Vehicle</label><span class="input-icon"></span><input type="text" class="form-input" id="invVehicle" placeholder="Vehicle"></div>
            </div>
            <div class="form-group"><label class="form-label">Service</label><span class="input-icon"></span>
              <select class="form-select" id="invService"><option>Full Synthetic Oil Change - $79.99</option><option>Conventional Oil Change - $49.99</option><option>High Mileage Oil Change - $89.99</option><option>European Synthetic - $119.99</option></select>
            </div>
            <div class="form-group"><label class="form-label">Additional Notes</label><textarea class="form-input" id="invNotes" style="padding-left:16px;height:60px;resize:vertical;" placeholder="Special items or notes..."></textarea></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.invoices.closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="Pages.invoices.saveInvoice()">Create Invoice</button>
          </div>
        </div>
      </div>
    `;
  },

  async init() {
    await Promise.all([
      this._loadInvoices(),
      this._loadStats()
    ]);
  },

  async _loadInvoices() {
    try {
      const params = { page: this._page, limit: this._limit };
      if (this._searchQuery) params.search = this._searchQuery;
      if (this._filterStatus !== 'all') params.status = this._filterStatus;

      const res = await electronAPI.getInvoices(params);
      if (res.success) {
        this._data = res.data;
        this._renderTable();
        this._updateFilterCounts();
      } else {
        showToast('error', 'Failed to load invoices');
      }
    } catch (err) {
      console.error('Error loading invoices:', err);
      showToast('error', 'Failed to load invoices');
    }
  },

  async _loadStats() {
    try {
      const res = await electronAPI.getInvoiceStats();
      if (res.success) {
        this._stats = res.data;
        this._renderStats();
      }
    } catch (err) {
      console.error('Error loading invoice stats:', err);
    }
  },

  _renderStats() {
    const s = this._stats;
    const el = (id) => document.getElementById(id);
    if (el('statTotalInvoices')) el('statTotalInvoices').textContent = Number(s.totalInvoices).toLocaleString();
    if (el('statCollected')) el('statCollected').textContent = '$' + Number(s.collected).toLocaleString();
    if (el('statPending')) el('statPending').textContent = '$' + Number(s.pending).toLocaleString();
    if (el('statOverdue')) el('statOverdue').textContent = '$' + Number(s.overdue).toLocaleString();
  },

  _updateFilterCounts() {
    const all = this._data.length;
    const paid = this._data.filter(i => i.status === 'paid').length;
    const pending = this._data.filter(i => i.status === 'pending').length;
    const overdue = this._data.filter(i => i.status === 'overdue').length;
    const el = (id) => document.getElementById(id);
    if (el('countAll')) el('countAll').textContent = all;
    if (el('countPaid')) el('countPaid').textContent = paid;
    if (el('countPending')) el('countPending').textContent = pending;
    if (el('countOverdue')) el('countOverdue').textContent = overdue;
    if (el('statPaidCount')) el('statPaidCount').textContent = paid + ' paid';
  },

  _formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  },

  _renderTable() {
    const sColors = { paid: 'success', pending: 'warning', overdue: 'danger' };
    const sLabels = { paid: 'Paid', pending: 'Pending', overdue: 'Overdue' };
    const body = document.getElementById('invoicesBody');
    if (!body) return;
    body.innerHTML = this._data.map(inv => {
      const id = inv._id || '';
      const invoiceId = inv.invoiceId || '';
      const customer = inv.customerName || '';
      const vehicle = inv.vehicleDesc || '';
      const service = inv.service || '';
      const subtotal = Number(inv.subtotal || 0);
      const tax = Number(inv.tax || 0);
      const total = Number(inv.total || 0);
      const status = inv.status || 'pending';
      const date = this._formatDate(inv.date);
      const payMethod = inv.payMethod || '';
      const initials = customer.split(' ').map(n => n[0]).join('');
      return `
      <tr data-status="${status}">
        <td><span class="service-id" style="cursor:pointer;" onclick="Pages.invoices.viewDetail('${id}')">${invoiceId}</span></td>
        <td>${date}</td>
        <td><div class="table-customer"><div class="table-avatar">${initials}</div><div><div class="table-name">${customer}</div></div></div></td>
        <td style="font-size:12px;">${vehicle}</td>
        <td style="font-size:12px;">${service}</td>
        <td><span class="font-mono">$${subtotal.toFixed(2)}</span></td>
        <td><span class="font-mono" style="color:var(--text-muted);">$${tax.toFixed(2)}</span></td>
        <td><span class="table-amount">$${total.toFixed(2)}</span></td>
        <td><span class="badge badge-${sColors[status]}"><span class="badge-dot"></span>${sLabels[status] || status}</span></td>
        <td style="font-size:12px;">${payMethod}</td>
        <td>
          <div style="display:flex;gap:4px;">
            <button class="btn btn-ghost btn-sm" onclick="Pages.invoices.viewDetail('${id}')">View</button>
            ${status !== 'paid' ? `<button class="btn btn-primary btn-sm" onclick="Pages.invoices.markPaid('${id}')">Pay</button>` : ''}
          </div>
        </td>
      </tr>`;
    }).join('');
  },

  async viewDetail(id) {
    const inv = this._data.find(i => i._id === id);
    if (!inv) return;
    const customer = inv.customerName || '';
    const vehicle = inv.vehicleDesc || '';
    const invoiceId = inv.invoiceId || '';
    const date = this._formatDate(inv.date);
    const subtotal = Number(inv.subtotal || 0);
    const tax = Number(inv.tax || 0);
    const total = Number(inv.total || 0);
    const status = inv.status || 'pending';
    const items = inv.items || [];
    document.getElementById('invoicePreview').innerHTML = `
      <div style="border:1px solid var(--border-subtle);border-radius:var(--radius-md);padding:24px;background:var(--bg-deepest);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;">
          <div><h3 style="font-size:18px;color:var(--primary);margin-bottom:4px;">OilChange Manager</h3><p style="font-size:12px;color:var(--text-muted);">123 Service Lane, Auto City</p></div>
          <div style="text-align:right;"><div style="font-size:18px;font-weight:700;font-family:'JetBrains Mono',monospace;color:var(--text-primary);">${invoiceId}</div><div style="font-size:12px;color:var(--text-muted);">${date}</div></div>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:20px;padding:12px;background:var(--bg-base);border-radius:var(--radius-sm);">
          <div><div style="font-size:11px;color:var(--text-muted);margin-bottom:2px;">BILL TO</div><div style="font-weight:600;">${customer}</div><div style="font-size:12px;color:var(--text-muted);">${vehicle}</div></div>
          <div style="text-align:right;"><span class="badge badge-${status === 'paid' ? 'success' : status === 'overdue' ? 'danger' : 'warning'}"><span class="badge-dot"></span>${status.toUpperCase()}</span></div>
        </div>
        <table style="width:100%;font-size:13px;margin-bottom:16px;">
          <thead><tr style="border-bottom:1px solid var(--border-subtle);"><th style="text-align:left;padding:8px 0;color:var(--text-muted);font-size:11px;">ITEM</th><th style="text-align:right;padding:8px 0;color:var(--text-muted);font-size:11px;">AMOUNT</th></tr></thead>
          <tbody>${items.map(item => `<tr style="border-bottom:1px solid var(--border-subtle);"><td style="padding:8px 0;color:var(--text-secondary);">${item.desc}</td><td style="padding:8px 0;text-align:right;font-family:'JetBrains Mono',monospace;color:var(--text-primary);">$${Number(item.price).toFixed(2)}</td></tr>`).join('')}</tbody>
        </table>
        <div style="border-top:2px solid var(--border-default);padding-top:12px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span style="color:var(--text-muted);font-size:13px;">Subtotal</span><span class="font-mono" style="font-size:13px;">$${subtotal.toFixed(2)}</span></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span style="color:var(--text-muted);font-size:13px;">Tax (8%)</span><span class="font-mono" style="font-size:13px;">$${tax.toFixed(2)}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:700;"><span>Total</span><span class="font-mono" style="color:var(--primary);">$${total.toFixed(2)}</span></div>
        </div>
      </div>
    `;
    document.getElementById('invoiceDetailModal').style.display = 'flex';
  },

  async markPaid(id) {
    try {
      const res = await electronAPI.updateInvoice(id, { status: 'paid' });
      if (res.success) {
        showToast('success', 'Invoice marked as paid!');
        await Promise.all([this._loadInvoices(), this._loadStats()]);
      } else {
        showToast('error', 'Failed to update invoice');
      }
    } catch (err) {
      console.error('Error marking invoice paid:', err);
      showToast('error', 'Failed to update invoice');
    }
  },

  async saveInvoice() {
    const customer = (document.getElementById('invCustomer')?.value || '').trim();
    const vehicle = (document.getElementById('invVehicle')?.value || '').trim();
    const serviceRaw = document.getElementById('invService')?.value || '';
    const notes = (document.getElementById('invNotes')?.value || '').trim();

    if (!customer || !vehicle) {
      showToast('error', 'Customer and vehicle are required');
      return;
    }

    const service = serviceRaw.split(' - ')[0].trim();

    try {
      const res = await electronAPI.createInvoice({ customer, vehicle, service, notes });
      if (res.success) {
        this.closeModal();
        showToast('success', 'Invoice created!');
        await Promise.all([this._loadInvoices(), this._loadStats()]);
      } else {
        showToast('error', 'Failed to create invoice');
      }
    } catch (err) {
      console.error('Error creating invoice:', err);
      showToast('error', 'Failed to create invoice');
    }
  },

  filter(status) {
    this._filterStatus = status;
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    event.target.closest('.filter-tab').classList.add('active');
    if (status === 'all') {
      document.querySelectorAll('#invoicesBody tr').forEach(r => { r.style.display = ''; });
    } else {
      document.querySelectorAll('#invoicesBody tr').forEach(r => {
        r.style.display = r.dataset.status === status ? '' : 'none';
      });
    }
  },

  search(q) {
    this._searchQuery = q;
    q = q.toLowerCase();
    document.querySelectorAll('#invoicesBody tr').forEach(r => {
      r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  },

  openModal() { document.getElementById('invoiceModal').style.display = 'flex'; },
  closeModal() { document.getElementById('invoiceModal').style.display = 'none'; },
  closeDetail() { document.getElementById('invoiceDetailModal').style.display = 'none'; }
};
