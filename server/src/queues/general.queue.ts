import { Queue } from "bullmq";
import { failFast } from "./fail-fast";
import { queueConnection } from "../redis/client";

export const generalQueue = failFast(new Queue('general', {
    connection: queueConnection,
    defaultJobOptions: {
        attempts: 3,
        backoff: {
            type: 'custom',
        },
        removeOnComplete: true,
        removeOnFail: false
    }
}));

console.log('General queue initialized');
