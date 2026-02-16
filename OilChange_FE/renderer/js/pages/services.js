// ========================================
// Services Page (Work Orders)
// ========================================
window.Pages = window.Pages || {};

Pages.services = {
  title: 'Services',
  icon: '\u{1F527}',

  _stageColors: { pending: '#3b82f6', progress: '#f59e0b', qc: '#8b5cf6', completed: '#10b981' },
  _stageIcons: { pending: '\u{1F550}', progress: '\u{1F527}', qc: '\u{1F50D}', completed: '\u2705' },
  _serviceIcons: { 'Full Synthetic Oil Change': '\u{1F48E}', 'Full Synthetic': '\u{1F48E}', 'Conventional Oil Change': '\u{1F6E2}\uFE0F', 'Conventional': '\u{1F6E2}\uFE0F', 'High Mileage Oil Change': '\u{1F3CE}\uFE0F', 'High Mileage': '\u{1F3CE}\uFE0F', 'European Synthetic': '\u{1F1EA}\u{1F1FA}', 'European Synthetic Oil Change': '\u{1F1EA}\u{1F1FA}', 'EV Fluid Service': '\u26A1', 'Diesel Oil Change': '\u{1F6FB}' },

  _pipeline: { pending: [], progress: [], qc: [], completed: [] },
  _packages: [],
  _stats: { pending: 0, inProgress: 0, qualityCheck: 0, completed: 0, todayRevenue: 0 },
  _searchQuery: '',

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left">
          <h2 class="page-subtitle">Oil Change & Service Work Orders</h2>
        </div>
        <div class="toolbar-right">
          <div class="header-search" style="width:200px;">
            <span class="header-search-icon">\u{1F50D}</span>
            <input type="text" placeholder="Search work orders..." id="woSearch" oninput="Pages.services._onSearch(this.value)">
          </div>
          <div class="view-toggle">
            <button class="view-btn active" data-view="board" onclick="Pages.services.setView('board')">\u25A4 Board</button>
            <button class="view-btn" data-view="table" onclick="Pages.services.setView('table')">\u2630 Table</button>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="showToast('info','Exporting work orders...')">\u{1F4E5} Export</button>
          <button class="btn btn-primary btn-sm" onclick="Pages.services.openModal()">+ New Work Order</button>
        </div>
      </div>

      <!-- Summary Stats -->
      <div class="wo-stats-row animate-fade-in-up" style="animation-delay:0.03s;" id="woStatsRow">
        <div class="wo-stat-card">
          <div class="wo-stat-icon" style="background:rgba(59,130,246,0.12);color:#3b82f6;">\u{1F550}</div>
          <div class="wo-stat-info"><span class="wo-stat-num" id="statPending">--</span><span class="wo-stat-label">Pending</span></div>
        </div>
        <div class="wo-stat-card">
          <div class="wo-stat-icon" style="background:rgba(245,158,11,0.12);color:#f59e0b;">\u{1F527}</div>
          <div class="wo-stat-info"><span class="wo-stat-num" id="statInProgress">--</span><span class="wo-stat-label">In Progress</span></div>
        </div>
        <div class="wo-stat-card">
          <div class="wo-stat-icon" style="background:rgba(139,92,246,0.12);color:#8b5cf6;">\u{1F50D}</div>
          <div class="wo-stat-info"><span class="wo-stat-num" id="statQC">--</span><span class="wo-stat-label">Quality Check</span></div>
        </div>
        <div class="wo-stat-card">
          <div class="wo-stat-icon" style="background:rgba(16,185,129,0.12);color:#10b981;">\u2705</div>
          <div class="wo-stat-info"><span class="wo-stat-num" id="statCompleted">--</span><span class="wo-stat-label">Completed</span></div>
        </div>
        <div class="wo-stat-card wo-stat-revenue">
          <div class="wo-stat-icon" style="background:rgba(245,158,11,0.12);color:var(--primary);">\u{1F4B0}</div>
          <div class="wo-stat-info"><span class="wo-stat-num" id="statRevenue">--</span><span class="wo-stat-label">Today's Revenue</span></div>
        </div>
      </div>

      <!-- Board View -->
      <div id="woBoardView">
        <div class="pipeline animate-fade-in-up" style="animation-delay:0.05s;">
          <div class="pipeline-stage" data-stage="pending">
            <div class="pipeline-stage-header">
              <div class="pipeline-stage-left">
                <span class="pipeline-dot" style="background:#3b82f6;"></span>
                <span class="pipeline-stage-title">Pending</span>
              </div>
              <span class="pipeline-stage-count" id="countPending" style="background:rgba(59,130,246,0.15);color:#3b82f6;">0</span>
            </div>
            <div class="pipeline-cards" id="pipelinePending"></div>
          </div>
          <div class="pipeline-stage" data-stage="in-progress">
            <div class="pipeline-stage-header">
              <div class="pipeline-stage-left">
                <span class="pipeline-dot" style="background:#f59e0b;"></span>
                <span class="pipeline-stage-title">In Progress</span>
              </div>
              <span class="pipeline-stage-count" id="countProgress" style="background:rgba(245,158,11,0.15);color:#f59e0b;">0</span>
            </div>
            <div class="pipeline-cards" id="pipelineProgress"></div>
          </div>
          <div class="pipeline-stage" data-stage="quality-check">
            <div class="pipeline-stage-header">
              <div class="pipeline-stage-left">
                <span class="pipeline-dot" style="background:#8b5cf6;"></span>
                <span class="pipeline-stage-title">Quality Check</span>
              </div>
              <span class="pipeline-stage-count" id="countQC" style="background:rgba(139,92,246,0.15);color:#8b5cf6;">0</span>
            </div>
            <div class="pipeline-cards" id="pipelineQC"></div>
          </div>
          <div class="pipeline-stage" data-stage="completed">
            <div class="pipeline-stage-header">
              <div class="pipeline-stage-left">
                <span class="pipeline-dot" style="background:#10b981;"></span>
                <span class="pipeline-stage-title">Completed</span>
              </div>
              <span class="pipeline-stage-count" id="countCompleted" style="background:rgba(16,185,129,0.15);color:#10b981;">0</span>
            </div>
            <div class="pipeline-cards" id="pipelineCompleted"></div>
          </div>
        </div>
      </div>

      <!-- Table View -->
      <div id="woTableView" style="display:none;">
        <div class="panel animate-fade-in-up">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon">\u{1F4CB}</span> All Work Orders</div>
          </div>
          <div class="panel-body" style="padding:0;overflow-x:auto;">
            <table class="data-table">
              <thead>
                <tr><th>Work Order</th><th>Customer</th><th>Vehicle</th><th>Service</th><th>Technician</th><th>Status</th><th>Amount</th><th>Actions</th></tr>
              </thead>
              <tbody id="serviceHistoryBody"></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Service Packages -->
      <div class="panel animate-fade-in-up" style="animation-delay:0.15s;margin-top:24px;">
        <div class="panel-header">
          <div class="panel-title"><span class="panel-title-icon">\u{1F4E6}</span> Service Packages</div>
          <div class="panel-actions"><button class="btn btn-ghost btn-sm">Manage Packages</button></div>
        </div>
        <div class="panel-body">
          <div class="service-packages" id="servicePackages"></div>
        </div>
      </div>

      <!-- New Work Order Modal -->
      <div class="modal-overlay" id="serviceModal" style="display:none;">
        <div class="modal">
          <div class="modal-header">
            <h3>\u{1F527} New Work Order</h3>
            <button class="modal-close" onclick="Pages.services.closeModal()">\u2715</button>
          </div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Customer</label><span class="input-icon">\u{1F464}</span><input type="text" class="form-input" id="woCustomer" placeholder="Customer name"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Phone</label><span class="input-icon">\u{1F4F1}</span><input type="text" class="form-input" id="woPhone" placeholder="(555) 000-0000"></div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Vehicle</label><span class="input-icon">\u{1F697}</span><input type="text" class="form-input" id="woVehicle" placeholder="Year Make Model"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Mileage</label><span class="input-icon">\u{1F6E3}\uFE0F</span><input type="text" class="form-input" id="woMileage" placeholder="Current mileage"></div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Service Type</label><span class="input-icon">\u{1F527}</span>
                <select class="form-select" id="woService"><option>Full Synthetic Oil Change</option><option>Conventional Oil Change</option><option>High Mileage Oil Change</option><option>European Synthetic Oil Change</option><option>Diesel Oil Change</option><option>EV Fluid Service</option></select>
              </div>
              <div class="form-group" style="flex:1;"><label class="form-label">Assign Technician</label><span class="input-icon">\u{1F9D1}\u200D\u{1F527}</span>
                <select class="form-select" id="woTechnician"><option>Mike Johnson</option><option>Dave Wilson</option><option>Sarah Lee</option><option>Tom Hardy</option></select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Service Bay</label><span class="input-icon">\u{1F17F}\uFE0F</span>
                <select class="form-select" id="woBay"><option>Bay 1</option><option>Bay 2</option><option>Bay 3</option><option>Bay 4</option></select>
              </div>
              <div class="form-group" style="flex:1;"><label class="form-label">Priority</label><span class="input-icon">\u{1F6A9}</span>
                <select class="form-select" id="woPriority"><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select>
              </div>
            </div>
            <div class="form-group"><label class="form-label">Additional Notes</label><textarea class="form-input" id="woNotes" style="padding-left:16px;height:80px;resize:vertical;" placeholder="Mileage, special requests, observations..."></textarea></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.services.closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="Pages.services.saveWorkOrder()">Create Work Order</button>
          </div>
        </div>
      </div>

      <!-- Work Order Detail Modal -->
      <div class="modal-overlay" id="woDetailModal" style="display:none;">
        <div class="modal modal-wide">
          <div class="modal-header">
            <h3>\u{1F4CB} Work Order Details</h3>
            <button class="modal-close" onclick="Pages.services.closeDetail()">\u2715</button>
          </div>
          <div class="modal-body" id="woDetailBody"></div>
          <div class="modal-footer" id="woDetailFooter"></div>
        </div>
      </div>
    `;
  },

  async init() {
    await Promise.all([this._loadWorkOrders(), this._loadStats(), this._loadPackages()]);
  },

  async _loadWorkOrders() {
    try {
      const params = { page: 1, limit: 200 };
      if (this._searchQuery) params.search = this._searchQuery;
      const res = await electronAPI.getWorkOrders(params);
      if (res.success) {
        const orders = res.data || [];
        this._groupByStage(orders);
        this._renderAllPipelines();
        this._renderHistory();
      } else {
        showToast('error', res.message || 'Failed to load work orders');
      }
    } catch (err) {
      console.error('Error loading work orders:', err);
      showToast('error', 'Failed to load work orders');
    }
  },

  async _loadStats() {
    try {
      const res = await electronAPI.getWorkOrderStats();
      if (res.success) {
        const d = res.data || {};
        this._stats = {
          pending: d.pending || 0,
          inProgress: d.inProgress || 0,
          qualityCheck: d.qualityCheck || 0,
          completed: d.completed || 0,
          todayRevenue: d.todayRevenue || 0
        };
        this._renderStats();
      }
    } catch (err) {
      console.error('Error loading work order stats:', err);
    }
  },

  async _loadPackages() {
    try {
      const res = await electronAPI.getPricingServices();
      if (res.success) {
        this._packages = res.data || [];
        this._renderPackages();
      }
    } catch (err) {
      console.error('Error loading service packages:', err);
    }
  },

  _normalizeWorkOrder(wo) {
    const customerName = typeof wo.customer === 'object'
      ? (wo.customer.name || ((wo.customer.firstName || '') + ' ' + (wo.customer.lastName || '')).trim())
      : (wo.customer || '');
    return {
      id: wo.workOrderNumber || wo._id || '',
      _id: wo._id || '',
      customer: customerName,
      phone: wo.phone || '',
      email: wo.email || '',
      vehicle: wo.vehicle || '',
      vin: wo.vin || '',
      mileage: wo.mileage || '',
      service: wo.service || '',
      amount: typeof wo.amount === 'number' ? wo.amount : parseFloat(wo.amount) || 0,
      time: wo.scheduledTime || '',
      bay: wo.bay || '',
      tech: wo.technician || '',
      progress: wo.progress || 0,
      priority: wo.priority || 'normal',
      notes: wo.notes || '',
      stage: wo.stage || 'pending'
    };
  },

  _groupByStage(orders) {
    this._pipeline = { pending: [], progress: [], qc: [], completed: [] };
    const stageMap = {
      'pending': 'pending',
      'in-progress': 'progress',
      'quality-check': 'qc',
      'completed': 'completed'
    };
    orders.forEach(wo => {
      const normalized = this._normalizeWorkOrder(wo);
      const key = stageMap[normalized.stage] || 'pending';
      this._pipeline[key].push(normalized);
    });
  },

  _renderStats() {
    const s = this._stats;
    const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
    el('statPending', s.pending);
    el('statInProgress', s.inProgress);
    el('statQC', s.qualityCheck);
    el('statCompleted', s.completed);
    el('statRevenue', '$' + (s.todayRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  },

  _renderAllPipelines() {
    this._renderPipeline('pipelinePending', this._pipeline.pending, 'pending');
    this._renderPipeline('pipelineProgress', this._pipeline.progress, 'progress');
    this._renderPipeline('pipelineQC', this._pipeline.qc, 'qc');
    this._renderPipeline('pipelineCompleted', this._pipeline.completed, 'completed');
    // Update stage counts
    const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
    el('countPending', this._pipeline.pending.length);
    el('countProgress', this._pipeline.progress.length);
    el('countQC', this._pipeline.qc.length);
    el('countCompleted', this._pipeline.completed.length);
  },

  _renderPipeline(containerId, items, stage) {
    const sc = this._stageColors, si = this._serviceIcons;
    const stageColor = sc[stage];
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = items.map(item => {
      const sIcon = si[item.service] || '\u{1F527}';
      const priorityFlag = item.priority === 'high' ? '<span class="wo-priority-flag" title="High Priority">\u{1F6A9}</span>' : item.priority === 'urgent' ? '<span class="wo-priority-flag urgent" title="Urgent">\u{1F534}</span>' : '';
      return `
      <div class="wo-card" data-id="${item._id}">
        <div class="wo-card-stripe" style="background:${stageColor};"></div>
        <div class="wo-card-inner">
          <div class="wo-card-top">
            <span class="wo-card-id">${item.id}</span>
            <div class="wo-card-top-right">
              ${priorityFlag}
              ${item.time ? `<span class="wo-card-time">${item.time}</span>` : ''}
            </div>
          </div>
          <div class="wo-card-customer">
            <div class="wo-card-avatar" style="background:linear-gradient(135deg,${stageColor},${stageColor}88);">${item.customer.split(' ').map(n=>n[0]).join('')}</div>
            <div class="wo-card-cust-info">
              <span class="wo-card-name">${item.customer}</span>
              <span class="wo-card-vehicle">\u{1F697} ${item.vehicle}</span>
            </div>
          </div>
          <div class="wo-card-service-row">
            <span class="wo-card-service-icon">${sIcon}</span>
            <span class="wo-card-service-name">${item.service}</span>
          </div>
          ${stage === 'progress' ? `
            <div class="wo-progress-section">
              <div class="wo-progress-header">
                <span>\u{1F9D1}\u200D\u{1F527} ${item.tech}</span>
                <span class="wo-progress-pct">${item.progress}%</span>
              </div>
              <div class="wo-progress-track">
                <div class="wo-progress-fill" style="width:${item.progress}%;background:${stageColor};"></div>
              </div>
            </div>
          ` : ''}
          ${(stage === 'qc' || stage === 'completed') && item.tech ? `<div class="wo-card-tech">\u{1F9D1}\u200D\u{1F527} ${item.tech} \u00B7 ${item.bay || ''}</div>` : ''}
          ${stage === 'pending' && item.bay ? `<div class="wo-card-tech">\u{1F17F}\uFE0F ${item.bay}</div>` : ''}
          <div class="wo-card-footer">
            <span class="wo-card-amount">$${item.amount.toFixed(2)}</span>
            <div class="wo-card-btns">
              <button class="btn btn-ghost btn-sm" onclick="Pages.services.viewDetail('${item._id}')">\u{1F441}\uFE0F</button>
              ${stage === 'pending' ? `<button class="btn btn-sm btn-primary" onclick="Pages.services.changeStage('${item._id}','in-progress')">Start</button>` : ''}
              ${stage === 'progress' ? `<button class="btn btn-sm btn-primary" onclick="Pages.services.changeStage('${item._id}','quality-check')">Finish</button>` : ''}
              ${stage === 'qc' ? `<button class="btn btn-sm btn-primary" onclick="Pages.services.changeStage('${item._id}','completed')">Approve</button>` : ''}
              ${stage === 'completed' ? `<button class="btn btn-sm btn-ghost" onclick="showToast('info','Generating invoice...')">\u{1F9FE}</button>` : ''}
            </div>
          </div>
        </div>
      </div>`;
    }).join('');
  },

  _renderHistory() {
    const stages = [
      { items: this._pipeline.completed, stage: 'completed' },
      { items: this._pipeline.qc, stage: 'qc' },
      { items: this._pipeline.progress, stage: 'progress' },
      { items: this._pipeline.pending, stage: 'pending' }
    ];
    const badgeMap = { pending: 'info', progress: 'warning', qc: 'info', completed: 'success' };
    const labelMap = { pending: 'Pending', progress: 'In Progress', qc: 'Quality Check', completed: 'Completed' };
    let html = '';
    stages.forEach(({ items, stage }) => {
      items.forEach(s => {
        html += `<tr>
          <td><span class="service-id">${s.id}</span></td>
          <td><div class="table-customer"><div class="table-avatar">${s.customer.split(' ').map(n=>n[0]).join('')}</div><div><div class="table-name">${s.customer}</div><div class="table-sub">${s.phone}</div></div></div></td>
          <td>${s.vehicle}</td><td>${s.service}</td>
          <td>${s.tech || '<span style="color:var(--text-muted);">Unassigned</span>'}</td>
          <td><span class="badge badge-${badgeMap[stage]}"><span class="badge-dot"></span>${labelMap[stage]}</span></td>
          <td><span class="table-amount">$${s.amount.toFixed(2)}</span></td>
          <td><button class="btn btn-ghost btn-sm" onclick="Pages.services.viewDetail('${s._id}')">\u{1F441}\uFE0F View</button></td>
        </tr>`;
      });
    });
    const body = document.getElementById('serviceHistoryBody');
    if (body) body.innerHTML = html;
  },

  _renderPackages() {
    const container = document.getElementById('servicePackages');
    if (!container) return;
    const pkgColorMap = { 'Conventional Oil Change': '#10b981', 'Full Synthetic Oil Change': '#3b82f6', 'High Mileage Oil Change': '#f59e0b', 'European Synthetic Oil Change': '#8b5cf6', 'Diesel Oil Change': '#ef4444', 'EV Fluid Service': '#06b6d4' };
    const pkgIconMap = { 'Conventional Oil Change': '\u{1F6E2}\uFE0F', 'Full Synthetic Oil Change': '\u{1F48E}', 'High Mileage Oil Change': '\u{1F3CE}\uFE0F', 'European Synthetic Oil Change': '\u{1F1EA}\u{1F1FA}', 'Diesel Oil Change': '\u{1F6FB}', 'EV Fluid Service': '\u26A1' };

    if (this._packages.length === 0) {
      container.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:24px;">No service packages available.</p>';
      return;
    }

    container.innerHTML = this._packages.map((p, idx) => {
      const name = p.name || p.serviceName || '';
      const price = p.price || p.basePrice || 0;
      const desc = p.description || p.desc || '';
      const items = p.items || p.includes || p.addons || [];
      const color = pkgColorMap[name] || p.color || '#3b82f6';
      const icon = pkgIconMap[name] || p.icon || '\u{1F527}';
      const popular = idx === 1 || p.popular;
      return `
      <div class="svc-pkg-card${popular ? ' svc-pkg-popular' : ''}" style="--pkg-color:${color};">
        ${popular ? '<div class="svc-pkg-badge">Most Popular</div>' : ''}
        <div class="svc-pkg-icon">${icon}</div>
        <h4 class="svc-pkg-name">${name}</h4>
        <p class="svc-pkg-desc">${desc}</p>
        <div class="svc-pkg-price">$${Number(price).toFixed(2)}</div>
        <ul class="svc-pkg-items">${(Array.isArray(items) ? items : []).map(i => {
          const itemName = typeof i === 'string' ? i : (i.name || i);
          return `<li><span class="svc-pkg-check" style="color:${color};">\u2713</span> ${itemName}</li>`;
        }).join('')}</ul>
        <button class="btn btn-sm btn-secondary btn-block" style="margin-top:auto;">Select Package</button>
      </div>`;
    }).join('');
  },

  async changeStage(id, newStage) {
    try {
      const res = await electronAPI.updateWorkOrder(id, { stage: newStage });
      if (res.success) {
        const stageLabels = { 'in-progress': 'Started', 'quality-check': 'Sent to QC', 'completed': 'Approved' };
        showToast('success', `Work order ${stageLabels[newStage] || 'updated'}!`);
        await Promise.all([this._loadWorkOrders(), this._loadStats()]);
      } else {
        showToast('error', res.message || 'Failed to update work order');
      }
    } catch (err) {
      console.error('Error updating work order:', err);
      showToast('error', 'Failed to update work order');
    }
  },

  viewDetail(id) {
    const all = [...this._pipeline.pending, ...this._pipeline.progress, ...this._pipeline.qc, ...this._pipeline.completed];
    const wo = all.find(x => x._id === id);
    if (!wo) return;
    const stage = this._pipeline.pending.includes(wo) ? 'pending' : this._pipeline.progress.includes(wo) ? 'progress' : this._pipeline.qc.includes(wo) ? 'qc' : 'completed';
    const sc = this._stageColors, si = this._serviceIcons;
    const sIcon = si[wo.service] || '\u{1F527}';
    const stageLabels = { pending: 'Pending', progress: 'In Progress', qc: 'Quality Check', completed: 'Completed' };
    const badgeMap = { pending: 'info', progress: 'warning', qc: 'info', completed: 'success' };

    document.getElementById('woDetailBody').innerHTML = `
      <div class="wo-detail-header">
        <div class="wo-detail-avatar" style="background:linear-gradient(135deg,${sc[stage]},${sc[stage]}88);">${wo.customer.split(' ').map(n=>n[0]).join('')}</div>
        <div class="wo-detail-title">
          <h3 style="margin:0;color:var(--text-primary);">${wo.customer}</h3>
          <div style="display:flex;gap:8px;align-items:center;margin-top:4px;">
            <span class="badge badge-${badgeMap[stage]}"><span class="badge-dot"></span>${stageLabels[stage]}</span>
            <span style="color:var(--text-muted);font-size:12px;font-family:var(--font-mono);">${wo.id}</span>
            ${wo.priority === 'high' ? '<span style="color:#f59e0b;font-size:11px;font-weight:600;">\u{1F6A9} High Priority</span>' : ''}
          </div>
        </div>
        <div class="wo-detail-amount">$${wo.amount.toFixed(2)}</div>
      </div>

      <div class="appt-detail-grid">
        <div class="appt-detail-section">
          <h4 class="appt-detail-label">\u{1F527} Service Details</h4>
          <div class="appt-detail-rows">
            <div class="appt-detail-row"><span>Service</span><strong>${sIcon} ${wo.service}</strong></div>
            <div class="appt-detail-row"><span>Bay</span><strong>${wo.bay || '\u2014'}</strong></div>
            <div class="appt-detail-row"><span>Time</span><strong>${wo.time || '\u2014'}</strong></div>
            <div class="appt-detail-row"><span>Technician</span><strong>${wo.tech || 'Unassigned'}</strong></div>
            ${stage === 'progress' ? `<div class="appt-detail-row"><span>Progress</span><strong style="color:${sc[stage]};">${wo.progress}%</strong></div>` : ''}
          </div>
        </div>
        <div class="appt-detail-section">
          <h4 class="appt-detail-label">\u{1F464} Customer</h4>
          <div class="appt-detail-rows">
            <div class="appt-detail-row"><span>Name</span><strong>${wo.customer}</strong></div>
            <div class="appt-detail-row"><span>Phone</span><strong>${wo.phone}</strong></div>
            <div class="appt-detail-row"><span>Email</span><strong>${wo.email}</strong></div>
          </div>
        </div>
        <div class="appt-detail-section">
          <h4 class="appt-detail-label">\u{1F697} Vehicle</h4>
          <div class="appt-detail-rows">
            <div class="appt-detail-row"><span>Vehicle</span><strong>${wo.vehicle}</strong></div>
            <div class="appt-detail-row"><span>VIN</span><strong style="font-family:var(--font-mono);font-size:11px;">${wo.vin}</strong></div>
            <div class="appt-detail-row"><span>Mileage</span><strong>${wo.mileage}</strong></div>
          </div>
        </div>
        <div class="appt-detail-section">
          <h4 class="appt-detail-label">\u{1F4CA} Status</h4>
          <div class="appt-detail-rows">
            <div class="appt-detail-row"><span>Status</span><strong style="color:${sc[stage]};">${stageLabels[stage]}</strong></div>
            <div class="appt-detail-row"><span>Priority</span><strong>${wo.priority === 'high' ? '\u{1F6A9} High' : 'Normal'}</strong></div>
            <div class="appt-detail-row"><span>Amount</span><strong style="color:var(--primary);">$${wo.amount.toFixed(2)}</strong></div>
          </div>
        </div>
      </div>

      ${wo.notes ? `<div class="appt-detail-notes"><h4 class="appt-detail-label">\u{1F4DD} Notes</h4><p>${wo.notes}</p></div>` : ''}

      ${stage === 'progress' ? `
        <div class="appt-detail-notes">
          <h4 class="appt-detail-label">\u231B Service Progress</h4>
          <div class="wo-progress-track" style="height:8px;margin-top:8px;">
            <div class="wo-progress-fill" style="width:${wo.progress}%;background:${sc[stage]};height:100%;"></div>
          </div>
          <p style="margin-top:6px;font-size:12px;color:var(--text-muted);">Estimated ${wo.progress}% complete \u2014 ${wo.tech} is working on this order.</p>
        </div>
      ` : ''}
    `;

    const woId = wo._id;
    const nextAction = stage === 'pending' ? `<button class="btn btn-primary" onclick="Pages.services.changeStage('${woId}','in-progress');Pages.services.closeDetail();">\u25B6\uFE0F Start Service</button>`
      : stage === 'progress' ? `<button class="btn btn-primary" onclick="Pages.services.changeStage('${woId}','quality-check');Pages.services.closeDetail();">\u2705 Send to QC</button>`
      : stage === 'qc' ? `<button class="btn btn-primary" onclick="Pages.services.changeStage('${woId}','completed');Pages.services.closeDetail();">\u2705 Approve & Complete</button>`
      : `<button class="btn btn-primary" onclick="showToast('info','Generating invoice...');Pages.services.closeDetail();">\u{1F9FE} Generate Invoice</button>`;

    document.getElementById('woDetailFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Pages.services.closeDetail()">Close</button>
      <button class="btn btn-secondary" onclick="showToast('info','Opening print view...')">\u{1F5A8}\uFE0F Print</button>
      ${nextAction}
    `;
    document.getElementById('woDetailModal').style.display = 'flex';
  },

  closeDetail() { document.getElementById('woDetailModal').style.display = 'none'; },

  setView(view) {
    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-view="${view}"]`).classList.add('active');
    document.getElementById('woBoardView').style.display = view === 'board' ? 'block' : 'none';
    document.getElementById('woTableView').style.display = view === 'table' ? 'block' : 'none';
  },

  _onSearch(query) {
    this._searchQuery = query;
    const q = query.toLowerCase();
    // Search board cards
    document.querySelectorAll('.wo-card').forEach(card => {
      card.style.display = card.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
    // Search table rows
    document.querySelectorAll('#serviceHistoryBody tr').forEach(row => {
      row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  },

  search(query) { this._onSearch(query); },
  openModal() { document.getElementById('serviceModal').style.display = 'flex'; },
  closeModal() { document.getElementById('serviceModal').style.display = 'none'; },

  async saveWorkOrder() {
    const customer = (document.getElementById('woCustomer')?.value || '').trim();
    const phone = (document.getElementById('woPhone')?.value || '').trim();
    const vehicle = (document.getElementById('woVehicle')?.value || '').trim();
    const mileage = (document.getElementById('woMileage')?.value || '').trim();
    const service = document.getElementById('woService')?.value || '';
    const technician = document.getElementById('woTechnician')?.value || '';
    const bay = document.getElementById('woBay')?.value || '';
    const priority = document.getElementById('woPriority')?.value || 'normal';
    const notes = (document.getElementById('woNotes')?.value || '').trim();

    if (!customer) { showToast('error', 'Customer name is required'); return; }
    if (!vehicle) { showToast('error', 'Vehicle is required'); return; }

    try {
      const res = await electronAPI.createWorkOrder({ customer, phone, vehicle, mileage, service, technician, bay, priority, notes });
      if (res.success) {
        showToast('success', 'Work order created!');
        this.closeModal();
        await Promise.all([this._loadWorkOrders(), this._loadStats()]);
      } else {
        showToast('error', res.message || 'Failed to create work order');
      }
    } catch (err) {
      console.error('Error creating work order:', err);
      showToast('error', 'Failed to create work order');
    }
  }
};