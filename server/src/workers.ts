console.log('Starting BullMQ Workers...');

// Initialize Redis connection
import { redisClient } from './redis/client';

// Import all workers to start processing jobs
import notificationWorker from './workers/notification.worker';
import activityLogWorker from './workers/activitylog.worker';
import { generalWorker } from './workers/generalJobs.worker';

console.log('All workers are running and listening for jobs.');

// Graceful shutdown: let in-flight jobs finish before the container stops.
let shuttingDown = false;
const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received, closing workers...`);
    setTimeout(() => process.exit(1), 10_000).unref();
    try {
        await Promise.all([notificationWorker.close(), activityLogWorker.close(), generalWorker.close()]);
        await redisClient.quit();
        process.exit(0);
    } catch (error) {
        console.error('Error during shutdown:', error);
        process.exit(1);
    }
};

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
