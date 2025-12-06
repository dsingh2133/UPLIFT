import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, Urgency } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to convert File to Base64
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A short, clear title for the grievance." },
    summary: { type: Type.STRING, description: "A concise summary of the issue extracted from the input." },
    department: { type: Type.STRING, description: "The government department responsible (e.g., Public Works, Health, Education, Rural Development)." },
    urgency: { type: Type.STRING, enum: ["Low", "Medium", "High", "Critical"], description: "The urgency level based on severity and impact." },
    sdg_mapping: { 
      type: Type.ARRAY, 
      items: { type: Type.INTEGER }, 
      description: "List of related UN Sustainable Development Goal IDs (e.g., 3 for Health, 4 for Education)." 
    },
    suggested_action: { type: Type.STRING, description: "Recommended immediate action for the administrator." },
    sentiment_score: { type: Type.INTEGER, description: "Sentiment score from 0 (negative) to 100 (positive)." },
  },
  required: ["title", "summary", "department", "urgency", "sdg_mapping", "suggested_action", "sentiment_score"],
};

export const analyzeGrievance = async (
  textInput: string,
  file: File | null
): Promise<AnalysisResult> => {
  try {
    const parts: any[] = [];
    
    if (file) {
      const filePart = await fileToGenerativePart(file);
      parts.push(filePart);
    }
    
    if (textInput) {
      parts.push({ text: textInput });
    } else if (!file) {
        throw new Error("No input provided");
    }

    // Context for the model to act as UPLIFT for Agra District
    const systemInstruction = `
      You are UPLIFT, an AI Governance Assistant for Agra District, India.
      Analyze the provided citizen grievance (text, image, audio, or video).
      Your goal is to extract structured data to help government administrators resolve the issue.
      Identify the department (focus on rural/urban departments relevant to Agra), urgency, relevant SDGs (1-17), and suggest an action.
      For 'sdg_mapping', provide an array of integers (e.g. [3, 11]).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Using Gemini 3 Pro for advanced reasoning
      contents: { parts },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalysisResult;
    }
    
    throw new Error("Failed to parse response");

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Fallback in case of error
    return {
      title: "Error Processing Request",
      summary: "Could not analyze the input. Please try again.",
      department: "General Administration",
      urgency: Urgency.LOW,
      sdg_mapping: [],
      suggested_action: "Manual review required.",
      sentiment_score: 50
    };
  }
};

export const chatWithAssistant = async (
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  newMessage: string
): Promise<string> => {
    try {
        const chat = ai.chats.create({
            model: 'gemini-2.5-flash', // Flash is sufficient for chat and faster
            history: history,
            config: {
                systemInstruction: "You are UPLIFT Assistant for Agra District. Help citizens with government schemes (UP state and Central India), RTI info, and grievance status. Be helpful, concise, and empathetic.",
            }
        });

        const result = await chat.sendMessage({ message: newMessage });
        return result.text || "I apologize, I couldn't generate a response.";
    } catch (e) {
        console.error("Chat Error", e);
        return "Sorry, I am having trouble connecting right now.";
    }
}