import { db, pool } from "../../config/db";
import { eq, and, sql } from "drizzle-orm";
import { IssueTable } from "../../db/schema/issues";
import { ActivityLogsTable, LogType } from "../../db/schema/activity-logs";

type CreateIssue = Omit<typeof IssueTable.$inferInsert, 'id' | 'created_at' | 'updated_at' | 'order'>;

type ActivityLogType = typeof LogType.enumValues[number];

type ActivityLogs = {
    workspaceId: string;
    issueId: string;
    actorId: string;
    id?: string | undefined;
    createdAt?: Date | undefined;
    logType?: "STATUS_CHANGED" | "PRIORITY_CHANGED" | "ASSIGNEE_CHANGED" | "COMMENT_ADDED" | "COMMENT_DELETED" | "ISSUE_CREATED" | undefined;
    oldValue?: string | null | undefined;
    newValue?: string | null | undefined;
};


export const issueServices = {

    async createIssue(data: CreateIssue) {

        // Compute the order inside the INSERT itself so it is a single statement
        // (no read-then-write gap between counting and inserting).
        const [issue] = await db
            .insert(IssueTable)
            .values({
                ...data,
                order: sql`(
                    SELECT COUNT(*) + 1 FROM ${IssueTable}
                    WHERE ${IssueTable.project_id} = ${data.project_id!}
                    AND ${IssueTable.status} = ${data.status!}
                )`
            })
            .returning();

        return issue;
    },

    async getAllIssues(workspaceId: string, projectId: string) {
        const issues = await db.execute(sql`
        SELECT
            i.id,
            i.title,
            i.description,
            i.status,
            i.priority,
            i.order,
            i."dueDate",
            i."createdAt",
            i."updatedAt",
            CASE
                WHEN u.id IS NOT NULL THEN
                    json_build_object(
                    'id',u.id,
                    'name',u.name,
                    'email',u.email,
                    'img',u.img
                    )
                ELSE NULL
            END AS assignee,
            json_build_object(
                'id',ou.id,
                'name',ou.name,
                'email',ou.email,
                'img',ou.img
            ) AS creator,
            COALESCE(lg.logs, '[]'::json) AS logs

            FROM issues i
            LEFT JOIN users u ON i."assigneeId" = u.id
            JOIN users ou ON i."createdBy" = ou.id
            LEFT JOIN LATERAL (
                SELECT json_agg(
                    json_build_object(
                        'id', al.id,
                        'type', al."logType",
                        'oldValue', al."oldValue",
                        'newValue', al."newValue",
                        'createdAt', al."createdAt",
                        'actor', json_build_object(
                            'id', au.id,
                            'username', au.name,
                            'email', au.email,
                            'img', au.img
                        )
                    ) ORDER BY al."createdAt" DESC
                ) AS logs
                FROM "activity-logs" al
                LEFT JOIN users au ON al."actorId" = au.id
                WHERE al."issueId" = i.id
            ) lg ON true
            WHERE i."workspaceId" = ${workspaceId}
            AND i."projectId" = ${projectId}
    `);

        return issues.rows;
    },

    async getIssue(workspaceId: string, projectId: string, issueId: string) {
        const issue = await db.execute(sql`
            SELECT
                i.id,
                i.title,
                i.description,
                i.status,
                i.priority,
                i.order,
                i."dueDate",
                i."createdAt",
                i."updatedAt",
                CASE
                    WHEN u.id IS NOT NULL THEN
                        json_build_object(
                        'id',u.id,
                        'name',u.name,
                        'email',u.email,
                        'img',u.img
                        )
                    ELSE NULL
                END AS assignee,
                json_build_object(
                    'id',ou.id,
                    'name',ou.name,
                    'email',ou.email,
                    'img',ou.img
                ) AS creator

                FROM issues i
                LEFT JOIN users u ON i."assigneeId" = u.id
                JOIN users ou ON i."createdBy" = ou.id
                WHERE i."workspaceId" = ${workspaceId}
                AND i."projectId" = ${projectId}
                AND i.id = ${issueId}
        `);

        return issue.rows[0];
    },

    async getIssueViaWorkspaceAndIssueId(workspaceId: string, issueId: string) {
        const [issue] = await db.select().from(IssueTable).where(and(
            eq(IssueTable.id, issueId),
            eq(IssueTable.workspace_id, workspaceId)
        ));

        return issue;
    },

    async updateIssue(workspaceId: string, projectId: string, issueId: string, data: Partial<typeof IssueTable.$inferInsert>) {

        const updateData = Object.fromEntries(
            Object.entries(data).filter(([, value]) => value !== undefined)
        ) as typeof data;

        const [issue] = await db.update(IssueTable).set(updateData).where(and(
            eq(IssueTable.id, issueId),
            eq(IssueTable.workspace_id, workspaceId),
            eq(IssueTable.project_id, projectId)
        )).returning();

        return issue;
    },

    async deleteIssue(workspaceId: string, projectId: string, issueId: string) {
        const [issue] = await db.delete(IssueTable).where(and(
            eq(IssueTable.id, issueId),
            eq(IssueTable.workspace_id, workspaceId),
            eq(IssueTable.project_id, projectId)
        )).returning();

        return issue;
    },

    async getMyIssues(workspaceId: string, userId: string) {
        const issues = await db.execute(sql`
            SELECT
                i.id,
                i.title,
                i.description,
                i.status,
                i.priority,
                i.order,
                i."dueDate",
                i."createdAt",
                i."updatedAt",
                json_build_object (
                    'name', p.name,
                    'id', p.id
                ) AS "project"

            FROM issues i
            JOIN projects p ON i."projectId" = p.id
            WHERE i."assigneeId" = ${userId}
            AND i."workspaceId" = ${workspaceId}
            ORDER BY i."createdAt" ASC
        `);

        return issues.rows;
    },

    async addToActivityLogs(data: ActivityLogs) {
        const keys = Object.keys(data);
        const values = Object.values(data);
        const column_query = keys.map((key) => (
            `"${key}"`
        )).join(',');
        const value_query = keys.map((_, index) => (
            `$${index + 1}`
        )).join(',');

        const activity = await pool.query(`
                INSERT INTO "activity-logs"
                (${column_query})
                VALUES (${value_query})
                RETURNING *
            `, [...values]);

        return activity.rows[0];
    },
};