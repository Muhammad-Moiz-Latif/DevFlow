// components/invitation-states/DifferentAccountState.tsx
import { LogOut, ArrowRight } from "lucide-react";
import { AuthShell } from "../../../../components/ui/AuthShell";
import { Avatar } from "../../../../components/ui/badges";

type DifferentAccountStateProps = {
    currentEmail?: string;
    invitedEmail?: string;
    invitedUserExists: boolean;
    onLogout: () => void;
};

export const DifferentAccountState = ({
    currentEmail,
    invitedEmail,
    invitedUserExists,
    onLogout
}: DifferentAccountStateProps) => {
    return (
        <AuthShell title="Wrong account" subtitle="This invitation was sent to a different email address.">
            <div className="flex flex-col gap-5">
                <dl className="rounded-md border border-border bg-muted/40 divide-y divide-border">
                    <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                        <dt className="text-[13px] text-muted-foreground">Signed in as</dt>
                        <dd className="inline-flex items-center gap-2 min-w-0">
                            <Avatar name={currentEmail || "?"} size={22} />
                            <span className="text-[14px] font-medium text-foreground truncate">{currentEmail}</span>
                        </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                        <dt className="text-[13px] text-muted-foreground">Invited email</dt>
                        <dd className="inline-flex items-center gap-2 min-w-0">
                            <Avatar name={invitedEmail || "?"} size={22} />
                            <span className="text-[14px] font-medium text-foreground truncate">{invitedEmail}</span>
                        </dd>
                    </div>
                </dl>

                <p className="text-[14px] leading-relaxed text-muted-foreground">
                    {invitedUserExists
                        ? `Log out and sign in as ${invitedEmail} to accept this invitation.`
                        : `Log out and create an account with ${invitedEmail} to accept this invitation.`}
                </p>

                <button
                    onClick={onLogout}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground h-11 text-[15px] font-semibold hover:brightness-110 transition"
                >
                    <LogOut className="size-4" strokeWidth={2} />
                    Log out and continue
                    <ArrowRight className="size-4" strokeWidth={2} />
                </button>
            </div>
        </AuthShell>
    );
};
