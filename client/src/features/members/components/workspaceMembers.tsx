import { useParams } from "react-router";
import { useCurrentWorkspace } from "../../workspace/query/useCurrentWorkspace";
import { useWorkspaceMembers } from "../query/useWorkspaceMembers";
import { MemberDetailRow } from "./memberRow";
import { Plus, Loader2, Users } from "lucide-react";
import { useState } from "react";
import { InviteMemberModal } from "./inviteMemberModal";

type MemberFilter = "all" | "active" | "pending";

export const WorkspaceMembers = () => {
    const { workspaceSlug } = useParams();
    const { data: currentWorkspaceData } = useCurrentWorkspace(workspaceSlug!);
    const { data: MembersData, isPending } = useWorkspaceMembers(currentWorkspaceData?.data?.id!);
    const [isInviteModalVisible, setInviteModalVisibility] = useState(false);
    const [filter, setFilter] = useState<MemberFilter>("all");

    if (isPending) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center gap-2.5" role="status">
                <Loader2 className="size-4 animate-spin text-primary" strokeWidth={1.8} />
                <span className="text-[13px] text-muted-foreground">Loading members</span>
            </div>
        );
    }

    const members = MembersData?.data ?? [];
    const activeMembers = members.filter((member) => member.status === "SUCCESS").length;
    const pendingMembers = members.filter((member) => member.status === "PENDING").length;
    const totalMembers = members.length;
    const isAdmin = currentWorkspaceData?.data?.yourRole === "ADMIN";

    const filteredMembers = members.filter((member) => {
        if (filter === "active") return member.status === "SUCCESS";
        if (filter === "pending") return member.status === "PENDING";
        return true;
    });

    const tabs: { id: MemberFilter; label: string; count: number }[] = [
        { id: "all", label: "All", count: totalMembers },
        { id: "active", label: "Active", count: activeMembers },
        { id: "pending", label: "Pending", count: pendingMembers },
    ];

    return (
        <div className="max-w-[1100px] mx-auto flex flex-col gap-6">
            {isInviteModalVisible && (
                <InviteMemberModal
                    setInviteModalVisibility={setInviteModalVisibility}
                    workspaceId={currentWorkspaceData?.data?.id ?? ""}
                />
            )}

            <header className="flex items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">Members</h1>
                    <p className="mt-1 text-[14px] text-muted-foreground tabular-nums">
                        {activeMembers} active{pendingMembers > 0 && <>, {pendingMembers} pending</>}
                    </p>
                </div>

                {isAdmin && (
                    <button
                        type="button"
                        onClick={() => setInviteModalVisibility((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-primary text-primary-foreground text-[13px] font-semibold hover:brightness-110 transition shrink-0"
                    >
                        <Plus className="size-4" strokeWidth={2} />
                        Invite member
                    </button>
                )}
            </header>

            {/* Filter */}
            <div role="tablist" aria-label="Filter members" className="flex items-center gap-1 border-b border-border">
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

            {/* Members table */}
            <div className="border border-border rounded-md bg-card overflow-hidden">
                <div className="h-9 border-b border-border bg-muted/50 grid grid-cols-[minmax(0,1fr)_120px_140px_44px] items-center px-4 gap-3">
                    <span className="text-[13px] font-medium text-muted-foreground">Name</span>
                    <span className="text-[13px] font-medium text-muted-foreground text-center">Role</span>
                    <span className="text-[13px] font-medium text-muted-foreground text-center">Joined</span>
                    <span />
                </div>

                {filteredMembers.length > 0 ? (
                    <div className="divide-y divide-border">
                        {filteredMembers.map((member) => (
                            <MemberDetailRow key={member.id} data={member} />
                        ))}
                    </div>
                ) : totalMembers === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-1.5 text-center px-4">
                        <Users className="size-6 text-muted-foreground" strokeWidth={1.5} />
                        <p className="text-[14px] font-semibold text-foreground">No members yet</p>
                        <p className="text-[13px] text-muted-foreground">Invite your team to start working together.</p>
                        {isAdmin && (
                            <button
                                onClick={() => setInviteModalVisibility(true)}
                                className="mt-4 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-primary text-primary-foreground text-[13px] font-semibold hover:brightness-110 transition"
                            >
                                <Plus className="size-4" strokeWidth={2} />
                                Invite member
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-14 gap-1.5">
                        <p className="text-[13px] text-muted-foreground">No {filter} members.</p>
                        <button
                            onClick={() => setFilter("all")}
                            className="text-[13px] font-medium text-primary hover:underline underline-offset-2"
                        >
                            Show all members
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
