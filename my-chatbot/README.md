# My Personal Chatbot

A local personal assistant with a light/dark UI, quick prompts, and OpenAI-backed message generation support.

## Local run

```bash
cd my-chatbot
npm install
npm start
```

Then open:

```text
http://localhost:3000
```

## Environment variables

Create a `.env` file in this folder with:

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
```

This app also supports Azure OpenAI variables:

```env
AZURE_OPENAI_API_KEY=your_azure_key_here
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
AZURE_OPENAI_MODEL=gpt-4o-mini
AZURE_OPENAI_DEPLOYMENT=your-deployment-name
```

## Public deployment

This project includes a Dockerfile and a Render config for public hosting.

### Docker

```bash
docker build -t my-personal-chatbot .
docker run -p 3000:3000 --env-file .env my-personal-chatbot
```

### Render

1. Push this folder to GitHub.
2. Import it into Render.
3. Add the same environment variables in the Render dashboard.
4. Deploy.

The included `render.yaml` config is ready for that flow.
