import { useState, type CSSProperties, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { Avatar, StatusStation } from "../ui/badges";
import { useThemeStore } from "../../stores/theme-store";
import { Cursor } from "./Cursor";
import { useSeen } from "./useInView";

/**
 * "What rides the line" as a bento: four wide tiles holding six features, each a small working piece of
 * the product in sample data. Every tile carries the colour of a line along its top edge, and reacts to hover.
 */

function Tile({
    ink,
    title,
    body,
    index,
    children,
}: {
    ink: string;
    title: string;
    body: string;
    index: number;
    children: ReactNode;
}) {
    return (
        <div
            className="reveal group relative flex flex-col sm:flex-row overflow-hidden rounded-md border border-border bg-card transition-colors duration-150 hover:border-foreground/30"
            style={{ "--i": index } as CSSProperties}
        >
            <span className={`absolute inset-x-0 top-0 h-[3px] transition-[height] duration-150 ease-out group-hover:h-[5px] ${ink}`} aria-hidden="true" />
            <div className="p-5 pt-6 sm:w-[42%] sm:shrink-0">
                <h3 className="text-[16px] font-semibold tracking-tight">{title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{body}</p>
            </div>
            <div className="flex-1 min-w-0 flex flex-col justify-end p-5 sm:pl-0 sm:pt-6">{children}</div>
        </div>
    );
}

const well = "rounded-md bg-muted border border-border";
const miniCard = "rounded-sm border border-border bg-card px-2 py-1.5 text-[12px] font-semibold truncate";

function PresenceDemo() {
    const cols = ["To Do", "In Progress", "In Review"];
    return (
        <div className={`${well} relative h-full min-h-[150px] overflow-hidden p-2 flex gap-2`}>
            {cols.map((label, i) => (
                <div key={label} className="flex-1 min-w-0 rounded-sm bg-background border border-border p-1.5">
                    <p className="text-[12px] font-semibold text-muted-foreground">{label}</p>
                    <div className={`mt-1.5 ${miniCard}`}>{["Audit address form", "Payment sheet freezes", "Merge guest cart"][i]}</div>
                    {/* Hover the tile and Lena picks this card up */}
                    {i === 0 && (
                        <div className={`mt-1.5 ${miniCard} transition-[transform,border-color] duration-150 ease-out group-hover:-translate-y-0.5 group-hover:border-line-cobalt`}>
                            Promo code spaces
                        </div>
                    )}
                </div>
            ))}
            <Cursor name="Lena" ink="cobalt" className="left-[14%] top-[44%] animate-drift" style={{ "--dx": "70px", "--dy": "-26px", "--t": "5s" } as CSSProperties} />
            <Cursor name="Dev" ink="scarlet" className="left-[48%] top-[22%] animate-drift" style={{ "--dx": "-54px", "--dy": "48px", "--t": "4.2s" } as CSSProperties} />
            <Cursor name="Amara" ink="green" className="left-[76%] top-[58%] animate-drift" style={{ "--dx": "-40px", "--dy": "-34px", "--t": "6s" } as CSSProperties} />
        </div>
    );
}

const ROLES = [
    { role: "Admin", does: "Manages the workspace, its projects and its people." },
    { role: "Member", does: "Works on issues: files, assigns, comments and moves them." },
    { role: "Viewer", does: "Follows along without changing anything." },
] as const;

/** Invitations and roles are one decision: who comes in, and what they can do. */
function InviteRolesDemo() {
    const [role, setRole] = useState<(typeof ROLES)[number]["role"]>("Member");
    const current = ROLES.find((r) => r.role === role)!;
    return (
        <div className={`${well} p-3`}>
            <p className="text-[12px] font-medium text-muted-foreground">Invite to Northwind Web</p>
            <div className="mt-1.5 h-9 rounded-md border border-input bg-background px-3 flex items-center text-[13px] text-foreground">dev@northwind.example</div>
            <div className="mt-2.5 flex items-center gap-1.5" role="group" aria-label="Role for the invited person">
                {ROLES.map((r) => (
                    <button
                        key={r.role}
                        onClick={() => setRole(r.role)}
                        aria-pressed={role === r.role}
                        className={`h-7 rounded-md border px-2.5 text-[12px] font-semibold transition-colors duration-150 active:scale-[0.97] ${
                            role === r.role ? "border-foreground bg-foreground text-background" : "border-input bg-card text-foreground hover:bg-accent"
                        }`}
                    >
                        {r.role}
                    </button>
                ))}
            </div>
            <p className="mt-2 min-h-[2.5rem] text-[13px] leading-snug text-muted-foreground">{current.does}</p>
            <span className="mt-1 inline-flex h-8 items-center rounded-md bg-primary px-3 text-[13px] font-semibold text-primary-foreground">Send invitation</span>
        </div>
    );
}

function InboxDemo() {
    const rows = [
        { name: "Dev Patel", text: "assigned you an issue" },
        { name: "Lena Fischer", text: "mentioned you" },
    ];
    return (
        <ul className="divide-y divide-border">
            {rows.map((row) => (
                <li key={row.name} className="flex items-center gap-2.5 p-2 transition-colors duration-150 hover:bg-accent">
                    <Avatar name={row.name} size={22} />
                    <span className="min-w-0 flex-1 text-[13px] leading-snug text-foreground line-clamp-1">
                        <span className="font-semibold">{row.name}</span> {row.text}
                    </span>
                    {/* Hover the tile and both read: the unread dots clear */}
                    <span className="size-2 shrink-0 rounded-full bg-line-scarlet transition-opacity duration-200 group-hover:opacity-0" aria-label="Unread" />
                </li>
            ))}
        </ul>
    );
}

function HistoryDemo() {
    return (
        <ol className="relative space-y-2.5 pl-6">
            <span className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-border transition-colors duration-150 group-hover:bg-foreground/40" aria-hidden="true" />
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

function ThemeDemo() {
    const mode = useThemeStore((s) => s.mode);
    const toggle = useThemeStore((s) => s.toggle);
    const Icon = mode === "dark" ? Sun : Moon;
    return (
        <div className={`${well} h-full min-h-[150px] p-3 flex flex-col`}>
            <div className="flex-1 grid grid-cols-2 gap-2">
                {["To Do", "Done"].map((label, i) => (
                    <div key={label} className="rounded-sm bg-background border border-border p-1.5 transition-colors duration-150 group-hover:border-foreground/30">
                        <p className="flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                            <StatusStation status={i === 0 ? "todo" : "done"} className="size-3.5" />
                            {label}
                        </p>
                        <div className={`mt-1.5 ${miniCard}`}>{i === 0 ? "Audit address form" : "Add Apple Pay"}</div>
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
        <div ref={ref} data-in={seen} className="grid gap-3 lg:grid-cols-2 lg:auto-rows-[minmax(clamp(252px,calc((100svh-17rem)/2),264px),auto)]">
            <Tile index={0} ink="bg-line-cobalt" title="Live presence" body="See who is on the board, where their cursor is and which card they are dragging.">
                <PresenceDemo />
            </Tile>
            <Tile index={1} ink="bg-line-green" title="Invite people, set their role" body="Invitations go out by email and work with an account they already have or a new one. Pick a role for each person.">
                <InviteRolesDemo />
            </Tile>
            <Tile index={2} ink="bg-line-scarlet" title="One inbox, a full history" body="Assignments, comments and mentions arrive in a single list, and every change is logged on the issue it belongs to.">
                <InboxHistoryDemo />
            </Tile>
            <Tile index={3} ink="bg-line-amber" title="Light and dark" body="Both themes follow your system setting, and you can switch whenever you like. Try it.">
                <ThemeDemo />
            </Tile>
        </div>
    );
}
