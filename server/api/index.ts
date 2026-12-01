
import "dotenv/config";
import app from "../src/app";
import { connectDB } from "../src/shared/db";

let dbConnection: Promise<unknown> | null = null;

export default async function handler(req: any, res: any) {
  try {
    if (!dbConnection) {
      dbConnection = connectDB();
    }

    await dbConnection;

    return app(req, res);
  } catch (error) {
    console.error("Database connection error:", error);

    dbConnection = null;

    return res.status(500).json({
      success: false,
      message: "Database connection failed"
    });
  }
}
