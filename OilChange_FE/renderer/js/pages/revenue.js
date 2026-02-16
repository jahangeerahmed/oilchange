// ========================================
// Revenue Page
// ========================================
window.Pages = window.Pages || {};

Pages.revenue = {
  title: 'Revenue',
  icon: '',

  // Cached API data
  _stats: null,
  _monthlyTrend: null,
  _serviceRevenue: null,
  _dailyData: null,
  _paymentMethods: null,
  _topServices: null,

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left"><h2 class="page-subtitle">Financial Overview & Revenue Tracking</h2></div>
        <div class="toolbar-right">
          <select class="form-select" style="padding:8px 12px;padding-left:12px;width:auto;font-size:12px;">
            <option>This Month</option><option>Last Month</option><option>This Quarter</option><option>This Year</option>
          </select>
          <button class="btn btn-secondary btn-sm">Export Report</button>
        </div>
      </div>

      <!-- Revenue Stats -->
      <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:24px;" id="revenueStatsGrid">
        <div class="stat-card animate-fade-in-up stagger-1">
          <div class="stat-card-header"><div class="stat-icon"></div><div class="stat-trend up" id="statMonthlyTrend"> --</div></div>
          <div class="stat-value" id="statMonthlyRevenue">--</div><div class="stat-label">Monthly Revenue</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-2">
          <div class="stat-card-header"><div class="stat-icon"></div><div class="stat-trend up" id="statDailyTrend"> --</div></div>
          <div class="stat-value" id="statDailyAverage">--</div><div class="stat-label">Daily Average</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-3">
          <div class="stat-card-header"><div class="stat-icon"></div><div class="stat-trend up" id="statTransTrend"> --</div></div>
          <div class="stat-value" id="statTotalTransactions">--</div><div class="stat-label">Total Transactions</div>
        </div>
        <div class="stat-card animate-fade-in-up stagger-4">
          <div class="stat-card-header"><div class="stat-icon"></div><div class="stat-trend up" id="statAvgTrend"> --</div></div>
          <div class="stat-value" id="statAvgTransaction">--</div><div class="stat-label">Avg. Transaction</div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="content-grid" style="margin-bottom:24px;">
        <!-- Monthly Revenue Chart -->
        <div class="panel animate-fade-in-up stagger-1">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon"></span> Monthly Revenue Trend</div>
          </div>
          <div class="panel-body">
            <div id="revenueMonthlyChart" class="chart-container" style="height:220px;"></div>
            <div id="revenueMonthlyLabels" style="display:flex;justify-content:space-between;margin-top:8px;padding:0 4px;"></div>
          </div>
        </div>

        <!-- Revenue by Service Type -->
        <div class="panel animate-fade-in-up stagger-2">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon"></span> Revenue by Service Type</div>
          </div>
          <div class="panel-body">
            <div id="revenueByService"></div>
          </div>
        </div>
      </div>

      <!-- Bottom Row -->
      <div class="content-grid">
        <!-- Daily Revenue This Week -->
        <div class="panel animate-fade-in-up stagger-3">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon"></span> Daily Revenue (This Week)</div>
          </div>
          <div class="panel-body">
            <div id="revenueDailyChart" class="chart-container" style="height:200px;"></div>
            <div id="revenueDailyLabels" style="display:flex;justify-content:space-between;margin-top:8px;padding:0 4px;"></div>
          </div>
        </div>

        <!-- Payment Methods & Top Services -->
        <div class="panel animate-fade-in-up stagger-4">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon"></span> Payment Breakdown</div>
          </div>
          <div class="panel-body">
            <div id="paymentBreakdown"></div>
            <div style="margin-top:24px;border-top:1px solid var(--border-subtle);padding-top:16px;">
              <h4 style="font-size:13px;font-weight:600;color:var(--text-primary);margin-bottom:12px;">Top Performing Services</h4>
              <div id="topServices"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async init() {
    // Fire all API calls in parallel
    const [statsRes, monthlyRes, serviceRes, dailyRes, paymentRes, topRes] = await Promise.allSettled([
      window.electronAPI.getRevenueStats(),
      window.electronAPI.getRevenueMonthlyTrend(),
      window.electronAPI.getRevenueByService(),
      window.electronAPI.getRevenueDailyData(),
      window.electronAPI.getRevenuePaymentMethods(),
      window.electronAPI.getRevenueTopServices()
    ]);

    // Extract data with null fallback on failure
    this._stats        = statsRes.status === 'fulfilled' && statsRes.value?.success ? statsRes.value.data : null;
    this._monthlyTrend = monthlyRes.status === 'fulfilled' && monthlyRes.value?.success ? monthlyRes.value.data : null;
    this._serviceRevenue = serviceRes.status === 'fulfilled' && serviceRes.value?.success ? serviceRes.value.data : null;
    this._dailyData    = dailyRes.status === 'fulfilled' && dailyRes.value?.success ? dailyRes.value.data : null;
    this._paymentMethods = paymentRes.status === 'fulfilled' && paymentRes.value?.success ? paymentRes.value.data : null;
    this._topServices  = topRes.status === 'fulfilled' && topRes.value?.success ? topRes.value.data : null;

    this._renderStats();
    this._renderMonthlyChart();
    this._renderServiceRevenue();
    this._renderDailyChart();
    this._renderPaymentBreakdown();
    this._renderTopServices();
  },

  //  Stats 
  _renderStats() {
    const s = this._stats;
    if (!s) return; // leave placeholders as "--"

    const fmt = (v) => typeof v === 'number' ? '$' + v.toLocaleString() : '--';
    document.getElementById('statMonthlyRevenue').textContent = fmt(s.monthlyRevenue);
    document.getElementById('statDailyAverage').textContent   = fmt(s.dailyAverage);
    document.getElementById('statTotalTransactions').textContent = s.totalTransactions != null ? s.totalTransactions.toLocaleString() : '--';
    document.getElementById('statAvgTransaction').textContent = fmt(s.avgTransaction);

    // Trends  use percentages if the API provides them, otherwise hide
    if (s.monthlyRevenueTrend != null) {
      const el = document.getElementById('statMonthlyTrend');
      const up = s.monthlyRevenueTrend >= 0;
      el.className = 'stat-trend ' + (up ? 'up' : 'down');
      el.textContent = (up ? ' ' : ' ') + Math.abs(s.monthlyRevenueTrend) + '%';
    }
    if (s.dailyAverageTrend != null) {
      const el = document.getElementById('statDailyTrend');
      const up = s.dailyAverageTrend >= 0;
      el.className = 'stat-trend ' + (up ? 'up' : 'down');
      el.textContent = (up ? ' ' : ' ') + Math.abs(s.dailyAverageTrend) + '%';
    }
    if (s.totalTransactionsTrend != null) {
      const el = document.getElementById('statTransTrend');
      const up = s.totalTransactionsTrend >= 0;
      el.className = 'stat-trend ' + (up ? 'up' : 'down');
      el.textContent = (up ? ' ' : ' ') + Math.abs(s.totalTransactionsTrend) + '%';
    }
    if (s.avgTransactionTrend != null) {
      const el = document.getElementById('statAvgTrend');
      const up = s.avgTransactionTrend >= 0;
      el.className = 'stat-trend ' + (up ? 'up' : 'down');
      el.textContent = (up ? ' ' : ' ') + Math.abs(s.avgTransactionTrend) + '%';
    }
  },

  //  Monthly Revenue Chart 
  _renderMonthlyChart() {
    // Fallback data if API didn't return results
    const fallbackData = [
      { month: 'Sep', revenue: 29800 },
      { month: 'Oct', revenue: 31200 },
      { month: 'Nov', revenue: 34500 },
      { month: 'Dec', revenue: 35400 },
      { month: 'Jan', revenue: 36200 },
      { month: 'Feb', revenue: 38750 }
    ];
    const trend = Array.isArray(this._monthlyTrend) && this._monthlyTrend.length ? this._monthlyTrend : fallbackData;
    const data = trend.map(d => d.revenue);
    const labels = trend.map(d => d.month);
    const max = Math.max(...data);

    document.getElementById('revenueMonthlyChart').innerHTML = data.map((v, i) => `
      <div class="chart-bar-group">
        <div class="chart-bar" style="height:${(v / max) * 190}px;background:${i === data.length - 1 ? 'var(--primary)' : 'var(--info)'};opacity:${i === data.length - 1 ? 1 : 0.5};" data-value="$${(v / 1000).toFixed(1)}k"></div>
      </div>
    `).join('');

    // Render month labels
    document.getElementById('revenueMonthlyLabels').innerHTML = labels.map((l, i) =>
      `<span style="font-size:11px;color:${i === labels.length - 1 ? 'var(--text-primary);font-weight:600' : 'var(--text-muted)'}">${l}</span>`
    ).join('');

    // Animate bars
    setTimeout(() => {
      document.querySelectorAll('#revenueMonthlyChart .chart-bar').forEach((b, i) => {
        const h = b.style.height;
        b.style.height = '4px';
        setTimeout(() => b.style.height = h, i * 80);
      });
    }, 200);
  },

  //  Revenue by Service 
  _renderServiceRevenue() {
    const fallbackServices = [
      { name: 'Full Synthetic', revenue: 18250, pct: 47, color: 'var(--primary)' },
      { name: 'Conventional', revenue: 8800, pct: 23, color: 'var(--info)' },
      { name: 'High Mileage', revenue: 5400, pct: 14, color: 'var(--warning)' },
      { name: 'European Synthetic', revenue: 3600, pct: 9, color: '#8b5cf6' },
      { name: 'Diesel', revenue: 1650, pct: 4, color: 'var(--success)' },
      { name: 'EV Fluid Service', revenue: 1050, pct: 3, color: '#ec4899' }
    ];

    const serviceColors = ['var(--primary)', 'var(--info)', 'var(--warning)', '#8b5cf6', 'var(--success)', '#ec4899'];
    let services;
    if (Array.isArray(this._serviceRevenue) && this._serviceRevenue.length) {
      services = this._serviceRevenue.map((s, i) => ({
        name: s.name,
        revenue: s.revenue,
        pct: s.pct ?? s.percentage ?? 0,
        color: s.color || serviceColors[i % serviceColors.length]
      }));
    } else {
      services = fallbackServices;
    }

    document.getElementById('revenueByService').innerHTML = services.map(s => `
      <div style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <div style="width:10px;height:10px;border-radius:50%;background:${s.color};"></div>
            <span style="font-size:13px;color:var(--text-secondary);">${s.name}</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <span class="font-mono" style="font-size:13px;font-weight:600;color:var(--text-primary);">$${s.revenue.toLocaleString()}</span>
            <span style="font-size:11px;color:var(--text-muted);">${s.pct}%</span>
          </div>
        </div>
        <div style="height:8px;background:var(--bg-elevated);border-radius:4px;overflow:hidden;">
          <div style="height:100%;width:${s.pct}%;background:${s.color};border-radius:4px;transition:width 1s ease-out;"></div>
        </div>
      </div>
    `).join('');
  },

  //  Daily Revenue Chart 
  _renderDailyChart() {
    const fallbackData = [
      { day: 'Mon', revenue: 1850 },
      { day: 'Tue', revenue: 1420 },
      { day: 'Wed', revenue: 2100 },
      { day: 'Thu', revenue: 1680 },
      { day: 'Fri', revenue: 2350 },
      { day: 'Sat', revenue: 1950 },
      { day: 'Sun', revenue: 1280 }
    ];
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    let data, labels;

    if (Array.isArray(this._dailyData) && this._dailyData.length) {
      // API may return [{day, revenue}] or plain number[]
      if (typeof this._dailyData[0] === 'number') {
        data = this._dailyData;
        labels = dayLabels.slice(0, data.length);
      } else {
        data = this._dailyData.map(d => d.revenue);
        labels = this._dailyData.map(d => d.day);
      }
    } else {
      data = fallbackData.map(d => d.revenue);
      labels = fallbackData.map(d => d.day);
    }

    const max = Math.max(...data);
    const peakIdx = data.indexOf(max);

    document.getElementById('revenueDailyChart').innerHTML = data.map((v, i) => `
      <div class="chart-bar-group">
        <div class="chart-bar" style="height:${(v / max) * 170}px;background:${i === peakIdx ? 'var(--primary)' : 'var(--info)'};opacity:${i === peakIdx ? 1 : 0.6};" data-value="$${v}"></div>
      </div>
    `).join('');

    // Render day labels
    const today = new Date().toLocaleDateString('en-US', { weekday: 'short' });
    document.getElementById('revenueDailyLabels').innerHTML = labels.map(l =>
      `<span style="font-size:11px;color:${l === today ? 'var(--text-primary);font-weight:600' : 'var(--text-muted)'}">${l}</span>`
    ).join('');

    // Animate bars
    setTimeout(() => {
      document.querySelectorAll('#revenueDailyChart .chart-bar').forEach((b, i) => {
        const h = b.style.height;
        b.style.height = '4px';
        setTimeout(() => b.style.height = h, i * 80);
      });
    }, 400);
  },

  //  Payment Breakdown 
  _renderPaymentBreakdown() {
    const fallbackMethods = [
      { name: 'Credit Card', pct: 52, amount: 20150, icon: '' },
      { name: 'Debit Card', pct: 24, amount: 9300, icon: '' },
      { name: 'Cash', pct: 18, amount: 6975, icon: '' },
      { name: 'Digital Wallet', pct: 6, amount: 2325, icon: '' }
    ];

    const iconMap = { 'Credit Card': '', 'Debit Card': '', 'Cash': '', 'Digital Wallet': '' };
    let methods;
    if (Array.isArray(this._paymentMethods) && this._paymentMethods.length) {
      methods = this._paymentMethods.map(m => ({
        name: m.name,
        pct: m.pct ?? m.percentage ?? 0,
        amount: m.amount,
        icon: m.icon || iconMap[m.name] || ''
      }));
    } else {
      methods = fallbackMethods;
    }

    document.getElementById('paymentBreakdown').innerHTML = methods.map(m => `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
        <span style="font-size:18px;">${m.icon}</span>
        <div style="flex:1;">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
            <span style="font-size:13px;color:var(--text-secondary);">${m.name}</span>
            <span class="font-mono" style="font-size:12px;font-weight:600;color:var(--text-primary);">$${m.amount.toLocaleString()} (${m.pct}%)</span>
          </div>
          <div style="height:6px;background:var(--bg-elevated);border-radius:3px;overflow:hidden;">
            <div style="height:100%;width:${m.pct}%;background:var(--primary);border-radius:3px;"></div>
          </div>
        </div>
      </div>
    `).join('');
  },

  //  Top Services 
  _renderTopServices() {
    const fallbackTop = [
      { name: 'Full Synthetic Oil Change', count: 228, revenue: '$18,250' },
      { name: 'Conventional Oil Change', count: 176, revenue: '$8,800' },
      { name: 'High Mileage Oil Change', count: 60, revenue: '$5,400' }
    ];

    let top;
    if (Array.isArray(this._topServices) && this._topServices.length) {
      top = this._topServices.map(s => ({
        name: s.name,
        count: s.count,
        revenue: typeof s.revenue === 'number' ? '$' + s.revenue.toLocaleString() : s.revenue
      }));
    } else {
      top = fallbackTop;
    }

    document.getElementById('topServices').innerHTML = top.map((s, i) => `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;padding:10px;background:var(--bg-deepest);border-radius:var(--radius-sm);border:1px solid var(--border-subtle);">
        <div style="width:28px;height:28px;border-radius:50%;background:var(--primary-subtle);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:var(--primary);">#${i + 1}</div>
        <div style="flex:1;">
          <div style="font-size:13px;font-weight:600;color:var(--text-primary);">${s.name}</div>
          <div style="font-size:11px;color:var(--text-muted);">${s.count} services</div>
        </div>
        <span class="table-amount">${s.revenue}</span>
      </div>
    `).join('');
  }
};
