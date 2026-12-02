const test = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');
const { findAvailablePort } = require('./index');

test('findAvailablePort skips occupied ports and returns the next free port', async () => {
  const occupiedServer = net.createServer();
  await new Promise((resolve) => occupiedServer.listen(0, resolve));

  const occupiedPort = occupiedServer.address().port;
  const freePort = await findAvailablePort(occupiedPort, 5);

  assert.notEqual(freePort, occupiedPort);
  assert.ok(freePort >= occupiedPort + 1);

  await new Promise((resolve, reject) => {
    occupiedServer.close((error) => (error ? reject(error) : resolve()));
  });
});
