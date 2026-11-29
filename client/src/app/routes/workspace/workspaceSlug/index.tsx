import { ArrowRight, CheckCircle2, Clock3, Loader2 } from "lucide-react";
import { Link, useParams } from "react-router";
import { useMemo } from "react";

import { Avatar, PriorityBadge, StatusStation, type Priority, type Status } from "../../../../components/ui/badges";
import { useMyIssues } from "../../../../features/workspace/query/useMyIssues";
import { useCurrentWorkspace } from "../../../../features/workspace/query/useCurrentWorkspace";
import { useAuthStore } from "../../../../stores/auth-store";
import { useAllActivityLogs } from "../../../../features/workspace/query/useAllActivityLogs";

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

const mapPriority = (priority: string): Priority => {
    const map: Record<string, Priority> = { URGENT: "urgent", HIGH: "high", MEDIUM: "medium", LOW: "low" };
    return map[priority] || "low";
};

const mapStatus = (status: string): Status => {
    const map: Record<string, Status> = { TODO: "todo", IN_PROGRESS: "progress", IN_REVIEW: "review", DONE: "done" };
    return map[status] || "todo";
};

const formatDate = (date: Date | string | null | undefined): string => {
    if (!date) return "—";
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const formatTimeAgo = (date: Date | string): string => {
    const diffMs = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMs / 3600000);
    const days = Math.floor(diffMs / 86400000);

    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return "Yesterday";
    return `${days}d ago`;
};

const STATUS_LABEL: Record<string, string> = {
    TODO: "To Do",
    IN_PROGRESS: "In Progress",
    IN_REVIEW: "In Review",
    DONE: "Done",
};

const getActivityMessage = (log: any): string => {
    const { logType, newValue } = log;
    switch (logType) {
        case "STATUS_CHANGED":
            return `moved an issue to ${STATUS_LABEL[newValue] ?? newValue}`;
        case "PRIORITY_CHANGED":
            return `set an issue's priority to ${String(newValue).toLowerCase()}`;
        case "ASSIGNEE_CHANGED":
            return "reassigned an issue";
        case "COMMENT_ADDED":
            return "commented on an issue";
        case "COMMENT_DELETED":
            return "deleted a comment";
        case "ISSUE_CREATED":
            return "created an issue";
        default:
            return "updated an issue";
    }
};

/* -------------------------------------------------------------------------- */
/* DASHBOARD                                                                  */
/* -------------------------------------------------------------------------- */

// Both lists show the latest five, at one row height, so the two panels always line up.
const ACTIVITY_LIMIT = 5;

const ROW_HEIGHT = 56; // px, shared by both lists

const STAGES: { status: Status; key: string; label: string; line: string }[] = [
    { status: "todo", key: "TODO", label: "To Do", line: "bg-status-todo" },
    { status: "progress", key: "IN_PROGRESS", label: "In Progress", line: "bg-status-progress" },
    { status: "review", key: "IN_REVIEW", label: "In Review", line: "bg-status-review" },
    { status: "done", key: "DONE", label: "Done", line: "bg-status-done" },
];

