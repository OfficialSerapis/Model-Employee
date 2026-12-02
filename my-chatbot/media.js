function buildImageRequest(prompt, options = {}) {
  const text = String(prompt || '').trim();

  return {
    model: options.model || process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1',
    prompt: text || 'A clean, professional concept illustration.',
    size: options.size || '1024x1024',
    quality: options.quality || 'medium',
  };
}

function buildVideoRequest(prompt, options = {}) {
  const text = String(prompt || '').trim();

  return {
    provider: options.provider || process.env.VIDEO_PROVIDER || 'replicate',
    model: options.model || process.env.VIDEO_MODEL || 'gen3a_turbo',
    prompt: text || 'A short cinematic promotional video clip.',
    duration: options.duration || '10s',
    aspectRatio: options.aspectRatio || '16:9',
  };
}

function resolveMediaStatus(env = process.env) {
  const imageProvider = env.IMAGE_PROVIDER || env.OPENAI_IMAGE_PROVIDER || 'openai';
  const videoProvider = env.VIDEO_PROVIDER || 'replicate';
  const openAiKey = env.OPENAI_API_KEY || '';
  const replicateKey = env.REPLICATE_API_KEY || env.REPLICATE_API_TOKEN || env.REPLICATE_TOKEN || '';
  const runwayKey = env.RUNWAY_API_KEY || '';

  return {
    image: {
      provider: imageProvider,
      configured: imageProvider === 'openai' ? Boolean(openAiKey) : Boolean(replicateKey || runwayKey),
      requiredKeys: imageProvider === 'openai' ? ['OPENAI_API_KEY'] : ['REPLICATE_API_KEY']
    },
    video: {
      provider: videoProvider,
      configured: Boolean(replicateKey || runwayKey),
      requiredKeys: videoProvider === 'runway' ? ['RUNWAY_API_KEY'] : ['REPLICATE_API_KEY']
    }
  };
}

function extractImageOutput(data) {
  const item = Array.isArray(data?.data) ? data.data[0] : null;
  if (item?.b64_json) {
    return { type: 'base64', src: `data:image/png;base64,${item.b64_json}` };
  }
  if (item?.url) {
    return { type: 'url', src: item.url };
  }
  return null;
}

function extractVideoOutput(data) {
  const output = data?.output;
  const src = Array.isArray(output) ? output.at(-1) : output;
  return typeof src === 'string' ? { type: 'url', src } : null;
}

async function generateImage(prompt, options = {}) {
  const request = buildImageRequest(prompt, options);
  const status = resolveMediaStatus();

  if (!status.image.configured) {
    return {
      configured: false,
      message: 'Image generation is not configured yet. Add OPENAI_API_KEY or REPLICATE_API_KEY to enable it.',
      request,
    };
  }

  if (process.env.OPENAI_API_KEY) {
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: request.model,
        prompt: request.prompt,
        size: request.size,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { configured: true, error: `OpenAI image API failed: ${response.status} ${errorText}` };
    }

    const data = await response.json();
    return { configured: true, output: data, result: extractImageOutput(data) };
  }

  return {
    configured: true,
    message: 'Image provider is configured, but the current environment does not expose a usable direct image endpoint in this app build.',
    request,
  };
}

async function generateVideo(prompt, options = {}) {
  const request = buildVideoRequest(prompt, options);
  const status = resolveMediaStatus();

  if (!status.video.configured) {
    return {
      configured: false,
      message: 'Video generation is not configured yet. Add REPLICATE_API_KEY to enable video generation.',
      request,
    };
  }

  if (request.provider === 'runway') {
    return {
      configured: false,
      message: 'Runway integration is not configured in this build. Set VIDEO_PROVIDER=replicate and add REPLICATE_API_KEY.',
      request,
    };
  }

  const replicateKey = process.env.REPLICATE_API_KEY || process.env.REPLICATE_API_TOKEN || process.env.REPLICATE_TOKEN;
  const model = process.env.REPLICATE_VIDEO_MODEL || 'minimax/video-01';
  const createResponse = await fetch(`https://api.replicate.com/v1/models/${model}/predictions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${replicateKey}`,
      'Content-Type': 'application/json',
      Prefer: 'wait=60',
    },
    body: JSON.stringify({
      input: {
        prompt: request.prompt,
        aspect_ratio: request.aspectRatio,
        duration: Number.parseInt(request.duration, 10) || 10,
      },
    }),
  });

  const created = await createResponse.json().catch(() => ({}));
  if (!createResponse.ok) {
    return {
      configured: true,
      error: `Replicate video API failed: ${createResponse.status} ${created.detail || JSON.stringify(created)}`,
    };
  }

  let prediction = created;
  for (let attempt = 0; attempt < 45 && ['starting', 'processing'].includes(prediction.status); attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const pollResponse = await fetch(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
      headers: { Authorization: `Bearer ${replicateKey}` },
    });
    prediction = await pollResponse.json().catch(() => ({}));
  }

  if (prediction.status === 'succeeded') {
    return { configured: true, output: prediction.output, result: extractVideoOutput(prediction), request };
  }

  return {
    configured: true,
    error: `Replicate video generation ended with status "${prediction.status || 'unknown'}": ${prediction.error || 'No output was returned.'}`,
  };
}

module.exports = {
  buildImageRequest,
  buildVideoRequest,
  generateImage,
  generateVideo,
  resolveMediaStatus,
  extractImageOutput,
  extractVideoOutput,
};
