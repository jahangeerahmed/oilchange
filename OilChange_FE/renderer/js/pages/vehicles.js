// ========================================
// Vehicles Page
// ========================================
window.Pages = window.Pages || {};

Pages.vehicles = {
  title: 'Vehicles',
  icon: '',

  _data: [],
  _stats: { totalVehicles: 0, upToDate: 0, dueSoon: 0, overdue: 0 },
  _searchQuery: '',
  _filterStatus: 'all',
  _page: 1,
  _limit: 50,

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left"><h2 class="page-subtitle">Vehicle Registry & Service Tracking</h2></div>
        <div class="toolbar-right">
          <button class="btn btn-secondary btn-sm">Export</button>
          <button class="btn btn-primary btn-sm" onclick="Pages.vehicles.openModal()">+ Add Vehicle</button>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:24px;">
        <div class="stat-card animate-fade-in-up stagger-1">
          <div class="stat-card-header"><div class="stat-icon"></div></div>
          <div class="stat-value" id="statTotalVehicles">--</div><div class="stat-label">Registered Vehicles</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-2">
          <div class="stat-card-header"><div class="stat-icon"></div></div>
          <div class="stat-value" id="statUpToDate">--</div><div class="stat-label">Service Up-to-Date</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-3">
          <div class="stat-card-header"><div class="stat-icon"></div></div>
          <div class="stat-value" id="statDueSoon">--</div><div class="stat-label">Due for Service</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-4">
          <div class="stat-card-header"><div class="stat-icon"></div></div>
          <div class="stat-value" id="statOverdue">--</div><div class="stat-label">Overdue</div>
        </div>
      </div>

      <!-- Vehicle Cards Grid -->
      <div class="panel animate-fade-in-up" style="animation-delay:0.1s;">
        <div class="panel-header">
          <div class="panel-title"><span class="panel-title-icon"></span> All Vehicles</div>
          <div class="panel-actions">
            <div class="header-search" style="width:auto;">
              <span class="header-search-icon"></span>
              <input type="text" placeholder="Search vehicles..." style="width:200px;" oninput="Pages.vehicles.search(this.value)">
            </div>
            <select class="form-select" style="padding:8px 12px;padding-left:12px;width:auto;font-size:12px;" onchange="Pages.vehicles.filterStatus(this.value)">
              <option value="all">All Status</option><option value="good">Good</option><option value="due-soon">Due Soon</option><option value="overdue">Overdue</option>
            </select>
          </div>
        </div>
        <div class="panel-body">
          <div class="vehicles-grid" id="vehiclesGrid"></div>
        </div>
      </div>

      <!-- Add Vehicle Modal -->
      <div class="modal-overlay" id="vehicleModal" style="display:none;">
        <div class="modal">
          <div class="modal-header"><h3> Add Vehicle</h3><button class="modal-close" onclick="Pages.vehicles.closeModal()"></button></div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Year</label><span class="input-icon"></span><input type="number" id="vehYear" class="form-input" placeholder="2024" value="2024"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Make</label><span class="input-icon"></span><input type="text" id="vehMake" class="form-input" placeholder="Toyota"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Model</label><span class="input-icon"></span><input type="text" id="vehModel" class="form-input" placeholder="Camry"></div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">License Plate</label><span class="input-icon"></span><input type="text" id="vehPlate" class="form-input" placeholder="ABC-1234"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Color</label><span class="input-icon"></span><input type="text" id="vehColor" class="form-input" placeholder="Silver"></div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Owner</label><span class="input-icon"></span><input type="text" id="vehOwner" class="form-input" placeholder="Customer name"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Mileage</label><span class="input-icon"></span><input type="number" id="vehMileage" class="form-input" placeholder="35000"></div>
            </div>
            <div class="form-group"><label class="form-label">VIN</label><span class="input-icon"></span><input type="text" id="vehVin" class="form-input" placeholder="17-character VIN"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.vehicles.closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="Pages.vehicles.saveVehicle()">Add Vehicle</button>
          </div>
        </div>
      </div>
    `;
  },

  async init() {
    await Promise.all([
      this._loadVehicles(),
      this._loadStats()
    ]);
  },

  async _loadVehicles() {
    try {
      const params = { page: this._page, limit: this._limit };
      if (this._searchQuery) params.search = this._searchQuery;
      if (this._filterStatus !== 'all') params.status = this._filterStatus;

      const res = await electronAPI.getVehicles(params);
      if (res.success) {
        this._data = res.data;
        this._renderGrid();
      } else {
        showToast('error', 'Failed to load vehicles');
      }
    } catch (err) {
      console.error('Error loading vehicles:', err);
      showToast('error', 'Failed to load vehicles');
    }
  },

  async _loadStats() {
    try {
      const res = await electronAPI.getVehicleStats();
      if (res.success) {
        this._stats = res.data;
        this._renderStats();
      }
    } catch (err) {
      console.error('Error loading vehicle stats:', err);
    }
  },

  _renderStats() {
    const s = this._stats;
    const el = (id) => document.getElementById(id);
    if (el('statTotalVehicles')) el('statTotalVehicles').textContent = Number(s.totalVehicles).toLocaleString();
    if (el('statUpToDate')) el('statUpToDate').textContent = Number(s.upToDate).toLocaleString();
    if (el('statDueSoon')) el('statDueSoon').textContent = Number(s.dueSoon).toLocaleString();
    if (el('statOverdue')) el('statOverdue').textContent = Number(s.overdue).toLocaleString();
  },

  _renderGrid() {
    const statusInfo = { good: { color: 'var(--success)', label: 'Up to Date', icon: '' }, 'due-soon': { color: 'var(--warning)', label: 'Due Soon', icon: '' }, overdue: { color: 'var(--danger)', label: 'Overdue', icon: '' } };
    const grid = document.getElementById('vehiclesGrid');
    if (!grid) return;
    grid.innerHTML = this._data.map(v => {
      const status = v.status || 'good';
      const s = statusInfo[status] || statusInfo.good;
      const make = v.make || '';
      const model = v.modelName || v.model || '';
      const year = v.year || '';
      const color = v.color || '';
      const plate = v.licensePlate || v.plate || '';
      const vin = v.vin || '';
      const mileage = Number(v.mileage || 0);
      const owner = v.owner || '';
      const lastService = v.lastServiceDate || v.lastService || '';
      const nextDue = v.nextServiceDue || v.nextDue || '';
      const oilType = v.oilType || '';
      const services = v.serviceCount || v.services || 0;
      const id = v._id || v.id || '';
      return `
      <div class="vehicle-card" data-status="${status}">
        <div class="vehicle-card-header">
          <div class="vehicle-card-title">
            <span class="vehicle-year">${year}</span>
            <span class="vehicle-make-model">${make} ${model}</span>
          </div>
          <span class="badge" style="background:${s.color}15;color:${s.color};border:1px solid ${s.color}30;font-size:10px;">${s.icon} ${s.label}</span>
        </div>
        <div class="vehicle-card-color-strip" style="background:${this._getColorCode(color)};"></div>
        <div class="vehicle-card-body">
          <div class="vehicle-detail-row"><span class="vehicle-detail-label">Owner</span><span class="vehicle-detail-value"> ${owner}</span></div>
          <div class="vehicle-detail-row"><span class="vehicle-detail-label">Plate</span><span class="vehicle-detail-value font-mono">${plate}</span></div>
          <div class="vehicle-detail-row"><span class="vehicle-detail-label">Mileage</span><span class="vehicle-detail-value font-mono">${mileage.toLocaleString()} mi</span></div>
          <div class="vehicle-detail-row"><span class="vehicle-detail-label">Oil Type</span><span class="vehicle-detail-value">${oilType}</span></div>
          <div class="vehicle-detail-row"><span class="vehicle-detail-label">Last Service</span><span class="vehicle-detail-value">${lastService}</span></div>
          <div class="vehicle-detail-row"><span class="vehicle-detail-label">Next Due</span><span class="vehicle-detail-value" style="color:${s.color};font-weight:600;">${nextDue}</span></div>
        </div>
        <div class="vehicle-card-footer">
          <span style="font-size:11px;color:var(--text-muted);">${services} services  ${id}</span>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-ghost btn-sm">History</button>
            <button class="btn btn-primary btn-sm">Book Service</button>
          </div>
        </div>
      </div>`;
    }).join('');
  },

  _getColorCode(color) {
    const map = { Silver: '#C0C0C0', Blue: '#3B82F6', White: '#E5E7EB', Black: '#374151', Red: '#EF4444', Green: '#22C55E', Gray: '#6B7280', Orange: '#F97316', Navy: '#1E3A5F' };
    return map[color] || '#6B7280';
  },

  search(q) {
    q = q.toLowerCase();
    document.querySelectorAll('.vehicle-card').forEach(c => {
      c.style.display = c.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  },

  filterStatus(status) {
    document.querySelectorAll('.vehicle-card').forEach(c => {
      c.style.display = (status === 'all' || c.dataset.status === status) ? '' : 'none';
    });
  },

  openModal() { document.getElementById('vehicleModal').style.display = 'flex'; },
  closeModal() {
    document.getElementById('vehicleModal').style.display = 'none';
    ['vehYear', 'vehMake', 'vehModel', 'vehPlate', 'vehColor', 'vehOwner', 'vehMileage', 'vehVin'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    const yearEl = document.getElementById('vehYear');
    if (yearEl) yearEl.value = '2024';
  },

  async saveVehicle() {
    const year = parseInt(document.getElementById('vehYear')?.value) || new Date().getFullYear();
    const make = (document.getElementById('vehMake')?.value || '').trim();
    const model = (document.getElementById('vehModel')?.value || '').trim();
    const licensePlate = (document.getElementById('vehPlate')?.value || '').trim();
    const color = (document.getElementById('vehColor')?.value || '').trim();
    const owner = (document.getElementById('vehOwner')?.value || '').trim();
    const mileage = parseInt(document.getElementById('vehMileage')?.value) || 0;
    const vin = (document.getElementById('vehVin')?.value || '').trim();

    if (!make || !model) {
      showToast('error', 'Make and Model are required');
      return;
    }

    try {
      const res = await electronAPI.createVehicle({ year, make, model, licensePlate, color, owner, mileage, vin });
      if (res.success) {
        showToast('success', 'Vehicle registered!');
        this.closeModal();
        await Promise.all([this._loadVehicles(), this._loadStats()]);
      } else {
        showToast('error', res.message || 'Failed to register vehicle');
      }
    } catch (err) {
      console.error('Error creating vehicle:', err);
      showToast('error', 'Failed to register vehicle');
    }
  }
};