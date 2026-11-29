import { useParams } from "react-router"
import { useCurrentWorkspace } from "../../workspace/query/useCurrentWorkspace";
import { useCurrentProject } from "../query/useCurrentProject";
import { useIssuesInCurrentProject } from "../query/useIssuesInCurrentProject";
import type { IssueType, KanbanColumnType, MyIssueType } from "../../types";
import { DragDropProvider, DragOverlay, type DragEndEvent, type DragMoveEvent, type DragStartEvent } from "@dnd-kit/react";
import { isSortable } from '@dnd-kit/react/sortable';
import KanbanColumn from "./KanbanColumn";
import { useUpdateIssue } from "../../issue/queries/useUpdateIssue";
import { useOnlinePresence } from "../query/useOnlinePresense";
import { LiveCollaboration } from "./LiveCollaboration";
import { useSocket } from "../../../context/socketContext";
import { useKanbanRoom } from "../query/useKanbanRoom";
import { useEffect, useMemo, useRef, useState } from "react";
import IssueCard from "./IssueCard";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../../stores/auth-store";
import { Loader2, Plus, X } from "lucide-react";
import CreateIssueModal from "./CreateIssueModal";
import { Avatar } from "../../../components/ui/badges";

type IssueStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
const COLUMN_STATUSES: IssueStatus[] = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];

const columns: KanbanColumnType[] = [
    { id: 'TODO', title: 'To Do' },
    { id: 'IN_PROGRESS', title: 'In Progress' },
    { id: 'IN_REVIEW', title: 'In Review' },
    { id: 'DONE', title: 'Done' }
];

const EMPTY_ISSUES: IssueType[] = [];

