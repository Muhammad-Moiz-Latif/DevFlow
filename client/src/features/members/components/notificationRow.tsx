import { useEffect, useRef, useState } from "react";
import type { NotificationItem } from "../../types";
import { useUpdateNotification } from "../query/useUpdateNotification";
import { useParams } from "react-router";
import { useCurrentWorkspace } from "../../workspace/query/useCurrentWorkspace";
import { Avatar } from "../../../components/ui/badges";

const notificationLabels: Record<NotificationItem["notification-type"], string> = {
    ISSUE_ASSIGNED: "Assigned",
    ISSUE_UNASSIGNED: "Unassigned",
    COMMENT_ON_ISSUE: "Comment",
    MENTIONED: "Mention",
    INVITE_ACCEPTED: "Joined",
    INVITE_ISSUED: "Invited",
    REMOVED: "Removed",
};

const formatWhen = (value: Date | string): string => {
    const date = new Date(value);
    const diffMs = Date.now() - date.getTime();
    const mins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMs / 3600000);
    const days = Math.floor(diffMs / 86400000);

    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export const NotificationRow = ({ data }: { data: NotificationItem }) => {
    const { workspaceSlug } = useParams();
    const { data: workspaceData } = useCurrentWorkspace(workspaceSlug!);
    const workspaceId = workspaceData?.data?.id ?? "";

    const rowElement = useRef<HTMLLIElement | null>(null);
    const [seen, setSeen] = useState(false);
    const { mutate } = useUpdateNotification(workspaceId, data.id);

    // Mark the notification as read once it has been on screen for a moment.
    useEffect(() => {
        const element = rowElement.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setSeen(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.5 }
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (seen && !data.isRead) {
            const timer = setTimeout(() => mutate(), 800);
            return () => clearTimeout(timer);
        }
    }, [seen, data.isRead, mutate]);

    const unread = !data.isRead;

    return (
        <li
            ref={rowElement}
            className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/60 ${unread ? "bg-line-cobalt/[0.06]" : ""}`}
        >
            {/* Unread is a filled dot, read is an empty slot, so rows keep their alignment */}
            <span
                className={`size-2 rounded-full shrink-0 ${unread ? "bg-line-cobalt" : "bg-transparent"}`}
                aria-hidden="true"
            />

            {data.user.img ? (
                <img
                    src={data.user.img}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="size-8 rounded-full object-cover shrink-0 bg-muted"
                />
            ) : (
                <Avatar name={data.user.username} size={32} />
            )}

            <div className="min-w-0 flex-1">
                <p className={`text-[13px] leading-snug text-foreground truncate ${unread ? "font-semibold" : "font-medium"}`}>
                    {data.message}
                    {unread && <span className="sr-only"> (unread)</span>}
                </p>
                <p className="text-[12px] text-muted-foreground truncate">
                    {notificationLabels[data["notification-type"]]} · {data.user.username}
                </p>
            </div>

            <time
                dateTime={new Date(data.createdAt).toISOString()}
                className="text-[12px] text-muted-foreground tabular-nums shrink-0"
            >
                {formatWhen(data.createdAt)}
            </time>
        </li>
    );
};
