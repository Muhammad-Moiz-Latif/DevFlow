import { useMemo, type Dispatch, type SetStateAction } from "react";
import { Logout } from "../../features/auth/api/logout";
import { errorToast, successToast } from "../ui/CustomToasts";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useAuthStore } from "../../stores/auth-store";
import logo from '../../assets/logo.webp';
import { useUserWorkspaces } from "../../features/workspace/query/useAllUserWorkspaces";
import { ChevronLeft, LayoutDashboard, ListTodo, FolderKanban, Users, Bell, LogOut, ChevronRight, Plus } from "lucide-react";
import { useCurrentWorkspace } from "../../features/workspace/query/useCurrentWorkspace";
import { useMyInfiniteNotifications } from "../../features/members/query/useMyInfiniteNotifications";
import { WorkspaceDropDown } from "../ui/WorkspaceDropdown";

export const Sidebar = ({ isRetracted, setIsRetracted }: { isRetracted: boolean, setIsRetracted: Dispatch<SetStateAction<boolean>> }) => {
    const clearAuth = useAuthStore((state) => state.clearAuth);
    const { workspaceSlug } = useParams();
    const location = useLocation();
    const { data } = useUserWorkspaces();
    const { data: currentWorkspaceData } = useCurrentWorkspace(workspaceSlug!);
    const { data: MyInfiniteNotifications } = useMyInfiniteNotifications(currentWorkspaceData?.data?.id!);
    const unreadNotifications = MyInfiniteNotifications?.pages.flatMap((data) => data.data?.notifications).filter((notification) => !notification?.isRead) ?? [];
    const navigate = useNavigate();

    const firstWorkspace = useMemo(() => data?.data![0], [data]);

    async function handleLogout() {
        successToast("You have been logged out");
        const { success } = await Logout();
        if (success) {
            clearAuth();
            setTimeout(() => {
                navigate('/login');
            }, 1500);
        } else {
            errorToast("An error occurred");
        }
    };

    const navItems = [
        { icon: LayoutDashboard, label: "Dashboard", id: `/w/${firstWorkspace?.workspace.slug}`, match: (path: string) => path === `/w/${workspaceSlug}` || path === `/w/${workspaceSlug}/` },
        { icon: ListTodo, label: "My Issues", id: "my-issues", match: (path: string) => path.startsWith(`/w/${workspaceSlug}/my-issues`) },
        { icon: FolderKanban, label: "Projects", id: "projects", match: (path: string) => path.startsWith(`/w/${workspaceSlug}/projects`) },
        { icon: Users, label: "Members", id: "members", match: (path: string) => path.startsWith(`/w/${workspaceSlug}/members`) },
        { icon: Bell, label: "Notifications", id: "notifications", match: (path: string) => path.startsWith(`/w/${workspaceSlug}/notifications`) },
    ];

    // The rail is always midnight enamel: the `dark` class scopes the dark tokens to this subtree in both themes.
    return (
        <aside className={`dark h-screen bg-sidebar text-sidebar-foreground border-r border-sidebar-border fixed z-40 flex flex-col transition-[width] ease-out duration-200 ${isRetracted ? "w-20" : "w-56"} overflow-y-auto`}>
            {/* Brand */}
            <div className="h-14 px-4 border-b border-sidebar-border flex items-center justify-between gap-2 shrink-0">
                {!isRetracted && (
                    <Link to={`/w/${workspaceSlug}`} className="flex items-center gap-2.5 min-w-0">
                        <img src={logo} alt="" className="size-7 object-contain" />
                        <span className="text-[15px] font-semibold tracking-tight">DevFlow</span>
                    </Link>
                )}
                <button
                    onClick={() => setIsRetracted((prev) => !prev)}
                    className={`size-8 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors shrink-0 ${isRetracted ? "mx-auto" : ""}`}
                    aria-label={isRetracted ? "Expand sidebar" : "Collapse sidebar"}
                    title={isRetracted ? "Expand sidebar" : "Collapse sidebar"}
                >
                    {isRetracted ? <ChevronRight className="size-4" strokeWidth={1.8} /> : <ChevronLeft className="size-4" strokeWidth={1.8} />}
                </button>
            </div>

            {/* Workspace */}
            <div className="p-3 border-b border-sidebar-border">
                <WorkspaceDropDown />
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-3 space-y-0.5" aria-label="Workspace">
                {navItems.map(({ icon: Icon, label, id, match }) => {
                    const isActive = match(location.pathname);
                    const hasUnread = id === 'notifications' && unreadNotifications.length > 0;

                    return (
                        <button
                            key={id}
                            onClick={() => navigate(id)}
                            aria-current={isActive ? "page" : undefined}
                            className={`w-full flex items-center gap-3 px-3 h-9 rounded-md text-[13px] transition-colors relative ${isRetracted ? "justify-center" : ""} ${isActive
                                ? "bg-sidebar-accent text-foreground font-semibold"
                                : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60 font-medium"
                                }`}
                            title={isRetracted ? label : undefined}
                        >
                            <Icon className={`size-4 shrink-0 ${isActive ? "text-line-cobalt" : ""}`} strokeWidth={1.8} />
                            {!isRetracted && <span className="truncate">{label}</span>}

                            {hasUnread && (
                                isRetracted ? (
                                    <span className="absolute top-1.5 right-3 size-2 rounded-full bg-line-scarlet" />
                                ) : (
                                    <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-line-scarlet text-[11px] font-semibold text-white inline-flex items-center justify-center">
                                        {unreadNotifications.length > 9 ? '9+' : unreadNotifications.length}
                                    </span>
                                )
                            )}
                        </button>
                    );
                })}

                <button
                    className={`w-full mt-2 flex items-center gap-3 px-3 h-9 rounded-md text-[13px] font-medium transition-colors border border-dashed border-sidebar-border text-muted-foreground hover:text-foreground hover:border-muted-foreground/60 ${isRetracted ? "justify-center" : ""}`}
                    onClick={() => navigate('/create-workspace')}
                    title={isRetracted ? "New workspace" : undefined}
                >
                    <Plus className="size-4 shrink-0" strokeWidth={1.8} />
                    {!isRetracted && <span className="truncate">New workspace</span>}
                </button>
            </nav>

            {/* Footer */}
            <div className="p-3 border-t border-sidebar-border">
                <button
                    onClick={handleLogout}
                    className={`w-full flex items-center gap-3 px-3 h-9 rounded-md text-[13px] font-medium transition-colors ${isRetracted ? "justify-center" : ""} text-muted-foreground hover:text-destructive hover:bg-destructive/10`}
                    title={isRetracted ? "Sign out" : undefined}
                >
                    <LogOut className="size-4 shrink-0" strokeWidth={1.8} />
                    {!isRetracted && <span className="truncate">Sign out</span>}
                </button>
            </div>
        </aside>
    );
};
