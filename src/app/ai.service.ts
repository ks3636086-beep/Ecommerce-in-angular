import { Injectable } from '@angular/core';
import { GoogleGenAI } from '@google/genai';
import { environment } from '../environments/environment'; // path check karein

@Injectable({ providedIn: 'root' })
export class AiService {
  private ai = new GoogleGenAI({ apiKey: environment.geminiApiKey });

  async generateText(prompt: string): Promise<string> {
    try {
      const res = await this.ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
      });
      return res.text ?? '';
    } catch (err: unknown) {
      console.error('AI error:', err);
      return 'AI response nahi aa paya, API key ya quota check karein.';
    }
  }
}
