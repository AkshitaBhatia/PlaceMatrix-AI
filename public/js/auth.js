/**
 * Auth Module handling Login, Registration, Demo Login, and Session State
 */
const auth = {
  mode: 'login',

  switchAuthMode(mode) {
    this.mode = mode;
    const loginForm = document.getElementById('form-login');
    const regForm = document.getElementById('form-register');
    const loginTab = document.getElementById('tab-btn-login');
    const regTab = document.getElementById('tab-btn-register');

    if (mode === 'login') {
      loginForm.style.display = 'block';
      regForm.style.display = 'none';
      loginTab.classList.add('btn-primary');
      loginTab.classList.remove('btn-secondary');
      regTab.classList.add('btn-secondary');
      regTab.classList.remove('btn-primary');
    } else {
      loginForm.style.display = 'none';
      regForm.style.display = 'block';
      regTab.classList.add('btn-primary');
      regTab.classList.remove('btn-secondary');
      loginTab.classList.add('btn-secondary');
      loginTab.classList.remove('btn-primary');
    }
  },

  toggleRegisterFields() {
    const role = document.getElementById('reg-role').value;
    const studentFields = document.getElementById('student-extra-fields');
    if (role === 'student') {
      studentFields.style.display = 'block';
    } else {
      studentFields.style.display = 'none';
    }
  },

  async handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      const res = await API.request('/auth/login', 'POST', { email, password });
      API.setToken(res.token);
      API.setUser(res.user);
      API.showToast(`Welcome back, ${res.user.name}!`);
      app.initAuthenticatedState(res.user);
    } catch (err) {
      API.showToast(err.message || 'Login failed', 'error');
    }
  },

  async handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const role = document.getElementById('reg-role').value;
    const branch = document.getElementById('reg-branch').value;
    const rollNo = document.getElementById('reg-roll').value;

    try {
      const res = await API.request('/auth/register', 'POST', {
        name,
        email,
        password,
        role,
        branch,
        rollNo,
        companyName: name
      });

      API.setToken(res.token);
      API.setUser(res.user);
      API.showToast(`Account created successfully! Welcome, ${res.user.name}.`);
      app.initAuthenticatedState(res.user);
    } catch (err) {
      API.showToast(err.message || 'Registration failed', 'error');
    }
  },

  // Instant demo account auto-login
  async loginDemo(roleType) {
    let credentials = { email: '', password: '' };
    if (roleType === 'student') {
      credentials = { email: 'student@college.edu', password: 'student123' };
    } else if (roleType === 'company') {
      credentials = { email: 'hr@google.com', password: 'company123' };
    } else if (roleType === 'admin') {
      credentials = { email: 'admin@tpc.edu', password: 'admin123' };
    }

    try {
      const res = await API.request('/auth/login', 'POST', credentials);
      API.setToken(res.token);
      API.setUser(res.user);
      API.showToast(`Logged in as Demo ${roleType.toUpperCase()} (${res.user.name})`);
      app.initAuthenticatedState(res.user);
    } catch (err) {
      API.showToast('Demo login failed. Resetting server data...', 'error');
    }
  },

  logout() {
    API.clearToken();
    API.showToast('Logged out successfully.');
    app.initUnauthenticatedState();
  }
};
