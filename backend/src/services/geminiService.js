const { GoogleGenerativeAI } = require('@google/generative-ai');
const groqService = require('./groqService');

class GeminiService {
  getApiKey() {
    return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  }

  isConfigured() {
    const key = this.getApiKey();
    return !!key && key !== 'your_gemini_api_key_here' && key.trim().length > 0;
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

  async generateStructuredJson(systemInstruction, promptText) {
    const apiKey = this.getApiKey();
    
    // Try Gemini API first if configured
    if (this.isConfigured()) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        // Use gemini-1.5-flash with JSON mode
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          systemInstruction: systemInstruction,
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
            maxOutputTokens: 4096,
          },
        });

        const result = await model.generateContent(promptText);
        const responseText = result.response.text();
        const cleaned = this.cleanJsonString(responseText);
        return JSON.parse(cleaned);
      } catch (geminiErr) {
        console.warn('Gemini API call failed or rate limited, switching to fallback engine:', geminiErr.message);
      }
    }

    // Fallback to Groq API if configured
    if (groqService.isConfigured()) {
      try {
        return await groqService.generateStructuredJson(systemInstruction, promptText);
      } catch (groqErr) {
        console.warn('Groq fallback also failed:', groqErr.message);
      }
    }

    // Secondary fallback: Return structured error payload that won't break the frontend UI
    throw new Error('AI Service is currently unreachable. Please check API Key configuration.');
  }

  async generateText(systemInstruction, promptText) {
    const apiKey = this.getApiKey();

    if (this.isConfigured()) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          systemInstruction: systemInstruction,
        });

        const result = await model.generateContent(promptText);
        return result.response.text();
      } catch (err) {
        console.warn('Gemini text gen failed, calling Groq fallback:', err.message);
      }
    }

    if (groqService.isConfigured()) {
      return await groqService.generateText(systemInstruction, promptText);
    }

    throw new Error('AI Service text generation failed.');
  }
}

module.exports = new GeminiService();
