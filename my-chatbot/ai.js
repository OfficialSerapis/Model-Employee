const DEFAULT_SYSTEM_PROMPT = `You are a helpful personal assistant. Be warm, concise, practical, and clear. Keep responses useful for a user who wants help with planning, writing, problem-solving, coding, and daily tasks.`;

function getFallbackReply(input) {
  const text = String(input || '').trim();
  if (!text) return 'I did not receive a message. Try saying hello or asking for help.';

  const lower = text.toLowerCase();

  if (/plan my day|daily plan|to-do|schedule/.test(lower)) {
    return 'Here is a simple plan: start with your top task, block 30 minutes for focused work, take one short break, handle email or messages, and review what is left before closing the day.';
  }

  if (/write|draft|email|message/.test(lower)) {
    return 'I can help draft a message. Tell me the audience, the goal, and the tone you want, and I will shape it for you.';
  }

  if (/hello|hi|hey/.test(lower)) {
    return 'Hello! I am your personal assistant. I can help with planning, writing, quick ideas, and general questions.';
  }

  if (/what can you do|help/.test(lower)) {
    return 'I can help with day planning, brainstorming, writing assistance, quick answers, coding help, summaries, and general conversation.';
  }

  if (/time|date|clock/.test(lower)) {
    const now = new Date();
    return `The local time is ${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} on ${now.toLocaleDateString()}.`;
  }

  if (/joke|funny/.test(lower)) {
    return 'Why did the assistant stay calm? Because it always kept its context.';
  }

  return `I understand your request: "${text}". I can help with planning, writing, problem solving, and quick daily support. If you want, I can also turn this into a clearer task or a polished message.`;
}

function buildExternalRequest(userMessage, history = [], modelName = 'gpt-4o-mini') {
  const sanitizedHistory = Array.isArray(history) ? history : [];
  const messages = [
    { role: 'system', content: DEFAULT_SYSTEM_PROMPT },
    ...sanitizedHistory
      .filter((item) => item && typeof item.text === 'string' && item.text.trim())
      .slice(-8)
      .map((item) => ({
        role: item.sender === 'user' ? 'user' : 'assistant',
        content: item.text.trim(),
      })),
    { role: 'user', content: String(userMessage || '').trim() },
  ];

  return {
    model: modelName,
    messages,
    max_tokens: 400,
    temperature: 0.7,
  };
}

async function requestExternalAi(userMessage, history = [], modelName) {
  const apiKey = process.env.OPENAI_API_KEY || process.env.AZURE_OPENAI_API_KEY;
  const endpoint = process.env.OPENAI_BASE_URL || process.env.AZURE_OPENAI_ENDPOINT || process.env.OPENAI_API_BASE;
  const selectedModel = modelName || process.env.OPENAI_MODEL || process.env.AZURE_OPENAI_MODEL || 'gpt-4o-mini';

  if (!apiKey || !endpoint) {
    return getFallbackReply(userMessage);
  }

  const isAzure = /azure\.com|openai\.azure/i.test(endpoint);
  const body = buildExternalRequest(userMessage, history, selectedModel);

  let url = endpoint;
  let headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };

  if (isAzure) {
    const deployment = process.env.AZURE_OPENAI_DEPLOYMENT || selectedModel;
    url = `${endpoint.replace(/\/$/, '')}/openai/deployments/${deployment}/chat/completions?api-version=2024-02-01`;
    headers = { 'Content-Type': 'application/json', 'api-key': apiKey };
  } else {
    url = `${endpoint.replace(/\/$/, '')}/chat/completions`;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detailText = await response.text();
    throw new Error(`AI provider error: ${response.status} ${detailText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (!content) {
    return getFallbackReply(userMessage);
  }

  return String(content).trim();
}

async function getAssistantReply(input, session = {}) {
  const history = Array.isArray(session.history) ? session.history : [];

  try {
    return await requestExternalAi(input, history, process.env.OPENAI_MODEL || process.env.AZURE_OPENAI_MODEL || 'gpt-4o-mini');
  } catch (err) {
    return getFallbackReply(input);
  }
}

module.exports = {
  DEFAULT_SYSTEM_PROMPT,
  buildExternalRequest,
  getFallbackReply,
  getAssistantReply,
  requestExternalAi,
};
