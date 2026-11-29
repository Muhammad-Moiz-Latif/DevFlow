import { Loader2 } from "lucide-react";

// Shown while the very first route chunk is being downloaded.
export const RouteFallback = () => (
    <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="size-5 animate-spin text-primary" aria-label="Loading" />
    </div>
);
