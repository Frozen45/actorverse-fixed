import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import helmet from "helmet";
import cors from "cors";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { apiLimiter, authLimiter, uploadLimiter, messageLimiter } from "./rateLimiter";
import { logger } from "./logger";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Security: Helmet.js - Set various HTTP headers
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          // FIX VULN-015: Remove 'unsafe-inline' from scriptSrc
          // React is pre-compiled, so inline scripts are not needed in production
          scriptSrc: process.env.NODE_ENV === "development"
            ? ["'self'", "'unsafe-inline'", "'unsafe-eval'"]
            : ["'self'"],
          // FIX VULN-017: Keep unsafe-inline for styles (required for CSS-in-JS/Tailwind)
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          imgSrc: ["'self'", "data:", "https:", "blob:"],
          connectSrc: ["'self'", "https://api.manus.im", "https://maps.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          frameSrc: ["'none'"],
          formAction: ["'self'"],
          // Report CSP violations
          reportUri: ["/api/csp-report"],
        },
      },
      hsts: {
        maxAge: 31536000, // 1 year
        includeSubDomains: true,
        preload: true,
      },
      frameguard: { action: "deny" },
      noSniff: true,
      xssFilter: true,
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      permissionsPolicy: {
        camera: [],
        microphone: [],
        geolocation: [],
        usb: [],
      },
    })
  );

  // Security: CORS - Allow only specific origins
  const allowedOrigins =
    process.env.NODE_ENV === "production"
      ? [
          "https://actor-mktplc-aks7vbva.manus.space",
          "https://www.actor-mktplc-aks7vbva.manus.space",
        ]
      : [
          "http://localhost:3000",
          "http://localhost:5173",
          "http://127.0.0.1:3000",
          "http://127.0.0.1:5173",
        ];

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          logger.warn("CORS violation attempt", { origin });
          callback(new Error("Not allowed by CORS"));
        }
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      maxAge: 86400,
      optionsSuccessStatus: 200,
    })
  );

  // FIX VULN-021: CSP violation reporting endpoint with Content-Type validation
  app.post("/api/csp-report",
    express.json({ type: ["application/json", "application/csp-report"] }),
    (req, res) => {
      logger.warn("CSP violation", req.body);
      res.status(204).send();
    }
  );

  // Configure body parser with size limits
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ limit: "10mb", extended: true }));

  // Security: Rate limiting
  app.use("/api/trpc", apiLimiter);
  app.use("/api/oauth", authLimiter);
  // FIX VULN-013: Apply specific rate limiters to sensitive endpoints
  app.use("/api/trpc/documents.uploadDocument", uploadLimiter);
  app.use("/api/trpc/messaging.sendMessage", messageLimiter);

  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    logger.info("Starting in development mode with Vite");
    await setupVite(app, server);
  } else {
    logger.info("Starting in production mode with static files");
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    logger.warn(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    logger.info(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch((error) => {
  logger.error("Failed to start server", { error });
  process.exit(1);
});
