let allContacts = [];
let editingId = null;
let adminPassword = sessionStorage.getItem('adminPassword') || '';

function updateAdminButton() {
  document.getElementById('adminBtn').textContent =
    adminPassword ? 'Admin Logged In (click to logout)' : 'Admin Login';

  document.getElementById('adminSection').style.display =
    adminPassword ? 'block' : 'none';
}

function adminLogin() {
  if (adminPassword) {
    adminPassword = '';
    sessionStorage.removeItem('adminPassword');
    allContacts = [];
    document.getElementById('contactsList').innerHTML = '';
    document.getElementById('result').textContent = 'Admin logged out';
    updateAdminButton();
  } else {
    const pwd = prompt('Enter admin password:');
    if (!pwd) return;
    adminPassword = pwd;
    sessionStorage.setItem('adminPassword', pwd);
    updateAdminButton();
    loadContacts();
  }
}

fetch('/api/hello')
  .then(res => res.json())
  .then(data => {
    document.getElementById('backendMsg').textContent =
      data.message + ' Time: ' + data.time;
  });

async function loadContacts() {
  if (!adminPassword) return;

  const res = await fetch('/api/contacts', {
    headers: { 'x-admin-password': adminPassword }
  });

  if (!res.ok) {
    const data = await res.json();
    document.getElementById('result').textContent = data.error || 'Unauthorized';
    document.getElementById('contactsList').innerHTML =
      '<p>Unauthorized. Wrong admin password.</p>';
    return;
  }

  const contacts = await res.json();
  allContacts = contacts;
  const list = document.getElementById('contactsList');

  if (contacts.length === 0) {
    list.innerHTML = '<p>No messages yet.</p>';
    return;
  }

  list.innerHTML = contacts.map(c => `
    <div class="contact-item">
      <strong>${c.name}</strong> - ${c.phone}<br>
      ${c.message}<br>
      <small>${c.date}</small><br>
      <button class="edit-btn" onclick="editContact('${c.id}')">Edit</button>
      <button class="delete-btn" onclick="deleteContact('${c.id}')">Delete</button>
    </div>
  `).join('');
}

function editContact(id) {
  if (!adminPassword) return alert('Please login as admin first');
  const c = allContacts.find(item => item.id === id);
  if (!c) return;
  document.getElementById('nameInput').value = c.name;
  document.getElementById('phoneInput').value = c.phone;
  document.getElementById('messageInput').value = c.message;
  editingId = id;
  document.getElementById('submitBtn').textContent = 'Update Message';
  document.getElementById('result').textContent = 'Editing message...';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function deleteContact(id) {
  if (!adminPassword) return alert('Please login as admin first');
  if (!confirm('Delete this message?')) return;

  const res = await fetch(`/api/contacts/${id}`, {
    method: 'DELETE',
    headers: { 'x-admin-password': adminPassword }
  });
  const data = await res.json();
  document.getElementById('result').textContent = data.message || data.error;
  loadContacts();
}

document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('nameInput').value;
  const phone = document.getElementById('phoneInput').value;
  const message = document.getElementById('messageInput').value;

  let res;
  if (editingId) {
    res = await fetch(`/api/contacts/${editingId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': adminPassword
      },
      body: JSON.stringify({ name, phone, message })
    });
  } else {
    res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, message })
    });
  }

  const data = await res.json();
  document.getElementById('result').textContent = data.message || data.error;

  if (res.ok) {
    editingId = null;
    document.getElementById('submitBtn').textContent = 'Send Message';
    e.target.reset();
    if (adminPassword) loadContacts();
  }
});

updateAdminButton();
if (adminPassword) loadContacts();