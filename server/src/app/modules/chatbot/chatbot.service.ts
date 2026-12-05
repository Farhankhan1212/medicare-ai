
import { GoogleGenAI } from "@google/genai";

interface ChatMessage {
  role: "user" | "model";
  content: string;
}

const chatWithGemini = async (
  message: string,
  history: ChatMessage[] = []
) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Gemini API key is not configured");
  }

  const ai = new GoogleGenAI({ apiKey });

  const chat = ai.chats.create({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    history: history.map((item) => ({
      role: item.role,
      parts: [{ text: item.content }],
    })),
    config: {
      systemInstruction:
        "You are Medicare AI, a healthcare information assistant. Provide general health information. Do not diagnose diseases or prescribe medicines. For emergencies, advise users to seek emergency medical help.",
    },
  });

  const response = await chat.sendMessage({
    message,
  });

  return {
    reply: response.text || "Sorry, no response generated.",
  };
};

export const ChatbotService = {
  chatWithGemini,
};
