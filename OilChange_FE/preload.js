const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),

  // Navigation
  navigateTo: (page) => ipcRenderer.send('navigate-to', page),

  // Auth
  login: (credentials) => ipcRenderer.invoke('login', credentials),
  register: (userData) => ipcRenderer.invoke('register', userData),
  getCurrentUser: () => ipcRenderer.invoke('get-current-user'),
  logout: () => ipcRenderer.invoke('logout'),

  // Dashboard
  getDashboardData: () => ipcRenderer.invoke('get-dashboard-data'),

  // Customers
  getCustomers: (params) => ipcRenderer.invoke('get-customers', params),
  getCustomerStats: () => ipcRenderer.invoke('get-customer-stats'),
  getCustomerById: (id) => ipcRenderer.invoke('get-customer-by-id', id),
  createCustomer: (data) => ipcRenderer.invoke('create-customer', data),
  updateCustomer: (id, data) => ipcRenderer.invoke('update-customer', { id, data }),
  deleteCustomer: (id) => ipcRenderer.invoke('delete-customer', id),

  // Vehicles
  getVehicles: (params) => ipcRenderer.invoke('get-vehicles', params),
  getVehicleStats: () => ipcRenderer.invoke('get-vehicle-stats'),
  createVehicle: (data) => ipcRenderer.invoke('create-vehicle', data),
  updateVehicle: (id, data) => ipcRenderer.invoke('update-vehicle', { id, data }),
  deleteVehicle: (id) => ipcRenderer.invoke('delete-vehicle', id),

  // Appointments
  getAppointments: (params) => ipcRenderer.invoke('get-appointments', params),
  getAppointmentStats: () => ipcRenderer.invoke('get-appointment-stats'),
  createAppointment: (data) => ipcRenderer.invoke('create-appointment', data),
  updateAppointment: (id, data) => ipcRenderer.invoke('update-appointment', { id, data }),
  deleteAppointment: (id) => ipcRenderer.invoke('delete-appointment', id),

  // Work Orders
  getWorkOrders: (params) => ipcRenderer.invoke('get-work-orders', params),
  getWorkOrderStats: () => ipcRenderer.invoke('get-work-order-stats'),
  createWorkOrder: (data) => ipcRenderer.invoke('create-work-order', data),
  updateWorkOrder: (id, data) => ipcRenderer.invoke('update-work-order', { id, data }),
  deleteWorkOrder: (id) => ipcRenderer.invoke('delete-work-order', id),

  // Invoices
  getInvoices: (params) => ipcRenderer.invoke('get-invoices', params),
  getInvoiceStats: () => ipcRenderer.invoke('get-invoice-stats'),
  createInvoice: (data) => ipcRenderer.invoke('create-invoice', data),
  updateInvoice: (id, data) => ipcRenderer.invoke('update-invoice', { id, data }),
  deleteInvoice: (id) => ipcRenderer.invoke('delete-invoice', id),

  // Employees
  getEmployees: (params) => ipcRenderer.invoke('get-employees', params),
  getEmployeeStats: () => ipcRenderer.invoke('get-employee-stats'),
  createEmployee: (data) => ipcRenderer.invoke('create-employee', data),
  updateEmployee: (id, data) => ipcRenderer.invoke('update-employee', { id, data }),
  deleteEmployee: (id) => ipcRenderer.invoke('delete-employee', id),

  // Inventory
  getInventory: (params) => ipcRenderer.invoke('get-inventory', params),
  getInventoryStats: () => ipcRenderer.invoke('get-inventory-stats'),
  createInventoryItem: (data) => ipcRenderer.invoke('create-inventory-item', data),
  updateInventoryItem: (id, data) => ipcRenderer.invoke('update-inventory-item', { id, data }),
  deleteInventoryItem: (id) => ipcRenderer.invoke('delete-inventory-item', id),
  reorderInventoryItem: (id) => ipcRenderer.invoke('reorder-inventory-item', id),

  // Pricing
  getPricingServices: () => ipcRenderer.invoke('get-pricing-services'),
  createPricingService: (data) => ipcRenderer.invoke('create-pricing-service', data),
  updatePricingService: (id, data) => ipcRenderer.invoke('update-pricing-service', { id, data }),
  deletePricingService: (id) => ipcRenderer.invoke('delete-pricing-service', id),
  getPricingAddons: () => ipcRenderer.invoke('get-pricing-addons'),
  createPricingAddon: (data) => ipcRenderer.invoke('create-pricing-addon', data),
  getPricingDiscounts: () => ipcRenderer.invoke('get-pricing-discounts'),
  createPricingDiscount: (data) => ipcRenderer.invoke('create-pricing-discount', data),
  updatePricingDiscount: (id, data) => ipcRenderer.invoke('update-pricing-discount', { id, data }),
  deletePricingDiscount: (id) => ipcRenderer.invoke('delete-pricing-discount', id),

  // Revenue
  getRevenueStats: () => ipcRenderer.invoke('get-revenue-stats'),
  getRevenueMonthlyTrend: () => ipcRenderer.invoke('get-revenue-monthly-trend'),
  getRevenueByService: () => ipcRenderer.invoke('get-revenue-by-service'),
  getRevenueDailyData: () => ipcRenderer.invoke('get-revenue-daily'),
  getRevenuePaymentMethods: () => ipcRenderer.invoke('get-revenue-payment-methods'),
  getRevenueTopServices: () => ipcRenderer.invoke('get-revenue-top-services'),

  // Reports
  getReportTypes: () => ipcRenderer.invoke('get-report-types'),
  getRecentReports: () => ipcRenderer.invoke('get-recent-reports'),
  getReportSchedules: () => ipcRenderer.invoke('get-report-schedules'),
  generateReport: (data) => ipcRenderer.invoke('generate-report', data),

  // Analytics
  getAnalyticsKPIs: () => ipcRenderer.invoke('get-analytics-kpis'),
  getAnalyticsTrends: (params) => ipcRenderer.invoke('get-analytics-trends', params),
  getAnalyticsPeakHours: () => ipcRenderer.invoke('get-analytics-peak-hours'),
  getAnalyticsServicePopularity: () => ipcRenderer.invoke('get-analytics-service-popularity'),
  getAnalyticsCustomerSegments: () => ipcRenderer.invoke('get-analytics-customer-segments'),

  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  updateSettings: (data) => ipcRenderer.invoke('update-settings', data),

  // Support
  submitSupportTicket: (data) => ipcRenderer.invoke('submit-support-ticket', data)
});
