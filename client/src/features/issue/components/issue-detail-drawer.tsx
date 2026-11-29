// issue-detail-drawer.tsx
import { X, Calendar, Tag, Layers } from "lucide-react";
import { useAuthStore } from "../../../stores/auth-store";
import { Avatar, PriorityBadge, StatusBadge, type Status } from "../../../components/ui/badges";
import { toBadgePriority } from "../../../components/ui/pickers";

interface IssueDetailDrawerProps {
    issue: {
        id: string;
        title: string;
        description?: string;
        priority: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
        status: 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
        project?: {
            id: string;
            name: string;
        };
        createdAt?: Date | string;
        updatedAt?: Date | string;
        dueDate?: Date | string | null;
        order?: number;
        labels?: string[];
        key?: string;
    } | null;
    onClose: () => void;
    isOpen: boolean;
}

const STATUS_TO_BADGE: Record<string, Status> = {
    TODO: "todo",
    IN_PROGRESS: "progress",
    IN_REVIEW: "review",
    DONE: "done",
};

const formatDate = (value?: Date | string | null) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatDateTime = (value?: Date | string | null) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return `${day} at ${time}`;
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="grid grid-cols-[96px_1fr] items-center gap-3 min-h-8">
            <dt className="text-[13px] text-muted-foreground">{label}</dt>
            <dd className="text-[13px] text-foreground min-w-0">{children}</dd>
        </div>
    );
}

export function IssueDetailDrawer({ issue, onClose, isOpen }: IssueDetailDrawerProps) {
    const user = useAuthStore((state) => state.user);

    if (!issue) return null;

    const created = formatDateTime(issue.createdAt);
    // Only show "Updated" when it actually differs from creation (compare the instants, not the objects).
    const updated =
        issue.updatedAt && issue.createdAt && new Date(issue.updatedAt).getTime() !== new Date(issue.createdAt).getTime()
            ? formatDateTime(issue.updatedAt)
            : null;

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-50 transition-opacity duration-300"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            <aside
                role="dialog"
                aria-label="Issue details"
                aria-hidden={!isOpen}
                className={`
                    fixed right-0 top-0 h-full w-full sm:w-[480px] md:w-[560px] max-w-full
                    bg-card border-l border-border shadow-2xl z-50 flex flex-col
                    transition-transform duration-300 ease-out
                    ${isOpen ? 'translate-x-0' : 'translate-x-full'}
                `}
            >
                {/* Header */}
                <div className="flex items-center gap-3 border-b border-border px-5 h-14 shrink-0">
                    <span className="text-[13px] font-semibold text-foreground">Issue</span>
                    <StatusBadge status={STATUS_TO_BADGE[issue.status]} />
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="ml-auto size-8 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    >
                        <X className="size-4" strokeWidth={1.8} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-5 flex flex-col gap-6">
                    <h2 className="text-[1.15rem] font-semibold leading-snug text-foreground">
                        {issue.title}
                    </h2>

                    {/* Properties */}
                    <dl className="flex flex-col border-t border-border pt-3">
                        <Row label="Status">
                            <StatusBadge status={STATUS_TO_BADGE[issue.status]} />
                        </Row>
                        <Row label="Priority">
                            <PriorityBadge priority={toBadgePriority(issue.priority)} />
                        </Row>
                        <Row label="Assignee">
                            <span className="inline-flex items-center gap-2 min-w-0">
                                <Avatar name={user?.username || "You"} size={20} />
                                <span className="truncate">{user?.username || "You"}</span>
                            </span>
                        </Row>
                        <Row label="Project">
                            <span className="inline-flex items-center gap-2 min-w-0">
                                <Layers className="size-4 text-muted-foreground shrink-0" strokeWidth={1.6} />
                                <span className="truncate">{issue.project?.name || 'Uncategorized'}</span>
                            </span>
                        </Row>
                        {issue.dueDate && (
                            <Row label="Due date">
                                <span className="inline-flex items-center gap-2 tabular-nums">
                                    <Calendar className="size-4 text-muted-foreground" strokeWidth={1.6} />
                                    {formatDate(issue.dueDate)}
                                </span>
                            </Row>
                        )}
                    </dl>

                    {/* Description */}
                    {issue.description && (
                        <section className="flex flex-col gap-2">
                            <h3 className="text-[13px] font-semibold text-foreground">Description</h3>
                            <p className="text-[13px] leading-relaxed text-muted-foreground whitespace-pre-wrap break-words">
                                {issue.description}
                            </p>
                        </section>
                    )}

                    {/* Labels */}
                    {issue.labels && issue.labels.length > 0 && (
                        <section className="flex flex-col gap-2">
                            <h3 className="text-[13px] font-semibold text-foreground inline-flex items-center gap-2">
                                <Tag className="size-3.5" strokeWidth={1.6} />
                                Labels
                            </h3>
                            <div className="flex items-center gap-1.5 flex-wrap">
                                {issue.labels.map((label: string) => (
                                    <span key={label} className="text-[12px] px-2 py-0.5 rounded-md border border-border text-foreground">
                                        {label}
                                    </span>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* History: one fact per row so nothing competes for the same line */}
                    <dl className="mt-auto flex flex-col gap-1.5 border-t border-border pt-4 text-[12px]">
                        {created && (
                            <div className="grid grid-cols-[96px_1fr] gap-3">
                                <dt className="text-muted-foreground">Created</dt>
                                <dd className="text-foreground tabular-nums">{created}</dd>
                            </div>
                        )}
                        {updated && (
                            <div className="grid grid-cols-[96px_1fr] gap-3">
                                <dt className="text-muted-foreground">Updated</dt>
                                <dd className="text-foreground tabular-nums">{updated}</dd>
                            </div>
                        )}
                        <div className="grid grid-cols-[96px_1fr] gap-3">
                            <dt className="text-muted-foreground">Issue ID</dt>
                            <dd className="text-muted-foreground tabular-nums break-all">{issue.key || issue.id}</dd>
                        </div>
                    </dl>
                </div>
            </aside>
        </>
    );
}
