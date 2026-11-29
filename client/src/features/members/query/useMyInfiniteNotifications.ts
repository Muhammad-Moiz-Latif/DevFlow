import { useInfiniteQuery } from "@tanstack/react-query"
import { useAuthStore } from "../../../stores/auth-store"
import { InfiniteNotificationsApi } from "../api/InfiniteNotificationApi";
import type { getMyNotificationsResponseType } from "../../types";

export const useMyInfiniteNotifications = (workspaceId: string) => {
    const user = useAuthStore((state) => state.user);
    return useInfiniteQuery({
        queryKey: ['infinitenotifications', user?._id, workspaceId],
        queryFn: ({ pageParam }) => InfiniteNotificationsApi(workspaceId, pageParam),
        enabled: !!workspaceId,
        staleTime: 0, // other users can change this at any time and there is no push event for it
        initialPageParam: undefined,
        getNextPageParam: (lastPage: getMyNotificationsResponseType) => {
            return lastPage.data?.nextCursor ?? undefined
        }
    });
};
