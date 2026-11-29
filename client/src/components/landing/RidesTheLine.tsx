import type { CSSProperties, ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { Avatar, RoleBadge, StatusStation } from "../ui/badges";
import { useThemeStore } from "../../stores/theme-store";
import { Cursor } from "./Cursor";
import { useSeen } from "./useInView";

/**
 * "What rides the line" as a bento: six tiles, each a small working piece of the product in sample data.
 * Every tile carries the colour of a line along its top edge.
 */

function Tile({
    ink,
    title,
    body,
    index,
    className = "",
    wide = false,
    children,
}: {
    ink: string;
    title: string;
    body: string;
    index: number;
    className?: string;
    wide?: boolean;
    children: ReactNode;
}) {
    return (
        <div
            className={`reveal relative flex overflow-hidden rounded-md border border-border bg-card ${wide ? "sm:flex-row flex-col" : "flex-col"} ${className}`}
            style={{ "--i": index } as CSSProperties}
        >
            <span className={`absolute inset-x-0 top-0 h-[3px] ${ink}`} aria-hidden="true" />
            <div className={`p-5 pt-6 ${wide ? "sm:w-[42%] sm:shrink-0" : ""}`}>
                <h3 className="text-[16px] font-semibold tracking-tight">{title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{body}</p>
            </div>
            <div className={`flex-1 min-w-0 flex flex-col justify-end ${wide ? "p-5 sm:pl-0 sm:pt-6" : "px-5 pb-5"}`}>{children}</div>
        </div>
    );
}

const well = "rounded-md bg-muted border border-border";

function PresenceDemo() {
    const cols = ["To Do", "In Progress", "In Review"];
    return (
        <div className={`${well} relative h-full min-h-[150px] overflow-hidden p-2 flex gap-2`}>
            {cols.map((label, i) => (
                <div key={label} className="flex-1 min-w-0 rounded-sm bg-background border border-border p-1.5">
                    <p className="text-[12px] font-semibold text-muted-foreground">{label}</p>
                    <div className="mt-1.5 rounded-sm border border-border bg-card px-2 py-1.5 text-[12px] font-semibold truncate">
                        {["Audit address form", "Payment sheet freezes", "Merge guest cart"][i]}
                    </div>
                    {i === 0 && <div className="mt-1.5 rounded-sm border border-border bg-card px-2 py-1.5 text-[12px] font-semibold truncate">Promo code spaces</div>}
                </div>
            ))}
            <Cursor name="Lena" ink="cobalt" className="left-[14%] top-[44%] animate-drift" style={{ "--dx": "70px", "--dy": "-26px", "--t": "5s" } as CSSProperties} />
            <Cursor name="Dev" ink="scarlet" className="left-[48%] top-[22%] animate-drift" style={{ "--dx": "-54px", "--dy": "48px", "--t": "4.2s" } as CSSProperties} />
            <Cursor name="Amara" ink="green" className="left-[76%] top-[58%] animate-drift" style={{ "--dx": "-40px", "--dy": "-34px", "--t": "6s" } as CSSProperties} />
        </div>
    );
}

function RolesDemo() {
    const rows = [
        { role: "Admin" as const, does: "Manage the workspace" },
        { role: "Member" as const, does: "Work on issues" },
        { role: "Viewer" as const, does: "Follow along" },
    ];
    return (
        <ul className="space-y-2">
            {rows.map((row) => (
                <li key={row.role} className="flex items-center gap-3">
                    <span className="w-[62px] shrink-0"><RoleBadge role={row.role} /></span>
                    <span className="text-[13px] text-foreground">{row.does}</span>
                </li>
            ))}
        </ul>
    );
}

function InboxDemo() {
    const rows = [
        { name: "Dev Patel", text: "assigned you an issue", unread: true },
        { name: "Lena Fischer", text: "mentioned you", unread: true },
    ];
    return (
        <ul className="divide-y divide-border">
            {rows.map((row) => (
                <li key={row.name} className="flex items-center gap-2.5 p-2">
                    <Avatar name={row.name} size={22} />
                    <span className="min-w-0 flex-1 text-[13px] leading-snug text-foreground line-clamp-1">
                        <span className="font-semibold">{row.name}</span> {row.text}
                    </span>
                    {row.unread && <span className="size-2 shrink-0 rounded-full bg-line-scarlet" aria-label="Unread" />}
                </li>
            ))}
        </ul>
    );
}

function HistoryDemo() {
    return (
        <ol className="relative space-y-2.5 pl-6">
            <span className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-border" aria-hidden="true" />
            <li className="relative text-[13px] text-foreground">
                <span className="absolute -left-6 top-0.5 bg-muted"><StatusStation status="progress" className="size-3.5" /></span>
                Moved to In Progress <span className="text-muted-foreground">· 2h ago</span>
            </li>
            <li className="relative text-[13px] text-foreground">
                <span className="absolute -left-6 top-0.5 bg-muted"><StatusStation status="todo" className="size-3.5" /></span>
                Priority raised to High <span className="text-muted-foreground">· 1d ago</span>
            </li>
            <li className="relative text-[13px] text-foreground">
                <span className="absolute -left-6 top-0.5 bg-muted"><StatusStation status="done" className="size-3.5" /></span>
                Assigned to Dev Patel <span className="text-muted-foreground">· 2d ago</span>
            </li>
        </ol>
    );
}

/** The two halves of one story: something happens, you are told, and it stays on record. */
function InboxHistoryDemo() {
    return (
        <div className={`${well} h-full min-h-[150px] flex flex-col justify-between`}>
            <InboxDemo />
            <div className="border-t border-border p-3">
                <HistoryDemo />
            </div>
        </div>
    );
}

function InviteDemo() {
    return (
        <div className={`${well} p-3`}>
            <p className="text-[13px] leading-snug text-foreground">
                Invitation to <span className="font-semibold">Northwind Web</span>
            </p>
            <span className="mt-2.5 inline-flex h-8 items-center rounded-md bg-primary px-3 text-[13px] font-semibold text-primary-foreground">Join workspace</span>
        </div>
    );
}

function ThemeDemo() {
    const mode = useThemeStore((s) => s.mode);
    const toggle = useThemeStore((s) => s.toggle);
    const Icon = mode === "dark" ? Sun : Moon;
    return (
        <div className={`${well} h-full min-h-[150px] p-3 flex flex-col`}>
            <div className="flex-1 grid grid-cols-2 gap-2">
                {["To Do", "Done"].map((label, i) => (
                    <div key={label} className="rounded-sm bg-background border border-border p-1.5">
                        <p className="flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                            <StatusStation status={i === 0 ? "todo" : "done"} className="size-3.5" />
                            {label}
                        </p>
                        <div className="mt-1.5 rounded-sm border border-border bg-card px-2 py-1.5 text-[12px] font-semibold truncate">
                            {i === 0 ? "Audit address form" : "Add Apple Pay"}
                        </div>
                    </div>
                ))}
            </div>
            <button
                onClick={toggle}
                className="mt-2.5 self-start inline-flex h-8 items-center gap-2 rounded-md border border-input bg-card px-3 text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-accent active:scale-[0.97]"
            >
                <Icon className="size-4" strokeWidth={1.8} />
                Switch to {mode === "dark" ? "light" : "dark"}
            </button>
        </div>
    );
}

export function RidesTheLine() {
    const [ref, seen] = useSeen<HTMLDivElement>(0.25);

    return (
        <div ref={ref} data-in={seen} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[minmax(clamp(252px,calc((100svh-17rem)/2),264px),auto)]">
            <Tile index={0} ink="bg-line-cobalt" wide title="Live presence" body="See who is on the board, where their cursor is and which card they are dragging." className="sm:col-span-2 lg:col-span-2">
                <PresenceDemo />
            </Tile>
            <Tile index={1} ink="bg-line-green" title="Roles that match the work" body="Admins manage the workspace, Members work on issues, Viewers follow along.">
                <RolesDemo />
            </Tile>
            <Tile index={2} ink="bg-line-cobalt" title="Invitations by email" body="People join with an account they already have or a new one made on the spot.">
                <InviteDemo />
            </Tile>
            <Tile index={3} ink="bg-line-scarlet" wide title="One inbox, a full history" body="Assignments, comments and mentions arrive in a single list, and every change is logged on the issue it belongs to." className="sm:col-span-2 lg:col-span-2">
                <InboxHistoryDemo />
            </Tile>
            <Tile index={4} ink="bg-line-green" wide title="Light and dark" body="Both themes follow your system setting, and you can switch whenever you like. Try it." className="sm:col-span-2 lg:col-span-2">
                <ThemeDemo />
            </Tile>
        </div>
    );
}
