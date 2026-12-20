import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface ScreenshotPayload {
  mimeType: string;
  data: string;
}

interface VerifyProofBody {
  taskTitle?: string;
  taskDescription?: string;
  proofText?: string;
  requiredScreenshots?: number;
  screenshots?: ScreenshotPayload[];
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.post('/api/verify-proof', async (req: Request, res: Response) => {
    const body = (req.body || {}) as VerifyProofBody;
    const taskTitle = typeof body.taskTitle === 'string' ? body.taskTitle.trim() : '';
    const taskDescription =
      typeof body.taskDescription === 'string' ? body.taskDescription.trim() : '';
    const proofText = typeof body.proofText === 'string' ? body.proofText.trim() : '';
    const requiredScreenshots = Number(body.requiredScreenshots || 1);
    const screenshots = Array.isArray(body.screenshots) ? body.screenshots : [];

    if (!taskTitle) {
      res.status(400).json({ error: 'Task title is required.' });
      return;
    }

    if (screenshots.length < requiredScreenshots) {
      res.status(400).json({
        error: `This task requires ${requiredScreenshots} screenshot(s).`,
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Automated verification is unavailable right now. Your submission can still be sent for manual admin review.',
        code: 'KEY_UNAVAILABLE',
      });
      return;
    }

    try {
      const contentBlocks: Array<
        | { type: 'image'; mime_type: string; data: string }
        | { type: 'text'; text: string }
      > = [];

      for (const shot of screenshots.slice(0, 4)) {
        if (
          shot &&
          typeof shot.data === 'string' &&
          typeof shot.mimeType === 'string' &&
          ALLOWED_IMAGE_TYPES.has(shot.mimeType)
        ) {
          contentBlocks.push({
            type: 'image',
            mime_type: shot.mimeType,
            data: shot.data,
          });
        }
      }

      if (contentBlocks.length < requiredScreenshots) {
        res.status(400).json({
          error: 'Please upload valid PNG, JPEG, WebP, or GIF screenshot images.',
        });
        return;
      }

      contentBlocks.push({
        type: 'text',
        text: [
          `Evaluate these micro-job proof screenshots for the task below.`,
          `Task title: ${taskTitle}`,
          `Task instructions: ${taskDescription || 'No extra description.'}`,
          `Submitted note/username: ${proofText || 'None provided.'}`,
          `Check whether the uploaded screenshots look like legitimate proof matching the task instructions, or if they appear unrelated, blank, or suspicious.`,
          `Return concise feedback in Bengali (or clear short Bengali + English terms).`,
        ].join('\n'),
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: contentBlocks,
        system_instruction:
          'You are a strict yet fair micro-job proof reviewer. Return only the requested JSON schema.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              verdict: {
                type: 'string',
                enum: ['looks_valid', 'needs_review', 'likely_invalid'],
                description: 'Verification outcome for the submitted screenshots.',
              },
              confidence: {
                type: 'integer',
                description: '0 to 100 confidence estimate.',
              },
              summary: {
                type: 'string',
                description: 'Short 1-2 sentence explanation in Bengali.',
              },
            },
            required: ['verdict', 'confidence', 'summary'],
          },
        },
      });

      const rawText = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(rawText) as {
        verdict?: string;
        confidence?: number;
        summary?: string;
      };

      res.json({
        verdict: parsed.verdict || 'needs_review',
        confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 50,
        summary: parsed.summary || 'যাচাই সম্পন্ন হয়েছে। অ্যাডমিন রিভিউয়ের জন্য Pending-এ পাঠানো হবে।',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Verification request failed.';
      res.status(502).json({
        error: message,
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TrustEarn 3D Pro running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
