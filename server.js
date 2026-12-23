const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Temporary storage - database will replace this in Step 3
let contacts = [];

app.get('/api/hello', (req, res) => {
  res.json({
    message: 'Hello from the backend!',
    time: new Date().toLocaleTimeString()
  });
});

app.post('/api/greet', (req, res) => {
  const name = req.body.name || 'Friend';
  res.json({ message: `Welcome, ${name}! Your full-stack app is working.` });
});

// NEW: Receive contact form
app.post('/api/contact', (req, res) => {
  const { name, phone, message } = req.body;

  if (!name || !phone || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const newContact = {
    id: Date.now(),
    name,
    phone,
    message,
    date: new Date().toLocaleString()
  };

  contacts.unshift(newContact); // newest first
  console.log('New contact:', newContact);

  res.json({ message: 'Thank you! Your message was received.', contact: newContact });
});

// NEW: Send all contacts to frontend
app.get('/api/contacts', (req, res) => {
  res.json(contacts);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});