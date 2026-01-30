
import { GoogleGenAI, Type } from "@google/genai";
import { GameState } from "../types";

export const getBusinessAdvice = async (state: GameState) => {
  // Use process.env.API_KEY directly as per SDK guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const statsString = `
    Current Money: $${state.money.toFixed(2)}
    Total Employees: ${state.employees.length}
    Office Items: ${state.items.length}
    Current Reputation: ${state.reputation}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a satirical corporate consultant. Give 3 short tips for an office manager based on these stats: ${statsString}. Each tip should be under 15 words. Keep it funny but helpful for a tycoon game.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              tip: { type: Type.STRING },
              impact: { type: Type.STRING, description: "One word impact like 'Productivity' or 'Morale'" }
            },
            required: ["tip", "impact"]
          }
        }
      }
    });

    // Extract text from response correctly and safely
    const jsonStr = response.text || "[]";
    return JSON.parse(jsonStr.trim());
  } catch (error) {
    console.error("Gemini failed to give advice:", error);
    return [
      { tip: "Hire more interns. They don't need sleep.", impact: "Profits" },
      { tip: "Water the plants once a decade.", impact: "Cost" },
      { tip: "Coffee is the fuel of the modern soul.", impact: "Morale" }
    ];
  }
};
