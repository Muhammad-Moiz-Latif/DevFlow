import type { Queue } from "bullmq";

/**
 * While Redis is unreachable, ioredis parks commands in an offline queue and `queue.add()` never settles,
 * which hangs the HTTP request waiting on it. This makes `add` reject after `ms` so callers' existing
 * try/catch can answer with an error instead.
 * (A job that timed out may still be enqueued if Redis comes back; jobs here are idempotent-ish side effects.)
 */
export function failFast<Q extends Queue>(queue: Q, ms = 5000): Q {
    const originalAdd = queue.add.bind(queue);

    queue.add = ((...args: unknown[]) =>
        Promise.race([
            (originalAdd as (...a: unknown[]) => Promise<unknown>)(...args),
            new Promise<never>((_, reject) =>
                setTimeout(() => reject(new Error(`Queue "${queue.name}" unavailable (Redis not responding)`)), ms)
            ),
        ])) as Q["add"];

    return queue;
}
