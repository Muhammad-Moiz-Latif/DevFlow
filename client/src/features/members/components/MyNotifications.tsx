import { useParams } from "react-router";
import { useCurrentWorkspace } from "../../workspace/query/useCurrentWorkspace";
import { NotificationRow } from "./notificationRow";
import { Loader2, Inbox, CheckCheck } from "lucide-react";
import { useMyInfiniteNotifications } from "../query/useMyInfiniteNotifications";
import { useEffect, useMemo, useRef, useState } from "react";

export const MyNotifications = () => {
    const { workspaceSlug } = useParams();
    const { data: workspaceData } = useCurrentWorkspace(workspaceSlug!);
    const workspaceId = workspaceData?.data?.id ?? "";

    const {
        data: infiniteNotificationsData,
        fetchNextPage,
        hasNextPage,
        isPending,
        isFetchingNextPage,
    } = useMyInfiniteNotifications(workspaceId);

    const loadRef = useRef<HTMLDivElement | null>(null);
    const [filter, setFilter] = useState<"all" | "unread">("all");

    const notifications = useMemo(
        () => infiniteNotificationsData?.pages.flatMap((page) => page.data?.notifications ?? []) ?? [],
        [infiniteNotificationsData]
    );

    const unreadNotifications = useMemo(
        () => notifications.filter((notification) => !notification.isRead),
        [notifications]
    );

    const visibleNotifications = filter === "unread" ? unreadNotifications : notifications;

    // Infinite scrolling
    useEffect(() => {
        if (!loadRef.current) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
                    fetchNextPage();
                }
            },
            { threshold: 0.2 }
        );

        observer.observe(loadRef.current);
        return () => observer.disconnect();
    }, [fetchNextPage, hasNextPage, isFetchingNextPage, visibleNotifications.length]);

    if (isPending) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center gap-2.5" role="status">
                <Loader2 className="size-4 animate-spin text-primary" strokeWidth={1.8} />
                <span className="text-[13px] text-muted-foreground">Loading notifications</span>
            </div>
        );
    }

    const tabs = [
        { id: "all" as const, label: "All", count: notifications.length },
        { id: "unread" as const, label: "Unread", count: unreadNotifications.length },
    ];

    return (
        <div className="max-w-[900px] mx-auto flex flex-col gap-6">
            <header>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Notifications</h1>
                <p className="mt-1 text-[14px] text-muted-foreground tabular-nums">
                    {unreadNotifications.length > 0
                        ? `${unreadNotifications.length} unread`
                        : "You're all caught up"}
                </p>
            </header>

            <div role="tablist" aria-label="Filter notifications" className="flex items-center gap-1 border-b border-border -mb-3">
                {tabs.map((tab) => {
                    const selected = filter === tab.id;
                    return (
                        <button
                            key={tab.id}
                            role="tab"
                            aria-selected={selected}
                            onClick={() => setFilter(tab.id)}
                            className={`h-9 px-3 -mb-px text-[13px] font-medium border-b-2 transition-colors ${selected
                                ? "border-primary text-foreground"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            {tab.label}
                            <span className="ml-1.5 tabular-nums text-muted-foreground">{tab.count}</span>
                        </button>
                    );
                })}
            </div>

            <div className="border border-border rounded-md bg-card overflow-hidden">
                {visibleNotifications.length > 0 ? (
                    <>
                        <ul className="divide-y divide-border">
                            {visibleNotifications.map((notification) => (
                                <NotificationRow key={notification.id} data={notification} />
                            ))}
                        </ul>

                        {/* Infinite scroll trigger */}
                        <div ref={loadRef} className="flex min-h-14 items-center justify-center border-t border-border text-[13px] text-muted-foreground">
                            {hasNextPage ? (
                                isFetchingNextPage ? (
                                    <span className="inline-flex items-center gap-2">
                                        <Loader2 className="size-3.5 animate-spin text-primary" />
                                        Loading more
                                    </span>
                                ) : (
                                    "Scroll for more"
                                )
                            ) : (
                                "That's everything"
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex min-h-[300px] flex-col items-center justify-center gap-1.5 px-6 text-center">
                        {filter === "unread" ? (
                            <CheckCheck className="size-6 text-muted-foreground" strokeWidth={1.5} />
                        ) : (
                            <Inbox className="size-6 text-muted-foreground" strokeWidth={1.5} />
                        )}
                        <p className="text-[14px] font-semibold text-foreground">
                            {filter === "unread" ? "You're all caught up" : "No notifications yet"}
                        </p>
                        <p className="max-w-xs text-[13px] text-muted-foreground">
                            {filter === "unread"
                                ? "Nothing is waiting for your attention."
                                : "Assignments, comments and mentions will show up here."}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};
