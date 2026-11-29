import { Loader2 } from "lucide-react";

/** Full-screen busy state shown while a sign-in or workspace creation is in flight. */
export const GeneralLoader = ({ label }: { label: string }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80" role="status" aria-live="polite">
            <div className="flex items-center gap-3 rounded-md border border-border bg-card px-5 py-4 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.3)]">
                <Loader2 className="size-5 animate-spin text-primary" strokeWidth={1.8} />
                <span className="text-[15px] font-medium text-foreground">{label}</span>
            </div>
        </div>
    );
};
