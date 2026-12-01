
import "dotenv/config";
import app from "../src/app";
import { connectDB } from "../src/shared/db";

let dbConnection: Promise<unknown> | null = null;

export default async function handler(req: any, res: any) {
  const pathname = (req.url || "").split("?")[0];

  // Health-check routes do not need MongoDB.
  if (pathname === "/" || pathname === "/health") {
    return app(req, res);
  }

  try {
    if (!dbConnection) {
      dbConnection = connectDB();
    }

    await dbConnection;
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    dbConnection = null;

    return res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }

  return app(req, res);
}
