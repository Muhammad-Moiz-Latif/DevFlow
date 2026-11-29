import { useQuery } from "@tanstack/react-query"
import { useAuthStore } from "../../../stores/auth-store"
import { getAllIssuesInCurrentProject } from "../api/get-all-issues";

export const useIssuesInCurrentProject = (workspaceId: string, projectId: string) => {
    const user = useAuthStore((state) => state.user);
    return useQuery({
        queryKey: ['all-issues', user?._id, workspaceId, projectId],
        queryFn: () => getAllIssuesInCurrentProject(workspaceId, projectId),
        enabled: !!workspaceId && !!projectId,
        staleTime: 0, // other users can change this at any time and there is no push event for it
    });
};