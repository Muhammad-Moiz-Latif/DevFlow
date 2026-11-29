// components/invitation-states/NoAccountState.tsx
import { UserPlus, ArrowRight } from "lucide-react";
import { AuthShell } from "../../../../components/ui/AuthShell";
import { Avatar } from "../../../../components/ui/badges";

type NoAccountStateProps = {
    workspaceName?: string;
    invitedEmail?: string;
    onRedirect: () => void;
};

export const NoAccountState = ({ workspaceName, invitedEmail, onRedirect }: NoAccountStateProps) => {
    return (
        <AuthShell
            title="Create an account"
            subtitle={workspaceName ? `You've been invited to join ${workspaceName}.` : "You've received a workspace invitation."}
        >
            <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-muted/40 px-3.5 py-3">
                    <span className="text-[13px] text-muted-foreground">Invited email</span>
                    <span className="inline-flex items-center gap-2 min-w-0">
                        <Avatar name={invitedEmail || "?"} size={22} />
                        <span className="text-[14px] font-medium text-foreground truncate">{invitedEmail}</span>
                    </span>
                </div>

                <p className="text-[14px] leading-relaxed text-muted-foreground">
                    Create an account with <strong className="text-foreground">{invitedEmail}</strong> to accept this invitation and join the workspace.
                </p>

                <button
                    onClick={onRedirect}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground h-11 text-[15px] font-semibold hover:brightness-110 transition"
                >
                    <UserPlus className="size-4" strokeWidth={2} />
                    Create account
                    <ArrowRight className="size-4" strokeWidth={2} />
                </button>
                <p className="text-[13px] text-muted-foreground text-center">You'll be taken to the sign-up page.</p>
            </div>
        </AuthShell>
    );
};
