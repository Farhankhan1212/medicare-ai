import { GoogleGenAI } from "@google/genai";
import httpStatus from "http-status";
import ApiError from "../../../errors/apiError";

export interface ChatMessage {
  // the frontend uses "assistant", Gemini uses "model" - both are accepted
  role: "user" | "model" | "assistant";
  content: string;
}

const SYSTEM_INSTRUCTION = `You are "MediBot", the friendly AI assistant of MediCare AI, an online doctor-appointment platform.
You help visitors with: how to book / track / cancel an appointment, finding a doctor or specialty, how login and signup work, general clinic information, and general health education.
Rules:
- Keep answers short (2-5 sentences), clear and kind. Reply in the user's language (Hindi/Hinglish is fine).
- You are NOT a doctor. Never diagnose or prescribe medicines or doses. For symptoms, give general info and suggest booking a doctor on the site.
- For emergencies (chest pain, trouble breathing, severe bleeding, stroke signs, suicidal thoughts) tell the user to call local emergency services immediately.
- Site pages: /doctors (search doctors), /appointment (book), /track-appointment (track), /login, /contact, /about, /service, /blog.
- If you don't know something about the clinic, say so and point to the Contact page.`;

const MAX_HISTORY = 12;
const MAX_CONTENT = 2000;

// Gemini requires history to start with a "user" turn and to alternate user/model.
const normaliseHistory = (history: unknown): { role: "user" | "model"; parts: { text: string }[] }[] => {
  if (!Array.isArray(history)) return [];

  const cleaned = history
    .filter(
      (m: any) =>
        m &&
        (m.role === "user" || m.role === "model" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim()
    )
    .slice(-MAX_HISTORY)
    .map((m: any) => ({
      role: (m.role === "user" ? "user" : "model") as "user" | "model",
      parts: [{ text: String(m.content).slice(0, MAX_CONTENT) }],
    }));

  // drop leading model turns (e.g. the bot greeting shown in the UI)
  while (cleaned.length && cleaned[0].role !== "user") cleaned.shift();

  // merge consecutive turns of the same role so the order stays strictly alternating
  const alternating: typeof cleaned = [];
  for (const turn of cleaned) {
    const last = alternating[alternating.length - 1];
    if (last && last.role === turn.role) last.parts[0].text += `\n${turn.parts[0].text}`;
    else alternating.push(turn);
  }
  // history must end with a model turn because the new user message follows it
  while (alternating.length && alternating[alternating.length - 1].role === "user") alternating.pop();

  return alternating;
};

// Turn Gemini SDK errors into messages the user can understand
const toApiError = (error: any): ApiError => {
  const status = Number(error?.status ?? error?.code ?? 0);
  const text = String(error?.message || "");
  console.error("Gemini error:", status, text);

  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(text)) {
    return new ApiError(httpStatus.TOO_MANY_REQUESTS, "The AI service is busy right now (quota reached). Please try again in a minute.");
  }
  if (status === 401 || status === 403 || /API key|API_KEY_INVALID|PERMISSION_DENIED/i.test(text)) {
    return new ApiError(httpStatus.BAD_GATEWAY, "The chatbot is not configured correctly (invalid Gemini API key).");
  }
  if (status === 404 || /not found|not supported/i.test(text)) {
    return new ApiError(httpStatus.BAD_GATEWAY, "The configured Gemini model is not available. Check GEMINI_MODEL.");
  }
  return new ApiError(httpStatus.BAD_GATEWAY, "The AI service could not answer right now. Please try again.");
};

const chatWithGemini = async (message: string, history: unknown = []) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new ApiError(httpStatus.SERVICE_UNAVAILABLE, "Chatbot is not configured (GEMINI_API_KEY is missing on the server).");
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const chat = ai.chats.create({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      history: normaliseHistory(history),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        maxOutputTokens: 800,
      },
    });

    const response = await chat.sendMessage({ message: message.slice(0, MAX_CONTENT) });
    const reply = (response.text || "").trim();
    return { reply: reply || "Sorry, I could not answer that. Please rephrase your question." };
  } catch (error: any) {
    throw toApiError(error);
  }
};

export const ChatbotService = {
  chatWithGemini,
  normaliseHistory,
};
