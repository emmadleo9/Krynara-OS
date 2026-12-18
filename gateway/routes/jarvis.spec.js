const assert = require('node:assert/strict');
const express = require('express');
const test = require('node:test');
const {
  answer,
  normalizeOsAction,
  normalizeToolCalls,
  normalizeResponse,
  parseModelResponse,
  register,
  ruleBasedResponse,
} = require('./jarvis');

function createTranscriptionHandler(dependencies) {
  let handler;
  const app = {
    post(path, ...callbacks) {
      if (path === '/api/jarvis/transcribe') handler = callbacks.at(-1);
    },
  };
  register(app, dependencies);
  return handler;
}

function createResponse() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test('rule-based responder maps themes and approved windows only', () => {
  assert.deepEqual(ruleBasedResponse('switch to Eclipse theme'), {
    reply: 'Switching to the Eclipse theme.',
    action: { type: 'set_theme', value: 'moonlight' },
  });
  assert.deepEqual(ruleBasedResponse('switch to moonlight theme').action, {
    type: 'set_theme',
    value: 'moonlight',
  });
  assert.deepEqual(ruleBasedResponse('open settings').action, {
    type: 'open_window',
    value: 'settings',
  });
  assert.deepEqual(ruleBasedResponse('hello, how are you?'), {
    reply: 'I’m online and ready to assist.',
    action: { type: 'none', value: '' },
  });
  assert.equal(ruleBasedResponse('delete my files').action.type, 'none');
});

test('NEXUS YouTube actions normalize searches, URLs, and video IDs safely', async () => {
  assert.deepEqual(normalizeOsAction({ action: 'youtube_search', target: ' deep space ' }), {
    action: 'youtube_search',
    target: 'deep space',
    value: '',
  });
  assert.deepEqual(normalizeOsAction({ action: 'youtube_play', target: 'https://youtu.be/dQw4w9WgXcQ?t=12' }), {
    action: 'youtube_play',
    target: 'dQw4w9WgXcQ',
    value: '',
  });
  assert.equal(normalizeOsAction({ action: 'youtube_play', target: 'https://example.com/watch?v=dQw4w9WgXcQ' }), null);
  assert.equal(normalizeOsAction({ action: 'youtube_search', target: 'x'.repeat(201) }), null);

  const search = await answer('search YouTube for deep space', '{}', {
    getApiKey: () => { throw new Error('YouTube commands should be handled locally'); },
    fetchImpl: async () => { throw new Error('No provider should be called'); },
  });
  assert.deepEqual(search.osActions, [{ action: 'youtube_search', target: 'deep space', value: '' }]);

  const play = await answer('play https://youtu.be/dQw4w9WgXcQ', '{}', {
    getApiKey: () => { throw new Error('YouTube commands should be handled locally'); },
    fetchImpl: async () => { throw new Error('No provider should be called'); },
  });
  assert.deepEqual(play.osActions, [{ action: 'youtube_play', target: 'dQw4w9WgXcQ', value: '' }]);
});

test('rule-based responder understands common Urdu commands', () => {
  assert.deepEqual(ruleBasedResponse('مون لائٹ تھیم کر دو').action, {
    type: 'set_theme',
    value: 'moonlight',
  });
  assert.deepEqual(ruleBasedResponse('سیٹنگز کھول دو').action, {
    type: 'open_window',
    value: 'settings',
  });
  assert.match(ruleBasedResponse('آپ کیسے ہیں؟').reply, /میں حاضر ہوں/);
});

test('recognized commands are answered locally without waiting for providers', async () => {
  let providerCalled = false;
  let keyLookupCalled = false;
  const result = await answer('open settings', '{}', {
    getApiKey: (id) => {
      assert.equal(id, 'GROQ_API_KEY');
      keyLookupCalled = true;
      return '';
    },
    fetchImpl: async () => {
      providerCalled = true;
      throw new Error('provider should not be called');
    },
  });

  assert.equal(keyLookupCalled, true);
  assert.equal(providerCalled, false);
  assert.deepEqual(result, {
    reply: 'Opening Settings.',
    osActions: [{ action: 'open_window', target: 'settings', value: '' }],
  });
});

