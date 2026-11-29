import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { router as AuthRoutes } from './modules/auth/routes';
import { router as WorkspaceRoutes } from './modules/workspace/routes';
import { router as ProjectRoutes } from './modules/projects/routes';
import { router as IssueRoutes } from './modules/issue/routes';
import { router as CommentRoutes } from './modules/comment/routes';
import { router as MemberRoutes } from './modules/members/routes';
import { router as WorkspaceInvitationRoutes } from './modules/invitations/routes';
import { router as InvitationAcceptRoutes } from './modules/invitations/accept-routes';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import helmet from 'helmet';
import passport from 'passport';
import { redisClient } from './redis/client';
import { pool } from './config/db';
import './queues/notification.queue'
import './queues/activitylog.queue'
import './queues/general.queue'
import { initializeSocket } from './sockets';
import { createAdapter } from "@socket.io/redis-adapter";

// Workers started inline (single-service mode) are tracked so they can be closed on shutdown.
const inlineWorkers: Promise<{ default?: { close: () => Promise<void> }, generalWorker?: { close: () => Promise<void> } }>[] = [];

if (process.env.RUN_WORKERS_INLINE === 'true') {
    console.log('Starting workers inline (single-service mode)...');
    inlineWorkers.push(
        import('./workers/notification.worker'),
        import('./workers/activitylog.worker'),
        import('./workers/generalJobs.worker'),
    );
}

const app = express();

// Render (and most hosts) sit behind a reverse proxy; needed so rate limiting sees real client IPs.
app.set('trust proxy', 1);
const httpServer = createServer(app);

// Use the shared Redis client so Socket.IO and BullMQ all follow the same retry-safe configuration.
const pubClient = redisClient;
const subClient = redisClient.duplicate();
export const io = new Server(httpServer, {
    connectionStateRecovery: {
        // the backup duration of the sessions and the packets
        maxDisconnectionDuration: 2 * 60 * 1000,
        // whether to skip middlewares upon successful recovery
        skipMiddlewares: false,
    },
    cors: {
        origin: [process.env.FRONTEND_URL || 'http://localhost:5173', 'http://localhost:5174'],
    }
});

// redis adapter
io.adapter(createAdapter(
    pubClient,
    subClient
));


// Lightweight health check, used by the keep-alive pinger (see .github/workflows/keepalive.yml).
// Touches Postgres and Redis so that one ping also keeps Neon and Redis connections warm.
app.get('/health', async (_req, res) => {
    try {
        // Bounded so an unreachable dependency reports unhealthy quickly instead of hanging the probe.
        await Promise.race([
            Promise.all([pool.query('SELECT 1'), redisClient.ping()]),
            new Promise((_, reject) => setTimeout(() => reject(new Error('health check timed out')), 8000)),
        ]);
        res.status(200).json({ status: 'ok' });
    } catch (error) {
        console.error('Health check failed:', error);
        res.status(503).json({ status: 'unhealthy' });
    }
});

// secure headers (CORP relaxed because the SPA is on a different origin)
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// gzip responses (large board/issue JSON compresses very well)
app.use(compression());

// express middleware which parses incoming JSON data from req into json object and stored in req.body
app.use(express.json());

// parses application/form-data only (converts string into js notation)
app.use(express.urlencoded({ extended: true }));

app.use(cors({
    origin: [process.env.FRONTEND_URL || 'http://localhost:5173', 'http://localhost:5174'],
    credentials: true
}));

// middleware for cookies
app.use(cookieParser());

// Initialize Passport
app.use(passport.initialize());

app.use('/api/auth', AuthRoutes);
app.use('/api/workspace', WorkspaceRoutes);
app.use('/api/workspace/:workspaceId', ProjectRoutes);
app.use('/api/workspace/:workspaceId/members', MemberRoutes);
app.use('/api/workspace/:workspaceId/invitations', WorkspaceInvitationRoutes);
app.use('/api/invitations', InvitationAcceptRoutes);
app.use('/api/workspace/:workspaceId/project/:projectId', IssueRoutes);
app.use('/api/workspace/:workspaceId/issue/:issueId', CommentRoutes);

const PORT = process.env.PORT || 3000;

initializeSocket(io);

httpServer.listen(PORT, () => {
    console.log(`Server is running on PORT ${PORT}`);
});

// Graceful shutdown: Render sends SIGTERM on every deploy/restart. Stop accepting connections,
// let in-flight jobs finish, then close Redis and Postgres.
let shuttingDown = false;
const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received, shutting down gracefully...`);

    // hard stop if something hangs
    setTimeout(() => process.exit(1), 10_000).unref();

    try {
        await new Promise<void>((resolve) => io.close(() => resolve()));
        const modules = await Promise.all(inlineWorkers);
        await Promise.all(modules.map((m) => (m.default ?? m.generalWorker)?.close()));
        await redisClient.quit();
        await pool.end();
        process.exit(0);
    } catch (error) {
        console.error('Error during shutdown:', error);
        process.exit(1);
    }
};

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));