import Redis from 'ioredis'
import 'dotenv/config'
import { type ConnectionOptions } from 'bullmq'

const redisUrl = process.env.REDIS_URL;
const redisHost = process.env.REDIS_HOST || '127.0.0.1'
const redisPort = Number(process.env.REDIS_PORT) || 6379

const redisOptions = {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
} as const

// NOTE: no `commandTimeout` here. This client is shared with the Socket.IO Redis adapter (via duplicate()),
// whose internal commands don't handle timeout rejections. The health check bounds its own wait instead.
export const redisClient = redisUrl
    ? new Redis(redisUrl, redisOptions)
    : new Redis({ host: redisHost, port: redisPort, ...redisOptions })

redisClient.on('connect', () => {
    console.log('Redis connected')
})

redisClient.on('error', (err) => {
    console.error('Redis error:', err)
})

export const redisConnection: ConnectionOptions = redisUrl
    ? {
        host: new URL(redisUrl).hostname,
        port: Number(new URL(redisUrl).port),
        ...redisOptions,
    }
    : {
        host: redisHost,
        port: redisPort,
        ...redisOptions,
    }

// Connection for queue *producers* used by the API (queue.add). Unlike workers, producers don't need
// infinite retries, so a Redis outage surfaces as a quick error instead of a hung request.
export const queueConnection: ConnectionOptions = {
    ...redisConnection,
    maxRetriesPerRequest: 2,
    commandTimeout: 5000,
}
