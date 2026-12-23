// 1. Load hello message from backend
fetch('/api/hello')
  .then(res => res.json())
  .then(data => {
    document.getElementById('backendMsg').textContent =
      data.message + ' Time: ' + data.time;
  });

// 2. Load and display all contacts
async function loadContacts() {
  const res = await fetch('/api/contacts');
  const contacts = await res.json();
  const list = document.getElementById('contactsList');

  if (contacts.length === 0) {
    list.innerHTML = '<p>No messages yet.</p>';
    return;
  }

  list.innerHTML = contacts.map(c => `
    <div class="contact-item">
      <strong>${c.name}</strong> - ${c.phone}<br>
      ${c.message}<br>
      <small>${c.date}</small>
    </div>
  `).join('');
}

// 3. Handle form submit
document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault(); // stop page reloading

  const name = document.getElementById('nameInput').value;
  const phone = document.getElementById('phoneInput').value;
  const message = document.getElementById('messageInput').value;

  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, phone, message })
  });

  const data = await res.json();
  document.getElementById('result').textContent = data.message;

  e.target.reset(); // clear form
  loadContacts(); // refresh list
});

// Load contacts when page first opens
loadContacts();