// ========================================
// Pricing Page
// ========================================
window.Pages = window.Pages || {};

Pages.pricing = {
  title: 'Pricing',
  icon: '',

  _services: [],
  _addons: [],
  _discounts: [],

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left"><h2 class="page-subtitle">Service Pricing & Packages</h2></div>
        <div class="toolbar-right">
          <button class="btn btn-secondary btn-sm">Print Price Sheet</button>
          <button class="btn btn-primary btn-sm" onclick="Pages.pricing.openModal()">+ Add Service</button>
        </div>
      </div>

      <!-- Service Pricing Cards -->
      <div class="pricing-grid animate-fade-in-up" style="animation-delay:0.05s;" id="pricingGrid"></div>

      <!-- Add-on Services -->
      <div class="panel animate-fade-in-up" style="animation-delay:0.15s;margin-top:24px;">
        <div class="panel-header">
          <div class="panel-title"><span class="panel-title-icon"></span> Add-on Services</div>
          <div class="panel-actions"><button class="btn btn-ghost btn-sm">Edit Add-ons</button></div>
        </div>
        <div class="panel-body">
          <div class="addons-grid" id="addonsGrid"></div>
        </div>
      </div>

      <!-- Discount Codes -->
      <div class="panel animate-fade-in-up" style="animation-delay:0.2s;margin-top:24px;">
        <div class="panel-header">
          <div class="panel-title"><span class="panel-title-icon"></span> Discount Rules & Promo Codes</div>
          <div class="panel-actions"><button class="btn btn-primary btn-sm">+ Add Discount</button></div>
        </div>
        <div class="panel-body" style="padding:0;overflow:auto;">
          <table class="data-table">
            <thead><tr><th>Name</th><th>Code</th><th>Discount</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody id="discountsBody"></tbody>
          </table>
        </div>
      </div>

      <!-- Add Service Modal -->
      <div class="modal-overlay" id="pricingModal" style="display:none;">
        <div class="modal">
          <div class="modal-header"><h3> Add Service Package</h3><button class="modal-close" onclick="Pages.pricing.closeModal()"></button></div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Service Name</label><span class="input-icon"></span><input type="text" class="form-input" id="svcName" placeholder="Service name"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Category</label><span class="input-icon"></span>
                <select class="form-select" id="svcCategory"><option>Basic</option><option>Premium</option><option>Specialty</option><option>EV</option></select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Price ($)</label><span class="input-icon"></span><input type="number" class="form-input" id="svcPrice" placeholder="0.00" step="0.01"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Duration</label><span class="input-icon"></span><input type="text" class="form-input" id="svcDuration" placeholder="30 min"></div>
            </div>
            <div class="form-group"><label class="form-label">Includes (one per line)</label><textarea class="form-input" id="svcIncludes" style="padding-left:16px;height:100px;resize:vertical;" placeholder="Item 1&#10;Item 2&#10;Item 3"></textarea></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.pricing.closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="Pages.pricing.saveService()">Save Service</button>
          </div>
        </div>
      </div>
    `;
  },

  async init() {
    try {
      const [servicesRes, addonsRes, discountsRes] = await Promise.all([
        electronAPI.getPricingServices(),
        electronAPI.getPricingAddons(),
        electronAPI.getPricingDiscounts()
      ]);
      this._services = (servicesRes && servicesRes.data) ? servicesRes.data : (Array.isArray(servicesRes) ? servicesRes : []);
      this._addons = (addonsRes && addonsRes.data) ? addonsRes.data : (Array.isArray(addonsRes) ? addonsRes : []);
      this._discounts = (discountsRes && discountsRes.data) ? discountsRes.data : (Array.isArray(discountsRes) ? discountsRes : []);
    } catch (err) {
      console.error('Failed to load pricing data:', err);
      showToast('error', 'Failed to load pricing data');
    }
    this._renderPricing();
    this._renderAddons();
    this._renderDiscounts();
  },

  _renderPricing() {
    const catColors = { Basic: 'var(--success)', Premium: 'var(--primary)', Specialty: '#8b5cf6', EV: 'var(--info)' };
    document.getElementById('pricingGrid').innerHTML = this._services.map(s => {
      const name = s.serviceName || s.name || '';
      const price = s.basePrice != null ? s.basePrice : (s.price || 0);
      const duration = s.estimatedDuration || s.duration || '';
      const includes = Array.isArray(s.includes) ? s.includes : [];
      const category = s.category || 'Basic';
      const popular = !!s.popular;
      return `
      <div class="pricing-card ${popular ? 'popular' : ''}">
        ${popular ? '<div class="pricing-popular-badge"> Most Popular</div>' : ''}
        <div class="pricing-card-header">
          <span class="badge" style="background:${catColors[category] || 'var(--success)'}15;color:${catColors[category] || 'var(--success)'};border:1px solid ${catColors[category] || 'var(--success)'}30;font-size:10px;margin-bottom:8px;">${category}</span>
          <h3 class="pricing-card-title">${name}</h3>
          <div class="pricing-card-price">$${Number(price).toFixed(2)}</div>
          <div class="pricing-card-duration"> ${duration}</div>
        </div>
        <div class="pricing-card-body">
          <ul class="pricing-card-features">${includes.map(i => `<li><span style="color:var(--success);margin-right:6px;"></span>${i}</li>`).join('')}</ul>
        </div>
        <div class="pricing-card-footer">
          <button class="btn ${popular ? 'btn-primary' : 'btn-secondary'} btn-block btn-sm">Edit Price</button>
        </div>
      </div>
    `}).join('');
  },

  _renderAddons() {
    document.getElementById('addonsGrid').innerHTML = this._addons.map(a => {
      const price = a.price != null ? a.price : 0;
      const icon = a.icon || '';
      const name = a.name || '';
      return `
      <div class="addon-card">
        <span class="addon-icon">${icon}</span>
        <div class="addon-info">
          <div class="addon-name">${name}</div>
          <div class="addon-price">${price === 0 ? 'FREE' : `$${Number(price).toFixed(2)}`}</div>
        </div>
        <button class="btn btn-ghost btn-sm">Edit</button>
      </div>
    `}).join('');
  },

  _renderDiscounts() {
    document.getElementById('discountsBody').innerHTML = this._discounts.map(d => {
      const name = d.name || '';
      const code = d.code || '';
      const discount = d.discount || '';
      const type = d.type || 'percentage';
      const active = d.active !== false;
      return `
      <tr>
        <td><div class="table-name">${name}</div></td>
        <td><span class="font-mono" style="color:var(--primary);font-weight:600;background:var(--primary-subtle);padding:3px 10px;border-radius:var(--radius-full);font-size:12px;">${code}</span></td>
        <td><span style="font-weight:600;color:var(--text-primary);">${discount}</span></td>
        <td><span class="badge badge-info" style="font-size:10px;">${type}</span></td>
        <td><span class="badge badge-${active ? 'success' : 'warning'}"><span class="badge-dot"></span>${active ? 'Active' : 'Inactive'}</span></td>
        <td><button class="btn btn-ghost btn-sm">Edit</button><button class="btn btn-ghost btn-sm" style="color:var(--danger);">Remove</button></td>
      </tr>
    `}).join('');
  },

  openModal() { document.getElementById('pricingModal').style.display = 'flex'; },
  closeModal() { document.getElementById('pricingModal').style.display = 'none'; },

  async saveService() {
    const name = document.getElementById('svcName').value.trim();
    const category = document.getElementById('svcCategory').value;
    const price = parseFloat(document.getElementById('svcPrice').value) || 0;
    const duration = document.getElementById('svcDuration').value.trim();
    const includesText = document.getElementById('svcIncludes').value.trim();
    const includes = includesText ? includesText.split('\n').map(l => l.trim()).filter(Boolean) : [];

    if (!name) { showToast('error', 'Service name is required'); return; }

    try {
      await electronAPI.createPricingService({ serviceName: name, category, basePrice: price, estimatedDuration: duration, includes, popular: false });
      this.closeModal();
      showToast('success', 'Service added!');
      // Refresh services
      const res = await electronAPI.getPricingServices();
      this._services = (res && res.data) ? res.data : (Array.isArray(res) ? res : []);
      this._renderPricing();
    } catch (err) {
      console.error('Failed to create service:', err);
      showToast('error', 'Failed to add service');
    }
  }
};
