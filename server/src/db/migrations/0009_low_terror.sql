CREATE INDEX "activity_logs_issue_idx" ON "activity-logs" USING btree ("issueId");--> statement-breakpoint
CREATE INDEX "activity_logs_workspace_idx" ON "activity-logs" USING btree ("workspaceId");--> statement-breakpoint
CREATE INDEX "issues_project_workspace_idx" ON "issues" USING btree ("projectId","workspaceId");--> statement-breakpoint
CREATE INDEX "issues_assignee_workspace_idx" ON "issues" USING btree ("assigneeId","workspaceId");--> statement-breakpoint
CREATE INDEX "workspace_members_user_workspace_idx" ON "workspace_members" USING btree ("userId","workspaceId");--> statement-breakpoint
CREATE INDEX "workspace_members_workspace_idx" ON "workspace_members" USING btree ("workspaceId");