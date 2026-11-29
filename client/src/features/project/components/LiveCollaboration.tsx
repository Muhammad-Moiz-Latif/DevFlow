import { memo, useEffect, useState } from "react";
import { useSocket } from "../../../context/socketContext";
import { useLiveCursors } from "../query/useLiveCursors";
import { LiveCursors } from "./LiveCursors";
import IssueCard from "./IssueCard";
import type { IssueType } from "../../types";

type DragDropType = {
    socketId: string,
    sourceId: string,
    targetId: string | 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE'
};

type PresenceUser = {
    id: string;
    username: string;
    img: string;
    socketId: string;
};

type Props = {
    projectId: string | undefined;
    onlineUsers: PresenceUser[];
    issues: IssueType[];
};

/**
 * Everything driven by high-frequency socket events (remote cursors + remote drag ghosts) lives here,
 * so a cursor update only re-renders this small subtree and never the board, columns or cards.
 */
export const LiveCollaboration = memo(({ projectId, onlineUsers, issues }: Props) => {
    const socket = useSocket();
    const userCoordinates = useLiveCursors(projectId!);
    const [dragDropEvents, setDragDropEvents] = useState<DragDropType[]>([]);

    useEffect(() => {
        if (!socket) return;

        const handleDragDropData = (data: DragDropType[]) => setDragDropEvents(data);
        socket.on('update:drag-drop-event', handleDragDropData);

        return () => {
            socket.off('update:drag-drop-event', handleDragDropData);
        };
    }, [socket]);

    const combinedUsers = userCoordinates
        .filter((coords) => onlineUsers.some((online) => online.socketId === coords.socketId))
        .map((coords) => {
            const presenceData = onlineUsers.find((online) => online.socketId === coords.socketId)!;
            return { ...presenceData, x: coords.x, y: coords.y };
        });

    const dragGhosts = dragDropEvents
        .filter((dragEvent) => dragEvent.socketId !== socket?.id)
        .map((dragEvent) => {
            const user = onlineUsers.find((onlineUser) => onlineUser.socketId === dragEvent.socketId);
            const coordinates = userCoordinates.find((coordinateUser) => coordinateUser.socketId === dragEvent.socketId);
            const issue = issues.find((item) => item.id === dragEvent.sourceId);

            if (!issue || !coordinates) return null;

            return {
                ...dragEvent,
                username: user?.username ?? 'Someone',
                img: user?.img ?? '',
                x: coordinates.x,
                y: coordinates.y,
                issue,
            };
        })
        .filter(Boolean) as Array<DragDropType & {
            username: string;
            img: string;
            x: number;
            y: number;
            issue: IssueType;
        }>;

    return (
        <>
            <LiveCursors combinedUsers={combinedUsers} currentSocketId={socket?.id!} />

            {dragGhosts.map((ghost) => (
                <div
                    key={ghost.socketId}
                    className="pointer-events-none fixed z-[9998]"
                    style={{
                        left: `${ghost.x}px`,
                        top: `${ghost.y}px`,
                        transform: 'translate(-50%, -50%)'
                    }}
                >
                    <div className="mb-2 inline-flex items-center gap-2 border border-primary/40 bg-background px-2.5 py-1 text-[10px] font-mono font-medium text-primary">
                        <span
                            className="size-3 rounded-full bg-cover bg-center ring-1 ring-primary/20"
                            style={{ backgroundImage: `url(${ghost.img})` }}
                        />
                        {ghost.username}
                        <span className="text-primary/50">·</span>
                        <span className="text-[9px] uppercase tracking-wider">Dragging</span>
                    </div>
                    <div className="scale-[0.92] opacity-90 shadow-md ring-1 ring-primary/30">
                        <IssueCard
                            id={ghost.issue.id}
                            title={ghost.issue.title}
                            description={ghost.issue.description}
                            status={ghost.issue.status}
                            priority={ghost.issue.priority}
                            dueDate={ghost.issue.dueDate}
                            assignedTo={ghost.issue.assignee}
                            index={0}
                        />
                    </div>
                </div>
            ))}
        </>
    );
});