test('Groq uses the requested model, search tool, budget, and validated OS function calls', async () => {
  let requestUrl;
  let requestOptions;
  const result = await answer('open settings', '{}', {
    groqApiKey: 'test-groq-key',
    openJarvisUrl: '',
    getApiKey: () => '',
    fetchImpl: async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return Response.json({
        choices: [{
          message: {
            content: 'I am opening Settings.',
            tool_calls: [{
              type: 'function',
              function: {
                name: 'control_os',
                arguments: JSON.stringify({ action: 'open_window', target: 'settings' }),
              },
            }],
          },
        }],
      });
    },
  });

  const request = JSON.parse(requestOptions.body);
  assert.equal(requestUrl, 'https://api.groq.com/openai/v1/chat/completions');
  assert.equal(requestOptions.headers.Authorization, 'Bearer test-groq-key');
  assert.equal(request.model, 'openai/gpt-oss-20b');
  assert.equal(request.max_tokens, 350);
  assert.equal(request.reasoning_effort, 'low');
  assert.deepEqual(request.tools[0], { type: 'browser_search' });
  assert.equal(request.tools[1].function.name, 'control_os');
  assert.deepEqual(Object.keys(request.tools[1].function.parameters.properties), ['action', 'target', 'value']);
  assert.ok(request.messages[0].content.split(/\s+/).length < 120);
  assert.deepEqual(result, {
    reply: 'I am opening Settings.',
    osActions: [{ action: 'open_window', target: 'settings', value: '' }],
  });
});

test('Groq reads its credential from the server environment', async () => {
  const previousKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = 'environment-groq-key';
  try {
    await answer('tell me a short fact', '{}', {
      openJarvisUrl: '',
      getApiKey: () => { throw new Error('the key store should not override the environment key'); },
      fetchImpl: async (_url, options) => {
        assert.equal(options.headers.Authorization, 'Bearer environment-groq-key');
        return Response.json({ choices: [{ message: { content: 'A short fact.' } }] });
      },
    });
  } finally {
    if (previousKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = previousKey;
  }
});

test('Groq rejects invalid OS targets and unsafe browser destinations', async () => {
  assert.equal(normalizeOsAction({ action: 'open_window', target: 'powershell -Command whoami' }), null);
  assert.equal(normalizeOsAction({ action: 'navigate_browser', target: 'javascript:alert(1)' }), null);
  assert.equal(normalizeOsAction({ action: 'set_volume', target: 'system', value: '101' }), null);
  assert.deepEqual(normalizeOsAction({ action: 'set_volume', target: 'system', value: '75' }), {
    action: 'set_volume',
    target: 'system',
    value: '75',
  });
  assert.deepEqual(normalizeToolCalls([
    {
      type: 'function',
      function: {
        name: 'control_os',
        arguments: JSON.stringify({ action: 'set_theme', target: 'moonlight' }),
      },
    },
    {
      type: 'function',
      function: {
        name: 'control_os',
        arguments: JSON.stringify({ action: 'open_window', target: 'arbitrary-app' }),
      },
    },
  ]), [{ action: 'set_theme', target: 'moonlight', value: '' }]);
});

test('model actions are normalized against the allowlist', () => {
  assert.deepEqual(normalizeResponse({
    reply: 'Opening a custom command.',
    action: { type: 'open_window', value: 'powershell -Command whoami' },
  }, 'Ready.'), {
    reply: 'Opening a custom command.',
    action: { type: 'none', value: '' },
  });
  assert.equal(parseModelResponse('not JSON', 'open settings').action.value, 'settings');
  assert.equal(normalizeResponse({
    reply: 'First sentence. This one should not be spoken.',
    action: { type: 'none', value: '' },
  }, 'Ready.').reply, 'First sentence. This one should not be spoken.');
  assert.equal(normalizeResponse({
    reply: 'پہلا جملہ۔ دوسرا جملہ۔',
    action: { type: 'none', value: '' },
  }, 'تیار ہوں۔').reply, 'پہلا جملہ۔ دوسرا جملہ۔');
  assert.deepEqual(normalizeResponse({
    reply: 'Here is the research summary.',
    action: { type: 'none', value: '' },
    sources: [
      { title: 'Source', url: 'https://example.com/research' },
      { title: 'Unsafe', url: 'javascript:alert(1)' },
    ],
  }, 'Ready.'), {
    reply: 'Here is the research summary.',
    action: { type: 'none', value: '' },
    sources: [{ title: 'Source', url: 'https://example.com/research' }],
  });
});

test('OpenJarvis uses the lightweight default model and returns validated research sources', async () => {
  const result = await answer('research this topic', '{"window":"/"}', {
    getApiKey: () => { throw new Error('fallback provider should not be queried'); },
    openJarvisUrl: 'http://127.0.0.1:8000/',
    fetchImpl: async (url, options) => {
      if (url.endsWith('/health')) {
        return Response.json({ status: 'ok' });
      }
      assert.equal(url, 'http://127.0.0.1:8000/v1/chat/completions');
      const request = JSON.parse(options.body);
      assert.equal(request.model, 'qwen2.5:1.5b');
      assert.equal(request.stream, false);
      assert.equal(request.messages[0].role, 'system');
      assert.match(request.messages[1].content, /Context JSON/);
      return Response.json({
        choices: [{
          message: {
            content: JSON.stringify({
              reply: 'A concise research summary.',
              action: { type: 'none', value: '' },
              sources: [{ title: 'Reference', url: 'https://example.com/source' }],
            }),
          },
        }],
      });
    },
  });

  assert.deepEqual(result.sources, [{ title: 'Reference', url: 'https://example.com/source' }]);
  assert.equal(result.reply, 'A concise research summary.');
});

test('falls back to OpenRouter when OpenJarvis is unavailable', async () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    const result = await answer('tell me something useful', '{}', {
      getApiKey: (id) => id === 'GROQ_API_KEY' ? '' : 'test-key',
      openJarvisUrl: 'http://openjarvis.test:8000',
      fetchImpl: async (url) => {
        if (String(url).includes('openjarvis.test')) {
          return new Response('unavailable', { status: 503 });
        }
        assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions');
        return Response.json({
          choices: [{
            message: {
              content: '{"reply":"OpenRouter fallback.","action":{"type":"none","value":""}}',
            },
          }],
        });
      },
    });
    assert.equal(result.reply, 'OpenRouter fallback.');
  } finally {
    console.warn = warn;
  }
});

