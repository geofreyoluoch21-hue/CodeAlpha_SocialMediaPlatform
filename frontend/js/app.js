// CodeAlpha Social Media Platform
// Author: YourboyGeoff

// Sends a request to our server and returns the JSON reply
async function api(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }
  const res = await fetch(`/api${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
  return data;
}

function logout() {
  localStorage.removeItem('token');
  location.href = '/login.html';
}

async function showNav() {
  const nav = document.getElementById('nav');
  const guest = '<a href="/login.html">Log in</a><a href="/register.html">Register</a>';
  if (!localStorage.getItem('token')) return (nav.innerHTML = guest);
  try {
    const me = await api('/auth/me');
    nav.innerHTML = '<a href="/profile.html">My profile</a><span></span><button type="button">Log out</button>';
    nav.querySelector('span').textContent = me.full_name;
    nav.querySelector('button').onclick = logout;
    const welcome = document.getElementById('welcome');
    if (welcome) welcome.textContent = `Welcome, ${me.full_name}. Your feed is coming next.`;
  } catch {
    nav.innerHTML = guest;
  }
}

// Used by both the login and register forms
function handleForm(id, path) {
  const form = document.getElementById(id);
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button');
    const error = form.querySelector('.error');
    button.disabled = true;
    error.textContent = '';
    try {
      const body = Object.fromEntries(new FormData(form));
      const data = await api(path, { method: 'POST', body });
      localStorage.setItem('token', data.token);
      location.href = '/';
    } catch (err) {
      error.textContent = err.message;
      button.disabled = false;
    }
  });
}

showNav();
handleForm('login-form', '/auth/login');
handleForm('register-form', '/auth/register');
