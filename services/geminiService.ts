import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini AI
// NOTE: In a real production app, you should not expose the API key in the client side code if possible,
// but for this purely frontend demo, we use the environment variable directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Uses Gemini to break down a complex task into smaller subtasks.
 */
export const generateSubtasks = async (taskTitle: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Break down the following task into 3-5 concise, actionable subtasks: "${taskTitle}". Return only the subtask titles.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        },
        systemInstruction: "You are a helpful productivity assistant. Keep subtasks short and direct.",
      },
    });

    const subtasks = JSON.parse(response.text || "[]");
    return subtasks;
  } catch (error) {
    console.error("Error generating subtasks:", error);
    return [];
  }
};

/**
 * Uses Gemini to suggest a category for a new task.
 */
export const suggestCategory = async (taskTitle: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Categorize the task "${taskTitle}" into one of these: personal, work, shopping, health, other.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
             category: { type: Type.STRING, enum: ['personal', 'work', 'shopping', 'health', 'other'] }
          }
        }
      }
    });
    
    const result = JSON.parse(response.text || "{}");
    return result.category || 'other';
  } catch (error) {
    console.error("Error suggesting category:", error);
    return 'other';
  }
};