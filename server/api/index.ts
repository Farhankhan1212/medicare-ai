import "dotenv/config";
import app from "../src/app";
import { connectDB } from "../src/shared/db";

// Vercel serverless entry: connect to MongoDB once (cached between invocations), then hand the request to Express.
let ready: Promise<unknown> | null = null;

export default async function handler(req: any, res: any) {
  try {
    ready = ready || connectDB();
    await ready;
  } catch (e) {
    ready = null;
    console.error("MongoDB connection failed", e);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ success: false, message: "Database connection failed" }));
    return;
  }
  return (app as any)(req, res);
}