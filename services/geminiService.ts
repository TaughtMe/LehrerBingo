import { GoogleGenAI, Type } from "@google/genai";
import { DEFAULT_BINGO_TERMS } from "../constants";

export const generateCustomBingoTerms = async (topic: string): Promise<string[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("No API Key found, using default terms.");
    return DEFAULT_BINGO_TERMS;
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Erstelle eine Liste von 20 lustigen, klischeehaften Ereignissen oder Sätzen, die bei folgendem Anlass passieren könnten: "${topic}". 
      Die Sätze sollten kurz und prägnant sein (max 6 Wörter), passend für ein Bingo-Feld.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            terms: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              }
            }
          },
          required: ["terms"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) return DEFAULT_BINGO_TERMS;

    const data = JSON.parse(jsonText);
    if (data.terms && Array.isArray(data.terms)) {
      // Ensure we have enough terms, mix with defaults if needed
      const terms = data.terms as string[];
      if (terms.length < 9) {
          return [...terms, ...DEFAULT_BINGO_TERMS.slice(0, 9 - terms.length)];
      }
      return terms;
    }
    return DEFAULT_BINGO_TERMS;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return DEFAULT_BINGO_TERMS;
  }
};
