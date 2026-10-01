const test = require('node:test');
const assert = require('node:assert/strict');
const { generateReply } = require('./bot');

test('greets the user with a richer answer', () => {
  const reply = generateReply('hello there');
  assert.match(reply, /hello|hi/i);
  assert.match(reply, /local chatbot|help/i);
});

test('lists capabilities for help requests', () => {
  const reply = generateReply('what can you do');
  assert.match(reply, /time|joke|help/i);
});

test('returns a current time response', () => {
  const reply = generateReply('what time is it');
  assert.match(reply, /time|date/i);
});
