
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

// Ordered from primary model to high-capacity fallbacks
const MODEL_FALLBACK_CHAIN = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite'
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry a model on temporary 503/429 errors
async function callModelWithRetry(
  ai,
  model,
  prompt,
  config,
  maxRetries = 2
) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent({
        model,
        contents: prompt,
        config
      });
    } catch (error) {
      const status = error.status || error?.error?.code;
      const isTransient = status === 503 || status === 429;

      if (!isTransient || attempt === maxRetries) {
        throw error;
      }

      const delay = Math.pow(2, attempt - 1) * 1000;

      console.warn(
        `[${model}] Busy (${status}). Retrying in ${delay}ms...`
      );

      await sleep(delay);
    }
  }
}

// Gemini response generator with retries and fallback models
async function generateAIResponse(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing.');
  }

  const ai = new GoogleGenAI({ apiKey });

  const config = {
    maxOutputTokens: 1800,
    temperature: 0.7
  };

  let lastError;

  for (const model of MODEL_FALLBACK_CHAIN) {
    try {
      const response = await callModelWithRetry(
        ai,
        model,
        prompt,
        config
      );

      return response.text;
    } catch (error) {
      lastError = error;

      const status = error.status || error?.error?.code;

      if (status === 503 || status === 429) {
        console.warn(
          `[${model}] Unavailable (${status}). Switching to fallback model...`
        );

        continue;
      }

      throw error;
    }
  }

  throw lastError;
}

// Centralized error handler
function handleRouteError(res, label, error) {
  console.error(`${label}:`, error);

  const status = error.status || error?.error?.code;

  if (status === 503 || status === 429) {
    return res.status(503).json({
      error:
        'The AI Pet Matcher is experiencing high demand right now. Please try again in a few seconds.'
    });
  }

  return res.status(500).json({
    error:
      error.message ||
      'An unexpected error occurred while generating the response.'
  });
}

// AI PET MATCHER
router.post('/match', async (req, res) => {
  try {
    const { profile } = req.body;

    if (!profile) {
      return res.status(400).json({
        error: 'Lifestyle profile is required.'
      });
    }

    const prompt = `
      You are an expert shelter matching specialist.

      User Lifestyle:
      Housing: ${profile.housing}
      Time Away: ${profile.workHours}
      Activity: ${profile.activityLevel}
      Children: ${profile.hasChildren}
      Experience: ${profile.experience}

      List 2 ideal rescue pet profiles and
      3 actionable transition tips.

      Explain why each pet is suitable.
      Use clear headings and practical suggestions.
    `;

    const result = await generateAIResponse(prompt);

    res.json({ text: result });

  } catch (error) {
    handleRouteError(res, 'Matcher Error', error);
  }
});

export default router;
