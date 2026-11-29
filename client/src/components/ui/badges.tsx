export type Priority = "urgent" | "high" | "medium" | "low";
export type Status = "todo" | "progress" | "review" | "done";

/* ------------------------------------------------------------------ */
/* Line inks: a stable ink per person, shared by avatars and cursors   */
/* ------------------------------------------------------------------ */

const INKS = ["scarlet", "cobalt", "amber", "green"] as const;
export type Ink = typeof INKS[number];

export function inkFor(key: string): Ink {
    let hash = 0;
    for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    return INKS[hash % INKS.length];
}

// Full class names so Tailwind can see them statically.
export const inkClasses: Record<Ink, { field: string; tint: string; border: string; text: string }> = {
    scarlet: { field: "bg-line-scarlet", tint: "bg-line-scarlet/20", border: "border-line-scarlet", text: "text-line-scarlet" },
    cobalt: { field: "bg-line-cobalt", tint: "bg-line-cobalt/20", border: "border-line-cobalt", text: "text-line-cobalt" },
    amber: { field: "bg-line-amber", tint: "bg-line-amber/20", border: "border-line-amber", text: "text-line-amber" },
    green: { field: "bg-line-green", tint: "bg-line-green/20", border: "border-line-green", text: "text-line-green" },
};

/**
 * Text colour for a label sitting on an ink field, chosen per theme to clear 4.5:1.
 * Amber and green are light inks: midnight text. Cobalt and scarlet flip with the theme.
 */
export const inkLabel: Record<Ink, string> = {
    scarlet: "text-white dark:text-[#0b1633]",
    cobalt: "text-white dark:text-[#0b1633]",
    amber: "text-[#0b1633]",
    green: "text-[#0b1633]",
};

/* ------------------------------------------------------------------ */
/* Priority: a rising-bars glyph (level is shape, urgent also scarlet)  */
/* ------------------------------------------------------------------ */

const priorityConfig = {
    urgent: { label: "Urgent", level: 4, color: "text-priority-urgent" },
    high: { label: "High", level: 3, color: "text-priority-high" },
    medium: { label: "Medium", level: 2, color: "text-priority-medium" },
    low: { label: "Low", level: 1, color: "text-priority-low" },
};

function PriorityGlyph({ level, className }: { level: number; className: string }) {
    return (
        <svg viewBox="0 0 14 14" className={`size-4 shrink-0 ${className}`} aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
                <rect
                    key={i}
                    x={1 + i * 3.4}
                    y={11 - (i + 1) * 2.6}
                    width="2.4"
                    height={(i + 1) * 2.6 + 1}
                    fill="currentColor"
                    opacity={i < level ? 1 : 0.3}
                />
            ))}
        </svg>
    );
}

export function PriorityBadge({ priority, compact = false }: { priority: Priority; compact?: boolean }) {
    const cfg = priorityConfig[priority];
    if (compact) {
        return (
            <span className="inline-flex items-center justify-center size-5" title={`${cfg.label} priority`}>
                <PriorityGlyph level={cfg.level} className={cfg.color} />
                <span className="sr-only">{cfg.label} priority</span>
            </span>
        );
    }
    return (
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${priority === "urgent" ? cfg.color : "text-foreground"}`}>
            <PriorityGlyph level={cfg.level} className={cfg.color} />
            {cfg.label}
        </span>
    );
}

/* ------------------------------------------------------------------ */
/* Status: a station on the line. Fill pattern carries meaning too.     */
/* ------------------------------------------------------------------ */

const statusConfig = {
    todo: { label: "To Do", color: "text-status-todo" },
    progress: { label: "In Progress", color: "text-status-progress" },
    review: { label: "In Review", color: "text-status-review" },
    done: { label: "Done", color: "text-status-done" },
};

export function StatusStation({ status, className = "size-3.5" }: { status: Status; className?: string }) {
    const cfg = statusConfig[status];
    return (
        <svg viewBox="0 0 14 14" className={`shrink-0 ${cfg.color} ${className}`} aria-hidden="true">
            <circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray={status === "todo" ? "2.2 2.2" : undefined} />
            {status === "progress" && <path d="M7 1.5 A5.5 5.5 0 0 0 7 12.5 Z" fill="currentColor" />}
            {status === "review" && (
                <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="square">
                    <path d="M3.6 8.4 L8.4 3.6" />
                    <path d="M3.4 11 L11 3.4" />
                    <path d="M6 11.4 L11.4 6" />
                </g>
            )}
            {status === "done" && (
                <>
                    <circle cx="7" cy="7" r="5.5" fill="currentColor" />
                    <path d="M4.4 7.2 L6.3 9 L9.7 5.2" fill="none" stroke="var(--background)" strokeWidth="1.5" strokeLinecap="square" />
                </>
            )}
        </svg>
    );
}

export function StatusBadge({ status }: { status: Status }) {
    const cfg = statusConfig[status];
    return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
            <StatusStation status={status} />
            {cfg.label}
        </span>
    );
}

export function RoleBadge({ role }: { role: "Admin" | "Member" | "Viewer" }) {
    const styles = {
        Admin: "bg-line-cobalt/15 text-foreground border-line-cobalt",
        Member: "bg-transparent text-foreground border-input",
        Viewer: "bg-muted text-muted-foreground border-transparent",
    };
    return (
        <span className={`inline-flex px-2 py-0.5 rounded-md border text-[12px] font-semibold ${styles[role]}`}>
            {role}
        </span>
    );
}

export function Avatar({ name, size = 24 }: { name: string; size?: number }) {
    const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
    const ink = inkClasses[inkFor(name)];
    return (
        <div
            className={`rounded-full border ${ink.tint} ${ink.border} flex items-center justify-center text-foreground font-semibold shrink-0`}
            style={{ width: size, height: size, fontSize: Math.max(9, size * 0.4) }}
            title={name}
        >
            {initials}
        </div>
    );
}
