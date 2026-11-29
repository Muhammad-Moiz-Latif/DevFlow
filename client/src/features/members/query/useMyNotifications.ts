import { useQuery } from "@tanstack/react-query"
import { useAuthStore } from "../../../stores/auth-store"
import { NotificationsApi } from "../api/NotificationsApi";

export const useMyNotifications = (workspaceId: string) => {
    const user = useAuthStore((state) => state.user);
    return useQuery({
        queryKey: ['notifications', user?._id, workspaceId],
        queryFn: () => NotificationsApi(workspaceId),
        enabled: !!workspaceId,
        staleTime: 0, // other users can change this at any time and there is no push event for it
    });
};