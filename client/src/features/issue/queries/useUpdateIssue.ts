import { useMutation, useQueryClient } from "@tanstack/react-query"
import { updateIssue } from "../apis/updateIssue";
import { useAuthStore } from "../../../stores/auth-store";
import type { MyIssueType } from "../../types";

const REFETCH_DELAY_MS = 1500;
const pendingRefetch = new Map<string, ReturnType<typeof setTimeout>>();

export const useUpdateIssue =(workspaceId: string, projectId: string) => {
    const queryClient = useQueryClient();
    const user = useAuthStore((state) => state.user);

    return useMutation({

        mutationFn: (data: Partial<MyIssueType>) => updateIssue({ workspaceId, projectId, issueData: data }),

        onMutate: async (data) => {
            // Step 1: Cancel any ongoing queries for this data
            await queryClient.cancelQueries({ queryKey: ['all-issues', user?._id, workspaceId, projectId] });
            // Step 2: Snapshot the old data
            const previousIteration = queryClient.getQueryData(['all-issues', user?._id, workspaceId, projectId]);
            // Step 3: Optimistically update the cache
            queryClient.setQueryData(['all-issues', user?._id, workspaceId, projectId], (oldData: { success: boolean, message: string, data: MyIssueType[] }) => {
                if (!oldData) return oldData;
                return {
                    ...oldData,
                    data: oldData.data.map((issue) => {
                        return issue.id === data.id ? { ...issue, ...data } : issue
                    })
                }
            });

            // Step 4: Return context for onError
            return { previousIteration };

        },

        onError: (_err, _vars, context) => {
            // Rollback using the backup
            if (context?.previousIteration) {
                queryClient.setQueryData(['all-issues', user?._id, workspaceId, projectId], context.previousIteration);
            }
        },

        onSettled: (_data, _error, variables) => {
            // An assignee change needs the joined `assignee` object, which only the server response has: refresh now.
            if ('assignee_id' in variables) {
                queryClient.invalidateQueries({ queryKey: ['all-issues', user?._id, workspaceId, projectId] });
                return;
            }

            // The optimistic update and the socket event already put the board in the right state, so there is
            // no need to refetch the whole board (with every issue's logs) after every single drop. Refetch once,
            // shortly after the last change: this coalesces rapid drags into one request and gives the server's
            // background jobs (activity log, assignee) time to finish so the refetched data includes them.
            const key = ['all-issues', user?._id, workspaceId, projectId];
            const timerKey = key.join('|');
            clearTimeout(pendingRefetch.get(timerKey));
            pendingRefetch.set(timerKey, setTimeout(() => {
                pendingRefetch.delete(timerKey);
                queryClient.invalidateQueries({ queryKey: key });
            }, REFETCH_DELAY_MS));
        }
    })
}