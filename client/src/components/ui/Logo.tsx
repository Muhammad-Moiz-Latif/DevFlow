/**
 * The DevFlow mark: two stations on their own lines, merging into one destination.
 * Drawn in currentColor plus the primary ink, so it follows the theme and sits on the midnight sidebar unchanged.
 */
export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
    return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
            <circle cx="7" cy="8" r="3.25" stroke="currentColor" strokeWidth="2.5" />
            <circle cx="7" cy="24" r="3.25" stroke="currentColor" strokeWidth="2.5" />
            <path d="M10.5 8H19a6 6 0 0 1 6 6v5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10.5 24H20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <circle cx="25" cy="24" r="4.5" className="fill-primary" />
        </svg>
    );
}

export function Logo({ size = 28, compact = false, className = "" }: { size?: number; compact?: boolean; className?: string }) {
    return (
        <span className={`inline-flex items-center gap-2.5 ${className}`}>
            <LogoMark size={size} />
            <span className={`leading-none tracking-[-0.04em] ${compact ? "text-[14px]" : "text-[18px]"}`}>
                <span className="font-medium">Dev</span>
                <span className="font-bold">Flow</span>
            </span>
        </span>
    );
}
