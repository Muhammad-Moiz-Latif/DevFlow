import { Bell, Search, User } from "lucide-react";
import { useState } from "react";
import { NotificationDropdown } from "../ui/NotificationDropdown";
import { useParams } from "react-router";
import { useCurrentWorkspace } from "../../features/workspace/query/useCurrentWorkspace";
import { useMyInfiniteNotifications } from "../../features/members/query/useMyInfiniteNotifications";
import { useAuthStore } from "../../stores/auth-store";
import { Logout } from "../../features/auth/api/logout";
import { errorToast, successToast } from "../ui/CustomToasts";
import { useNavigate } from "react-router";
import { LogOut, Menu } from "lucide-react";
import SearchDropdown from "../ui/SearchDropdown";
import { useDebounce } from "../hooks/useDebouce";
import { ThemeToggle } from "../ui/ThemeToggle";

export const Navbar = ({ isRetracted, onOpenMenu }: { isRetracted: boolean, onOpenMenu: () => void }) => {
    const [isDropdownActive, setIsDropDownActive] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const [isUserDropdownActive, setIsUserDropdownActive] = useState(false);
    const { workspaceSlug } = useParams();
    const user = useAuthStore((state) => state.user);
    const clearAuth = useAuthStore((state) => state.clearAuth);
    const navigate = useNavigate();
    const [imageError, setImageError] = useState(false);
    const { data: useCurrentWorkspaceData } = useCurrentWorkspace(workspaceSlug!);
    const { data: MyInfiniteNotifications } = useMyInfiniteNotifications(useCurrentWorkspaceData?.data?.id!);
    const unreadNotifications = MyInfiniteNotifications?.pages.flatMap((data) => data.data?.notifications).filter((notification) => !notification?.isRead) ?? [];
    const debouncedSearchValue = useDebounce(searchValue, 500);

    async function handleLogout() {
        const { success } = await Logout();
        if (success) {
            clearAuth();
            successToast("You have been logged out");
            setTimeout(() => {
                navigate('/login');
            }, 1500);
        } else {
            errorToast("An error occurred");
        }
    };

    function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
        const inputValue = e.target.value;
        setSearchValue(inputValue);
    };

    return (
        <nav className={`fixed top-0 right-0 z-30 h-14 bg-background border-b border-border transition-[left] duration-200 ease-out ${isRetracted ? "md:left-20" : "md:left-56"} left-0`}>
            <div className="h-full px-4 md:px-6 flex items-center justify-between gap-2">
                <button
                    type="button"
                    onClick={onOpenMenu}
                    aria-label="Open navigation"
                    className="md:hidden size-9 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors shrink-0"
                >
                    <Menu className="size-5" strokeWidth={1.8} />
                </button>
                {/* Search Actions */}
                <div className="relative flex-1 max-w-xs">
                    {/* Search Bar */}
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-foreground transition-colors" />
                        <input
                            type="text"
                            value={searchValue}
                            placeholder="Search issues..."
                            onChange={handleSearch}
                            className="w-full h-9 pl-9 pr-12 rounded-md bg-surface border border-input text-[13px] text-foreground focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-colors"
                        />
                        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-muted-foreground px-1.5 py-0.5 rounded border border-border">
                            ⌘K
                        </kbd>
                    </div>

                    {/* Search Dropdown */}
                    <SearchDropdown
                        debouncedValue={debouncedSearchValue}
                        userId={user?._id || ""}
                        workspaceId={useCurrentWorkspaceData?.data?.id || ""}
                    />
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-1 md:ml-6 shrink-0">
                    {/* Notification Button */}
                    <div className="relative">
                        <button
                            onClick={() => setIsDropDownActive((prev) => !prev)}
                            aria-label="Notifications"
                            className="relative size-9 inline-flex items-center justify-center hover:bg-accent transition-colors rounded-md text-muted-foreground hover:text-foreground"
                        >
                            <Bell className="size-5" strokeWidth={1.8} />
                            {unreadNotifications.length > 0 && (
                                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-line-scarlet ring-2 ring-background" />
                            )}
                        </button>
                        {isDropdownActive && (
                            <div className="absolute right-0 top-full mt-2 z-60">
                                <NotificationDropdown setIsDropDownActive={setIsDropDownActive} />
                            </div>
                        )}
                    </div>

                    <ThemeToggle />

                    {/* Divider */}
                    <div className="w-px h-5 bg-border mx-1" />

                    {/* User Avatar with Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setIsUserDropdownActive((prev) => !prev)}
                            aria-label="Account menu"
                            className="p-1 hover:bg-accent transition-colors rounded-md"
                        >
                            <div className="size-7 rounded-full bg-secondary border border-border flex items-center justify-center overflow-hidden">
                                {user?.image && !imageError ? (
                                    <img
                                        src={user.image}
                                        alt={user?.username || "User"}
                                        referrerPolicy="no-referrer"
                                        onError={() => setImageError(true)}
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <User className="size-4 text-foreground/70" strokeWidth={2} />
                                )}
                            </div>
                        </button>

                        {/* User Dropdown */}
                        {isUserDropdownActive && (
                            <div className="absolute right-0 top-full mt-2 z-60 min-w-[220px]">
                                <div className="bg-popover text-popover-foreground border border-border rounded-md shadow-[0_6px_16px_-4px_rgb(0_0_0/0.25)] overflow-hidden">
                                    {/* User Info */}
                                    <div className="px-4 py-3 border-b border-border">
                                        <p className="text-sm font-medium text-foreground truncate">
                                            {user?.username || "User"}
                                        </p>
                                        <p className="text-xs text-muted-foreground truncate">
                                            {user?.email || "user@example.com"}
                                        </p>
                                    </div>

                                    {/* Divider */}
                                    
                                    {/* Logout Button */}
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                    >
                                        <LogOut className="size-4 shrink-0" strokeWidth={1.8} />
                                        <span className="truncate">Sign out</span>
                                                                            </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};