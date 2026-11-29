import { memo, useCallback, useRef, useState } from "react";
import { useDroppable } from "@dnd-kit/react";
import { Plus } from "lucide-react";
import type { IssueType, KanbanColumnType } from "../../types"
import IssueCard from "./IssueCard";
import { IssueDrawer } from "./IssueDrawer";
import { StatusStation, type Status } from "../../../components/ui/badges";

type ColumnId = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';

type KanbanColumnProps = {
    column: KanbanColumnType,
    issues: IssueType[],
    yourRole: 'ADMIN' | 'MEMBER' | 'VIEWER' | undefined,
    onCreate: (status: ColumnId) => void,
    followUserId: string | null,
};

// One continuous line runs left to right along the column heads; each column is a station on it.
const stationConfig: Record<ColumnId, { status: Status; line: string }> = {
    TODO: { status: 'todo', line: 'bg-status-todo' },
    IN_PROGRESS: { status: 'progress', line: 'bg-status-progress' },
    IN_REVIEW: { status: 'review', line: 'bg-status-review' },
    DONE: { status: 'done', line: 'bg-status-done' },
};

const KanbanColumn = memo(({ column, issues, yourRole, onCreate, followUserId }: KanbanColumnProps) => {
    const [selectedIssue, setSelectedIssue] = useState<IssueType | null>(null);

    // Stable handler shared by all cards (so memoized cards are not re-rendered by new closures).
    const issuesRef = useRef(issues);
    issuesRef.current = issues;
    const handleSelect = useCallback((id: string) => {
        setSelectedIssue(issuesRef.current.find((item) => item.id === id) ?? null);
    }, []);

    const station = stationConfig[column.id as ColumnId];
    const canCreate = yourRole !== 'VIEWER';
    const { ref, isDropTarget } = useDroppable({
        id: column.id
    });

    return (
        <>
            <div
                ref={ref}
                aria-disabled={true}
                className={`w-full min-h-[calc(100vh-260px)] flex flex-col transition-colors ${isDropTarget ? "bg-accent/60" : ""}`}
            >
                {/* Station on the line */}
                <div className="relative h-10 flex items-center">
                    <span className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] ${station.line}`} aria-hidden="true" />
                    <span className="relative ml-2 bg-background px-1 inline-flex">
                        <StatusStation status={station.status} className="size-4" />
                    </span>
                </div>

                <div className="flex items-center gap-2 px-3 pt-2.5 pb-2">
                    <h2 className="text-[13px] font-semibold text-foreground">{column.title}</h2>
                    <span className="text-[12px] font-medium text-muted-foreground tabular-nums">{issues.length}</span>
                    {canCreate && (
                        <button
                            onClick={() => onCreate(column.id as ColumnId)}
                            className="ml-auto size-7 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                            aria-label={`Add issue to ${column.title}`}
                            title={`Add issue to ${column.title}`}
                        >
                            <Plus className="size-4" strokeWidth={1.8} />
                        </button>
                    )}
                </div>

                {/* Issues */}
                <div className={`flex-1 flex flex-col gap-2 px-2 pb-3 ${yourRole === 'VIEWER' ? "pointer-events-none" : ""}`}>
                    {issues.length > 0 ? (
                        issues.map((issue, index) => (
                            <IssueCard
                                key={issue.id}
                                id={issue.id}
                                description={issue.description}
                                priority={issue.priority}
                                status={issue.status}
                                title={issue.title}
                                dueDate={issue.dueDate}
                                assignedTo={issue.assignee}
                                index={index}
                                onSelect={handleSelect}
                                dimmed={followUserId !== null && issue.assignee?.id !== followUserId}
                            />
                        ))
                    ) : (
                        <div className="px-3 py-8 text-[13px] text-muted-foreground">
                            Nothing in {column.title.toLowerCase()}.
                            {canCreate && (
                                <button
                                    onClick={() => onCreate(column.id as ColumnId)}
                                    className="ml-1 font-medium text-foreground underline underline-offset-2 hover:text-primary"
                                >
                                    Add an issue
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {selectedIssue && (
                <IssueDrawer issue={selectedIssue} onClose={() => setSelectedIssue(null)} />
            )}
        </>
    )
});

export default KanbanColumn
