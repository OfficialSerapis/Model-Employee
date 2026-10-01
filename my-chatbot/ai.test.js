const test = require('node:test');
const assert = require('node:assert/strict');
const { buildExternalRequest, getFallbackReply } = require('./ai');

test('fallback reply stays helpful without an API key', () => {
  const reply = getFallbackReply('plan my day');
  assert.match(reply, /plan|day|focus/i);
});

test('buildExternalRequest includes model, messages, and max tokens', () => {
  const request = buildExternalRequest('hello', [{ sender: 'user', text: 'hello' }], 'gpt-4o-mini');
  assert.equal(request.model, 'gpt-4o-mini');
  assert.equal(request.messages[0].role, 'system');
  assert.equal(request.messages[1].role, 'user');
  assert.equal(request.max_tokens, 400);
});