export function Dashboard() {
    const user = useAuthStore((state) => state.user);
    const { workspaceSlug } = useParams();

    const { data: workspaceData, isPending: isWorkspacePending } = useCurrentWorkspace(workspaceSlug!);
    const { data: allIssues, isPending: isIssuesPending } = useMyIssues(user?._id!, workspaceData?.data?.id!);
    const { data: allActivityLogs, isPending: isActivityPending } = useAllActivityLogs(workspaceData?.data?.id!);

    const metrics = useMemo(() => {
        const issues = allIssues?.data ?? [];
        const byStatus: Record<string, number> = { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 };
        for (const issue of issues) byStatus[issue.status] = (byStatus[issue.status] ?? 0) + 1;
        return {
            total: issues.length,
            urgent: issues.filter((issue) => issue.priority === "URGENT" && issue.status !== "DONE").length,
            byStatus,
        };
    }, [allIssues?.data]);

    if (!user || isWorkspacePending || !workspaceData?.data) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center" role="status">
                <Loader2 className="size-5 animate-spin text-primary" strokeWidth={1.8} />
                <span className="sr-only">Loading workspace</span>
            </div>
        );
    }

    const hour = new Date().getHours();
    const greeting = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
    const workspaceName = workspaceData.data.name || "Workspace";

    const topIssues = allIssues?.data?.slice(0, ACTIVITY_LIMIT) ?? [];
    const totalActivity = allActivityLogs?.data?.length ?? 0;
    const topActivities = allActivityLogs?.data
        ? [...allActivityLogs.data]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, ACTIVITY_LIMIT)
        : [];

    return (
        <div className="max-w-[1200px] mx-auto flex flex-col gap-8">
            {/* Greeting */}
            <header>
                <h1 className="text-2xl md:text-[1.75rem] font-semibold tracking-tight text-foreground">
                    Good {greeting}, {user.username}
                </h1>
                <p className="mt-1 text-[14px] text-muted-foreground">
                    {metrics.total === 0 ? (
                        <>Nothing is assigned to you in {workspaceName} right now.</>
                    ) : (
                        <>
                            <span className="text-foreground font-medium tabular-nums">
                                {metrics.total} {metrics.total === 1 ? "issue is" : "issues are"}
                            </span>{" "}
                            assigned to you in {workspaceName}
                            {metrics.urgent > 0 && (
                                <>
                                    , <span className="text-priority-urgent font-medium tabular-nums">{metrics.urgent} urgent</span>
                                </>
                            )}
                            .
                        </>
                    )}
                </p>
            </header>

            {/* Your work as a route: each stage is a station on the line */}
            <section aria-label="Your work by stage">
                <ol className="grid grid-cols-2 md:grid-cols-4 gap-y-4">
                    {STAGES.map((stage) => (
                        <li key={stage.key} className="min-w-0">
                            <div className="relative h-5 flex items-center">
                                <span className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] ${stage.line}`} aria-hidden="true" />
                                <span className="relative ml-1 bg-background px-1 inline-flex">
                                    <StatusStation status={stage.status} className="size-4" />
                                </span>
                            </div>
                            <div className="mt-2 pl-2">
                                <span className="text-xl font-semibold text-foreground tabular-nums">{metrics.byStatus[stage.key]}</span>
                                <span className="ml-2 text-[13px] text-muted-foreground">{stage.label}</span>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            {/* Work + activity: two equal frames, same row height, footers on one line */}
            <div className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-6 items-stretch">
                <section aria-labelledby="assigned-heading" className="flex flex-col">
                    <h2 id="assigned-heading" className="text-[15px] font-semibold text-foreground mb-3">
                        Assigned to you
                        <span className="ml-2 text-[13px] font-medium text-muted-foreground tabular-nums">{metrics.total}</span>
                    </h2>

                    <div className="flex flex-1 flex-col border border-border rounded-md bg-card">
                        <div className="flex-1 divide-y divide-border" style={{ minHeight: ROW_HEIGHT * ACTIVITY_LIMIT }}>
                            {isIssuesPending ? (
                                <PanelLoader label="Loading your issues" />
                            ) : topIssues.length > 0 ? (
                                topIssues.map((issue) => <IssueRow key={issue.id} issue={issue} />)
                            ) : (
                                <EmptyState icon={CheckCircle2} title="Nothing assigned to you" subtitle="New assignments will show up here." />
                            )}
                        </div>
                        <Link
                            to={`/w/${workspaceSlug}/my-issues`}
                            className="h-11 shrink-0 border-t border-border px-3.5 inline-flex items-center justify-between text-[13px] font-medium text-primary hover:bg-accent/60 transition-colors"
                        >
                            {metrics.total > ACTIVITY_LIMIT ? `View all ${metrics.total} issues` : "Open My Issues"}
                            <ArrowRight className="size-4" strokeWidth={1.8} />
                        </Link>
                    </div>
                </section>

                <section aria-labelledby="activity-heading" className="flex flex-col">
                    <h2 id="activity-heading" className="text-[15px] font-semibold text-foreground mb-3">
                        Recent activity
                    </h2>

                    <div className="flex flex-1 flex-col border border-border rounded-md bg-card">
                        <div className="flex-1 divide-y divide-border" style={{ minHeight: ROW_HEIGHT * ACTIVITY_LIMIT }}>
                            {isActivityPending ? (
                                <PanelLoader label="Loading activity" />
                            ) : topActivities.length > 0 ? (
                                topActivities.map((log, index) => <ActivityRow key={`${log.id}-${index}`} log={log} />)
                            ) : (
                                <EmptyState icon={Clock3} title="No activity yet" subtitle="Changes your team makes will appear here." />
                            )}
                        </div>
                        <p className="h-11 shrink-0 border-t border-border px-3.5 inline-flex items-center text-[13px] text-muted-foreground tabular-nums">
                            {totalActivity > topActivities.length
                                ? `Latest ${topActivities.length} of ${totalActivity} changes`
                                : `${totalActivity} ${totalActivity === 1 ? "change" : "changes"} in total`}
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/* ROWS                                                                       */
/* -------------------------------------------------------------------------- */

function IssueRow({ issue }: { issue: any }) {
    return (
        <div className="flex items-center gap-3 px-3.5 h-14 hover:bg-accent/60 transition-colors">
            <StatusStation status={mapStatus(issue.status)} />
            <span className="flex-1 min-w-0 truncate text-[13px] font-medium text-foreground">{issue.title}</span>
            <PriorityBadge priority={mapPriority(issue.priority)} compact />
            <span className="hidden sm:block w-14 text-right text-[13px] text-muted-foreground tabular-nums">{formatDate(issue.dueDate)}</span>
        </div>
    );
}

function ActivityRow({ log }: { log: any }) {
    return (
        <div className="flex items-center gap-3 px-3.5 h-14">
            <Avatar name={log.actor.username} size={28} />
            <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-snug text-foreground truncate">
                    <span className="font-semibold">{log.actor.username}</span>{" "}
                    <span className="text-muted-foreground">{getActivityMessage(log)}</span>
                </p>
                <p className="text-[12px] text-muted-foreground tabular-nums">{formatTimeAgo(log.createdAt)}</p>
            </div>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/* STATES                                                                     */
/* -------------------------------------------------------------------------- */

function EmptyState({ icon: Icon, title, subtitle }: { icon: React.ElementType; title: string; subtitle: string }) {
    return (
        <div className="flex flex-col items-center justify-center gap-1 py-12 px-4 text-center">
            <Icon className="size-5 text-muted-foreground mb-1" strokeWidth={1.6} />
            <p className="text-[13px] font-semibold text-foreground">{title}</p>
            <p className="text-[13px] text-muted-foreground">{subtitle}</p>
        </div>
    );
}

function PanelLoader({ label }: { label: string }) {
    return (
        <div className="flex items-center justify-center gap-2.5 py-12" role="status">
            <Loader2 className="size-4 animate-spin text-primary" strokeWidth={1.8} />
            <span className="text-[13px] text-muted-foreground">{label}</span>
        </div>
    );
}
