
import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { ChatbotService } from "./chatbot.service";

const chat = catchAsync(async (req: Request, res: Response) => {
  const { message, history = [] } = req.body;

  if (!message || typeof message !== "string") {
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