test('OpenRouter response is converted to the strict NEXUS contract', async () => {
  const result = await answer('change the theme', '{}', {
    openJarvisUrl: '',
    getApiKey: (id) => id === 'GROQ_API_KEY' ? '' : 'test-key',
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions');
      assert.match(options.headers.Authorization, /^Bearer /);
      return Response.json({
        choices: [{
          message: {
            content: JSON.stringify({
              reply: 'A little moonlight, coming up.',
              action: { type: 'set_theme', value: 'moonlight' },
            }),
          },
        }],
      });
    },
  });
  assert.deepEqual(result, {
    reply: 'A little moonlight, coming up.',
    osActions: [{ action: 'set_theme', target: 'moonlight', value: '' }],
  });
});

test('falls back to Ollama and reports when every model provider is unavailable', async () => {
  const local = await answer('tell me something useful', '{}', {
    openJarvisUrl: '',
    getApiKey: () => '',
    fetchImpl: async (url) => {
      if (String(url).endsWith('/api/tags')) {
        return Response.json({ models: [{ name: 'qwen2.5:1.5b' }] });
      }
      return Response.json({
        message: { content: '{"reply":"On it.","action":{"type":"open_window","value":"settings"}}' },
      });
    },
  });
  assert.deepEqual(local.osActions, [{ action: 'open_window', target: 'settings', value: '' }]);

  const warn = console.warn;
  console.warn = () => {};
  try {
    await assert.rejects(answer('tell me something useful', '{}', {
      openJarvisUrl: '',
      getApiKey: () => '',
      fetchImpl: async () => { throw new Error('offline'); },
    }), /could not reach a chat model/i);
  } finally {
    console.warn = warn;
  }
});

test('key-store and OpenRouter failures still fall back to Ollama', async () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    for (const getApiKey of [
      (id) => { if (id === 'GROQ_API_KEY') return ''; throw new Error('key store unavailable'); },
      (id) => id === 'GROQ_API_KEY' ? '' : 'test-key',
    ]) {
      const result = await answer('tell me something useful', '{}', {
        openJarvisUrl: '',
        getApiKey,
        fetchImpl: async (url) => {
          if (String(url).includes('openrouter.ai')) throw new Error('provider unavailable');
          if (String(url).endsWith('/api/tags')) {
            return Response.json({ models: [{ name: 'qwen2.5:1.5b' }] });
          }
          return Response.json({
            message: { content: '{"reply":"Opening settings.","action":{"type":"open_window","value":"settings"}}' },
          });
        },
      });
      assert.deepEqual(result.osActions, [{ action: 'open_window', target: 'settings', value: '' }]);
    }
  } finally {
    console.warn = warn;
  }
});

