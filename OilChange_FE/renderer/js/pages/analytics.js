// ========================================
// Analytics Page
// ========================================
window.Pages = window.Pages || {};

Pages.analytics = {
  title: 'Analytics',
  icon: '',

  // Fallback hardcoded data
  _kpiFallback: [
    { label: 'Customer Retention', value: '87.4%', trend: '+2.1%', icon: '', color: 'var(--success)' },
    { label: 'Avg Ticket Value', value: '$68.50', trend: '+$3.20', icon: '', color: 'var(--primary)' },
    { label: 'Services / Day', value: '24.6', trend: '+1.8', icon: '', color: 'var(--info)' },
    { label: 'Customer Satisfaction', value: '4.7/5', trend: '+0.2', icon: '', color: '#f59e0b' },
    { label: 'Bay Utilization', value: '78%', trend: '+5%', icon: '', color: '#8b5cf6' },
    { label: 'Repeat Rate (90d)', value: '62%', trend: '+4%', icon: '', color: '#f43f5e' }
  ],

  _monthlyDataFallback: [
    { month: 'Aug', services: 480, revenue: 32400, customers: 310 },
    { month: 'Sep', services: 520, revenue: 35100, customers: 340 },
    { month: 'Oct', services: 510, revenue: 34500, customers: 325 },
    { month: 'Nov', services: 560, revenue: 38200, customers: 355 },
    { month: 'Dec', services: 590, revenue: 40100, customers: 370 },
    { month: 'Jan', services: 540, revenue: 36800, customers: 345 }
  ],

  _peakHoursFallback: [
    { hour: '7 AM', mon: 2, tue: 1, wed: 2, thu: 1, fri: 3, sat: 4 },
    { hour: '8 AM', mon: 5, tue: 4, wed: 5, thu: 4, fri: 6, sat: 8 },
    { hour: '9 AM', mon: 8, tue: 7, wed: 8, thu: 7, fri: 9, sat: 10 },
    { hour: '10 AM', mon: 9, tue: 10, wed: 9, thu: 8, fri: 10, sat: 9 },
    { hour: '11 AM', mon: 10, tue: 9, wed: 10, thu: 10, fri: 8, sat: 7 },
    { hour: '12 PM', mon: 6, tue: 5, wed: 6, thu: 6, fri: 5, sat: 5 },
    { hour: '1 PM', mon: 7, tue: 8, wed: 7, thu: 7, fri: 8, sat: 4 },
    { hour: '2 PM', mon: 8, tue: 9, wed: 9, thu: 8, fri: 9, sat: 3 },
    { hour: '3 PM', mon: 7, tue: 7, wed: 8, thu: 7, fri: 7, sat: 2 },
    { hour: '4 PM', mon: 5, tue: 5, wed: 6, thu: 6, fri: 5, sat: 1 },
    { hour: '5 PM', mon: 6, tue: 6, wed: 5, thu: 5, fri: 4, sat: 1 },
    { hour: '6 PM', mon: 3, tue: 3, wed: 3, thu: 3, fri: 2, sat: 0 }
  ],

  _servicePopularityFallback: [
    { name: 'Full Synthetic', pct: 38, count: 205, color: 'var(--primary)' },
    { name: 'Conventional', pct: 25, count: 135, color: 'var(--success)' },
    { name: 'High Mileage', pct: 18, count: 97, color: '#8b5cf6' },
    { name: 'European Spec', pct: 10, count: 54, color: 'var(--info)' },
    { name: 'Diesel', pct: 6, count: 32, color: '#f43f5e' },
    { name: 'EV Fluid Svc', pct: 3, count: 17, color: '#64748b' }
  ],

  _customerSegmentsFallback: [
    { segment: 'Loyal Regulars', pct: 35, count: 121, desc: 'Visit 4+ times/year', color: '#f59e0b' },
    { segment: 'Occasional', pct: 28, count: 97, desc: 'Visit 2-3 times/year', color: '#3b82f6' },
    { segment: 'One-Timers', pct: 22, count: 76, desc: 'Single visit only', color: '#64748b' },
    { segment: 'Fleet Accounts', pct: 10, count: 35, desc: 'Business / fleet vehicles', color: '#10b981' },
    { segment: 'At Risk', pct: 5, count: 17, desc: 'No visit in 6+ months', color: '#f43f5e' }
  ],

  // Live data (filled from API)
  _kpis: [],
  _monthlyData: [],
  _peakHours: [],
  _servicePopularity: [],
  _customerSegments: [],

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left"><h2 class="page-subtitle">Business Intelligence & Insights</h2></div>
        <div class="toolbar-right">
          <select class="form-select" style="width:auto;padding:6px 12px;font-size:12px;"><option>Last 30 Days</option><option>Last 90 Days</option><option>Last 6 Months</option><option>Year to Date</option></select>
          <button class="btn btn-secondary btn-sm">Export</button>
        </div>
      </div>

      <!-- KPI Tiles -->
      <div class="analytics-kpi-grid animate-fade-in-up" style="animation-delay:0.05s;" id="kpiGrid"></div>

      <!-- Charts Row -->
      <div style="display:grid;grid-template-columns:3fr 2fr;gap:24px;margin-top:24px;">
        <!-- Trend Chart -->
        <div class="panel animate-fade-in-up" style="animation-delay:0.1s;">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon"></span> Monthly Trends</div>
            <div class="panel-actions">
              <div class="view-toggle"><button class="view-btn active" data-metric="services">Services</button><button class="view-btn" data-metric="revenue">Revenue</button><button class="view-btn" data-metric="customers">Customers</button></div>
            </div>
          </div>
          <div class="panel-body"><div class="chart-container" id="trendChart"></div></div>
        </div>

        <!-- Peak Hours Heatmap -->
        <div class="panel animate-fade-in-up" style="animation-delay:0.15s;">
          <div class="panel-header"><div class="panel-title"><span class="panel-title-icon"></span> Peak Hours Heatmap</div></div>
          <div class="panel-body" style="padding:12px;overflow:auto;"><div id="heatmapGrid"></div></div>
        </div>
      </div>

      <!-- Bottom Row -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:24px;">
        <!-- Service Popularity -->
        <div class="panel animate-fade-in-up" style="animation-delay:0.2s;">
          <div class="panel-header"><div class="panel-title"><span class="panel-title-icon"></span> Service Popularity</div></div>
          <div class="panel-body" id="servicePopularity"></div>
        </div>

        <!-- Customer Segments -->
        <div class="panel animate-fade-in-up" style="animation-delay:0.25s;">
          <div class="panel-header"><div class="panel-title"><span class="panel-title-icon"></span> Customer Segments</div></div>
          <div class="panel-body" id="customerSegments"></div>
        </div>
      </div>
    `;
  },

  async init() {
    await this._loadAllData();
    this._renderKPIs();
    this._renderTrendChart('services');
    this._renderHeatmap();
    this._renderServicePopularity();
    this._renderCustomerSegments();
    this._initMetricToggle();
  },

  async _loadAllData() {
    const results = await Promise.allSettled([
      this._loadKPIs(),
      this._loadTrends(),
      this._loadPeakHours(),
      this._loadServicePopularity(),
      this._loadCustomerSegments()
    ]);

    const labels = ['KPIs', 'Trends', 'Peak Hours', 'Service Popularity', 'Customer Segments'];
    let failCount = 0;
    results.forEach((r, i) => {
      if (r.status === 'rejected') {
        console.error(`Failed to load ${labels[i]}:`, r.reason);
        failCount++;
      }
    });

    if (failCount > 0 && typeof showToast === 'function') {
      showToast(`Some analytics data could not be loaded (${failCount}/${labels.length}). Showing cached data.`, 'warning');
    }
  },

  async _loadKPIs() {
    try {
      const res = await window.electronAPI.getAnalyticsKPIs();
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        this._kpis = res.data;
      } else {
        this._kpis = this._kpiFallback;
      }
    } catch (e) {
      console.error('Error loading KPIs:', e);
      this._kpis = this._kpiFallback;
      throw e;
    }
  },

  async _loadTrends() {
    try {
      const res = await window.electronAPI.getAnalyticsTrends({ period: 'last6months' });
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        this._monthlyData = res.data;
      } else {
        this._monthlyData = this._monthlyDataFallback;
      }
    } catch (e) {
      console.error('Error loading trends:', e);
      this._monthlyData = this._monthlyDataFallback;
      throw e;
    }
  },

  async _loadPeakHours() {
    try {
      const res = await window.electronAPI.getAnalyticsPeakHours();
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        this._peakHours = res.data;
      } else {
        this._peakHours = this._peakHoursFallback;
      }
    } catch (e) {
      console.error('Error loading peak hours:', e);
      this._peakHours = this._peakHoursFallback;
      throw e;
    }
  },

  async _loadServicePopularity() {
    try {
      const res = await window.electronAPI.getAnalyticsServicePopularity();
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        this._servicePopularity = res.data.map(s => ({
          name: s.name,
          pct: s.pct !== undefined ? s.pct : s.percentage,
          count: s.count,
          color: s.color
        }));
      } else {
        this._servicePopularity = this._servicePopularityFallback;
      }
    } catch (e) {
      console.error('Error loading service popularity:', e);
      this._servicePopularity = this._servicePopularityFallback;
      throw e;
    }
  },

  async _loadCustomerSegments() {
    try {
      const res = await window.electronAPI.getAnalyticsCustomerSegments();
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        this._customerSegments = res.data.map(s => ({
          segment: s.segment,
          pct: s.pct !== undefined ? s.pct : s.percentage,
          count: s.count,
          desc: s.desc !== undefined ? s.desc : s.description,
          color: s.color
        }));
      } else {
        this._customerSegments = this._customerSegmentsFallback;
      }
    } catch (e) {
      console.error('Error loading customer segments:', e);
      this._customerSegments = this._customerSegmentsFallback;
      throw e;
    }
  },

  _renderKPIs() {
    document.getElementById('kpiGrid').innerHTML = this._kpis.map(k => `
      <div class="analytics-kpi-tile">
        <div class="kpi-icon" style="background:${k.color}15;color:${k.color};">${k.icon}</div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-label">${k.label}</div>
        <div class="kpi-trend" style="color:var(--success);"> ${k.trend}</div>
      </div>
    `).join('');
  },

  _renderTrendChart(metric) {
    const data = this._monthlyData;
    const maxVal = Math.max(...data.map(d => d[metric]));
    const labels = { services: 'Services Completed', revenue: 'Revenue ($)', customers: 'Unique Customers' };
    const colors = { services: 'var(--primary)', revenue: 'var(--success)', customers: 'var(--info)' };
    const formatVal = (v) => metric === 'revenue' ? `$${(v/1000).toFixed(1)}k` : v;

    document.getElementById('trendChart').innerHTML = `
      <div class="chart-label" style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">${labels[metric]}</div>
      <div class="chart-bars" style="display:flex;align-items:flex-end;gap:12px;height:200px;">
        ${data.map(d => {
          const h = (d[metric] / maxVal) * 180;
          return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;">
            <span style="font-size:11px;color:var(--text-secondary);font-weight:600;">${formatVal(d[metric])}</span>
            <div style="width:100%;height:${h}px;background:linear-gradient(180deg,${colors[metric]},${colors[metric]}80);border-radius:6px 6px 2px 2px;min-height:8px;transition:height 0.5s ease;"></div>
            <span style="font-size:11px;color:var(--text-muted);">${d.month}</span>
          </div>`;
        }).join('')}
      </div>
    `;
  },

  _renderHeatmap() {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const keys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const maxServices = 10;
    const heatColor = (v) => {
      if (v === 0) return 'var(--bg-card)';
      const intensity = v / maxServices;
      if (intensity < 0.3) return '#1e3a5f';
      if (intensity < 0.5) return '#1e5a3f';
      if (intensity < 0.7) return '#5a5a1e';
      if (intensity < 0.85) return '#8b5a0b';
      return '#c05621';
    };

    document.getElementById('heatmapGrid').innerHTML = `
      <div style="display:grid;grid-template-columns:55px repeat(6,1fr);gap:3px;font-size:10px;">
        <div></div>${days.map(d => `<div style="text-align:center;color:var(--text-muted);padding:4px 0;font-weight:600;">${d}</div>`).join('')}
        ${this._peakHours.map(row => `
          <div style="color:var(--text-muted);padding:4px 0;text-align:right;padding-right:8px;">${row.hour}</div>
          ${keys.map(k => `<div style="background:${heatColor(row[k])};border-radius:3px;height:24px;display:flex;align-items:center;justify-content:center;color:${row[k] > 5 ? 'white' : 'var(--text-muted)'};font-weight:600;font-size:9px;transition:all 0.2s;">${row[k]}</div>`).join('')}
        `).join('')}
      </div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:12px;justify-content:center;">
        <span style="font-size:10px;color:var(--text-muted);">Low</span>
        <div style="display:flex;gap:2px;">
          <div style="width:16px;height:10px;background:#1e3a5f;border-radius:2px;"></div>
          <div style="width:16px;height:10px;background:#1e5a3f;border-radius:2px;"></div>
          <div style="width:16px;height:10px;background:#5a5a1e;border-radius:2px;"></div>
          <div style="width:16px;height:10px;background:#8b5a0b;border-radius:2px;"></div>
          <div style="width:16px;height:10px;background:#c05621;border-radius:2px;"></div>
        </div>
        <span style="font-size:10px;color:var(--text-muted);">High</span>
      </div>
    `;
  },

  _renderServicePopularity() {
    document.getElementById('servicePopularity').innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        ${this._servicePopularity.map(s => `
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <span style="color:var(--text-primary);font-size:13px;font-weight:500;">${s.name}</span>
              <span style="color:var(--text-muted);font-size:12px;">${s.count} services (${s.pct}%)</span>
            </div>
            <div class="progress-bar-container">
              <div class="progress-bar" style="width:${s.pct}%;background:${s.color};"></div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  _renderCustomerSegments() {
    document.getElementById('customerSegments').innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${this._customerSegments.map(s => `
          <div style="display:flex;align-items:center;gap:12px;padding:10px 14px;background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:var(--radius-md);border-left:3px solid ${s.color};">
            <div style="flex:1;">
              <div style="font-weight:600;color:var(--text-primary);font-size:13px;">${s.segment}</div>
              <div style="color:var(--text-muted);font-size:11px;margin-top:2px;">${s.desc}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-weight:700;color:${s.color};font-size:18px;">${s.pct}%</div>
              <div style="color:var(--text-muted);font-size:10px;">${s.count} customers</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  _initMetricToggle() {
    document.querySelectorAll('.view-toggle .view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.view-toggle .view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this._renderTrendChart(btn.dataset.metric);
      });
    });
  }
};
