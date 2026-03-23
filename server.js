import dotenv from 'dotenv';
import express from 'express';
import OpenAI from 'openai';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const apiKey = process.env.OPENAI_API_KEY;

app.use(express.json({ limit: '1mb' }));
app.use(express.static('public'));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    model,
    configured: Boolean(apiKey)
  });
});

app.post('/api/chat', async (req, res) => {
  if (!apiKey) {
    return res.status(500).json({
      error: 'Missing OPENAI_API_KEY. Add it to your environment before sending chat requests.'
    });
  }

  const { messages } = req.body ?? {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: 'The request body must include a non-empty messages array.'
    });
  }

  try {
    const client = new OpenAI({ apiKey });
    const completion = await client.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content:
            'You are a friendly assistant inside a web chatbot. Keep answers concise, helpful, and easy to read.'
        },
        ...messages
      ],
      temperature: 0.7
    });

    const reply = completion.choices[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        error: 'OpenAI returned an empty response.'
      });
    }

    return res.json({ reply });
  } catch (error) {
    console.error('OpenAI request failed:', error);
    return res.status(500).json({
      error: error?.message || 'Unable to complete the chat request.'
    });
  }
});

app.listen(port, () => {
  console.log(`Chatbot app listening on http://localhost:${port}`);
});
