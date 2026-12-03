const login = document.getElementById('login');
const app = document.getElementById('app');
const content = document.getElementById('content');
const title = document.getElementById('title');
const gallery = document.getElementById('gallery');
let token = sessionStorage.getItem('az_internal_token') || '';

async function load(view) {
  const res = await fetch(`/internal/api/${view}`, { headers: { 'X-AZ-Token': token } });
  if (res.status === 401) { login.hidden = false; app.hidden = true; return; }
  if (!res.ok) { content.textContent = `error ${res.status}`; return; }
  const data = await res.json();
  title.textContent = data.title || view;
  content.textContent = data.text || '';
  gallery.innerHTML = (data.images || []).map((src) =>
    `<div class="card"><img src="${src}" alt="frame"><small>${src.split('/').pop()}</small></div>`).join('');
}

document.getElementById('go').addEventListener('click', () => {
  token = document.getElementById('token').value.trim();
  sessionStorage.setItem('az_internal_token', token);
  login.hidden = true; app.hidden = false;
  load('analysis');
});

document.querySelectorAll('nav button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('on', b === btn));
    load(btn.dataset.view);
  });
});

if (token) { login.hidden = true; app.hidden = false; load('analysis'); }
