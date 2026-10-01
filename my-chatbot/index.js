require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');
const { getAssistantReply } = require('./ai');

const app = express();
const sessions = new Map();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/', express.static(path.join(__dirname, 'public')));

function getSession(sessionId) {
  if (!sessionId) return { memory: {}, history: [] };
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, { memory: {}, history: [] });
  }
  return sessions.get(sessionId);
}

app.post('/api/message', async (req, res) => {
  const { message, sessionId } = req.body || {};
  const input = String(message || '').trim();

  if (!input) {
    return res.status(400).json({ error: 'message required' });
  }

  const session = getSession(sessionId || 'default');
  session.history.push({ sender: 'user', text: input });
  const reply = await getAssistantReply(input, session);
  session.history.push({ sender: 'bot', text: reply });

  res.json({ reply, sessionId: sessionId || 'default' });
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, status: 'chatbot ready' });
});

function startServer(port = process.env.PORT || 3000) {
  return new Promise((resolve) => {
    const server = app.listen(port, () => {
      console.log(`Chatbot server listening on http://localhost:${port}`);
      resolve(server);
    });
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, sessions, startServer };
