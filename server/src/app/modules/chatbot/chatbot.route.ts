
import express from "express";
import { ChatbotController } from "./chatbot.controller";

const router = express.Router();

router.post("/", ChatbotController.chat);

export const ChatbotRouter = router;
