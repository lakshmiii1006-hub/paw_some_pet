
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

// Try the faster model first, followed by fallback models.
const MODEL_FALLBACK_CHAIN = [
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.8-flash'
];

// Keep the AI response concise.
const GENERATION_CONFIG = {
  maxOutputTokens: 800,
  temperature: 0.4
};

// Identify temporary API and network errors.
function isTemporaryError(error) {
  const status = Number(
    error?.status || error?.error?.code
  );

  const networkCode = error?.cause?.code;

  return (
    status === 503 ||
    status === 429 ||
    networkCode === 'ECONNRESET' ||
    networkCode === 'ETIMEDOUT' ||
    networkCode === 'ECONNREFUSED' ||
    networkCode === 'EAI_AGAIN' ||
    (
      error?.name === 'TypeError' &&
      error?.message === 'fetch failed'
    )
  );
}

// Generate an AI response using fallback models.
async function generateAIResponse(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing.');
  }

  const ai = new GoogleGenAI({ apiKey });

  let lastError;

  for (const model of MODEL_FALLBACK_CHAIN) {
    try {
      console.log(`[AI Matcher] Trying ${model}`);

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: GENERATION_CONFIG
      });

      const result = response.text;

      if (!result || !result.trim()) {
        throw new Error('The AI returned an empty response.');
      }

      console.log(`[AI Matcher] Success with ${model}`);

      return result;

    } catch (error) {
      lastError = error;

      console.error(
        `[AI Matcher] ${model} failed:`,
        error.message
      );

      // Stop immediately for errors that are not temporary.
      if (!isTemporaryError(error)) {
        throw error;
      }

      console.warn(
        `[AI Matcher] Temporary failure with ${model}. Trying next model...`
      );
    }
  }

  throw lastError;
}

// Centralized error handler.
function handleRouteError(res, label, error) {
  console.error(`${label}:`, error);

  if (isTemporaryError(error)) {
    return res.status(503).json({
      error:
        'The AI Matcher is temporarily unavailable. Please try again shortly.'
    });
  }

  return res.status(500).json({
    error:
      error.message ||
      'Unable to generate pet recommendations right now.'
  });
}

// ------------------------------------------
// AI PET MATCHER
// ------------------------------------------

router.post('/match', async (req, res) => {
  try {
    const { profile } = req.body || {};

    // Validate the submitted profile.
    if (
      !profile ||
      typeof profile !== 'object' ||
      Array.isArray(profile)
    ) {
      return res.status(400).json({
        error: 'Lifestyle profile is required.'
      });
    }

    const allowedFields = [
      'housing',
      'workHours',
      'activityLevel',
      'hasChildren',
      'experience'
    ];

    for (const field of allowedFields) {
      if (
        typeof profile[field] !== 'string' ||
        !profile[field].trim()
      ) {
        return res.status(400).json({
          error: `Please provide a valid ${field} value.`
        });
      }
    }

    // Create a concise prompt for Gemini.
    const prompt = `
You are an experienced animal shelter pet-matching specialist.

Analyze the person's lifestyle and recommend suitable rescue pets.

PERSON'S LIFESTYLE:

- Housing: ${profile.housing}
- Time away from home: ${profile.workHours}
- Activity level: ${profile.activityLevel}
- Children: ${profile.hasChildren}
- Pet experience: ${profile.experience}

YOUR TASK:

Recommend exactly 2 suitable rescue pet profiles.

For each recommendation include:

1. Pet type and suggested age.
2. Temperament and energy level.
3. Why this pet suits the person's lifestyle.

Then provide exactly 3 practical tips for helping the pet adjust.

IMPORTANT INSTRUCTIONS:

- Give realistic and responsible recommendations.
- Consider housing, exercise, supervision and experience.
- Consider the needs and welfare of the animal.
- Do not claim that your recommendations are actual available listings.
- Keep the response concise and easy to understand.
- Use clear headings and bullet points.
`;

    const result = await generateAIResponse(prompt);

    return res.status(200).json({
      text: result
    });

  } catch (error) {
    return handleRouteError(
      res,
      'Matcher Error',
      error
    );
  }
});

export default router;
