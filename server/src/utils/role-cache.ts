// Tiny in-memory TTL cache for workspace roles, so `allowedRoles` doesn't hit Postgres on every request.
// The cache is cleared for a workspace whenever its members change (see members/services.ts), and
// entries expire after TTL_MS as a safety net.

type WorkspaceRole = 'ADMIN' | 'MEMBER' | 'VIEWER';

const TTL_MS = 30_000;
const MAX_ENTRIES = 5_000;

// workspaceId -> (userId -> entry). Nested so a whole workspace can be invalidated cheaply.
const cache = new Map<string, Map<string, { role: WorkspaceRole | null; expires: number }>>();
let size = 0;

export const roleCache = {
    get(workspaceId: string, userId: string): { role: WorkspaceRole | null } | undefined {
        const entry = cache.get(workspaceId)?.get(userId);
        if (!entry) return undefined;
        if (entry.expires < Date.now()) {
            cache.get(workspaceId)?.delete(userId);
            size--;
            return undefined;
        }
        return { role: entry.role };
    },

    set(workspaceId: string, userId: string, role: WorkspaceRole | null) {
        if (size >= MAX_ENTRIES) {
            cache.clear();
            size = 0;
        }
        let users = cache.get(workspaceId);
        if (!users) {
            users = new Map();
            cache.set(workspaceId, users);
        }
        if (!users.has(userId)) size++;
        users.set(userId, { role, expires: Date.now() + TTL_MS });
    },

    invalidateWorkspace(workspaceId: string) {
        const users = cache.get(workspaceId);
        if (users) {
            size -= users.size;
            cache.delete(workspaceId);
        }
    },
};
