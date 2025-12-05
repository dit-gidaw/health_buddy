;(function () {
  const API_BASE = 'http://localhost:3000/api';

  async function apiPing() {
    try {
      const res = await fetch(`${API_BASE}/ping`);
      return res.ok;
    } catch (e) {
      return false;
    }
  }

  async function apiRegister(username, password) {
    const res = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Register failed');
    return res.json();
  }

  async function apiLogin(username, password) {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Login failed');
    return res.json();
  }

  async function apiGetUser(id) {
    const headers = {};
    const token = localStorage.getItem('authToken');
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}/users/${id}`, { headers });
    if (!res.ok) throw new Error('User not found');
    return res.json();
  }

  async function apiUpdateUser(id, patch) {
    const headers = {'Content-Type': 'application/json'};
    const token = localStorage.getItem('authToken');
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(patch)
    });
    if (!res.ok) throw new Error('Update failed');
    return res.json();
  }

  window.apiPing = apiPing;
  window.apiRegister = apiRegister;
  window.apiLogin = apiLogin;
  window.apiGetUser = apiGetUser;
  window.apiUpdateUser = apiUpdateUser;
})();