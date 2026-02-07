
import { GoogleGenAI, Type } from "@google/genai";
import { Property } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getAIPropertyRecommendations(
  userProfile: any,
  allProperties: Property[]
): Promise<string[]> {
  try {
    const prompt = `Based on this user's profile and liked history, suggest the top 3 property IDs from the provided list.
    User Profile: ${JSON.stringify(userProfile)}
    Property List: ${JSON.stringify(allProperties.map(p => ({ id: p.id, title: p.title, price: p.price, location: p.location, type: p.type })))}
    
    Return only the IDs of the recommended properties in a JSON array.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("AI Recommendation Error:", error);
    // Fallback: return the first 3 properties
    return allProperties.slice(0, 3).map(p => p.id);
  }
}
