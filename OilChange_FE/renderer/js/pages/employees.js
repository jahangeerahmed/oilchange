// ========================================
// Employees Page
// ========================================
window.Pages = window.Pages || {};

Pages.employees = {
  title: 'Employees',
  icon: '',

  _data: [],
  _stats: null,

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left"><h2 class="page-subtitle">Team Management & Performance</h2></div>
        <div class="toolbar-right">
          <button class="btn btn-secondary btn-sm">Schedule</button>
          <button class="btn btn-primary btn-sm" onclick="Pages.employees.openModal()">+ Add Employee</button>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:24px;" id="employeeStatsGrid">
        <div class="stat-card animate-fade-in-up stagger-1">
          <div class="stat-card-header"><div class="stat-icon"></div></div>
          <div class="stat-value"></div><div class="stat-label">Total Staff</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-2">
          <div class="stat-card-header"><div class="stat-icon"></div></div>
          <div class="stat-value"></div><div class="stat-label">Active Technicians</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-3">
          <div class="stat-card-header"><div class="stat-icon"></div></div>
          <div class="stat-value"></div><div class="stat-label">Avg. Rating</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-4">
          <div class="stat-card-header"><div class="stat-icon"></div></div>
          <div class="stat-value"></div><div class="stat-label">Services This Month</div>
        </div>
      </div>

      <!-- Employee Cards -->
      <div class="employees-grid" id="employeesGrid"></div>

      <!-- Add Employee Modal -->
      <div class="modal-overlay" id="employeeModal" style="display:none;">
        <div class="modal">
          <div class="modal-header"><h3> Add Employee</h3><button class="modal-close" onclick="Pages.employees.closeModal()"></button></div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Full Name</label><span class="input-icon"></span><input type="text" class="form-input" id="empName" placeholder="Full name"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Role</label><span class="input-icon"></span>
                <select class="form-select" id="empRole"><option>Technician</option><option>Senior Technician</option><option>Lead Technician</option><option>Apprentice Technician</option><option>Service Advisor</option><option>Store Manager</option></select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Phone</label><span class="input-icon"></span><input type="text" class="form-input" id="empPhone" placeholder="(555) 000-0000"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Email</label><span class="input-icon"></span><input type="email" class="form-input" id="empEmail" placeholder="name@oilchange.com"></div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Specialty</label><span class="input-icon"></span><input type="text" class="form-input" id="empSpecialty" placeholder="Area of expertise"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Shift</label><span class="input-icon"></span>
                <select class="form-select" id="empShift"><option>Morning (7AM3PM)</option><option>Afternoon (11AM7PM)</option><option>Full Day (7AM5PM)</option></select>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.employees.closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="Pages.employees.saveEmployee()">Add Employee</button>
          </div>
        </div>
      </div>
    `;
  },

  async init() {
    try {
      const [empRes, statsRes] = await Promise.all([
        electronAPI.getEmployees(),
        electronAPI.getEmployeeStats()
      ]);
      this._data = empRes.data || [];
      this._stats = statsRes.data || null;
    } catch (err) {
      console.error('Failed to load employees:', err);
      showToast('error', 'Failed to load employees');
      this._data = [];
      this._stats = null;
    }
    this._renderStats();
    this._renderCards();
  },

  _renderStats() {
    const container = document.getElementById('employeeStatsGrid');
    if (!container) return;

    const s = this._stats || {};
    const totalStaff = s.totalStaff ?? this._data.length;
    const activeTechs = s.activeTechnicians ?? 0;
    const avgRating = s.avgRating != null ? Number(s.avgRating).toFixed(1) : '';
    const totalServices = s.servicesThisMonth ?? 0;
    const ratingTrend = s.ratingTrend || null;
    const servicesTrend = s.servicesTrend || null;

    container.innerHTML = `
      <div class="stat-card animate-fade-in-up stagger-1">
        <div class="stat-card-header"><div class="stat-icon"></div></div>
        <div class="stat-value">${totalStaff}</div><div class="stat-label">Total Staff</div>
      </div>
      <div class="stat-card animate-fade-in-up stagger-2">
        <div class="stat-card-header"><div class="stat-icon"></div></div>
        <div class="stat-value">${activeTechs}</div><div class="stat-label">Active Technicians</div>
      </div>
      <div class="stat-card animate-fade-in-up stagger-3">
        <div class="stat-card-header"><div class="stat-icon"></div>${ratingTrend ? `<div class="stat-trend up"> ${ratingTrend}</div>` : ''}</div>
        <div class="stat-value">${avgRating}</div><div class="stat-label">Avg. Rating</div>
      </div>
      <div class="stat-card animate-fade-in-up stagger-4">
        <div class="stat-card-header"><div class="stat-icon"></div>${servicesTrend ? `<div class="stat-trend up"> ${servicesTrend}</div>` : ''}</div>
        <div class="stat-value">${totalServices}</div><div class="stat-label">Services This Month</div>
      </div>
    `;
  },

  _renderCards() {
    const grid = document.getElementById('employeesGrid');
    if (!grid) return;

    if (!this._data.length) {
      grid.innerHTML = '<div style="text-align:center;padding:48px;color:var(--text-muted);">No employees found.</div>';
      return;
    }

    const roleColors = { 'Store Manager': '#8b5cf6', 'Lead Technician': 'var(--primary)', 'Senior Technician': 'var(--info)', 'Technician': 'var(--success)', 'Apprentice Technician': 'var(--warning)', 'Service Advisor': '#ec4899' };

    grid.innerHTML = this._data.map((e, i) => {
      const displayId = e.employeeId || e.id || '';
      const avatar = e.avatar || '';
      const certs = (e.certifications || []).map(c => `<span class="cert-tag">${c}</span>`).join('');
      const avgTime = e.avgTime || 'N/A';
      const rating = e.rating != null ? e.rating : '';
      const services = e.servicesThisMonth != null ? e.servicesThisMonth : 0;
      const hireDate = e.hireDate ? new Date(e.hireDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';
      const statusClass = e.status === 'active' ? 'success' : 'warning';
      const statusLabel = e.status === 'active' ? 'Active' : 'On Leave';
      const color = roleColors[e.role] || 'var(--primary)';

      return `
        <div class="employee-card animate-fade-in-up stagger-${(i % 6) + 1}">
          <div class="employee-card-header" style="border-bottom-color:${color}30;">
            <div class="employee-avatar">${avatar}</div>
            <div class="employee-header-info">
              <div class="employee-name">${e.name}</div>
              <span class="badge" style="background:${color}15;color:${color};border:1px solid ${color}30;font-size:10px;">${e.role}</span>
            </div>
            <span class="badge badge-${statusClass}" style="font-size:10px;position:absolute;top:16px;right:16px;">
              <span class="badge-dot"></span>${statusLabel}
            </span>
          </div>
          <div class="employee-card-body">
            <div class="employee-detail"><span></span> ${e.phone || ''}</div>
            <div class="employee-detail"><span></span> ${e.email || ''}</div>
            <div class="employee-detail"><span></span> ${e.shift || ''}</div>
            <div class="employee-detail"><span></span> ${e.specialty || ''}</div>
            <div class="employee-certs">${certs}</div>
          </div>
          <div class="employee-card-stats">
            <div class="employee-stat">
              <div class="employee-stat-value">${services}</div>
              <div class="employee-stat-label">Services/Mo</div>
            </div>
            <div class="employee-stat">
              <div class="employee-stat-value">${rating}</div>
              <div class="employee-stat-label"> Rating</div>
            </div>
            <div class="employee-stat">
              <div class="employee-stat-value">${avgTime}</div>
              <div class="employee-stat-label">Avg. Time</div>
            </div>
          </div>
          <div class="employee-card-footer">
            <span style="font-size:11px;color:var(--text-muted);">${displayId}  Since ${hireDate}</span>
            <button class="btn btn-ghost btn-sm">View Profile</button>
          </div>
        </div>
      `;
    }).join('');
  },

  openModal() { document.getElementById('employeeModal').style.display = 'flex'; },
  closeModal() {
    document.getElementById('employeeModal').style.display = 'none';
    // Clear form fields
    ['empName', 'empPhone', 'empEmail', 'empSpecialty'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
  },

  async saveEmployee() {
    const name = document.getElementById('empName')?.value?.trim();
    const role = document.getElementById('empRole')?.value;
    const phone = document.getElementById('empPhone')?.value?.trim();
    const email = document.getElementById('empEmail')?.value?.trim();
    const specialty = document.getElementById('empSpecialty')?.value?.trim();
    const shift = document.getElementById('empShift')?.value;

    if (!name) { showToast('error', 'Employee name is required'); return; }

    try {
      await electronAPI.createEmployee({ name, role, phone, email, specialty, shift });
      showToast('success', 'Employee added!');
      this.closeModal();
      await this.init();
    } catch (err) {
      console.error('Failed to create employee:', err);
      showToast('error', 'Failed to add employee');
    }
  }
};
