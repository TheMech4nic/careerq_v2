import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import userRoutes from "./routes/users.route";
import interviewRoutes from "./routes/interviews.route";
import { APP_CONFIG } from "./config/constants";

const app: Application = express();

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: APP_CONFIG.RATE_LIMIT.WINDOW_MS,
  max: APP_CONFIG.RATE_LIMIT.MAX_REQUESTS,
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(cors());
app.set('trust proxy', 'loopback');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

//Routes
app.use("/api/users", authLimiter, userRoutes);
app.use("/api/interview", interviewRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

export default app;