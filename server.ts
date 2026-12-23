import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '1mb' }));

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// AI Status Creator using gemini-helium (server-side)
app.post('/api/ai/status', async (req, res) => {
  const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  const vibe = typeof req.body?.vibe === 'string' ? req.body.vibe.trim() : 'cozy';

  if (!rawPrompt || rawPrompt.length > 200) {
    res.status(400).json({ error: 'Please provide a short status prompt (1-200 characters).' });
    return;
  }

  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You create short, charming social-widget statuses for friends and couples (like Widgetable). Return exactly 3 crisp status options. Keep each label 1-2 words, caption under 48 characters, mood emoji single character, and accentHex a soft pastel-friendly hex code.',
      input: `User vibe: ${vibe}. Activity or feeling: ${rawPrompt}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            suggestions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  emoji: { type: 'string' },
                  label: { type: 'string' },
                  caption: { type: 'string' },
                  accentHex: { type: 'string' },
                  avatarStyle: {
                    type: 'string',
                    enum: ['sunny', 'cozy', 'sleepy', 'playful', 'loving', 'focused'],
                  },
                },
                required: ['emoji', 'label', 'caption', 'accentHex', 'avatarStyle'],
              },
            },
          },
          required: ['suggestions'],
        },
      },
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'No status suggestions were returned. Please try again.' });
      return;
    }

    const parsed = JSON.parse(text);
    res.json({ suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate AI statuses.';
    console.error('AI status generation error:', message);
    res.status(500).json({ error: message });
  }
});

// AI Wallpaper Design Generator using gemini-helium (returns rich layered vector theme config)
app.post('/api/ai/wallpaper', async (req, res) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  const style =
    req.body?.style === '3d-art' || req.body?.style === 'paper-cut' || req.body?.style === 'ai-design'
      ? req.body.style
      : 'paper-cut';

  if (!prompt || prompt.length > 200) {
    res.status(400).json({ error: 'Please describe your wallpaper idea (1-200 characters).' });
    return;
  }

  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You design harmonious, calm, matte-textured mobile Lock Screen wallpaper palettes for Widgetable. Return cohesive hex color codes with gentle saturation and a poetic 2-4 word title.',
      input: `Style: ${style}. Theme prompt: ${prompt}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            bgGradientFrom: { type: 'string' },
            bgGradientTo: { type: 'string' },
            layerColors: {
              type: 'array',
              items: { type: 'string' },
            },
            accentColor: { type: 'string' },
            celestialMotif: {
              type: 'string',
              enum: ['moon', 'sun', 'stars', 'clouds'],
            },
          },
          required: [
            'title',
            'description',
            'bgGradientFrom',
            'bgGradientTo',
            'layerColors',
            'accentColor',
            'celestialMotif',
          ],
        },
      },
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'No wallpaper design returned. Please try again.' });
      return;
    }

    const parsed = JSON.parse(text);
    res.json({
      wallpaper: {
        id: `ai-${Date.now()}`,
        title: String(parsed.title || 'Custom Design').slice(0, 36),
        style,
        description: String(parsed.description || prompt).slice(0, 120),
        bgGradientFrom: String(parsed.bgGradientFrom || '#DDE8E1'),
        bgGradientTo: String(parsed.bgGradientTo || '#F4EFE6'),
        layerColors: Array.isArray(parsed.layerColors) && parsed.layerColors.length >= 3
          ? parsed.layerColors.slice(0, 4).map(String)
          : ['#A9C1B1', '#7A9A86', '#4E6B58'],
        accentColor: String(parsed.accentColor || '#3B6E4C'),
        celestialMotif: ['moon', 'sun', 'stars', 'clouds'].includes(parsed.celestialMotif)
          ? parsed.celestialMotif
          : 'moon',
        isAiGenerated: true,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate AI wallpaper.';
    console.error('AI wallpaper generation error:', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Widgetable server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
