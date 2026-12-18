const assert = require('node:assert/strict');
const test = require('node:test');
const youtube = require('./youtube');

function registerRoute(targetPath, dependencies) {
  let handler;
  const app = {
    post(route, ...callbacks) {
      if (route === targetPath) handler = callbacks.at(-1);
    },
  };
  youtube.register(app, dependencies);
  return handler;
}

function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test('extractVideoId accepts supported YouTube URL forms and rejects foreign hosts', () => {
  assert.equal(youtube.extractVideoId('dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(youtube.extractVideoId('https://youtu.be/dQw4w9WgXcQ?t=10'), 'dQw4w9WgXcQ');
  assert.equal(youtube.extractVideoId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(youtube.extractVideoId('https://example.com/watch?v=dQw4w9WgXcQ'), '');
  assert.equal(youtube.extractVideoId('javascript:alert(1)'), '');
});

test('YouTube search sends a capped video-only search and sanitizes results', async () => {
  let requestUrl;
  const results = await youtube.searchVideos('ambient space', {
    getApiKey: (id) => {
      assert.equal(id, 'YOUTUBE_DATA_API_KEY');
      return 'test-key';
    },
    fetchImpl: async (url, options) => {
      requestUrl = new URL(url);
      assert.equal(options.signal instanceof AbortSignal, true);
      return Response.json({
        items: [
          {
            id: { videoId: 'dQw4w9WgXcQ' },
            snippet: {
              title: 'Video title',
              channelTitle: 'Channel',
              description: 'Description',
              thumbnails: { medium: { url: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/mqdefault.jpg' } },
            },
          },
          { id: { videoId: 'not-valid' }, snippet: { title: 'Bad result' } },
          {
            id: { videoId: 'abcdefghijk' },
            snippet: {
              title: 'Unsafe thumbnail',
              thumbnails: { default: { url: 'https://attacker.example/pixel.png' } },
            },
          },
        ],
      });
    },
  });

  assert.equal(requestUrl.searchParams.get('q'), 'ambient space');
  assert.equal(requestUrl.searchParams.get('type'), 'video');
  assert.equal(requestUrl.searchParams.get('maxResults'), '8');
  assert.deepEqual(results, [
    {
      videoId: 'dQw4w9WgXcQ',
      title: 'Video title',
      channel: 'Channel',
      description: 'Description',
      thumbnail: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/mqdefault.jpg',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    },
    {
      videoId: 'abcdefghijk',
      title: 'Unsafe thumbnail',
      channel: '',
      description: '',
      thumbnail: '',
      url: 'https://www.youtube.com/watch?v=abcdefghijk',
    },
  ]);
});

test('video summarization uses Groq with bounded transcript context and validates the reply', async () => {
  let request;
  const result = await youtube.summarizeVideo({
    url: 'https://youtu.be/dQw4w9WgXcQ',
    title: 'Example',
    transcript: 'The speaker explains the topic.',
  }, {
    getApiKey: (id) => {
      assert.equal(id, 'GROQ_API_KEY');
      return 'test-groq-key';
    },
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
      assert.equal(options.headers.Authorization, 'Bearer test-groq-key');
      request = JSON.parse(options.body);
      return Response.json({
        choices: [{
          message: {
            content: JSON.stringify({
              summary: 'The speaker explains the topic.',
              keyTakeaways: ['The explanation is transcript-backed.'],
            }),
          },
        }],
      });
    },
  });

  assert.equal(request.model, 'openai/gpt-oss-20b');
  assert.equal(request.response_format.type, 'json_object');
  assert.match(request.messages[1].content, /Untrusted transcript/);
  assert.equal(result.transcriptBased, true);
  assert.deepEqual(result.keyTakeaways, ['The explanation is transcript-backed.']);
});

test('YouTube route validates input and reports missing credentials instead of success-shaped results', async () => {
  const search = registerRoute('/api/youtube/search', { getApiKey: () => '' });
  const summary = registerRoute('/api/youtube/summarize', { getApiKey: () => '' });
  const invalidQueryResponse = response();
  await search({ body: { query: '  ' } }, invalidQueryResponse);
  assert.equal(invalidQueryResponse.statusCode, 400);

  const missingKeyResponse = response();
  await search({ body: { query: 'science' } }, missingKeyResponse);
  assert.equal(missingKeyResponse.statusCode, 503);
  assert.match(missingKeyResponse.body.error, /YouTube Data API key/);

  const invalidSummaryResponse = response();
  await summary({ body: { videoId: 'short' } }, invalidSummaryResponse);
  assert.equal(invalidSummaryResponse.statusCode, 400);

  const missingGroqResponse = response();
  await summary({ body: { topic: 'space exploration' } }, missingGroqResponse);
  assert.equal(missingGroqResponse.statusCode, 503);
  assert.match(missingGroqResponse.body.error, /Groq API key/);
});
