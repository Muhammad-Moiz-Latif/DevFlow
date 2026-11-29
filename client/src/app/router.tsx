import { createBrowserRouter, type RouteObject } from "react-router";
import { RouteFallback } from "./route-fallback";

// Every route is code-split: its chunk is only downloaded when the route is visited.
// `lazy` keeps the current page visible until the next chunk is ready (no blank flash).
const page = <T extends Record<string, unknown>>(
    load: () => Promise<T>,
    name: keyof T,
): Pick<RouteObject, 'lazy' | 'HydrateFallback'> => ({
    lazy: async () => ({ Component: (await load())[name] as React.ComponentType }),
    HydrateFallback: RouteFallback,
});

export const router = createBrowserRouter([
    {
        path: '/',
        ...page(() => import("./routes/landing-page"), 'LandingPage'),
    },
    {
        path: '/login',
        ...page(() => import("./routes/login"), 'LoginPage'),
    },
    {
        path: '/signup',
        ...page(() => import("./routes/signup"), 'SignupPage'),
    },
    {
        path: '/verify-email',
        ...page(() => import("./routes/verify-email"), 'VerifyEmailPage'),
    },
    {
        path: '/create-workspace',
        ...page(() => import("./routes/create-workspace-page"), 'CreateWorkspacePage'),
    },
    {
        path: '/accept-invitation',
        ...page(() => import("../features/auth/components/accept-workspace-invitation-modal"), 'AcceptMemberInvitationModal'),
    },
    {
        path: '/w/:workspaceSlug',
        ...page(() => import("../components/layout/dashboard-layout"), 'DashboardLayout'),
        children: [
            {
                index: true,
                ...page(() => import("./routes/workspace/workspaceSlug/index"), 'Dashboard'),
            },
            {
                path: 'projects',
                children: [
                    {
                        index: true,
                        ...page(() => import("./routes/workspace/workspaceSlug/projects"), 'AllProjects'),
                    },
                    {
                        path: ":projectSlug",
                        ...page(() => import("./routes/workspace/workspaceSlug/projects/KanbanBoard"), 'KanbanBoard'),
                    }
                ]
            },
            {
                path: "my-issues",
                ...page(() => import("./routes/workspace/workspaceSlug/myIssues"), 'MyIssuesPage'),
            },
            {
                path: "members",
                ...page(() => import("./routes/workspace/workspaceSlug/members"), 'MembersPage'),
            },
            {
                path: "notifications",
                ...page(() => import("./routes/workspace/workspaceSlug/notifications"), 'NotificationsPage'),
            }
        ]
    },
    {
        path: "*",
        ...page(() => import("@/features/auth/components/not-found"), 'NotFound'),
    }
]);
