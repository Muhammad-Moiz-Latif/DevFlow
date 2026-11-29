import { pgTable, pgEnum, index } from 'drizzle-orm/pg-core';
import { UserTable, AccountStatus } from './users';
import { WorkspaceTable } from './workspaces';

export const Role = pgEnum("Role", ["ADMIN", "MEMBER", "VIEWER"]);

export const WorkspaceMembersTable = pgTable("workspace_members", (t) => ({
    id: t.uuid("id").primaryKey().defaultRandom(),
    user_id: t.uuid("userId").references(() => UserTable.id),
    workspace_id: t.uuid("workspaceId").references(() => WorkspaceTable.id, { onDelete: "cascade" }),
    role: Role("role").default('VIEWER').notNull(),
    status: AccountStatus("status").default("PENDING").notNull(),
    createdAt: t.timestamp("createdAt").defaultNow().notNull(),
    joinedAt: t.timestamp("joinedAt").defaultNow().notNull()
}), (table) => [
    index("workspace_members_user_workspace_idx").on(table.user_id, table.workspace_id),
    index("workspace_members_workspace_idx").on(table.workspace_id),
]); 