const form = document.getElementById('form');
const input = document.getElementById('input');
const messages = document.getElementById('messages');
const themeToggle = document.getElementById('theme-toggle');
const clearChat = document.getElementById('clear-chat');
const suggestionButtons = document.querySelectorAll('.suggestion');
const sessionId = localStorage.getItem('chatbot-session') || `session-${Date.now()}`;
localStorage.setItem('chatbot-session', sessionId);

function setTheme(theme) {
  const isDark = theme === 'dark';
  document.body.classList.toggle('theme-dark', isDark);
  document.body.classList.toggle('theme-light', !isDark);

  document.body.style.backgroundColor = isDark ? '#000000' : '#f5f7fb';
  document.body.style.color = isDark ? '#f3f4f6' : '#111827';
  document.body.style.setProperty('--bg', isDark ? '#000000' : '#f5f7fb');
  document.body.style.setProperty('--panel-bg', isDark ? '#111111' : '#ffffff');
  document.body.style.setProperty('--panel-border', isDark ? '#2d2d2d' : '#dfe3ea');
  document.body.style.setProperty('--text', isDark ? '#f3f4f6' : '#111827');
  document.body.style.setProperty('--input-bg', isDark ? '#111111' : '#ffffff');
  document.body.style.setProperty('--user', isDark ? '#8ec5ff' : '#0b66ff');
  document.body.style.setProperty('--bot', isDark ? '#7ce5a6' : '#0b8a44');
  document.body.style.setProperty('--button-bg', isDark ? '#f3f4f6' : '#111827');
  document.body.style.setProperty('--button-text', isDark ? '#111111' : '#ffffff');

  themeToggle.textContent = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  localStorage.setItem('chatbot-theme', theme);
}

function append(text, cls) {
  const d = document.createElement('div');
  d.className = `msg ${cls}`;
  d.textContent = text;
  messages.appendChild(d);
  messages.scrollTop = messages.scrollHeight;
}

function clearMessages() {
  messages.innerHTML = '';
  append('Bot: Hello! I’m your personal assistant. Ask me about your day, ideas, time, or anything you need help with.', 'bot');
}

const preferredTheme = localStorage.getItem('chatbot-theme') || 'light';
setTheme(preferredTheme);
clearMessages();

themeToggle.addEventListener('click', () => {
  const nextTheme = document.body.classList.contains('theme-dark') ? 'light' : 'dark';
  setTheme(nextTheme);
});

clearChat.addEventListener('click', () => {
  clearMessages();
});

suggestionButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const value = button.textContent.trim();
    input.value = value;
    input.focus();
  });
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  append(`You: ${text}`, 'user');
  input.value = '';

  try {
    const res = await fetch('/api/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, sessionId })
    });
    const json = await res.json();
    append(`Bot: ${json.reply}`, 'bot');
  } catch (err) {
    append('Bot: Error sending message. Please try again.', 'bot');
  }
});
