// components/invitation-states/SignInRequiredState.tsx
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { AuthShell } from "../../../../components/ui/AuthShell";

type SignInRequiredStateProps = {
    workspaceName?: string;
    onRedirect: () => void;
};

export const SignInRequiredState = ({ workspaceName, onRedirect }: SignInRequiredStateProps) => {
    useEffect(() => {
        const timer = setTimeout(onRedirect, 1500);
        return () => clearTimeout(timer);
    }, [onRedirect]);

    return (
        <AuthShell
            title="Sign in to accept"
            subtitle={workspaceName ? `You already have an account. Sign in to join ${workspaceName}.` : "You already have an account. Sign in to continue."}
        >
            <div className="flex items-center gap-3 rounded-md border border-border bg-muted/40 px-3.5 py-3.5" role="status">
                <Loader2 className="size-4 animate-spin text-primary shrink-0" strokeWidth={1.8} />
                <span className="text-[14px] text-foreground">Taking you to the log-in page</span>
            </div>
        </AuthShell>
    );
};
