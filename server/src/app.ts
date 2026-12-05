
import express, {
  Application,
  NextFunction,
  Request,
  Response,
} from "express";

import cors from "cors";
import cookieParser from "cookie-parser";
import httpStatus from "http-status";

import ApiError from "./errors/apiError";
import router from "./app/routes";
import config from "./config";

const app: Application = express();

// Allowed browser origins. CLIENT_URL may hold several comma-separated URLs.
// Trailing slashes are removed because the browser's Origin header never has one,
// so "https://app.vercel.app/" in an env var would otherwise block every request.
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.CLIENT_LOCAL_URL,
  "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:3000",
]
  .filter(Boolean)
  .flatMap((v) => String(v).split(","))
  .map((v) => v.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // no Origin header = curl / server-to-server / same-origin
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      console.warn(`CORS blocked origin: ${origin}. Allowed: ${allowedOrigins.join(", ")}`);
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Medicare AI Backend API is running",
    health: "/health",
    api: "/api/v1",
  });
});

app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Medicare AI API is healthy",
    status: "OK",
  });
});

app.use("/api/v1", router);

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

app.use(
  (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    console.error("SERVER ERROR:", err);

    const statusCode =
      err instanceof ApiError
        ? err.statusCode
        : httpStatus.INTERNAL_SERVER_ERROR;

    res.status(statusCode).json({
      success: false,
      message:
        err instanceof ApiError
          ? err.message
          : err?.message || "Something went wrong",
    });
  }
);

export default app;
