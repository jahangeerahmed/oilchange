const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow;
const API_BASE = 'http://localhost:3000/api';
let authToken = null;

// HTTP Helper
async function apiRequest(method, endpoint, body = null) {
  const url = `${API_BASE}${endpoint}`;
  const headers = { 'Content-Type': 'application/json' };
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
  const opts = { method, headers };
  if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(url, opts);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || `API error ${res.status}`);
  return json;
}

// Window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280, height: 800, minWidth: 900, minHeight: 600, frame: false,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: { nodeIntegration: false, contextIsolation: true, preload: path.join(__dirname, 'preload.js') },
    backgroundColor: '#0f172a', show: false
  });
  mainWindow.loadFile(path.join(__dirname, 'renderer', 'login.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
}

// Window Controls
ipcMain.on('window-minimize', () => { if (mainWindow) mainWindow.minimize(); });
ipcMain.on('window-maximize', () => { if (mainWindow) { mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize(); } });
ipcMain.on('window-close', () => { if (mainWindow) mainWindow.close(); });
ipcMain.on('navigate-to', (_event, page) => { if (mainWindow) mainWindow.loadFile(path.join(__dirname, 'renderer', `${page}.html`)); });

// AUTH
let currentUser = null;

ipcMain.handle('login', async (_event, { username, password }) => {
  try {
    const res = await apiRequest('POST', '/auth/login', { username, password });
    if (res.token) { authToken = res.token; currentUser = res.user; return { success: true, user: res.user }; }
    return { success: true, user: res.user };
  } catch (err) { return { success: false, message: err.message || 'Login failed' }; }
});

ipcMain.handle('register', async (_event, { fullName, username, password, role }) => {
  try {
    const res = await apiRequest('POST', '/auth/register', { fullName, username, password, role });
    return { success: true, message: res.message || 'Registration successful!' };
  } catch (err) { return { success: false, message: err.message || 'Registration failed' }; }
});

ipcMain.handle('get-current-user', async () => {
  if (!authToken) return currentUser || null;
  try { const res = await apiRequest('GET', '/auth/me'); currentUser = res.user; return currentUser; }
  catch { return currentUser || null; }
});

ipcMain.handle('logout', async () => { authToken = null; currentUser = null; return { success: true }; });

// DASHBOARD
ipcMain.handle('get-dashboard-data', async () => {
  try { const res = await apiRequest('GET', '/dashboard'); return res.data; }
  catch (err) {
    console.error('Dashboard fetch error:', err.message);
    return { todayAppointments: 0, completedToday: 0, pendingServices: 0, totalRevenue: 0, monthlyRevenue: 0, totalCustomers: 0, avgServiceTime: '---', customerSatisfaction: 0, recentServices: [], upcomingAppointments: [], inventoryAlerts: [], weeklyData: [0,0,0,0,0,0,0], monthlyRevenueData: [0,0,0,0,0,0] };
  }
});

// CUSTOMERS
ipcMain.handle('get-customers', async (_e, params = {}) => {
  try { const qs = new URLSearchParams(); if (params.search) qs.set('search', params.search); if (params.loyaltyTier) qs.set('loyaltyTier', params.loyaltyTier); if (params.page) qs.set('page', String(params.page)); if (params.limit) qs.set('limit', String(params.limit)); return await apiRequest('GET', `/customers?${qs}`); }
  catch (err) { return { success: false, data: [], message: err.message }; }
});
ipcMain.handle('get-customer-stats', async () => { try { return await apiRequest('GET', '/customers/stats'); } catch (err) { return { success: false, data: {}, message: err.message }; } });
ipcMain.handle('get-customer-by-id', async (_e, id) => { try { return await apiRequest('GET', `/customers/${id}`); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('create-customer', async (_e, data) => { try { return await apiRequest('POST', '/customers', data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('update-customer', async (_e, { id, data }) => { try { return await apiRequest('PUT', `/customers/${id}`, data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('delete-customer', async (_e, id) => { try { return await apiRequest('DELETE', `/customers/${id}`); } catch (err) { return { success: false, message: err.message }; } });

// VEHICLES
ipcMain.handle('get-vehicles', async (_e, params = {}) => {
  try { const qs = new URLSearchParams(); if (params.search) qs.set('search', params.search); if (params.status) qs.set('status', params.status); if (params.page) qs.set('page', String(params.page)); if (params.limit) qs.set('limit', String(params.limit)); return await apiRequest('GET', `/vehicles?${qs}`); }
  catch (err) { return { success: false, data: [], message: err.message }; }
});
ipcMain.handle('get-vehicle-stats', async () => { try { return await apiRequest('GET', '/vehicles/stats'); } catch (err) { return { success: false, data: {}, message: err.message }; } });
ipcMain.handle('create-vehicle', async (_e, data) => { try { return await apiRequest('POST', '/vehicles', data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('update-vehicle', async (_e, { id, data }) => { try { return await apiRequest('PUT', `/vehicles/${id}`, data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('delete-vehicle', async (_e, id) => { try { return await apiRequest('DELETE', `/vehicles/${id}`); } catch (err) { return { success: false, message: err.message }; } });

// APPOINTMENTS
ipcMain.handle('get-appointments', async (_e, params = {}) => {
  try { const qs = new URLSearchParams(); if (params.search) qs.set('search', params.search); if (params.status) qs.set('status', params.status); if (params.date) qs.set('date', params.date); if (params.page) qs.set('page', String(params.page)); if (params.limit) qs.set('limit', String(params.limit)); return await apiRequest('GET', `/appointments?${qs}`); }
  catch (err) { return { success: false, data: [], message: err.message }; }
});
ipcMain.handle('get-appointment-stats', async () => { try { return await apiRequest('GET', '/appointments/stats'); } catch (err) { return { success: false, data: {}, message: err.message }; } });
ipcMain.handle('create-appointment', async (_e, data) => { try { return await apiRequest('POST', '/appointments', data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('update-appointment', async (_e, { id, data }) => { try { return await apiRequest('PUT', `/appointments/${id}`, data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('delete-appointment', async (_e, id) => { try { return await apiRequest('DELETE', `/appointments/${id}`); } catch (err) { return { success: false, message: err.message }; } });

// WORK ORDERS
ipcMain.handle('get-work-orders', async (_e, params = {}) => {
  try { const qs = new URLSearchParams(); if (params.search) qs.set('search', params.search); if (params.stage) qs.set('stage', params.stage); if (params.page) qs.set('page', String(params.page)); if (params.limit) qs.set('limit', String(params.limit)); return await apiRequest('GET', `/work-orders?${qs}`); }
  catch (err) { return { success: false, data: [], message: err.message }; }
});
ipcMain.handle('get-work-order-stats', async () => { try { return await apiRequest('GET', '/work-orders/stats'); } catch (err) { return { success: false, data: {}, message: err.message }; } });
ipcMain.handle('create-work-order', async (_e, data) => { try { return await apiRequest('POST', '/work-orders', data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('update-work-order', async (_e, { id, data }) => { try { return await apiRequest('PUT', `/work-orders/${id}`, data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('delete-work-order', async (_e, id) => { try { return await apiRequest('DELETE', `/work-orders/${id}`); } catch (err) { return { success: false, message: err.message }; } });

// INVOICES
ipcMain.handle('get-invoices', async (_e, params = {}) => {
  try { const qs = new URLSearchParams(); if (params.search) qs.set('search', params.search); if (params.status) qs.set('status', params.status); if (params.page) qs.set('page', String(params.page)); if (params.limit) qs.set('limit', String(params.limit)); return await apiRequest('GET', `/invoices?${qs}`); }
  catch (err) { return { success: false, data: [], message: err.message }; }
});
ipcMain.handle('get-invoice-stats', async () => { try { return await apiRequest('GET', '/invoices/stats'); } catch (err) { return { success: false, data: {}, message: err.message }; } });
ipcMain.handle('create-invoice', async (_e, data) => { try { return await apiRequest('POST', '/invoices', data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('update-invoice', async (_e, { id, data }) => { try { return await apiRequest('PUT', `/invoices/${id}`, data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('delete-invoice', async (_e, id) => { try { return await apiRequest('DELETE', `/invoices/${id}`); } catch (err) { return { success: false, message: err.message }; } });

// EMPLOYEES
ipcMain.handle('get-employees', async (_e, params = {}) => {
  try { const qs = new URLSearchParams(); if (params.search) qs.set('search', params.search); return await apiRequest('GET', `/employees?${qs}`); }
  catch (err) { return { success: false, data: [], message: err.message }; }
});
ipcMain.handle('get-employee-stats', async () => { try { return await apiRequest('GET', '/employees/stats'); } catch (err) { return { success: false, data: {}, message: err.message }; } });
ipcMain.handle('create-employee', async (_e, data) => { try { return await apiRequest('POST', '/employees', data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('update-employee', async (_e, { id, data }) => { try { return await apiRequest('PUT', `/employees/${id}`, data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('delete-employee', async (_e, id) => { try { return await apiRequest('DELETE', `/employees/${id}`); } catch (err) { return { success: false, message: err.message }; } });

// INVENTORY
ipcMain.handle('get-inventory', async (_e, params = {}) => {
  try { const qs = new URLSearchParams(); if (params.search) qs.set('search', params.search); if (params.category) qs.set('category', params.category); if (params.page) qs.set('page', String(params.page)); if (params.limit) qs.set('limit', String(params.limit)); return await apiRequest('GET', `/inventory?${qs}`); }
  catch (err) { return { success: false, data: [], message: err.message }; }
});
ipcMain.handle('get-inventory-stats', async () => { try { return await apiRequest('GET', '/inventory/stats'); } catch (err) { return { success: false, data: {}, message: err.message }; } });
ipcMain.handle('create-inventory-item', async (_e, data) => { try { return await apiRequest('POST', '/inventory', data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('update-inventory-item', async (_e, { id, data }) => { try { return await apiRequest('PUT', `/inventory/${id}`, data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('delete-inventory-item', async (_e, id) => { try { return await apiRequest('DELETE', `/inventory/${id}`); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('reorder-inventory-item', async (_e, id) => { try { return await apiRequest('POST', `/inventory/${id}/reorder`); } catch (err) { return { success: false, message: err.message }; } });

// PRICING
ipcMain.handle('get-pricing-services', async () => { try { return await apiRequest('GET', '/pricing/services'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('create-pricing-service', async (_e, data) => { try { return await apiRequest('POST', '/pricing/services', data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('update-pricing-service', async (_e, { id, data }) => { try { return await apiRequest('PUT', `/pricing/services/${id}`, data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('delete-pricing-service', async (_e, id) => { try { return await apiRequest('DELETE', `/pricing/services/${id}`); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('get-pricing-addons', async () => { try { return await apiRequest('GET', '/pricing/addons'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('create-pricing-addon', async (_e, data) => { try { return await apiRequest('POST', '/pricing/addons', data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('get-pricing-discounts', async () => { try { return await apiRequest('GET', '/pricing/discounts'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('create-pricing-discount', async (_e, data) => { try { return await apiRequest('POST', '/pricing/discounts', data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('update-pricing-discount', async (_e, { id, data }) => { try { return await apiRequest('PUT', `/pricing/discounts/${id}`, data); } catch (err) { return { success: false, message: err.message }; } });
ipcMain.handle('delete-pricing-discount', async (_e, id) => { try { return await apiRequest('DELETE', `/pricing/discounts/${id}`); } catch (err) { return { success: false, message: err.message }; } });

// REVENUE
ipcMain.handle('get-revenue-stats', async () => { try { return await apiRequest('GET', '/revenue/stats'); } catch (err) { return { success: false, data: {}, message: err.message }; } });
ipcMain.handle('get-revenue-monthly-trend', async () => { try { return await apiRequest('GET', '/revenue/monthly-trend'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('get-revenue-by-service', async () => { try { return await apiRequest('GET', '/revenue/by-service'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('get-revenue-daily', async () => { try { return await apiRequest('GET', '/revenue/daily'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('get-revenue-payment-methods', async () => { try { return await apiRequest('GET', '/revenue/payment-methods'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('get-revenue-top-services', async () => { try { return await apiRequest('GET', '/revenue/top-services'); } catch (err) { return { success: false, data: [], message: err.message }; } });

// REPORTS
ipcMain.handle('get-report-types', async () => { try { return await apiRequest('GET', '/reports/types'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('get-recent-reports', async () => { try { return await apiRequest('GET', '/reports/recent'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('get-report-schedules', async () => { try { return await apiRequest('GET', '/reports/schedules'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('generate-report', async (_e, data) => { try { return await apiRequest('POST', '/reports/generate', data); } catch (err) { return { success: false, message: err.message }; } });

// ANALYTICS
ipcMain.handle('get-analytics-kpis', async () => { try { return await apiRequest('GET', '/analytics/kpis'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('get-analytics-trends', async (_e, params = {}) => { try { const qs = new URLSearchParams(); if (params.period) qs.set('period', params.period); return await apiRequest('GET', `/analytics/trends?${qs}`); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('get-analytics-peak-hours', async () => { try { return await apiRequest('GET', '/analytics/peak-hours'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('get-analytics-service-popularity', async () => { try { return await apiRequest('GET', '/analytics/service-popularity'); } catch (err) { return { success: false, data: [], message: err.message }; } });
ipcMain.handle('get-analytics-customer-segments', async () => { try { return await apiRequest('GET', '/analytics/customer-segments'); } catch (err) { return { success: false, data: [], message: err.message }; } });

// SETTINGS
ipcMain.handle('get-settings', async () => { try { return await apiRequest('GET', '/settings'); } catch (err) { return { success: false, data: {}, message: err.message }; } });
ipcMain.handle('update-settings', async (_e, data) => { try { return await apiRequest('PUT', '/settings', data); } catch (err) { return { success: false, message: err.message }; } });

// SUPPORT
ipcMain.handle('submit-support-ticket', async (_e, data) => { try { return await apiRequest('POST', '/support/ticket', data); } catch (err) { return { success: false, message: err.message }; } });

// App Lifecycle
app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
