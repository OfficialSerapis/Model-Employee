const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/', express.static(path.join(__dirname, 'public')));

// Simple bot endpoint: echoes and adds a canned reply.
app.post('/api/message', (req, res) => {
  const { message } = req.body || {};
  if (!message) return res.status(400).json({ error: 'message required' });

  const reply = `You said: "${message}" — I'm just getting started.`;
  res.json({ reply });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Chatbot server listening on http://localhost:${port}`));
