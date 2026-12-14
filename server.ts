import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please check the API key in the Settings > Secrets panel.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  return {
    mimeType: match[1],
    data: match[2],
  };
}

function extractReadableErrorMessage(err: unknown): { status: number; message: string } {
  const errorObj = err as { status?: number; message?: string };
  let status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
  let message = errorObj?.message || 'Failed to analyze leaf image with Gemini Vision.';

  if (message.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(message);
      if (parsed?.error?.message) {
        message = String(parsed.error.message);
      }
      if (typeof parsed?.error?.code === 'number') {
        status = parsed.error.code;
      }
    } catch {
      // Keep original message if not JSON
    }
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface AnalyzeLeafBody {
  imageDataUrl?: string;
  soilMetrics?: {
    soilMoisture?: number;
    soilTemperature?: number;
    soilPH?: number;
    electricalConductivity?: number;
    nitrogen?: number;
    phosphorus?: number;
    potassium?: number;
    lightIntensity?: number;
  };
  customReferenceHint?: {
    plantName: string;
    condition: string;
    healthStatus: 'HEALTHY' | 'UNHEALTHY';
    similarityScore: number;
  } | null;
}

const LEAF_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    plantDetected: {
      type: Type.BOOLEAN,
      description: 'True if a real plant or leaf is visible; false for faces, hands, rooms, or non-plant objects.',
    },
    overallVerdict: {
      type: Type.STRING,
      description: "Exactly one of: 'HEALTHY', 'UNHEALTHY', or 'NO_PLANT_FOUND'.",
    },
    cropName: {
      type: Type.STRING,
      description: "Common plant name (e.g., 'Marble Queen Pothos', 'Field Tomato', or 'No Plant / Leaf Detected').",
    },
    scientificBinomial: {
      type: Type.STRING,
      description: "Botanical name (e.g., \"Epipremnum aureum 'Marble Queen'\"), or empty string if no plant.",
    },
    plantFamily: {
      type: Type.STRING,
      description: "Botanical family (e.g., 'Araceae'), or empty string if no plant.",
    },
    healthGrade: {
      type: Type.STRING,
      description: "Short condition title, e.g., 'Healthy (Natural Variegation)', 'Chlorosis & Necrotic Rot', 'Early Blight', or 'No Plant Found'.",
    },
    isNaturalVariegation: {
      type: Type.BOOLEAN,
      description: 'True if white/cream/silver leaf marbling is healthy genetic variegation.',
    },
    confidenceScore: {
      type: Type.INTEGER,
      description: 'Confidence integer from 50 to 99.',
    },
    severity: {
      type: Type.STRING,
      description: "Exactly one of: 'None', 'Mild', 'Moderate', or 'Severe'.",
    },
    pathogenName: {
      type: Type.STRING,
      description: 'Suspected pathogen name if diseased, else empty string.',
    },
    visualSymptoms: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2-3 short visual bullet observations (under 12 words each).',
    },
    soilCorrelation: {
      type: Type.STRING,
      description: '1 concise sentence linking observed leaf state to probe telemetry.',
    },
    remedyProtocol: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2-3 short actionable care/treatment steps (under 15 words each).',
    },
    biochemicalPathway: {
      type: Type.STRING,
      description: '1 short sentence explaining plant physiology or pathology.',
    },
  },
  required: [
    'plantDetected',
    'overallVerdict',
    'cropName',
    'scientificBinomial',
    'plantFamily',
    'healthGrade',
    'isNaturalVariegation',
    'confidenceScore',
    'severity',
    'pathogenName',
    'visualSymptoms',
    'soilCorrelation',
    'remedyProtocol',
    'biochemicalPathway',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.post('/api/analyze-leaf', async (req, res) => {
    try {
      const body = (req.body || {}) as AnalyzeLeafBody;
      if (!body.imageDataUrl || typeof body.imageDataUrl !== 'string') {
        res.status(400).json({ error: 'Missing imageDataUrl in request body.' });
        return;
      }

      const parsed = parseDataUrl(body.imageDataUrl);
      if (!parsed) {
        res.status(400).json({ error: 'Invalid imageDataUrl format. Expected base64 data:image/* URL.' });
        return;
      }

      const ai = getGeminiClient();
      const m = body.soilMetrics || {};
      const sensorSummary = `Probe telemetry (reference only): Moisture ${typeof m.soilMoisture === 'number' ? m.soilMoisture.toFixed(1) : 'N/A'}%, pH ${typeof m.soilPH === 'number' ? m.soilPH.toFixed(2) : 'N/A'}, N ${m.nitrogen ?? 'N/A'} mg/kg.`;

      const customHintText = body.customReferenceHint
        ? `Saved dataset nearest match (${body.customReferenceHint.similarityScore}%): "${body.customReferenceHint.plantName} — ${body.customReferenceHint.condition}" (${body.customReferenceHint.healthStatus}). Only agree if visual leaf evidence matches.`
        : '';

      const systemInstruction = [
        'You are an expert botanist and plant pathologist analyzing leaf photos for AGRISATHI. Keep every text field concise.',
        '1. Base HEALTHY vs UNHEALTHY strictly on visible plant/leaf health—never force UNHEALTHY due to pots, soil, walls, or probe numbers.',
        '2. Distinguish healthy natural variegation (e.g., Marble Queen Pothos white/cream/green marbling on firm glossy leaves) as HEALTHY with isNaturalVariegation=true, NOT powdery mildew or chlorosis.',
        '3. Flag UNHEALTHY only for real stress/disease (spreading yellow chlorosis, brown/black necrotic rot, fuzzy white mildew, concentric blight lesions, wilting).',
        '4. If no plant/leaf is present (face, hand, room, object), set plantDetected=false and overallVerdict="NO_PLANT_FOUND".',
      ].join('\n');

      const promptText = [
        'Inspect this plant photo and return concise JSON diagnosis.',
        sensorSummary,
        customHintText,
      ]
        .filter(Boolean)
        .join('\n');

      const contents = {
        parts: [
          {
            inlineData: {
              mimeType: parsed.mimeType,
              data: parsed.data,
            },
          },
          { text: promptText },
        ],
      };

      const attempts: Array<{ model: string; useLowThinking: boolean; delayMs: number }> = [
        { model: 'gemini-3.5-flash-lite', useLowThinking: false, delayMs: 0 },
        { model: 'gemini-3.5-flash-lite', useLowThinking: false, delayMs: 350 },
        { model: 'gemini-4-hydrogen', useLowThinking: true, delayMs: 300 },
      ];

      let rawText: string | undefined;
      let lastError: unknown;

      for (const attempt of attempts) {
        if (attempt.delayMs > 0) {
          await sleep(attempt.delayMs);
        }
        try {
          const response = await ai.models.generateContent({
            model: attempt.model,
            contents,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: LEAF_ANALYSIS_SCHEMA,
              ...(attempt.useLowThinking
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });
          rawText = response.text?.trim();
          if (rawText) break;
        } catch (err: unknown) {
          lastError = err;
          const { status } = extractReadableErrorMessage(err);
          // Retry only on transient availability / rate limit errors
          if (status !== 503 && status !== 429 && status !== 500) {
            throw err;
          }
        }
      }

      if (!rawText) {
        if (lastError) throw lastError;
        res.status(502).json({ error: 'Vision model returned an empty diagnosis response.' });
        return;
      }

      const result = JSON.parse(rawText);
      res.json(result);
    } catch (err: unknown) {
      const { status, message } = extractReadableErrorMessage(err);
      console.error('[/api/analyze-leaf] Error:', message);
      res.status(status).json({ error: message });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AGRISATHI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
