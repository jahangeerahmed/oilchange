// ========================================
// Appointments Page
// ========================================
window.Pages = window.Pages || {};

Pages.appointments = {
  title: 'Appointments',
  icon: '\u{1F4C5}',

  _statusColors: { 'completed': '#10b981', 'in-progress': '#f59e0b', 'confirmed': '#3b82f6', 'scheduled': '#8b5cf6', 'cancelled': '#ef4444' },
  _statusBadge:  { 'completed': 'success', 'in-progress': 'warning', 'confirmed': 'info', 'scheduled': 'info', 'cancelled': 'danger' },
  _statusLabels: { 'completed': 'Completed', 'in-progress': 'In Progress', 'confirmed': 'Confirmed', 'scheduled': 'Scheduled', 'cancelled': 'Cancelled' },
  _statusIcons:  { 'completed': '\u2705', 'in-progress': '\u{1F504}', 'confirmed': '\u2714\uFE0F', 'scheduled': '\u{1F550}', 'cancelled': '\u274C' },
  _serviceIcons: { 'Full Synthetic': '\u{1F48E}', 'Conventional': '\u{1F6E2}\uFE0F', 'High Mileage': '\u{1F3CE}\uFE0F', 'European Synthetic': '\u{1F1EA}\u{1F1FA}', 'EV Fluid Service': '\u26A1', 'Diesel Oil Change': '\u{1F6FB}' },

  _allData: [],
  _grouped: { today: [], tomorrow: [], upcoming: [] },
  _stats: { todayTotal: 0, completed: 0, inProgress: 0, pending: 0, cancellationRate: 0 },
  _searchQuery: '',
  _filterStatus: 'all',
  _calendarYear: 2026,
  _calendarMonth: 1,

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left">
          <h2 class="page-subtitle">Manage & Schedule Appointments</h2>
        </div>
        <div class="toolbar-right">
          <div class="header-search" style="width:200px;">
            <span class="header-search-icon">\u{1F50D}</span>
            <input type="text" placeholder="Search appointments..." id="apptSearch" oninput="Pages.appointments._onSearch(this.value)">
          </div>
          <div class="view-toggle">
            <button class="view-btn active" data-view="list" onclick="Pages.appointments.setView('list')">\u2630 Grid</button>
            <button class="view-btn" data-view="calendar" onclick="Pages.appointments.setView('calendar')">\u{1F4C5} Calendar</button>
          </div>
          <button class="btn btn-primary btn-sm" onclick="Pages.appointments.openModal()">+ New Appointment</button>
        </div>
      </div>

      <!-- Summary Stats -->
      <div class="appt-stats-row animate-fade-in-up" style="animation-delay:0.03s;" id="apptStatsRow">
        <div class="appt-stat-chip"><span class="appt-stat-num" id="statScheduled" style="color:#8b5cf6;">--</span><span class="appt-stat-label">Scheduled</span></div>
        <div class="appt-stat-chip"><span class="appt-stat-num" id="statConfirmed" style="color:#3b82f6;">--</span><span class="appt-stat-label">Confirmed</span></div>
        <div class="appt-stat-chip"><span class="appt-stat-num" id="statInProgress" style="color:#f59e0b;">--</span><span class="appt-stat-label">In Progress</span></div>
        <div class="appt-stat-chip"><span class="appt-stat-num" id="statCompleted" style="color:#10b981;">--</span><span class="appt-stat-label">Completed</span></div>
        <div class="appt-stat-chip" style="border-color:var(--primary-muted);"><span class="appt-stat-num" id="statTotal" style="color:var(--primary);">--</span><span class="appt-stat-label">Total</span></div>
      </div>

      <!-- Status Filter Tabs -->
      <div class="filter-tabs animate-fade-in-up" style="animation-delay:0.05s;" id="apptFilterTabs">
        <button class="filter-tab active" data-filter="all" onclick="Pages.appointments.filter('all')">
          All <span class="filter-count" id="filterCountAll">0</span>
        </button>
        <button class="filter-tab" data-filter="scheduled" onclick="Pages.appointments.filter('scheduled')">
          Scheduled <span class="filter-count" id="filterCountScheduled">0</span>
        </button>
        <button class="filter-tab" data-filter="confirmed" onclick="Pages.appointments.filter('confirmed')">
          Confirmed <span class="filter-count" id="filterCountConfirmed">0</span>
        </button>
        <button class="filter-tab" data-filter="in-progress" onclick="Pages.appointments.filter('in-progress')">
          In Progress <span class="filter-count" id="filterCountInProgress">0</span>
        </button>
        <button class="filter-tab" data-filter="completed" onclick="Pages.appointments.filter('completed')">
          Completed <span class="filter-count" id="filterCountCompleted">0</span>
        </button>
      </div>

      <!-- Grid View -->
      <div id="appointmentsListView"></div>

      <!-- Calendar View (hidden by default) -->
      <div id="appointmentsCalendarView" style="display:none;">
        <div class="panel animate-fade-in-up">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon">\u{1F4C5}</span> <button class="btn btn-ghost btn-sm" onclick="Pages.appointments.prevMonth()">\u25C0</button> <span id="calendarMonth">February 2026</span> <button class="btn btn-ghost btn-sm" onclick="Pages.appointments.nextMonth()">\u25B6</button></div>
            <div class="panel-actions"><button class="btn btn-ghost btn-sm" onclick="Pages.appointments.goToday()">Today</button></div>
          </div>
          <div class="panel-body" style="padding:0;">
            <div class="calendar-grid" id="calendarGrid"></div>
          </div>
        </div>
      </div>

      <!-- New Appointment Modal -->
      <div class="modal-overlay" id="appointmentModal" style="display:none;">
        <div class="modal">
          <div class="modal-header">
            <h3>\u{1F4C5} New Appointment</h3>
            <button class="modal-close" onclick="Pages.appointments.closeModal()">\u2715</button>
          </div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Customer Name</label><span class="input-icon">\u{1F464}</span><input type="text" id="apptCustomer" class="form-input" placeholder="Search or enter name..."></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Phone</label><span class="input-icon">\u{1F4F1}</span><input type="text" id="apptPhone" class="form-input" placeholder="(555) 000-0000"></div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Vehicle</label><span class="input-icon">\u{1F697}</span><input type="text" id="apptVehicle" class="form-input" placeholder="Year Make Model"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Service Type</label><span class="input-icon">\u{1F527}</span>
                <select id="apptService" class="form-select">
                  <option>Full Synthetic Oil Change</option><option>Conventional Oil Change</option><option>High Mileage Oil Change</option>
                  <option>European Synthetic Oil Change</option><option>Diesel Oil Change</option><option>EV Fluid Service</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Date</label><span class="input-icon">\u{1F4C5}</span><input type="date" id="apptDate" class="form-input"></div>
              <div class="form-group" style="flex:1;"><label class="form-label">Time</label><span class="input-icon">\u{1F550}</span>
                <select id="apptTime" class="form-select">
                  <option>08:00 AM</option><option>08:30 AM</option><option>09:00 AM</option><option>09:30 AM</option>
                  <option>10:00 AM</option><option>10:30 AM</option><option>11:00 AM</option><option>11:30 AM</option>
                  <option selected>12:00 PM</option><option>12:30 PM</option><option>01:00 PM</option><option>01:30 PM</option>
                  <option>02:00 PM</option><option>02:30 PM</option><option>03:00 PM</option><option>03:30 PM</option>
                  <option>04:00 PM</option><option>04:30 PM</option><option>05:00 PM</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group" style="flex:1;"><label class="form-label">Assign Technician</label><span class="input-icon">\u{1F9D1}\u200D\u{1F527}</span>
                <select id="apptTech" class="form-select"><option>Mike Johnson</option><option>Dave Wilson</option><option>Sarah Lee</option></select>
              </div>
              <div class="form-group" style="flex:1;"><label class="form-label">Priority</label><span class="input-icon">\u{1F6A9}</span>
                <select id="apptPriority" class="form-select"><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Notes</label>
              <textarea id="apptNotes" class="form-input" style="padding-left:16px;height:80px;resize:vertical;" placeholder="Special requests or notes..."></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Pages.appointments.closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="Pages.appointments.saveAppointment()">Schedule Appointment</button>
          </div>
        </div>
      </div>

      <!-- View Details Modal -->
      <div class="modal-overlay" id="apptDetailModal" style="display:none;">
        <div class="modal modal-wide">
          <div class="modal-header">
            <h3>\u{1F4CB} Appointment Details</h3>
            <button class="modal-close" onclick="Pages.appointments.closeDetail()">\u2715</button>
          </div>
          <div class="modal-body" id="apptDetailBody"></div>
          <div class="modal-footer" id="apptDetailFooter"></div>
        </div>
      </div>
    `;
  },

  async init() {
    const now = new Date();
    this._calendarYear = now.getFullYear();
    this._calendarMonth = now.getMonth();
    const dateInput = document.getElementById('apptDate');
    if (dateInput) dateInput.value = now.toISOString().split('T')[0];
    await Promise.all([this._loadAppointments(), this._loadStats()]);
  },

  async _loadAppointments() {
    try {
      const params = { page: 1, limit: 200 };
      if (this._searchQuery) params.search = this._searchQuery;
      if (this._filterStatus !== 'all') params.status = this._filterStatus;
      const res = await electronAPI.getAppointments(params);
      if (res.success) {
        this._allData = res.data || [];
        this._groupAppointments();
        this._renderListView();
        this._updateFilterCounts();
      } else {
        showToast('error', 'Failed to load appointments');
      }
    } catch (err) {
      console.error('Error loading appointments:', err);
      showToast('error', 'Failed to load appointments');
    }
  },

  async _loadStats() {
    try {
      const res = await electronAPI.getAppointmentStats();
      if (res.success) {
        this._stats = res.data;
        this._renderStats();
      }
    } catch (err) {
      console.error('Error loading appointment stats:', err);
    }
  },

  _normalizeAppointment(a) {
    const customerName = typeof a.customer === 'object' ? (a.customer.name || ((a.customer.firstName || '') + ' ' + (a.customer.lastName || '')).trim()) : (a.customer || '');
    const id = a._id || a.id || '';
    const phone = a.phone || '';
    const email = a.email || '';
    const vehicle = a.vehicle || '';
    const vin = a.vin || '';
    const mileage = a.mileage ? Number(a.mileage).toLocaleString() + ' mi' : '';
    const service = a.service || '';
    const scheduledTime = a.scheduledTime ? new Date(a.scheduledTime) : null;
    const time = scheduledTime ? scheduledTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : '';
    const duration = a.duration ? a.duration + ' min' : '30 min';
    const status = a.status || 'scheduled';
    const tech = a.technician || '';
    const bay = a.bay || '';
    const price = a.price != null ? '$' + Number(a.price).toFixed(2) : '';
    const notes = a.notes || '';
    const priority = a.priority || 'normal';
    const dateStr = scheduledTime ? scheduledTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
    const fullDateStr = scheduledTime ? scheduledTime.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '';
    return { id, customer: customerName, phone, email, vehicle, vin, mileage, service, scheduledTime, time, duration, status, tech, bay, price, notes, priority, date: dateStr, fullDate: fullDateStr, _raw: a };
  },

  _groupAppointments() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrowStart = new Date(todayStart); tomorrowStart.setDate(tomorrowStart.getDate() + 1);
    const dayAfterTomorrow = new Date(todayStart); dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

    this._grouped = { today: [], tomorrow: [], upcoming: [] };
    for (const raw of this._allData) {
      const a = this._normalizeAppointment(raw);
      if (!a.scheduledTime) { this._grouped.upcoming.push(a); continue; }
      const d = a.scheduledTime;
      if (d >= todayStart && d < tomorrowStart) this._grouped.today.push(a);
      else if (d >= tomorrowStart && d < dayAfterTomorrow) this._grouped.tomorrow.push(a);
      else if (d >= dayAfterTomorrow) this._grouped.upcoming.push(a);
      else this._grouped.today.push(a);
    }
    // Sort each group by time
    const sortFn = (a, b) => (a.scheduledTime || 0) - (b.scheduledTime || 0);
    this._grouped.today.sort(sortFn);
    this._grouped.tomorrow.sort(sortFn);
    this._grouped.upcoming.sort(sortFn);
  },

  _renderStats() {
    const s = this._stats;
    const el = (id) => document.getElementById(id);
    const scheduled = s.pending || 0;
    const confirmed = s.todayTotal - (s.completed || 0) - (s.inProgress || 0) - scheduled;
    if (el('statScheduled')) el('statScheduled').textContent = scheduled;
    if (el('statConfirmed')) el('statConfirmed').textContent = Math.max(0, confirmed);
    if (el('statInProgress')) el('statInProgress').textContent = s.inProgress || 0;
    if (el('statCompleted')) el('statCompleted').textContent = s.completed || 0;
    if (el('statTotal')) el('statTotal').textContent = s.todayTotal || 0;
  },

  _updateFilterCounts() {
    const all = this._allData;
    const counts = { all: all.length, scheduled: 0, confirmed: 0, 'in-progress': 0, completed: 0 };
    all.forEach(a => { const st = a.status || 'scheduled'; if (counts[st] !== undefined) counts[st]++; });
    const el = (id) => document.getElementById(id);
    if (el('filterCountAll')) el('filterCountAll').textContent = counts.all;
    if (el('filterCountScheduled')) el('filterCountScheduled').textContent = counts.scheduled;
    if (el('filterCountConfirmed')) el('filterCountConfirmed').textContent = counts.confirmed;
    if (el('filterCountInProgress')) el('filterCountInProgress').textContent = counts['in-progress'];
    if (el('filterCountCompleted')) el('filterCountCompleted').textContent = counts.completed;
  },

  _renderListView() {
    const container = document.getElementById('appointmentsListView');
    if (!container) return;
    const now = new Date();
    const todayLabel = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowLabel = tomorrow.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    // Determine upcoming date range
    let upcomingLabel = 'Upcoming';
    if (this._grouped.upcoming.length > 0) {
      const dates = this._grouped.upcoming.filter(a => a.scheduledTime).map(a => a.scheduledTime);
      if (dates.length > 0) {
        const min = new Date(Math.min(...dates));
        const max = new Date(Math.max(...dates));
        const fmt = (d) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
        const fmtShort = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        upcomingLabel = dates.length === 1 ? fmt(min) : fmtShort(min) + '\u2013' + fmtShort(max) + ', ' + max.getFullYear();
      }
    }

    let html = '';

    if (this._grouped.today.length > 0) {
      html += `<div class="date-section animate-fade-in-up" style="animation-delay:0.1s;">
        <div class="date-section-header">
          <div class="date-badge today">TODAY</div>
          <h3>${todayLabel}</h3>
          <span class="date-count">${this._grouped.today.length} appointment${this._grouped.today.length !== 1 ? 's' : ''}</span>
        </div>
        <div class="appointments-grid" id="todayAppointments"></div>
      </div>`;
    }

    if (this._grouped.tomorrow.length > 0) {
      html += `<div class="date-section animate-fade-in-up" style="animation-delay:0.15s;">
        <div class="date-section-header">
          <div class="date-badge">TOMORROW</div>
          <h3>${tomorrowLabel}</h3>
          <span class="date-count">${this._grouped.tomorrow.length} appointment${this._grouped.tomorrow.length !== 1 ? 's' : ''}</span>
        </div>
        <div class="appointments-grid" id="tomorrowAppointments"></div>
      </div>`;
    }

    if (this._grouped.upcoming.length > 0) {
      html += `<div class="date-section animate-fade-in-up" style="animation-delay:0.2s;">
        <div class="date-section-header">
          <div class="date-badge upcoming">UPCOMING</div>
          <h3>${upcomingLabel}</h3>
          <span class="date-count">${this._grouped.upcoming.length} appointment${this._grouped.upcoming.length !== 1 ? 's' : ''}</span>
        </div>
        <div class="appointments-grid" id="upcomingAppointments"></div>
      </div>`;
    }

    if (!html) {
      html = '<div class="panel animate-fade-in-up" style="padding:48px;text-align:center;color:var(--text-muted);">No appointments found.</div>';
    }

    container.innerHTML = html;

    if (this._grouped.today.length > 0) this._renderAppointments('todayAppointments', this._grouped.today);
    if (this._grouped.tomorrow.length > 0) this._renderAppointments('tomorrowAppointments', this._grouped.tomorrow);
    if (this._grouped.upcoming.length > 0) this._renderAppointments('upcomingAppointments', this._grouped.upcoming, true);
  },

  _renderAppointments(containerId, list, showDate = false) {
    const sc = this._statusColors, sb = this._statusBadge, sl = this._statusLabels, si = this._serviceIcons;
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = list.map(a => {
      const sIcon = si[a.service] || '\u{1F527}';
      const priorityMark = a.priority === 'high' ? '<span class="appt-priority-flag" title="High Priority">\u{1F6A9}</span>' : a.priority === 'urgent' ? '<span class="appt-priority-flag urgent" title="Urgent">\u{1F534}</span>' : '';
      const progressBar = a.status === 'in-progress' ? `<div class="appt-progress-track"><div class="appt-progress-fill" style="width:${Math.floor(40 + Math.random()*40)}%;"></div></div>` : '';
      return `
      <div class="appt-card" data-status="${a.status}" data-id="${a.id}">
        <div class="appt-card-stripe" style="background:${sc[a.status] || '#8b5cf6'};"></div>
        <div class="appt-card-inner">
          <div class="appt-card-top">
            <div class="appt-card-time-block">
              <span class="appt-card-time">${a.time}</span>
              ${showDate ? `<span class="appt-card-date">${a.date}</span>` : ''}
            </div>
            <div class="appt-card-top-right">
              ${priorityMark}
              <span class="badge badge-${sb[a.status] || 'info'}" style="font-size:10px;"><span class="badge-dot"></span>${sl[a.status] || a.status}</span>
            </div>
          </div>
          <div class="appt-card-customer">
            <div class="appt-card-avatar" style="background:linear-gradient(135deg,${sc[a.status] || '#8b5cf6'},${sc[a.status] || '#8b5cf6'}99);">${a.customer.split(' ').map(n=>n[0]).join('')}</div>
            <div class="appt-card-cust-info">
              <span class="appt-card-name">${a.customer}</span>
              <span class="appt-card-phone">${a.phone}</span>
            </div>
          </div>
          <div class="appt-card-service-row">
            <span class="appt-card-service-icon">${sIcon}</span>
            <span class="appt-card-service-name">${a.service}</span>
            <span class="appt-card-price">${a.price}</span>
          </div>
          <div class="appt-card-meta">
            <span title="Vehicle">\u{1F697} ${a.vehicle}</span>
            <span title="Duration">\u23F1\uFE0F ${a.duration}</span>
          </div>
          <div class="appt-card-meta">
            <span title="Technician">\u{1F9D1}\u200D\u{1F527} ${a.tech}</span>
            <span title="Bay">${a.bay}</span>
          </div>
          ${progressBar}
          <div class="appt-card-actions">
            <button class="btn btn-ghost btn-sm" onclick="Pages.appointments.viewDetail('${a.id}')">\u{1F441}\uFE0F Details</button>
            ${a.status === 'scheduled' ? `<button class="btn btn-sm btn-primary" onclick="Pages.appointments.updateStatus('${a.id}','confirmed')">Confirm</button>` : ''}
            ${a.status === 'confirmed' ? `<button class="btn btn-sm btn-primary" onclick="Pages.appointments.updateStatus('${a.id}','in-progress')">Start</button>` : ''}
            ${a.status === 'in-progress' ? `<button class="btn btn-sm btn-primary" onclick="Pages.appointments.updateStatus('${a.id}','completed')">Complete</button>` : ''}
            <button class="btn btn-sm btn-ghost" style="margin-left:auto;">\u270F\uFE0F</button>
          </div>
        </div>
      </div>`;
    }).join('');
  },

  async updateStatus(id, newStatus) {
    try {
      const res = await electronAPI.updateAppointment(id, { status: newStatus });
      if (res.success) {
        showToast('success', `Appointment ${newStatus}!`);
        await Promise.all([this._loadAppointments(), this._loadStats()]);
      } else {
        showToast('error', res.message || 'Failed to update appointment');
      }
    } catch (err) {
      console.error('Error updating appointment:', err);
      showToast('error', 'Failed to update appointment');
    }
  },

  viewDetail(id) {
    const allNormalized = this._allData.map(a => this._normalizeAppointment(a));
    const a = allNormalized.find(x => x.id === id);
    if (!a) return;
    const sc = this._statusColors, sl = this._statusLabels, sb = this._statusBadge, si = this._serviceIcons;
    const sIcon = si[a.service] || '\u{1F527}';
    document.getElementById('apptDetailBody').innerHTML = `
      <div class="appt-detail-header">
        <div class="appt-detail-avatar" style="background:linear-gradient(135deg,${sc[a.status] || '#8b5cf6'},${sc[a.status] || '#8b5cf6'}88);">${a.customer.split(' ').map(n=>n[0]).join('')}</div>
        <div class="appt-detail-title">
          <h3 style="margin:0;color:var(--text-primary);">${a.customer}</h3>
          <div style="display:flex;gap:8px;align-items:center;margin-top:4px;">
            <span class="badge badge-${sb[a.status] || 'info'}"><span class="badge-dot"></span>${sl[a.status] || a.status}</span>
            <span style="color:var(--text-muted);font-size:12px;font-family:var(--font-mono);">${a.id}</span>
            ${a.priority === 'high' ? '<span style="color:#f59e0b;font-size:11px;font-weight:600;">\u{1F6A9} High Priority</span>' : ''}
            ${a.priority === 'urgent' ? '<span style="color:#ef4444;font-size:11px;font-weight:600;">\u{1F534} Urgent</span>' : ''}
          </div>
        </div>
      </div>

      <div class="appt-detail-grid">
        <div class="appt-detail-section">
          <h4 class="appt-detail-label">\u{1F4C5} Schedule</h4>
          <div class="appt-detail-rows">
            <div class="appt-detail-row"><span>Date</span><strong>${a.fullDate || a.date}</strong></div>
            <div class="appt-detail-row"><span>Time</span><strong>${a.time}</strong></div>
            <div class="appt-detail-row"><span>Duration</span><strong>${a.duration}</strong></div>
            <div class="appt-detail-row"><span>Bay</span><strong>${a.bay}</strong></div>
          </div>
        </div>
        <div class="appt-detail-section">
          <h4 class="appt-detail-label">\u{1F464} Customer</h4>
          <div class="appt-detail-rows">
            <div class="appt-detail-row"><span>Phone</span><strong>${a.phone}</strong></div>
            <div class="appt-detail-row"><span>Email</span><strong>${a.email}</strong></div>
          </div>
        </div>
        <div class="appt-detail-section">
          <h4 class="appt-detail-label">\u{1F697} Vehicle</h4>
          <div class="appt-detail-rows">
            <div class="appt-detail-row"><span>Vehicle</span><strong>${a.vehicle}</strong></div>
            <div class="appt-detail-row"><span>VIN</span><strong style="font-family:var(--font-mono);font-size:11px;letter-spacing:0.5px;">${a.vin}</strong></div>
            <div class="appt-detail-row"><span>Mileage</span><strong>${a.mileage}</strong></div>
          </div>
        </div>
        <div class="appt-detail-section">
          <h4 class="appt-detail-label">${sIcon} Service</h4>
          <div class="appt-detail-rows">
            <div class="appt-detail-row"><span>Type</span><strong>${a.service}</strong></div>
            <div class="appt-detail-row"><span>Technician</span><strong>${a.tech}</strong></div>
            <div class="appt-detail-row"><span>Price</span><strong style="color:var(--primary);">${a.price}</strong></div>
          </div>
        </div>
      </div>

      ${a.notes ? `<div class="appt-detail-notes"><h4 class="appt-detail-label">\u{1F4DD} Notes</h4><p>${a.notes}</p></div>` : ''}

      <div class="appt-detail-timeline">
        <h4 class="appt-detail-label">\u{1F550} Activity Timeline</h4>
        <div class="timeline">
          <div class="timeline-item done"><div class="timeline-dot"></div><div class="timeline-text"><strong>Appointment Created</strong><span>${a.fullDate || 'N/A'}</span></div></div>
          ${a.status !== 'scheduled' ? '<div class="timeline-item done"><div class="timeline-dot"></div><div class="timeline-text"><strong>Confirmed</strong><span></span></div></div>' : '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-text"><strong>Awaiting Confirmation</strong><span>Pending</span></div></div>'}
          ${a.status === 'in-progress' || a.status === 'completed' ? '<div class="timeline-item done"><div class="timeline-dot"></div><div class="timeline-text"><strong>Service Started</strong><span>' + a.time + '</span></div></div>' : ''}
          ${a.status === 'completed' ? '<div class="timeline-item done"><div class="timeline-dot"></div><div class="timeline-text"><strong>Service Completed</strong><span></span></div></div>' : ''}
        </div>
      </div>
    `;
    document.getElementById('apptDetailFooter').innerHTML = `
      <button class="btn btn-secondary" onclick="Pages.appointments.closeDetail()">Close</button>
      <button class="btn btn-secondary" onclick="showToast('info','Opening print view...')">\u{1F5A8}\uFE0F Print</button>
      <button class="btn btn-primary" onclick="showToast('info','Editing appointment...');Pages.appointments.closeDetail();">\u270F\uFE0F Edit Appointment</button>
    `;
    document.getElementById('apptDetailModal').style.display = 'flex';
  },

  closeDetail() { document.getElementById('apptDetailModal').style.display = 'none'; },

  _onSearch(query) {
    this._searchQuery = query;
    const q = query.toLowerCase();
    document.querySelectorAll('.appt-card').forEach(card => {
      const text = card.textContent.toLowerCase();
      card.style.display = text.includes(q) ? '' : 'none';
    });
  },

  setView(view) {
    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-view="${view}"]`).classList.add('active');
    document.getElementById('appointmentsListView').style.display = view === 'list' ? 'block' : 'none';
    document.getElementById('appointmentsCalendarView').style.display = view === 'calendar' ? 'block' : 'none';
    if (view === 'calendar') this._renderCalendar();
  },

  _renderCalendar() {
    const year = this._calendarYear;
    const month = this._calendarMonth;
    const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    document.getElementById('calendarMonth').textContent = monthNames[month] + ' ' + year;
    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Count appointments per day
    const apptDays = {};
    this._allData.forEach(a => {
      if (!a.scheduledTime) return;
      const d = new Date(a.scheduledTime);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate();
        apptDays[day] = (apptDays[day] || 0) + 1;
      }
    });

    const now = new Date();
    const todayDate = (now.getFullYear() === year && now.getMonth() === month) ? now.getDate() : -1;

    let html = '<div class="calendar-header-row">' + days.map(d => `<div class="calendar-day-name">${d}</div>`).join('') + '</div>';
    html += '<div class="calendar-body">';
    let dayNum = 1;
    const totalWeeks = Math.ceil((firstDay + daysInMonth) / 7);
    for (let w = 0; w < totalWeeks; w++) {
      html += '<div class="calendar-week">';
      for (let d = 0; d < 7; d++) {
        if ((w === 0 && d < firstDay) || dayNum > daysInMonth) {
          html += '<div class="calendar-cell empty"></div>';
        } else {
          const isToday = dayNum === todayDate;
          const apptCount = apptDays[dayNum] || 0;
          html += `<div class="calendar-cell ${isToday ? 'today' : ''} ${apptCount ? 'has-events' : ''}">
            <span class="calendar-date">${dayNum}</span>
            ${apptCount ? `<div class="calendar-event-dots">${'<span class="calendar-dot"></span>'.repeat(Math.min(apptCount, 4))}${apptCount > 4 ? `<span class="calendar-more">+${apptCount-4}</span>` : ''}</div>` : ''}
          </div>`;
          dayNum++;
        }
      }
      html += '</div>';
    }
    html += '</div>';
    document.getElementById('calendarGrid').innerHTML = html;
  },

  filter(status) {
    this._filterStatus = status;
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    const tab = document.querySelector(`[data-filter="${status}"]`);
    if (tab) tab.classList.add('active');
    document.querySelectorAll('.appt-card').forEach(card => {
      card.style.display = (status === 'all' || card.dataset.status === status) ? '' : 'none';
    });
  },

  openModal() {
    document.getElementById('appointmentModal').style.display = 'flex';
    const dateInput = document.getElementById('apptDate');
    if (dateInput && !dateInput.value) dateInput.value = new Date().toISOString().split('T')[0];
  },

  closeModal() {
    document.getElementById('appointmentModal').style.display = 'none';
    ['apptCustomer','apptPhone','apptVehicle','apptNotes'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
  },

  async saveAppointment() {
    const customer = (document.getElementById('apptCustomer')?.value || '').trim();
    const phone = (document.getElementById('apptPhone')?.value || '').trim();
    const vehicle = (document.getElementById('apptVehicle')?.value || '').trim();
    const service = document.getElementById('apptService')?.value || '';
    const dateVal = document.getElementById('apptDate')?.value || '';
    const timeVal = document.getElementById('apptTime')?.value || '12:00 PM';
    const technician = document.getElementById('apptTech')?.value || '';
    const priority = document.getElementById('apptPriority')?.value || 'normal';
    const notes = (document.getElementById('apptNotes')?.value || '').trim();

    if (!customer) { showToast('error', 'Customer name is required'); return; }
    if (!dateVal) { showToast('error', 'Date is required'); return; }

    // Build scheduledTime from date + time
    const [timePart, ampm] = timeVal.split(' ');
    let [hours, minutes] = timePart.split(':').map(Number);
    if (ampm === 'PM' && hours !== 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;
    const scheduledTime = new Date(dateVal + 'T' + String(hours).padStart(2,'0') + ':' + String(minutes).padStart(2,'0') + ':00');

    try {
      const res = await electronAPI.createAppointment({
        customer, phone, vehicle, service, scheduledTime: scheduledTime.toISOString(),
        technician, priority, notes, status: 'scheduled'
      });
      if (res.success) {
        showToast('success', 'Appointment scheduled successfully!');
        this.closeModal();
        await Promise.all([this._loadAppointments(), this._loadStats()]);
      } else {
        showToast('error', res.message || 'Failed to create appointment');
      }
    } catch (err) {
      console.error('Error creating appointment:', err);
      showToast('error', 'Failed to create appointment');
    }
  },

  prevMonth() {
    this._calendarMonth--;
    if (this._calendarMonth < 0) { this._calendarMonth = 11; this._calendarYear--; }
    this._renderCalendar();
  },
  nextMonth() {
    this._calendarMonth++;
    if (this._calendarMonth > 11) { this._calendarMonth = 0; this._calendarYear++; }
    this._renderCalendar();
  },
  goToday() {
    const now = new Date();
    this._calendarYear = now.getFullYear();
    this._calendarMonth = now.getMonth();
    this._renderCalendar();
  }
};