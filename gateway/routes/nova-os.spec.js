const assert = require('node:assert/strict');
const test = require('node:test');
const { closeApp, register } = require('./nova-os');

function createHandler(dependencies = {}) {
  let handler;
  register({
    post(path, callback) {
      if (path === '/api/nova/os-action') handler = callback;
    },
  }, dependencies);
  return handler;
}

function createResponse() {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function request(body, origin = 'http://localhost:5173') {
  return { body, get: (name) => name === 'origin' ? origin : undefined };
}

test('OS actions reject requests outside the local console origin', async () => {
  const handler = createHandler({ platform: 'win32' });
  const response = createResponse();
  await handler(request({ action: 'open:browser' }, 'https://example.com'), response);
  assert.equal(response.statusCode, 403);
});

test('browser actions turn search text into a safe HTTPS search URL', async () => {
  let launched;
  const handler = createHandler({
    platform: 'win32',
    launchApp: async (target) => { launched = target; },
  });
  const response = createResponse();
  await handler(request({ action: 'open:browser', target: 'Krynara OS docs' }), response);
  assert.equal(response.statusCode, 200);
  assert.equal(launched.executable, 'explorer.exe');
  assert.equal(launched.args[0], 'https://www.google.com/search?q=Krynara%20OS%20docs');

  const unsafeResponse = createResponse();
  await handler(request({ action: 'open:browser', target: 'javascript:alert(1)' }), unsafeResponse);
  assert.equal(unsafeResponse.statusCode, 400);
});

test('OS action route rejects unlisted actions and unsupported platforms', async () => {
  const handler = createHandler({ platform: 'linux' });
  const response = createResponse();
  await handler(request({ action: 'arbitrary:command' }), response);
  assert.equal(response.statusCode, 400);
  const platformResponse = createResponse();
  await handler(request({ action: 'open:browser' }), platformResponse);
  assert.equal(platformResponse.statusCode, 501);
  assert.match(platformResponse.body.error, /only on Windows/);
});

test('closing an unlisted app fails without force termination', async () => {
  await assert.rejects(closeApp('explorer'), /cannot safely identify/i);
});
