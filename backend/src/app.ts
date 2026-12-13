import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { authRoutes } from './modules/auth/auth.routes.js';
import eventRoutes from './modules/events/event.routes.js';
import bookingRoutes from './modules/bookings/booking.routes.js';

const app = express();

app.use(helmet());

// Configure CORS with FRONTEND_URL for production, localhost for development
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({
  origin: frontendUrl,
  credentials: true,
}));

app.use(express.json({ limit: '10kb' }));

// Rate limiting - cannot be disabled in production
const isProduction = process.env.NODE_ENV === 'production';
if (isProduction || !process.env.DISABLE_RATE_LIMIT) {
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
  });
  app.use('/api/', limiter);
}

// Health check endpoint
app.get('/health', (_req: express.Request, res: express.Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/events', bookingRoutes);
app.use('/api/bookings', bookingRoutes);

app.use((_err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
