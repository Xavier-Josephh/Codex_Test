# OpenAI Chatbot UI

A simple full-stack chatbot app with:

- A polished browser chat interface
- An Express backend that keeps the OpenAI API key off the client
- A `/api/chat` endpoint that forwards chat messages to OpenAI

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template and add your OpenAI API key:

   ```bash
   cp .env.example .env
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open http://localhost:3000

## Environment variables

- `OPENAI_API_KEY`: your OpenAI API key
- `OPENAI_MODEL`: optional model override, defaults to `gpt-4o-mini`
- `PORT`: optional server port, defaults to `3000`

## API

### `GET /api/health`
Returns whether the server is up and whether the API key is configured.

### `POST /api/chat`
Send a JSON payload like:

```json
{
  "messages": [
    { "role": "user", "content": "Hello!" }
  ]
}
```

The server prepends a system prompt and returns the assistant reply.
