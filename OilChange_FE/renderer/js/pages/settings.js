// ========================================
// Settings Page
// ========================================
window.Pages = window.Pages || {};

Pages.settings = {
  title: 'Settings',
  icon: '',

  _businessInfo: {
    businessName: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    phone: '',
    email: '',
    website: '',
    taxId: '',
    hours: ''
  },

  _users: [
    { name: 'Admin User', email: 'admin@oilchange.com', role: 'Administrator', status: 'active', lastLogin: '2024-01-15 10:30 AM' },
    { name: 'Mike Johnson', email: 'mike@oilchange.com', role: 'Manager', status: 'active', lastLogin: '2024-01-15 8:15 AM' },
    { name: 'Sarah Wilson', email: 'sarah@oilchange.com', role: 'Technician', status: 'active', lastLogin: '2024-01-14 4:45 PM' },
    { name: 'Tom Davis', email: 'tom@oilchange.com', role: 'Receptionist', status: 'inactive', lastLogin: '2024-01-10 11:00 AM' }
  ],

  _activeTab: 'business',

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left"><h2 class="page-subtitle">Application Configuration</h2></div>
      </div>

      <div class="settings-layout animate-fade-in-up" style="animation-delay:0.05s;">
        <!-- Settings Sidebar -->
        <div class="settings-nav">
          <button class="settings-nav-item active" data-tab="business"><span></span> Business Info</button>
          <button class="settings-nav-item" data-tab="appearance"><span></span> Appearance</button>
          <button class="settings-nav-item" data-tab="notifications"><span></span> Notifications</button>
          <button class="settings-nav-item" data-tab="users"><span></span> User Management</button>
          <button class="settings-nav-item" data-tab="backup"><span></span> Backup & Data</button>
          <button class="settings-nav-item" data-tab="integrations"><span></span> Integrations</button>
        </div>

        <!-- Settings Content -->
        <div class="settings-content" id="settingsContent"></div>
      </div>
    `;
  },

  async init() {
    await this._loadSettings();
    this._renderTab('business');
    this._initTabs();
  },

  async _loadSettings() {
    try {
      const result = await window.electronAPI.getSettings();
      if (result.success && result.data) {
        this._businessInfo = {
          businessName: result.data.businessName || '',
          address: result.data.address || '',
          city: result.data.city || '',
          state: result.data.state || '',
          zip: result.data.zip || '',
          phone: result.data.phone || '',
          email: result.data.email || '',
          website: result.data.website || '',
          taxId: result.data.taxId || '',
          hours: result.data.hours || ''
        };
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
      showToast('error', 'Failed to load settings');
    }
  },

  _initTabs() {
    document.querySelectorAll('.settings-nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.settings-nav-item').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this._renderTab(btn.dataset.tab);
      });
    });
  },

  _renderTab(tab) {
    this._activeTab = tab;
    const content = document.getElementById('settingsContent');
    const tabs = {
      business: this._renderBusiness.bind(this),
      appearance: this._renderAppearance.bind(this),
      notifications: this._renderNotifications.bind(this),
      users: this._renderUsers.bind(this),
      backup: this._renderBackup.bind(this),
      integrations: this._renderIntegrations.bind(this)
    };
    content.innerHTML = tabs[tab] ? tabs[tab]() : '<p>Coming soon</p>';
    content.style.opacity = '0';
    content.style.transform = 'translateY(5px)';
    requestAnimationFrame(() => {
      content.style.transition = 'all 0.2s ease';
      content.style.opacity = '1';
      content.style.transform = 'translateY(0)';
    });

    if (tab === 'business') {
      this._initBusinessForm();
    }
  },

  _renderBusiness() {
    const b = this._businessInfo;
    return `
      <div class="settings-section">
        <h3 class="settings-section-title"> Business Information</h3>
        <p class="settings-section-desc">Update your shop details. This info appears on invoices and reports.</p>
        <div class="settings-form" id="businessForm">
          <div class="form-row">
            <div class="form-group" style="flex:1;"><label class="form-label">Business Name</label><input type="text" class="form-input" style="padding-left:16px;" id="settBusinessName" value="${b.businessName}"></div>
          </div>
          <div class="form-row">
            <div class="form-group" style="flex:2;"><label class="form-label">Street Address</label><input type="text" class="form-input" style="padding-left:16px;" id="settAddress" value="${b.address}"></div>
            <div class="form-group" style="flex:1;"><label class="form-label">City</label><input type="text" class="form-input" style="padding-left:16px;" id="settCity" value="${b.city}"></div>
          </div>
          <div class="form-row">
            <div class="form-group" style="flex:1;"><label class="form-label">State</label><input type="text" class="form-input" style="padding-left:16px;" id="settState" value="${b.state}"></div>
            <div class="form-group" style="flex:1;"><label class="form-label">ZIP Code</label><input type="text" class="form-input" style="padding-left:16px;" id="settZip" value="${b.zip}"></div>
            <div class="form-group" style="flex:1;"><label class="form-label">Tax ID</label><input type="text" class="form-input" style="padding-left:16px;" id="settTaxId" value="${b.taxId}"></div>
          </div>
          <div class="form-row">
            <div class="form-group" style="flex:1;"><label class="form-label">Phone</label><input type="tel" class="form-input" style="padding-left:16px;" id="settPhone" value="${b.phone}"></div>
            <div class="form-group" style="flex:1;"><label class="form-label">Email</label><input type="email" class="form-input" style="padding-left:16px;" id="settEmail" value="${b.email}"></div>
          </div>
          <div class="form-row">
            <div class="form-group" style="flex:1;"><label class="form-label">Website</label><input type="text" class="form-input" style="padding-left:16px;" id="settWebsite" value="${b.website}"></div>
            <div class="form-group" style="flex:1;"><label class="form-label">Business Hours</label><input type="text" class="form-input" style="padding-left:16px;" id="settHours" value="${b.hours}"></div>
          </div>
          <div style="display:flex;gap:10px;margin-top:8px;">
            <button class="btn btn-primary" id="btnSaveBusiness">Save Changes</button>
            <button class="btn btn-secondary" id="btnResetBusiness">Reset</button>
          </div>
        </div>
      </div>
    `;
  },

  _initBusinessForm() {
    const saveBtn = document.getElementById('btnSaveBusiness');
    const resetBtn = document.getElementById('btnResetBusiness');

    if (saveBtn) {
      saveBtn.addEventListener('click', async () => {
        const data = {
          businessName: document.getElementById('settBusinessName').value.trim(),
          address: document.getElementById('settAddress').value.trim(),
          city: document.getElementById('settCity').value.trim(),
          state: document.getElementById('settState').value.trim(),
          zip: document.getElementById('settZip').value.trim(),
          taxId: document.getElementById('settTaxId').value.trim(),
          phone: document.getElementById('settPhone').value.trim(),
          email: document.getElementById('settEmail').value.trim(),
          website: document.getElementById('settWebsite').value.trim(),
          hours: document.getElementById('settHours').value.trim()
        };

        try {
          saveBtn.disabled = true;
          saveBtn.textContent = 'Saving...';
          const result = await window.electronAPI.updateSettings(data);
          if (result.success) {
            this._businessInfo = data;
            showToast('success', 'Business info saved!');
          } else {
            showToast('error', result.message || 'Failed to save settings');
          }
        } catch (err) {
          console.error('Failed to save settings:', err);
          showToast('error', 'Failed to save settings');
        } finally {
          saveBtn.disabled = false;
          saveBtn.textContent = 'Save Changes';
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this._renderTab('business');
      });
    }
  },

  _renderAppearance() {
    return `
      <div class="settings-section">
        <h3 class="settings-section-title"> Appearance & Theme</h3>
        <p class="settings-section-desc">Customize the look and feel of the application.</p>
        <div class="settings-form">
          <div class="settings-option">
            <div class="settings-option-info"><div class="settings-option-label">Theme Mode</div><div class="settings-option-desc">Switch between dark and light theme</div></div>
            <div class="theme-selector">
              <button class="theme-btn active" style="background:var(--bg-deep);color:var(--text-primary);border:2px solid var(--primary);"> Dark</button>
              <button class="theme-btn" style="background:#f8fafc;color:#1e293b;border:2px solid var(--border-subtle);"> Light</button>
              <button class="theme-btn" style="background:linear-gradient(135deg,#0f172a 50%,#f8fafc 50%);color:var(--text-primary);border:2px solid var(--border-subtle);"> System</button>
            </div>
          </div>
          <div class="settings-option" style="margin-top:20px;">
            <div class="settings-option-info"><div class="settings-option-label">Accent Color</div><div class="settings-option-desc">Primary brand color used throughout the app</div></div>
            <div style="display:flex;gap:8px;">
              ${['#f59e0b', '#3b82f6', '#10b981', '#f43f5e', '#8b5cf6', '#06b6d4'].map(c => `<div class="color-swatch${c === '#f59e0b' ? ' active' : ''}" style="background:${c};" data-color="${c}"></div>`).join('')}
            </div>
          </div>
          <div class="settings-option" style="margin-top:20px;">
            <div class="settings-option-info"><div class="settings-option-label">Sidebar Position</div><div class="settings-option-desc">Choose sidebar location</div></div>
            <div class="view-toggle"><button class="view-btn active">Left</button><button class="view-btn">Right</button></div>
          </div>
          <div class="settings-option" style="margin-top:20px;">
            <div class="settings-option-info"><div class="settings-option-label">Compact Mode</div><div class="settings-option-desc">Reduce spacing for more content density</div></div>
            <label class="toggle-switch"><input type="checkbox"><span class="toggle-slider"></span></label>
          </div>
          <div class="settings-option" style="margin-top:20px;">
            <div class="settings-option-info"><div class="settings-option-label">Animations</div><div class="settings-option-desc">Enable page transition animations</div></div>
            <label class="toggle-switch"><input type="checkbox" checked><span class="toggle-slider"></span></label>
          </div>
        </div>
      </div>
    `;
  },

  _renderNotifications() {
    return `
      <div class="settings-section">
        <h3 class="settings-section-title"> Notification Preferences</h3>
        <p class="settings-section-desc">Control which notifications you receive and how.</p>
        <div class="settings-form">
          ${[
            { label: 'New Appointment Booked', desc: 'When a customer books a new appointment', checked: true },
            { label: 'Service Completed', desc: 'When a technician completes a service', checked: true },
            { label: 'Low Inventory Alert', desc: 'When stock falls below reorder level', checked: true },
            { label: 'Invoice Payment Received', desc: 'When a payment is processed', checked: false },
            { label: 'Employee Clocks In/Out', desc: 'Track employee attendance', checked: false },
            { label: 'Customer Feedback', desc: 'New reviews or satisfaction surveys', checked: true },
            { label: 'Daily Summary', desc: 'End-of-day performance summary', checked: true },
            { label: 'System Updates', desc: 'App updates and maintenance notices', checked: true }
          ].map(n => `
            <div class="settings-option">
              <div class="settings-option-info"><div class="settings-option-label">${n.label}</div><div class="settings-option-desc">${n.desc}</div></div>
              <label class="toggle-switch"><input type="checkbox" ${n.checked ? 'checked' : ''}><span class="toggle-slider"></span></label>
            </div>
          `).join('')}
          <div style="margin-top:16px;"><button class="btn btn-primary" onclick="showToast('success','Notification preferences saved!')">Save Preferences</button></div>
        </div>
      </div>
    `;
  },

  _renderUsers() {
    const roleColors = { Administrator: '#f43f5e', Manager: '#8b5cf6', Technician: '#3b82f6', Receptionist: '#10b981' };
    return `
      <div class="settings-section">
        <h3 class="settings-section-title"> User Management</h3>
        <p class="settings-section-desc">Manage user accounts and access permissions.</p>
        <div style="display:flex;justify-content:flex-end;margin-bottom:16px;"><button class="btn btn-primary btn-sm">+ Add User</button></div>
        <table class="data-table">
          <thead><tr><th>User</th><th>Role</th><th>Status</th><th>Last Login</th><th>Actions</th></tr></thead>
          <tbody>
            ${this._users.map(u => `
              <tr>
                <td><div class="table-name">${u.name}</div><div class="table-sub">${u.email}</div></td>
                <td><span class="badge" style="background:${roleColors[u.role]}15;color:${roleColors[u.role]};border:1px solid ${roleColors[u.role]}30;">${u.role}</span></td>
                <td><span class="badge badge-${u.status === 'active' ? 'success' : 'warning'}"><span class="badge-dot"></span>${u.status}</span></td>
                <td style="font-size:12px;color:var(--text-muted);">${u.lastLogin}</td>
                <td>
                  <button class="btn btn-ghost btn-sm">Edit</button>
                  <button class="btn btn-ghost btn-sm" style="color:var(--danger);">Disable</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  _renderBackup() {
    return `
      <div class="settings-section">
        <h3 class="settings-section-title"> Backup & Data Management</h3>
        <p class="settings-section-desc">Manage your data, create backups, and restore from previous saves.</p>
        <div class="settings-form">
          <div class="settings-card">
            <div class="settings-card-header"><span style="font-size:24px;"></span><div><div class="settings-option-label">Database Backup</div><div class="settings-option-desc">Last backup: Jan 15, 2024 at 2:00 AM (Auto)</div></div></div>
            <div style="display:flex;gap:10px;margin-top:12px;">
              <button class="btn btn-primary btn-sm" onclick="showToast('success','Backup started...')">Backup Now</button>
              <button class="btn btn-secondary btn-sm">Schedule</button>
            </div>
          </div>
          <div class="settings-card" style="margin-top:16px;">
            <div class="settings-card-header"><span style="font-size:24px;"></span><div><div class="settings-option-label">Restore from Backup</div><div class="settings-option-desc">Restore your data from a previous backup file</div></div></div>
            <div style="display:flex;gap:10px;margin-top:12px;">
              <button class="btn btn-secondary btn-sm">Select Backup File</button>
            </div>
          </div>
          <div class="settings-card" style="margin-top:16px;">
            <div class="settings-card-header"><span style="font-size:24px;"></span><div><div class="settings-option-label">Export All Data</div><div class="settings-option-desc">Download all records as CSV or JSON for external use</div></div></div>
            <div style="display:flex;gap:10px;margin-top:12px;">
              <button class="btn btn-secondary btn-sm">Export CSV</button>
              <button class="btn btn-secondary btn-sm">Export JSON</button>
            </div>
          </div>
          <div class="settings-card" style="margin-top:16px;border-color:var(--danger)30;">
            <div class="settings-card-header"><span style="font-size:24px;"></span><div><div class="settings-option-label" style="color:var(--danger);">Danger Zone</div><div class="settings-option-desc">Permanently delete all data. This action cannot be undone.</div></div></div>
            <div style="display:flex;gap:10px;margin-top:12px;">
              <button class="btn btn-sm" style="background:var(--danger);color:white;">Reset All Data</button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  _renderIntegrations() {
    return `
      <div class="settings-section">
        <h3 class="settings-section-title"> Integrations & API</h3>
        <p class="settings-section-desc">Connect third-party services and manage API keys.</p>
        <div class="settings-form">
          ${[
            { name: 'Payment Gateway', desc: 'Stripe / Square integration for payments', icon: '', connected: true },
            { name: 'Email Service', desc: 'SendGrid for appointment reminders', icon: '', connected: true },
            { name: 'SMS Notifications', desc: 'Twilio for text message alerts', icon: '', connected: false },
            { name: 'Accounting', desc: 'QuickBooks / Xero export', icon: '', connected: false },
            { name: 'Parts Supplier', desc: 'AutoZone / NAPA direct ordering', icon: '', connected: false },
            { name: 'Google Business', desc: 'Sync reviews and business info', icon: '', connected: true }
          ].map(i => `
            <div class="settings-card" style="margin-bottom:12px;">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div class="settings-card-header"><span style="font-size:24px;">${i.icon}</span><div><div class="settings-option-label">${i.name}</div><div class="settings-option-desc">${i.desc}</div></div></div>
                <div style="display:flex;align-items:center;gap:10px;">
                  <span class="badge badge-${i.connected ? 'success' : 'warning'}"><span class="badge-dot"></span>${i.connected ? 'Connected' : 'Not Connected'}</span>
                  <button class="btn btn-${i.connected ? 'secondary' : 'primary'} btn-sm">${i.connected ? 'Configure' : 'Connect'}</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
};