export const KanbanComponent = () => {
    const { projectSlug, workspaceSlug } = useParams();
    const socket = useSocket();
    const user = useAuthStore((state) => state.user);
    const [activeIssue, setActiveIssue] = useState<IssueType | null>(null);
    const [createStatus, setCreateStatus] = useState<IssueStatus | null>(null);
    // Follow-the-line: the person whose issues stay lit while everyone else steps back.
    const [followUserId, setFollowUserId] = useState<string | null>(null);
    const { data: workspaceData, isPending: isWorkspacePending } = useCurrentWorkspace(workspaceSlug!);
    const { data: projectData, isPending: isProjectPending } = useCurrentProject(projectSlug!, workspaceData?.data?.id!);
    const { mutate } = useUpdateIssue(workspaceData?.data?.id!, projectData?.data?.id!);
    const { data: issuesData, isPending: areIssuesPending } = useIssuesInCurrentProject(workspaceData?.data?.id!, projectData?.data?.id!);
    useKanbanRoom(projectData?.data?.id!);
    const onlineUsers = useOnlinePresence(projectData?.data?.id!);
    const queryClient = useQueryClient();
    const lastDragMoveEmitAt = useRef(0);
    const workspaceId = workspaceData?.data?.id;
    const projectId = projectData?.data?.id;

    const issues: IssueType[] = issuesData?.data ?? EMPTY_ISSUES;

    const people = useMemo(() => {
        const seen = new Map<string, NonNullable<IssueType['assignee']>>();
        for (const issue of issues) if (issue.assignee && !seen.has(issue.assignee.id)) seen.set(issue.assignee.id, issue.assignee);
        return Array.from(seen.values());
    }, [issues]);

    // Group once per data change so memoized columns/cards don't re-render on unrelated updates.
    const issuesByStatus = useMemo(() => {
        const grouped: Record<string, IssueType[]> = { TODO: [], IN_PROGRESS: [], IN_REVIEW: [], DONE: [] };
        for (const issue of issues) grouped[issue.status]?.push(issue);
        return grouped;
    }, [issues]);

    useEffect(() => {
        if (!socket) return;

        const handleLiveIssueUpdate = (update_issue: MyIssueType) => {
            queryClient.setQueryData(['all-issues', user?._id, workspaceId, projectId], (oldData: { success: boolean, message: string, data: MyIssueType[] } | undefined) => {
                // Nothing cached yet (still loading) -> nothing to patch, the fetch will return fresh data.
                if (!oldData?.data) return oldData;
                return {
                    ...oldData,
                    data: oldData.data.map((issue) => {
                        // The server sends the raw issue row (no joined assignee/creator/logs), so merge into the
                        // cached issue instead of replacing it, otherwise those fields disappear from the card.
                        return issue.id === update_issue.id ? { ...issue, ...update_issue } : issue
                    })
                }
            });
        };

        socket.on("update:issue", handleLiveIssueUpdate);

        return () => {
            socket.off("update:issue", handleLiveIssueUpdate)
        }
    }, [socket, queryClient, user?._id, workspaceId, projectId])

    if (isWorkspacePending || isProjectPending || areIssuesPending) {
        return (
            <div className="flex items-center justify-center h-[70vh]">
                <div className="flex items-center gap-3 border border-border/60 bg-card/80 backdrop-blur-sm px-5 py-3.5 rounded-md shadow-sm">
                    <Loader2 className="size-4 animate-spin text-primary" />
                    <span className="text-[12px] font-mono tracking-wide text-muted-foreground/70">
                        Loading board…
                    </span>
                </div>
            </div>
        );
    };

    const handleDragStart = (event: DragStartEvent) => {
        const { source, target } = event.operation;
        if (!source) return;
        const draggedIssue = issues.find((issue) => issue.id === source.id);
        if (draggedIssue) {
            setActiveIssue(draggedIssue);
        };
        if (!socket) return;
        socket.emit('on-drag-start', { sourceId: source.id, targetId: target?.id });
    };

    const handleDragMove = (event: DragMoveEvent) => {
        const { source, target } = event.operation;
        if (!socket || !source) return;
        const now = Date.now();
        if (now - lastDragMoveEmitAt.current < 75) return;
        lastDragMoveEmitAt.current = now;
        socket.emit('on-drag-move', { sourceId: source.id, targetId: target?.id });
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { source, target } = event.operation;
        if (socket) socket.emit('on-drag-end');
        if (!source || !target || event.canceled || source.id === target.id) return;
        const sourceIssue = issues.find((issue) => issue.id === source.id);
        if (!sourceIssue) return;
        const targetStatus: IssueStatus | undefined = isSortable(target)
            ? (issues.find((issue) => issue.id === target.id)?.status as IssueStatus | undefined)
            : COLUMN_STATUSES.includes(target.id as IssueStatus)
                ? (target.id as IssueStatus)
                : undefined;
        if (!targetStatus) return;
        const sameColumn = sourceIssue.status === targetStatus;
        const columnIssues = issues
            .filter((issue) => issue.status === targetStatus && issue.id !== source.id)
            .sort((a, b) => a.order - b.order);
        let insertIndex: number;
        if (isSortable(target)) {
            insertIndex = target.index;
        } else {
            insertIndex = columnIssues.length;
        }
        insertIndex = Math.max(0, Math.min(insertIndex, columnIssues.length));
        let newOrderValue: number;
        if (columnIssues.length === 0) {
            newOrderValue = 1;
        } else if (insertIndex === 0) {
            newOrderValue = columnIssues[0].order / 2;
        } else if (insertIndex >= columnIssues.length) {
            newOrderValue = columnIssues[columnIssues.length - 1].order + 1;
        } else {
            const previousIssue = columnIssues[insertIndex - 1];
            const nextIssue = columnIssues[insertIndex];
            newOrderValue = (previousIssue.order + nextIssue.order) / 2;
        }
        if (sameColumn && isSortable(target) && isSortable(source) && source.index === target.index) return;
        mutate({
            id: source.id as string,
            status: targetStatus,
            order: newOrderValue,
        });
        setActiveIssue(null);
        if (!socket) return;
        socket.emit('on-drag-end', ({ sourceId: source.id, targetId: target.id }));
    };

    const totalIssues = issues.length;
    const doneCount = issues.filter(i => i.status === "DONE").length;
    const canCreate = workspaceData?.data?.yourRole !== 'VIEWER';

    return (
        <div className="flex flex-col gap-4">
            {/* Header: project, progress, who is here, follow a person's line, primary action */}
            <header className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div className="min-w-0">
                    <h1 className="text-xl font-semibold tracking-tight text-foreground truncate">
                        {projectData?.data?.name || 'Project'}
                    </h1>
                    <p className="text-[13px] text-muted-foreground tabular-nums">
                        {totalIssues} {totalIssues === 1 ? 'issue' : 'issues'}, {doneCount} done
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 ml-auto">
                    {people.length > 0 && (
                        <div className="flex items-center gap-2" role="group" aria-label="Follow a person's issues">
                            <span className="text-[13px] text-muted-foreground">Follow</span>
                            <div className="flex items-center gap-1">
                                {people.map((person) => {
                                    const active = followUserId === person.id;
                                    return (
                                        <button
                                            key={person.id}
                                            onClick={() => setFollowUserId(active ? null : person.id)}
                                            aria-pressed={active}
                                            title={active ? `Stop following ${person.name}` : `Follow ${person.name}`}
                                            className={`rounded-full p-0.5 border transition-colors ${active ? 'border-foreground' : 'border-transparent hover:border-border'}`}
                                        >
                                            <Avatar name={person.name} size={24} />
                                        </button>
                                    );
                                })}
                                {followUserId && (
                                    <button
                                        onClick={() => setFollowUserId(null)}
                                        className="ml-1 inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="size-3.5" strokeWidth={1.8} />
                                        Clear
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {onlineUsers.length > 0 && (
                        <div className="flex items-center gap-2" aria-label={`${onlineUsers.length} online`}>
                            <div className="flex -space-x-1.5">
                                {onlineUsers.slice(0, 4).map((u) => (
                                    <img
                                        key={u.socketId}
                                        src={u.img}
                                        alt={u.username}
                                        title={u.username}
                                        referrerPolicy="no-referrer"
                                        className="size-6 rounded-full ring-2 ring-background object-cover bg-muted"
                                    />
                                ))}
                                {onlineUsers.length > 4 && (
                                    <span className="size-6 rounded-full bg-muted ring-2 ring-background inline-flex items-center justify-center text-[11px] font-medium text-foreground">
                                        +{onlineUsers.length - 4}
                                    </span>
                                )}
                            </div>
                            <span className="text-[13px] text-muted-foreground">{onlineUsers.length} online</span>
                        </div>
                    )}

                    {canCreate && (
                        <button
                            onClick={() => setCreateStatus('TODO')}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-primary text-primary-foreground text-[13px] font-semibold hover:brightness-110 transition"
                        >
                            <Plus className="size-4" strokeWidth={2} />
                            New issue
                        </button>
                    )}
                </div>
            </header>

            {/* Board */}
            <div className="relative">
                <DragDropProvider
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onDragMove={handleDragMove}
                >
                    <div className="grid grid-cols-[repeat(4,minmax(240px,1fr))] gap-px bg-border overflow-x-auto border border-border rounded-md">
                        {columns.map((column) => (
                            <div key={column.id} className="bg-background flex flex-col">
                                <KanbanColumn
                                    column={column}
                                    issues={issuesByStatus[column.id] ?? EMPTY_ISSUES}
                                    yourRole={workspaceData?.data?.yourRole}
                                    onCreate={setCreateStatus}
                                    followUserId={followUserId}
                                />
                            </div>
                        ))}
                    </div>

                    {/* Remote cursors + drag ghosts (isolated: their updates never re-render the board) */}
                    <LiveCollaboration
                        projectId={projectData?.data?.id}
                        onlineUsers={onlineUsers}
                        issues={issues}
                    />

                    {/* Local drag overlay */}
                    <DragOverlay>
                        {activeIssue ? (
                            <div className="cursor-grabbing shadow-[0_10px_24px_-6px_rgb(0_0_0/0.35)] ring-1 ring-line-cobalt rounded-md">
                                <IssueCard
                                    id={activeIssue.id}
                                    title={activeIssue.title}
                                    description={activeIssue.description}
                                    status={activeIssue.status}
                                    priority={activeIssue.priority}
                                    dueDate={activeIssue.dueDate}
                                    assignedTo={activeIssue.assignee}
                                    index={0}
                                />
                            </div>
                        ) : null}
                    </DragOverlay>
                </DragDropProvider>
            </div>

            {createStatus && (
                <CreateIssueModal
                    workspaceId={workspaceData?.data?.id!}
                    projectId={projectData?.data?.id!}
                    status={createStatus}
                    setIsCreateModalOpen={(open) => {
                        const isOpen = typeof open === 'function' ? open(true) : open;
                        if (!isOpen) setCreateStatus(null);
                    }}
                />
            )}
        </div>
    )
}
