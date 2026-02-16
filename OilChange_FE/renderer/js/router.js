// ========================================
// SPA Router — Oil Change Manager
// ========================================
window.Pages = window.Pages || {};
let currentPage = 'dashboard';

function navigateToPage(pageName) {
  const page = Pages[pageName];
  if (!page) {
    showToast('error', `Page "${pageName}" not found`);
    return;
  }

  currentPage = pageName;

  // Update active nav item
  document.querySelectorAll('.nav-item[data-page]').forEach(n => n.classList.remove('active'));
  const activeNav = document.querySelector(`[data-page="${pageName}"]`);
  if (activeNav) activeNav.classList.add('active');

  // Update header title
  const greeting = document.getElementById('greeting');
  if (pageName === 'dashboard') {
    updateGreeting();
  } else {
    greeting.innerHTML = `<span style="margin-right:6px;">${page.icon || ''}</span> ${page.title || pageName}`;
  }

  // Animate content swap
  const content = document.getElementById('dashboardContent');
  content.style.opacity = '0';
  content.style.transform = 'translateY(12px)';

  setTimeout(() => {
    content.innerHTML = page.render();
    content.style.opacity = '1';
    content.style.transform = 'translateY(0)';
    if (page.init) page.init();
  }, 180);
}

function updateGreeting() {
  const el = document.getElementById('greeting');
  const name = document.getElementById('userName')?.textContent?.split(' ')[0] || 'Admin';
  const hour = new Date().getHours();
  let greet = 'Good Evening', emoji = '🌙';
  if (hour < 12) { greet = 'Good Morning'; emoji = '☀️'; }
  else if (hour < 17) { greet = 'Good Afternoon'; emoji = '🌤️'; }
  el.textContent = `${greet}, ${name}! ${emoji}`;
}

function initRouter() {
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.addEventListener('click', () => {
      navigateToPage(item.dataset.page);
    });
  });
}
