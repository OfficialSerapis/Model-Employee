const test = require('node:test');
const assert = require('node:assert/strict');
const { buildImageRequest, resolveMediaStatus, extractImageOutput, extractVideoOutput } = require('./media');

test('buildImageRequest includes the prompt and default model values', () => {
  const request = buildImageRequest('A futuristic office scene');
  assert.equal(request.prompt, 'A futuristic office scene');
  assert.equal(request.model, 'gpt-image-1');
});

test('resolveMediaStatus reports missing configuration clearly before provider keys are supplied', () => {
  const status = resolveMediaStatus({
    imageProvider: 'openai',
    videoProvider: 'replicate',
    openAiKey: '',
    replicateKey: '',
  });

  assert.equal(status.image.configured, false);
  assert.equal(status.video.configured, false);
});

test('image response supports base64 and URL output formats', () => {
  const result = extractImageOutput({ data: [{ b64_json: 'image-data', url: 'https://example.com/image.png' }] });
  assert.equal(result.type, 'base64');
  assert.equal(result.src, 'data:image/png;base64,image-data');
});

test('video response supports URL arrays', () => {
  const result = extractVideoOutput({ output: ['https://example.com/video.mp4'] });
  assert.equal(result.src, 'https://example.com/video.mp4');
});
