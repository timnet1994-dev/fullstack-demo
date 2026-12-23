require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Connect to 【entity-MongoDB¦canonical_name=MongoDB】 Atlas
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to 【entity-MongoDB¦canonical_name=MongoDB】 Atlas'))
  .catch(err => console.error('【entity-MongoDB¦canonical_name=MongoDB】 connection error:', err));

// Define Contact model
const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  message: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

const Contact = mongoose.model('Contact', contactSchema);
// Admin protection middleware
function requireAdmin(req, res, next) {
  const password = req.headers['x-admin-password'];
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized: Admin password required' });
  }
  next();
}

app.get('/api/hello', (req, res) => {
  res.json({
    message: 'Hello from the backend!',
    time: new Date().toLocaleTimeString()
  });
});

// Save contact to database
app.post('/api/contact', async (req, res) => {
  try {
    const { name, phone, message } = req.body;
    if (!name || !phone || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    const newContact = await Contact.create({ name, phone, message });
    console.log('Saved to DB:', newContact);
    res.json({ message: 'Thank you! Your message was received.', contact: newContact });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save message' });
  }
});

// Get all contacts from database
app.get('/api/contacts', requireAdmin, async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ date: -1 });
    const formatted = contacts.map(c => ({
      id: c._id,
      name: c.name,
      phone: c.phone,
      message: c.message,
      date: c.date.toLocaleString()
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load messages' });
  }
});
// Delete a contact by ID
app.delete('/api/contacts/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await Contact.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Message not found' });
    }
    console.log('Deleted:', deleted);
    res.json({ message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete message' });
  }
});
// Update a contact by ID
app.put('/api/contacts/:id', requireAdmin, async (req, res) => {
  try {
    const { name, phone, message } = req.body;
    if (!name || !phone || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const updated = await Contact.findByIdAndUpdate(
      req.params.id,
      { name, phone, message },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Message not found' });
    }

    console.log('Updated:', updated);
    res.json({ message: 'Message updated', contact: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update message' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});