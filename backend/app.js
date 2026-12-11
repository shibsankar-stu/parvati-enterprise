import "express-async-errors";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { apiLimiter } from "./middleware/rateLimitMiddleware.js";
import { sanitizeBody } from "./middleware/sanitize.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export function createApp({ demoMode = false } = {}) {
  const app = express();
  app.locals.demoMode = demoMode;
  app.set("trust proxy", 1);
  app.set("query parser", "simple");
  app.disable("x-powered-by");
  const allowed = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (process.env.NODE_ENV !== "production")
    allowed.push("http://127.0.0.1:5173");
  const previewOrigin = /^https:\/\/\d+-[\w-]+\.e2b\.app$/;
  const originAllowed = (origin) =>
    !origin ||
    allowed.includes(origin) ||
    ((demoMode || process.env.NODE_ENV !== "production") &&
      previewOrigin.test(origin));
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      hsts:
        process.env.NODE_ENV === "production"
          ? { maxAge: 31536000, includeSubDomains: true, preload: true }
          : false,
    }),
  );
  app.use((_req, res, next) => {
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), payment=()",
    );
    next();
  });
  app.use(
    cors({
      origin(origin, cb) {
        if (originAllowed(origin)) return cb(null, true);
        const error = new Error("Origin not allowed by CORS");
        error.statusCode = 403;
        cb(error);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Preview-Token"],
    }),
  );
  app.use((req, res, next) => {
    if (
      !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      req.headers.origin &&
      !originAllowed(req.headers.origin)
    )
      return res
        .status(403)
        .json({ success: false, message: "Cross-origin request blocked." });
    next();
  });
  app.use(compression());
  app.use(express.json({ limit: "200kb" }));
  app.use(
    express.urlencoded({ extended: false, limit: "200kb", parameterLimit: 50 }),
  );
  app.use(cookieParser());
  app.use(mongoSanitize());
  app.use(hpp());
  app.use(sanitizeBody);
  if (process.env.NODE_ENV === "development") app.use(morgan("dev"));
  app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"), { maxAge: "7d" }),
  );
  app.use("/api", apiLimiter);
  app.get("/api/health", (_req, res) =>
    res.json({
      success: true,
      status: "ok",
      mode: app.locals.demoMode ? "demo" : "mongodb",
      timestamp: new Date().toISOString(),
    }),
  );
  if (process.env.NODE_ENV !== "production")
    app.post("/api/client-error", (req, res) => {
      console.error("CLIENT_RUNTIME_ERROR", JSON.stringify(req.body));
      res.status(204).end();
    });
  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/contact", contactRoutes);
  app.use("/api/admin", adminRoutes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
