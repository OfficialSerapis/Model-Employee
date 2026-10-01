function normalizeText(value) {
  return String(value || '').trim();
}

function buildGreeting(name) {
  if (name) {
    return `Hello, ${name}! I’m your personal local assistant and I can help with ideas, planning, quick answers, jokes, and daily tasks.`;
  }
  return 'Hello! I’m your personal local assistant and I can help with ideas, planning, quick answers, jokes, and daily tasks.';
}

function generateReply(message, session = {}) {
  const input = normalizeText(message);
  const memory = session.memory || {};
  const history = Array.isArray(session.history) ? session.history : [];

  if (!input) {
    return 'I did not receive a message. Try saying hello, asking for the time, or asking for help.';
  }

  const lower = input.toLowerCase();
  const userName = memory.name || null;

  if (/hello|hi|hey|good morning|good evening/.test(lower)) {
    return buildGreeting(userName);
  }

  if (/my name is|i am called|call me|remember me/.test(lower)) {
    const match = lower.match(/(?:my name is|i am called|call me|remember me)\s+([a-z0-9 .'-]+)/i);
    const name = (match && match[1]) || input.replace(/.*(?:my name is|i am called|call me|remember me)\s+/i, '');
    if (name) {
      memory.name = name.trim();
      return `Got it — I’ll remember that your name is ${memory.name}.`;
    }
  }

  if (/what is my name|who am i|do you know my name/.test(lower)) {
    if (userName) {
      return `You told me your name is ${userName}. Nice to meet you.`;
    }
    return 'I do not know your name yet. You can tell me, “my name is Alex.”';
  }

  if (/remember|save note|note this|keep in mind/.test(lower)) {
    const note = input.replace(/^(remember|save note|note this|keep in mind)\s+/i, '');
    if (!memory.notes) memory.notes = [];
    memory.notes.push(note.trim());
    return `Saved. I’ll remember: “${note.trim()}”.`;
  }

  if (/what do you remember|memory|saved notes/.test(lower)) {
    const notes = memory.notes && memory.notes.length ? memory.notes : ['No saved notes yet.'];
    return `Here is what I remember: ${notes.join('; ')}`;
  }

  if (/how are you|how do you feel|feeling/.test(lower)) {
    return 'I am doing well and ready to help. What would you like to do next?';
  }

  if (/help|what can you do|abilities|commands|what are you/.test(lower)) {
    return 'I can greet you, remember your name, keep notes, tell the time, share jokes, help with planning, and answer simple questions. Try asking for “help”, “what time is it”, or “tell me a joke”.';
  }

  if (/(time|date|clock)/.test(lower)) {
    const now = new Date();
    return `The current local time is ${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}. Today is ${now.toLocaleDateString()}.`;
  }

  if (/joke|funny|laugh|cheer me up/.test(lower)) {
    return 'Why did the chatbot go to therapy? It kept echoing its own feelings.';
  }

  if (/plan my day|schedule|to[- ]do|task plan|daily plan/.test(lower)) {
    return 'Here is a simple plan: 1) start with the most important task, 2) block 30 minutes for focused work, 3) take a short break, 4) handle communication, and 5) review progress before finishing.';
  }

  if (/write|draft|email|message/.test(lower)) {
    return 'I can help draft a message. Try asking for a short email, a professional note, or a friendly reply, and I’ll shape it for your tone.';
  }

  if (/thank you|thanks/.test(lower)) {
    return 'You are welcome! I’m here to help whenever you need me.';
  }

  if (/weather|temperature/.test(lower)) {
    return 'I cannot check live weather data in this local demo, but I can help you decide what to wear or plan around the conditions if you share the location and weather goal.';
  }

  if (/summary|summarize|explain/.test(lower)) {
    const recent = history.slice(-3).map((item) => item.text).join(' • ') || 'No recent context yet.';
    return `Here is a quick summary of the conversation so far: ${recent}. I can help with both ideas and practical tasks.`;
  }

  if (/what should i do|ideas|brainstorm|suggest/.test(lower)) {
    return 'A strong next step is to pick one clear goal, write down the first action, and remove one distraction. I can also help you brainstorm a list of options if you want.';
  }

  if (/\?/.test(input)) {
    return `I heard your question: "${input}". I can help with small talk, planning, the time, jokes, and simple task guidance. Try asking for “help”.`;
  }

  return `I understand: “${input}”. I can help with planning, writing, time checks, quick answers, and friendly conversation. Ask me for “help” or “what can you do” to see the options.`;
}

module.exports = { generateReply };
