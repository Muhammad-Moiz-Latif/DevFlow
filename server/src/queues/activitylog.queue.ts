import { Queue } from "bullmq";
import { failFast } from "./fail-fast";
import { queueConnection } from "../redis/client";

export const activityLogQueue = failFast(new Queue('activity-log', {
    connection: queueConnection,
    defaultJobOptions: {
        attempts: 3,
        removeOnComplete: true,
        removeOnFail: false,
        backoff: {
            type: 'custom'
        }
    }
}));

console.log('Activity log queue initialized');
