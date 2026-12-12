const Groq = require('groq-sdk');
const env = require('../config/env');

const MODEL_CASCADE = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'mixtral-8x7b-32768',
];

class GroqService {
  getApiKey() {
    return env.groqApiKey || process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY;
  }

  isConfigured() {
    const key = this.getApiKey();
    return !!key && key !== 'your_groq_api_key_here' && key !== 'your_api_key_here' && key.trim().length > 0;
  }

  // Clean raw AI text to remove markdown codeblocks before parsing JSON
  cleanJsonString(rawText) {
    if (!rawText) return '{}';
    let cleaned = rawText.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\s*/i, '');
      cleaned = cleaned.replace(/\s*```$/, '');
    }
    return cleaned.trim();
  }

  // Generate structured JSON output with model fallback cascade & retry logic
  async generateStructuredJson(systemInstruction, promptText, retryCount = 1) {
    const apiKey = this.getApiKey();
    if (!this.isConfigured()) {
      throw new Error('Groq API Key is missing or not configured in backend/.env');
    }

    const groq = new Groq({ apiKey });
    let lastError = null;

    for (const modelName of MODEL_CASCADE) {
      try {
        const response = await groq.chat.completions.create({
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: promptText },
          ],
          model: modelName,
          response_format: { type: 'json_object' },
          max_completion_tokens: 4096,
          temperature: 0.7,
        });

        const rawText = response.choices[0]?.message?.content;
        const cleanedText = this.cleanJsonString(rawText);

        try {
          return JSON.parse(cleanedText);
        } catch (jsonErr) {
          if (retryCount > 0) {
            console.warn(`JSON parsing failed on Groq model ${modelName}, retrying with strict JSON prompt formatting...`);
            const retryPrompt = `${promptText}\n\nIMPORTANT: Output MUST be 100% valid raw JSON only. Do not include markdown or commentary.`;
            return await this.generateStructuredJson(systemInstruction, retryPrompt, retryCount - 1);
          }
          throw new Error(`Failed to parse AI JSON response: ${jsonErr.message}`);
        }
      } catch (err) {
        lastError = err;
        const errMsg = err.message || '';
        if (errMsg.includes('404') || errMsg.includes('not_found') || errMsg.includes('model_not_found') || errMsg.includes('Rate limit') || errMsg.includes('429')) {
          console.warn(`Groq Model [${modelName}] unavailable/limited (${errMsg.split('\n')[0]}). Falling back to next available model...`);
          continue;
        }
        if (errMsg.includes('API key') || errMsg.includes('401') || errMsg.includes('invalid_api_key')) {
          console.error('Invalid or unauthenticated Groq API Key provided.');
          throw new Error('Invalid or unauthenticated Groq API Key.');
        }
        console.warn(`Error on Groq model [${modelName}]: ${errMsg}. Trying fallback model...`);
      }
    }

    throw new Error(`Groq API generation failed across all model tiers. Last error: ${lastError?.message || 'Unknown error'}`);
  }

  // Reusable general text generation with model fallback
  async generateText(systemInstruction, promptText) {
    const apiKey = this.getApiKey();
    if (!this.isConfigured()) {
      throw new Error('Groq API Key is missing or not configured in backend/.env');
    }

    const groq = new Groq({ apiKey });
    let lastError = null;

    for (const modelName of MODEL_CASCADE) {
      try {
        const response = await groq.chat.completions.create({
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: promptText },
          ],
          model: modelName,
          temperature: 0.7,
        });

        return response.choices[0]?.message?.content || '';
      } catch (err) {
        lastError = err;
        const errMsg = err.message || '';
        if (errMsg.includes('404') || errMsg.includes('Rate limit') || errMsg.includes('429')) {
          console.warn(`Groq model [${modelName}] failed. Trying fallback model...`);
          continue;
        }
        throw err;
      }
    }

    throw new Error(`Groq text generation failed. Last error: ${lastError?.message || 'Unknown error'}`);
  }
}

module.exports = new GroqService();
