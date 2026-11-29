import { Queue } from "bullmq";
import { failFast } from "./fail-fast";
import { queueConnection } from "../redis/client";

export const notificationQueue = failFast(new Queue('notification', {
    connection: queueConnection,
    defaultJobOptions: {
        // will retry the job a set no of times
        attempts: 3,
        backoff: {
            type: 'custom'
        },
        // jobs will be removed or saved based on whether they get completed or not
        removeOnComplete: true,
        removeOnFail: false
    },
}));

console.log('Notification queue initialized')
