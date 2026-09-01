const form = document.getElementById('form');
const input = document.getElementById('input');
const messages = document.getElementById('messages');

function append(text, cls) {
  const d = document.createElement('div');
  d.className = `msg ${cls}`;
  d.textContent = text;
  messages.appendChild(d);
  messages.scrollTop = messages.scrollHeight;
}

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
      body: JSON.stringify({ message: text })
    });
    const json = await res.json();
    append(`Bot: ${json.reply}`, 'bot');
  } catch (err) {
    append('Bot: Error sending message', 'bot');
  }
});