test('endpoint validates messages and returns structured JSON', async () => {
  let handler;
  register({ post: (path, callback) => {
    if (path === '/api/jarvis') handler = callback;
  } }, {
    openJarvisUrl: '',
    getApiKey: () => '',
    fetchImpl: async () => { throw new Error('offline'); },
  });
  const response = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
  await handler({ body: { message: 'open settings' } }, response);
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body.osActions, [{ action: 'open_window', target: 'settings', value: '' }]);
  const unavailableResponse = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
  await handler({ body: { message: 'hello, how are you?' } }, unavailableResponse);
  assert.equal(unavailableResponse.statusCode, 503);
  assert.match(unavailableResponse.body.error, /could not reach a chat model/i);
  await handler({ body: { message: '' } }, response);
  assert.equal(response.statusCode, 400);
});

test('voice transcription sends captured audio to Groq with the selected language', async () => {
  let requestUrl;
  let requestOptions;
  const handler = createTranscriptionHandler({
    getApiKey: (id) => {
      assert.equal(id, 'GROQ_API_KEY');
      return 'test-groq-key';
    },
    fetchImpl: async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return Response.json({ text: 'سیٹنگز کھول دو' });
    },
  });
  const response = createResponse();

  await handler({
    body: Buffer.from('fake webm audio'),
    get: () => 'audio/webm;codecs=opus',
    query: { language: 'ur-PK' },
  }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.text, 'سیٹنگز کھول دو');
  assert.equal(requestUrl, 'https://api.groq.com/openai/v1/audio/transcriptions');
  assert.equal(requestOptions.headers.Authorization, 'Bearer test-groq-key');
  assert.equal(requestOptions.body.get('model'), 'whisper-large-v3-turbo');
  assert.equal(requestOptions.body.get('language'), 'ur');
  assert.equal(requestOptions.body.get('file').type, 'audio/webm');
});

test('voice transcription reports missing Groq credentials explicitly', async () => {
  let providerCalled = false;
  const handler = createTranscriptionHandler({
    getApiKey: () => '',
    fetchImpl: async () => {
      providerCalled = true;
      throw new Error('provider should not be called');
    },
  });
  const noKeyResponse = createResponse();
  await handler({
    body: Buffer.from('audio'),
    get: () => 'audio/webm',
    query: {},
  }, noKeyResponse);
  assert.equal(noKeyResponse.statusCode, 503);
  assert.match(noKeyResponse.body.error, /Groq API key/);
  assert.equal(providerCalled, false);
});

test('voice transcription rejects empty or unsupported audio payloads', async () => {
  const handler = createTranscriptionHandler({
    getApiKey: () => 'test-groq-key',
    fetchImpl: async () => {
      throw new Error('provider should not be called');
    },
  });
  const emptyResponse = createResponse();
  await handler({ body: Buffer.alloc(0), get: () => 'audio/webm', query: {} }, emptyResponse);
  assert.equal(emptyResponse.statusCode, 400);

  const unsupportedResponse = createResponse();
  await handler({ body: Buffer.from('audio'), get: () => 'audio/aac', query: {} }, unsupportedResponse);
  assert.equal(unsupportedResponse.statusCode, 415);
});

test('voice transcription route parses raw microphone audio through Express', async () => {
  const app = express();
  app.use(express.json({ limit: '16kb' }));
  register(app, {
    getApiKey: () => 'test-groq-key',
    fetchImpl: async (_url, options) => {
      assert.equal(options.body.get('file').type, 'audio/webm');
      return Response.json({ text: 'open settings' });
    },
  });
  const server = app.listen(0, '127.0.0.1');

  try {
    await new Promise((resolve) => server.once('listening', resolve));
    const address = server.address();
    const response = await fetch(`http://127.0.0.1:${address.port}/api/jarvis/transcribe?language=en-PK`, {
      method: 'POST',
      headers: { 'Content-Type': 'audio/webm;codecs=opus' },
      body: Buffer.from('fake webm audio'),
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { text: 'open settings' });
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});
