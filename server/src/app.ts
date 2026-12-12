import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/errorHandler';
import apiRouter from './routes';
import webhookRoutes from './routes/webhooks.routes';
export function createApp() {
const app = express();
app.use(helmet());
if (env.NODE_ENV !== 'test') app.use(morgan('dev'));
// Webhooks need the RAW body to check the signature, so this goes BEFORE express.json().
app.use('/api/webhooks', express.raw({ type: 'application/json', limit:
'1mb' }), webhookRoutes);
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.get('/api/health', (_req, res) => {
res.json({
status: 'ok',
db: mongoose.connection.readyState === 1 ? 'connected' :
'disconnected',
uptime: Math.round(process.uptime()),
});
});
app.use('/api', apiRouter);
app.use(notFound);
app.use(errorHandler);
return app;
}