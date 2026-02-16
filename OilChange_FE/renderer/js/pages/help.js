// ========================================
// Help & Support Page
// ========================================
window.Pages = window.Pages || {};

Pages.help = {
  title: 'Help & Support',
  icon: '',

  _faqs: [
    { q: 'How do I schedule a new appointment?', a: 'Navigate to <b>Appointments</b> from the sidebar, click <b>"+ New Appointment"</b>, fill in the customer, vehicle, service type, and preferred time slot, then click <b>Schedule</b>. The appointment will appear on the calendar and list views.' },
    { q: 'How do I add a new customer?', a: 'Go to <b>Customers</b> from the sidebar and click <b>"+ Add Customer"</b>. Enter the customer\'s name, phone, email, and vehicle info. They\'ll automatically be assigned a Bronze loyalty tier.' },
    { q: 'What do the inventory alert levels mean?', a: '<b>Good</b> = stock above reorder level. <b>Low</b> = stock is at or just above reorder level. <b>Critical</b> = stock is at 0 or very low  immediate reorder needed.' },
    { q: 'How do I generate an invoice?', a: 'Go to <b>Invoices</b>, click <b>"+ Create Invoice"</b>, select the customer and add line items (services + parts). The invoice total calculates automatically with tax. You can print or email the invoice from the preview.' },
    { q: 'Can I customize the service pricing?', a: 'Yes! Go to <b>Pricing</b> from the sidebar. You can edit existing service prices, add new service packages, manage add-ons, and configure discount codes.' },
    { q: 'How do I export reports?', a: 'Navigate to <b>Reports</b>, select a report type, configure the date range and format (PDF/CSV/Excel), then click <b>Generate</b>. Reports can also be auto-scheduled for delivery.' },
    { q: 'How do I back up my data?', a: 'Go to <b>Settings  Backup & Data</b>. Click <b>"Backup Now"</b> for an immediate backup, or use <b>"Schedule"</b> to set up automatic daily/weekly backups.' },
    { q: 'What are the keyboard shortcuts?', a: 'See the <b>Keyboard Shortcuts</b> section below for a complete list of available shortcuts.' }
  ],

  _shortcuts: [
    { keys: 'Ctrl + D', action: 'Go to Dashboard' },
    { keys: 'Ctrl + A', action: 'Go to Appointments' },
    { keys: 'Ctrl + S', action: 'Go to Services' },
    { keys: 'Ctrl + F', action: 'Focus Search Bar' },
    { keys: 'Ctrl + N', action: 'New (context-dependent)' },
    { keys: 'Ctrl + ,', action: 'Open Settings' },
    { keys: 'Ctrl + P', action: 'Print Current View' },
    { keys: 'Esc', action: 'Close Modal / Deselect' },
    { keys: 'Ctrl + Z', action: 'Undo Last Action' },
    { keys: '?', action: 'Open Help Page' }
  ],

  render() {
    return `
      <div class="page-toolbar animate-fade-in-up">
        <div class="toolbar-left"><h2 class="page-subtitle">Documentation & Support</h2></div>
      </div>

      <!-- Quick Links -->
      <div class="help-quick-links animate-fade-in-up" style="animation-delay:0.05s;">
        <div class="help-link-card" onclick="showToast('info','Opening documentation...')">
          <span class="help-link-icon"></span>
          <div class="help-link-title">User Guide</div>
          <div class="help-link-desc">Complete app documentation</div>
        </div>
        <div class="help-link-card" onclick="showToast('info','Opening video tutorials...')">
          <span class="help-link-icon"></span>
          <div class="help-link-title">Video Tutorials</div>
          <div class="help-link-desc">Step-by-step video walkthroughs</div>
        </div>
        <div class="help-link-card" onclick="showToast('info','Opening knowledge base...')">
          <span class="help-link-icon"></span>
          <div class="help-link-title">Knowledge Base</div>
          <div class="help-link-desc">Troubleshooting articles</div>
        </div>
        <div class="help-link-card" onclick="showToast('info','Opening chat...')">
          <span class="help-link-icon"></span>
          <div class="help-link-title">Live Chat</div>
          <div class="help-link-desc">Chat with our support team</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:3fr 2fr;gap:24px;margin-top:24px;">
        <!-- FAQ Section -->
        <div class="panel animate-fade-in-up" style="animation-delay:0.1s;">
          <div class="panel-header">
            <div class="panel-title"><span class="panel-title-icon"></span> Frequently Asked Questions</div>
          </div>
          <div class="panel-body" style="padding:0;">
            <div class="faq-list" id="faqList"></div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:24px;">
          <!-- Keyboard Shortcuts -->
          <div class="panel animate-fade-in-up" style="animation-delay:0.15s;">
            <div class="panel-header"><div class="panel-title"><span class="panel-title-icon"></span> Keyboard Shortcuts</div></div>
            <div class="panel-body" style="padding:0;overflow:auto;">
              <table class="data-table" style="font-size:12px;">
                <thead><tr><th>Shortcut</th><th>Action</th></tr></thead>
                <tbody id="shortcutsBody"></tbody>
              </table>
            </div>
          </div>

          <!-- System Info -->
          <div class="panel animate-fade-in-up" style="animation-delay:0.2s;">
            <div class="panel-header"><div class="panel-title"><span class="panel-title-icon">ℹ</span> System Information</div></div>
            <div class="panel-body">
              <div class="system-info-grid">
                <div class="system-info-row"><span class="system-info-label">App Version</span><span class="system-info-value">1.0.0</span></div>
                <div class="system-info-row"><span class="system-info-label">Electron</span><span class="system-info-value">28.3.3</span></div>
                <div class="system-info-row"><span class="system-info-label">Node.js</span><span class="system-info-value">${typeof process !== 'undefined' ? process.versions?.node || 'N/A' : 'N/A'}</span></div>
                <div class="system-info-row"><span class="system-info-label">Chrome</span><span class="system-info-value">${typeof process !== 'undefined' ? process.versions?.chrome || 'N/A' : 'N/A'}</span></div>
                <div class="system-info-row"><span class="system-info-label">Platform</span><span class="system-info-value">${typeof process !== 'undefined' ? process.platform || 'N/A' : 'N/A'}</span></div>
                <div class="system-info-row"><span class="system-info-label">License</span><span class="system-info-value">Pro (Active)</span></div>
              </div>
              <button class="btn btn-secondary btn-sm btn-block" style="margin-top:12px;" onclick="showToast('info','Checking for updates...')">Check for Updates</button>
            </div>
          </div>

          <!-- Contact Support -->
          <div class="panel animate-fade-in-up" style="animation-delay:0.25s;">
            <div class="panel-header"><div class="panel-title"><span class="panel-title-icon"></span> Contact Support</div></div>
            <div class="panel-body">
              <div class="form-group"><label class="form-label">Subject</label><input type="text" class="form-input" style="padding-left:16px;" id="supportSubject" placeholder="Describe your issue"></div>
              <div class="form-group"><label class="form-label">Message</label><textarea class="form-input" style="padding-left:16px;height:80px;resize:vertical;" id="supportMessage" placeholder="Provide details..."></textarea></div>
              <button class="btn btn-primary btn-sm" id="btnSubmitTicket">Send Message</button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  init() {
    this._renderFAQ();
    this._renderShortcuts();
    this._initContactForm();
  },

  _renderFAQ() {
    document.getElementById('faqList').innerHTML = this._faqs.map((f, i) => `
      <div class="faq-item" data-index="${i}">
        <div class="faq-question" onclick="Pages.help._toggleFaq(${i})">
          <span>${f.q}</span>
          <span class="faq-chevron" id="faqChevron${i}"></span>
        </div>
        <div class="faq-answer" id="faqAnswer${i}" style="display:none;">${f.a}</div>
      </div>
    `).join('');
  },

  _toggleFaq(index) {
    const answer = document.getElementById(`faqAnswer${index}`);
    const chevron = document.getElementById(`faqChevron${index}`);
    const isOpen = answer.style.display !== 'none';
    answer.style.display = isOpen ? 'none' : 'block';
    chevron.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(90deg)';
  },

  _renderShortcuts() {
    document.getElementById('shortcutsBody').innerHTML = this._shortcuts.map(s => `
      <tr>
        <td><kbd class="kbd">${s.keys}</kbd></td>
        <td style="color:var(--text-secondary);">${s.action}</td>
      </tr>
    `).join('');
  },

  _initContactForm() {
    const btn = document.getElementById('btnSubmitTicket');
    if (!btn) return;

    btn.addEventListener('click', async () => {
      const subject = document.getElementById('supportSubject').value.trim();
      const message = document.getElementById('supportMessage').value.trim();

      if (!subject || !message) {
        showToast('error', 'Please fill in both subject and message');
        return;
      }

      try {
        btn.disabled = true;
        btn.textContent = 'Sending...';
        const result = await window.electronAPI.submitSupportTicket({ subject, message });
        if (result.success) {
          showToast('success', 'Support ticket submitted!');
          document.getElementById('supportSubject').value = '';
          document.getElementById('supportMessage').value = '';
        } else {
          showToast('error', result.message || 'Failed to submit ticket');
        }
      } catch (err) {
        console.error('Failed to submit support ticket:', err);
        showToast('error', 'Failed to submit support ticket');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Send Message';
      }
    });
  }
};
