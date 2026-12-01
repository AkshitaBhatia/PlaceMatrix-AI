/**
 * Main Application Routing, UI State Controller & Theme Engine
 */
const app = {
  activeTab: '',
  currentUser: null,
  currentTheme: 'system',

  init() {
    console.log('Initializing Placematrix AI Management System UI...');
    
    // Initialize Theme Engine
    const savedTheme = localStorage.getItem('placement_theme') || 'system';
    this.setTheme(savedTheme, false);

    // Listen for OS theme changes when in System mode
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (this.currentTheme === 'system') {
        document.documentElement.setAttribute('data-theme', 'system');
      }
    });

    // Check if user is logged in
    const user = API.getUser();
    const token = API.getToken();

    if (user && token) {
      this.initAuthenticatedState(user);
    } else {
      this.initUnauthenticatedState();
    }

    // Close overflow menu when clicking outside
    document.addEventListener('click', (e) => {
      const menu = document.getElementById('header-overflow-menu');
      const btn = document.getElementById('header-overflow-btn');
      if (!menu || !btn) return;
      if (menu.classList.contains('open')) {
        if (!menu.contains(e.target) && e.target !== btn) {
          this.closeHeaderMenu();
        }
      }
    });
  },

  setTheme(theme, save = true) {
    this.currentTheme = theme;
    if (save) {
      localStorage.setItem('placement_theme', theme);
    }

    document.documentElement.setAttribute('data-theme', theme);

    // Update active UI toggle buttons
    ['light', 'dark', 'system'].forEach(t => {
      const btn = document.getElementById(`theme-btn-${t}`);
      if (btn) {
        if (t === theme) btn.classList.add('active');
        else btn.classList.remove('active');
      }
    });
  },

  initAuthenticatedState(user) {
    this.currentUser = user;
    
    document.getElementById('user-badge-container').style.display = 'block';
    document.getElementById('user-display-name').innerText = user.name;
    
    const rolePill = document.getElementById('user-role-pill');
    rolePill.innerText = user.role.toUpperCase();
    rolePill.className = `role-pill role-${user.role}`;

    const authBtn = document.getElementById('auth-action-btn');
    authBtn.innerText = 'Logout';
    authBtn.onclick = () => auth.logout();

    document.getElementById('view-auth').style.display = 'none';

    document.getElementById('main-navbar').style.display = 'block';
    this.buildNavTabs(user.role);
  },

  initUnauthenticatedState() {
    this.currentUser = null;
    document.getElementById('user-badge-container').style.display = 'none';
    
    const authBtn = document.getElementById('auth-action-btn');
    authBtn.innerText = 'Sign In';
    authBtn.onclick = () => app.showAuthModal();

    document.getElementById('main-navbar').style.display = 'none';
    document.getElementById('app-view-container').innerHTML = '';
    document.getElementById('view-auth').style.display = 'block';
    auth.switchAuthMode('login');
  },

  buildNavTabs(role) {
    const container = document.getElementById('nav-tabs-container');
    let tabs = [];

    if (role === 'student') {
      tabs = [
        { id: 'ai-recommendations', label: 'AI Recommendations' },
        { id: 'skill-gap', label: 'Skill Gap Analyzer' },
        { id: 'ats-scorer', label: 'ATS Resume Scorer' },
        { id: 'drives', label: 'Placement Drives' },
        { id: 'my-applications', label: 'My Applications' },
        { id: 'profile', label: 'Profile & Skills' }
      ];
    } else if (role === 'company') {
      tabs = [
        { id: 'company-drives', label: 'Placement Drives' },
        { id: 'company-profile', label: 'Company Profile' },
        { id: 'notices', label: 'Campus Notices' }
      ];
    } else if (role === 'admin') {
      tabs = [
        { id: 'admin-analytics', label: 'Placement Analytics' },
        { id: 'admin-students', label: 'Student Registry' },
        { id: 'admin-companies', label: 'Company Approvals' },
        { id: 'notices', label: 'Campus Notices' }
      ];
    }

    container.innerHTML = tabs.map(tab => `
      <button class="nav-tab" id="tab-nav-${tab.id}" onclick="app.switchTab('${tab.id}')">
        ${tab.label}
      </button>
    `).join('');

    const defaultTab = tabs[0].id;
    this.switchTab(defaultTab);
  },

  switchTab(tabId) {
    this.activeTab = tabId;

    document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
    const activeNavEl = document.getElementById(`tab-nav-${tabId}`);
    if (activeNavEl) activeNavEl.classList.add('active');

    const viewContainer = document.getElementById('app-view-container');
    viewContainer.innerHTML = '';

    switch (tabId) {
      case 'ai-recommendations':
        studentView.renderAIRecommendations(viewContainer);
        break;
      case 'skill-gap':
        studentView.renderSkillGapAnalysis(viewContainer);
        break;
      case 'ats-scorer':
        studentView.renderATSResumeScorer(viewContainer);
        break;
      case 'drives':
        studentView.renderPlacementDrives(viewContainer);
        break;
      case 'my-applications':
        studentView.renderMyApplications(viewContainer);
        break;
      case 'profile':
        studentView.renderProfile(viewContainer);
        break;
      case 'company-drives':
        companyView.renderCompanyDrives(viewContainer);
        break;
      case 'company-profile':
        companyView.renderCompanyProfile(viewContainer);
        break;
      case 'admin-analytics':
        adminView.renderExecutiveAnalytics(viewContainer);
        break;
      case 'admin-students':
        adminView.renderStudentRegistry(viewContainer);
        break;
      case 'admin-companies':
        adminView.renderCompanyApprovals(viewContainer);
        break;
      case 'notices':
        adminView.renderCampusNotices(viewContainer);
        break;

      default:
        viewContainer.innerHTML = `<h2>View '${tabId}' not found.</h2>`;
    }
  },

  showHome() {
    if (this.currentUser) {
      this.switchTab(this.currentUser.role === 'student' ? 'ai-recommendations' : this.currentUser.role === 'company' ? 'company-drives' : 'admin-analytics');
    } else {
      this.initUnauthenticatedState();
    }
  },

  showAuthModal() {
    this.initUnauthenticatedState();
  },

  toggleHeaderMenu() {
    const menu = document.getElementById('header-overflow-menu');
    if (!menu) return;
    const isOpen = menu.classList.contains('open');
    if (isOpen) this.closeHeaderMenu();
    else {
      menu.classList.add('open');
      menu.setAttribute('aria-hidden', 'false');
    }
  },

  closeHeaderMenu() {
    const menu = document.getElementById('header-overflow-menu');
    if (!menu) return;
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
  },

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
  }
};

document.addEventListener('DOMContentLoaded', () => app.init());
