
import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { ChatbotService } from "./chatbot.service";

const chat = catchAsync(async (req: Request, res: Response) => {
  // accept { message, history } (preferred) or the old { messages: [...] } shape
  let { message, history = [] } = req.body || {};
  if ((!message || typeof message !== "string") && Array.isArray(req.body?.messages)) {
    const all = req.body.messages;
    const last = all[all.length - 1];
    message = last?.content;
    history = all.slice(0, -1);
  }

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid message",
    });
  }

  const result = await ChatbotService.chatWithGemini(
    message,
    history
  );

  sendResponse(res, {
    statusCode: 200,
    message: "Gemini response generated successfully",
    success: true,
    data: result,
  });
});

export const ChatbotController = {
  chat,
};
