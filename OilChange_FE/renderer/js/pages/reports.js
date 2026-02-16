// ========================================
// Reports Page
// ========================================
window.Pages = window.Pages || {};

Pages.reports = {
  title: 'Reports',
  icon: '',

  // Fallback hardcoded data (used when API returns empty or fails)
  _fallbackReportTypes: [
    { id: 'daily-summary', name: 'Daily Summary Report', icon: '', description: 'Overview of services, revenue, and key metrics for a single day.', category: 'Operations', lastGenerated: '2024-01-15', format: 'PDF' },
    { id: 'weekly-revenue', name: 'Weekly Revenue Report', icon: '', description: 'Detailed revenue breakdown by service type, payment method, and technician.', category: 'Financial', lastGenerated: '2024-01-14', format: 'PDF' },
    { id: 'monthly-services', name: 'Monthly Service Report', icon: '', description: 'Count and details of all services performed, organized by type and tech.', category: 'Operations', lastGenerated: '2024-01-01', format: 'PDF / CSV' },
    { id: 'customer-report', name: 'Customer Activity Report', icon: '', description: 'Customer visits, spending patterns, loyalty tier movement, and retention.', category: 'Customer', lastGenerated: '2024-01-12', format: 'PDF' },
    { id: 'inventory-usage', name: 'Inventory Usage Report', icon: '', description: 'Parts and oil consumption, reorder alerts, and supplier spending.', category: 'Inventory', lastGenerated: '2024-01-10', format: 'CSV' },
    { id: 'employee-performance', name: 'Employee Performance', icon: '', description: 'Service count, avg completion time, customer ratings per technician.', category: 'HR', lastGenerated: '2024-01-08', format: 'PDF' },
    { id: 'tax-report', name: 'Tax & Compliance Report', icon: '', description: 'Revenue, expenses, and tax calculations for compliance filing.', category: 'Financial', lastGenerated: '2023-12-31', format: 'PDF / CSV' },
    { id: 'custom-report', name: 'Custom Report Builder', icon: '', description: 'Build a custom report by selecting data sources, filters, and output.', category: 'Custom', lastGenerated: 'N/A', format: 'Any' }
  ],

  _fallbackRecentReports: [
    { name: 'Daily Summary - Jan 15', type: 'Daily Summary Report', date: '2024-01-15', size: '245 KB', format: 'PDF', status: 'ready' },
    { name: 'Weekly Revenue - Week 2', type: 'Weekly Revenue Report', date: '2024-01-14', size: '512 KB', format: 'PDF', status: 'ready' },
    { name: 'January Inventory', type: 'Inventory Usage Report', date: '2024-01-10', size: '128 KB', format: 'CSV', status: 'ready' },
    { name: 'Q4 Tax Report', type: 'Tax & Compliance Report', date: '2023-12-31', size: '1.2 MB', format: 'PDF', status: 'ready' },
    { name: 'Employee Perf - Dec', type: 'Employee Performance', date: '2023-12-28', size: '340 KB', format: 'PDF', status: 'ready' },
    { name: 'Custom Loyalty Tier', type: 'Custom Report Builder', date: '2024-01-05', size: '98 KB', format: 'CSV', status: 'ready' }
  ],

  _fallbackSchedules: [
    { report: 'Daily Summary Report', frequency: 'Daily', time: '11:00 PM', recipients: 'admin@oilchange.com', active: true },
    { report: 'Weekly Revenue Report', frequency: 'Weekly (Sun)', time: '8:00 AM', recipients: 'admin@oilchange.com, manager@oilchange.com', active: true },
    { report: 'Monthly Service Report', frequency: '1st of Month', time: '6:00 AM', recipients: 'admin@oilchange.com', active: true },
    { report: 'Tax & Compliance Report', frequency: 'Quarterly', time: '12:00 AM', recipients: 'accounting@oilchange.com', active: false }
  ],

  // Cached API data
  _reportTypes: null,
  _recentReports: null,
  _schedules: null,

  render() {
    const typeCount = (this._reportTypes || this._fallbackReportTypes).length;
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left"><h2 class="page-subtitle">Generate & Manage Reports</h2></div>
        <div class="toolbar-right">
          <div class="filter-tabs" id="reportCategoryTabs">
            <button class="filter-tab active" data-cat="all">All<span class="filter-count">${typeCount}</span></button>
            <button class="filter-tab" data-cat="Operations">Operations</button>
            <button class="filter-tab" data-cat="Financial">Financial</button>
            <button class="filter-tab" data-cat="Customer">Customer</button>
            <button class="filter-tab" data-cat="Inventory">Inventory</button>
          </div>
        </div>
      </div>

      <!-- Report Type Cards -->
      <div class="reports-type-grid animate-fade-in-up" style="animation-delay:0.05s;" id="reportTypesGrid"></div>

      <!-- Report History + Scheduled Reports -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:24px;">

        <!-- Recent Reports -->
        <div class="panel animate-fade-in-up" style="animation-delay:0.15s;">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon"></span> Recent Reports</div>
            <div class="panel-actions"><button class="btn btn-ghost btn-sm">View All</button></div>
          </div>
          <div class="panel-body" style="padding:0;overflow:auto;">
            <table class="data-table" style="font-size:13px;">
              <thead><tr><th>Report</th><th>Date</th><th>Size</th><th>Download</th></tr></thead>
              <tbody id="recentReportsBody"></tbody>
            </table>
          </div>
        </div>

        <!-- Scheduled Reports -->
        <div class="panel animate-fade-in-up" style="animation-delay:0.2s;">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon"></span> Scheduled Reports</div>
            <div class="panel-actions"><button class="btn btn-primary btn-sm">+ Schedule</button></div>
          </div>
          <div class="panel-body" style="padding:0;overflow:auto;">
            <table class="data-table" style="font-size:13px;">
              <thead><tr><th>Report</th><th>Frequency</th><th>Time</th><th>Status</th></tr></thead>
              <tbody id="scheduledReportsBody"></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Generate Report Modal -->
      <div class="modal-overlay" id="generateReportModal" style="display:none;">
        <div class="modal">
          <div class="modal-header"><h3> Generate Report</h3><button class="modal-close" onclick="Pages.reports.closeModal()"></button></div>
          <div class="modal-body">
            <div class="report-modal-type" id="modalReportType"></div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Start Date</label><span class="input-icon"></span><input type="date" class="form-input" id="reportStartDate" value="2024-01-01"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">End Date</label><span class="input-icon"></span><input type="date" class="form-input" id="reportEndDate" value="2024-01-15"></div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Format</label><span class="input-icon"></span>
                <select class="form-select" id="reportFormat"><option>PDF</option><option>CSV</option><option>Excel</option></select>
              </div>
              <div class="form-group" style="flex:1;"><label class="form-label">Email To (optional)</label><span class="input-icon"></span><input type="email" class="form-input" id="reportEmail" placeholder="email@example.com"></div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.reports.closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="Pages.reports.handleGenerate()">Generate</button>
          </div>
        </div>
      </div>
    `;
  },

  async init() {
    // Fire all API calls in parallel
    const [typesRes, recentRes, schedulesRes] = await Promise.allSettled([
      window.electronAPI.getReportTypes(),
      window.electronAPI.getRecentReports(),
      window.electronAPI.getReportSchedules()
    ]);

    // Extract data; fall back to hardcoded arrays when API returns empty or fails
    const typesData = typesRes.status === 'fulfilled' && typesRes.value?.success && typesRes.value.data?.length
      ? typesRes.value.data : null;
    const recentData = recentRes.status === 'fulfilled' && recentRes.value?.success && recentRes.value.data?.length
      ? recentRes.value.data : null;
    const schedulesData = schedulesRes.status === 'fulfilled' && schedulesRes.value?.success && schedulesRes.value.data?.length
      ? schedulesRes.value.data : null;

    this._reportTypes   = typesData    || this._fallbackReportTypes;
    this._recentReports = recentData   || this._fallbackRecentReports;
    this._schedules     = schedulesData || this._fallbackSchedules;

    // Update the "All" tab count now that we have real data
    const allTab = document.querySelector('#reportCategoryTabs .filter-tab[data-cat="all"]');
    if (allTab) {
      const countSpan = allTab.querySelector('.filter-count');
      if (countSpan) countSpan.textContent = this._reportTypes.length;
    }

    this._renderReportTypes('all');
    this._renderRecentReports();
    this._renderScheduledReports();
    this._initCategoryTabs();
  },

  _renderReportTypes(category) {
    const filtered = category === 'all' ? this._reportTypes : this._reportTypes.filter(r => r.category === category);
    const catColors = { Operations: '#3b82f6', Financial: '#10b981', Customer: '#f59e0b', Inventory: '#8b5cf6', HR: '#f43f5e', Custom: '#64748b' };
    document.getElementById('reportTypesGrid').innerHTML = filtered.map(r => `
      <div class="report-type-card" onclick="Pages.reports.openModal('${r.id}')">
        <div class="report-type-icon">${r.icon}</div>
        <div class="report-type-info">
          <div class="report-type-name">${r.name}</div>
          <div class="report-type-desc">${r.description}</div>
          <div class="report-type-meta">
            <span class="badge" style="background:${catColors[r.category]}20;color:${catColors[r.category]};border:1px solid ${catColors[r.category]}30;font-size:9px;">${r.category}</span>
            <span style="color:var(--text-muted);font-size:11px;">Format: ${r.format}</span>
            <span style="color:var(--text-muted);font-size:11px;">Last: ${r.lastGenerated}</span>
          </div>
        </div>
        <div class="report-type-arrow"></div>
      </div>
    `).join('');
  },

  _renderRecentReports() {
    const formatIcons = { PDF: '', CSV: '' };
    document.getElementById('recentReportsBody').innerHTML = this._recentReports.map(r => `
      <tr>
        <td><div class="table-name" style="font-size:12px;">${r.name}</div><div class="table-sub" style="font-size:10px;">${r.type}</div></td>
        <td style="white-space:nowrap;">${r.date}</td>
        <td>${r.size}</td>
        <td>
          <button class="btn btn-ghost btn-sm" style="font-size:11px;" onclick="showToast('info','Downloading ${r.name}...')">${formatIcons[r.format] || ''} ${r.format}</button>
        </td>
      </tr>
    `).join('');
  },

  _renderScheduledReports() {
    document.getElementById('scheduledReportsBody').innerHTML = this._schedules.map(s => `
      <tr>
        <td><div class="table-name" style="font-size:12px;">${s.report}</div></td>
        <td style="font-size:12px;">${s.frequency}</td>
        <td style="font-size:12px;">${s.time}</td>
        <td><span class="badge badge-${s.active ? 'success' : 'warning'}"><span class="badge-dot"></span>${s.active ? 'Active' : 'Paused'}</span></td>
      </tr>
    `).join('');
  },

  _initCategoryTabs() {
    document.querySelectorAll('#reportCategoryTabs .filter-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#reportCategoryTabs .filter-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this._renderReportTypes(tab.dataset.cat);
      });
    });
  },

  // Track which report is selected in the modal
  _selectedReportId: null,

  openModal(reportId) {
    this._selectedReportId = reportId;
    const r = this._reportTypes.find(t => t.id === reportId);
    if (r) {
      document.getElementById('modalReportType').innerHTML = `<div style="display:flex;align-items:center;gap:12px;padding:12px 16px;background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:var(--radius-md);margin-bottom:16px;"><span style="font-size:28px;">${r.icon}</span><div><div style="font-weight:600;color:var(--text-primary);">${r.name}</div><div style="font-size:12px;color:var(--text-muted);">${r.description}</div></div></div>`;
    }
    document.getElementById('generateReportModal').style.display = 'flex';
  },

  closeModal() {
    document.getElementById('generateReportModal').style.display = 'none';
    this._selectedReportId = null;
  },

  async handleGenerate() {
    const data = {
      reportId:  this._selectedReportId,
      startDate: document.getElementById('reportStartDate').value,
      endDate:   document.getElementById('reportEndDate').value,
      format:    document.getElementById('reportFormat').value,
      email:     document.getElementById('reportEmail').value || undefined
    };

    this.closeModal();

    try {
      const res = await window.electronAPI.generateReport(data);
      if (res?.success) {
        showToast('success', 'Report generation started!');
      } else {
        showToast('error', res?.message || 'Failed to generate report.');
      }
    } catch (err) {
      console.error('Generate report error:', err);
      showToast('error', 'Failed to generate report.');
    }
  }
};
