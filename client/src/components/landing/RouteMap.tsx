import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Avatar, PriorityBadge, RoleBadge, StatusStation, type Status } from "../ui/badges";
import { Cursor } from "./Cursor";

/**
 * "Four stops" as a route map: one line, four stations, and a marker that rides between them.
 * Each stop shows a small piece of the real product in sample data.
 */

type Stop = { status: Status; ink: string; label: string; title: string; body: string; scene: () => ReactNode };

const AUTO_MS = 5200;

const stagger = (i: number) => ({ animationDelay: `${i * 70}ms` });
const sceneCard = "bg-card border border-border rounded-md";

function WorkspaceScene() {
    return (
        <div className={`${sceneCard} w-full max-w-[340px] p-5`}>
            <p className="text-[13px] font-medium text-foreground animate-stop-in" style={stagger(0)}>Workspace name</p>
            <div className="mt-2 h-10 rounded-md border border-input bg-background px-3 flex items-center text-[15px] text-foreground animate-stop-in" style={stagger(1)}>
                <span className="inline-block overflow-hidden whitespace-nowrap border-r-2 border-line-cobalt animate-type-in">Northwind Web</span>
            </div>
            <div className="mt-4 h-10 rounded-md bg-primary text-primary-foreground text-[14px] font-semibold flex items-center justify-center animate-stop-in" style={stagger(2)}>
                Create workspace
            </div>
            <p className="my-3 text-center text-[13px] text-muted-foreground animate-stop-in" style={stagger(3)}>or</p>
            <div className="h-10 rounded-md border border-input text-[14px] font-medium text-foreground flex items-center justify-center animate-stop-in" style={stagger(3)}>
                Continue with Google
            </div>
        </div>
    );
}

const INVITES: { name: string; email: string; role: "Admin" | "Member" | "Viewer" }[] = [
    { name: "Lena Fischer", email: "lena@northwind.example", role: "Admin" },
    { name: "Dev Patel", email: "dev@northwind.example", role: "Member" },
    { name: "Amara Okafor", email: "amara@northwind.example", role: "Viewer" },
];

function InviteScene() {
    return (
        <div className={`${sceneCard} w-full max-w-[420px] p-2`}>
            <ul>
                {INVITES.map((person, i) => (
                    <li key={person.email} className="flex items-center gap-3 px-3 py-2.5 animate-stop-in" style={stagger(i)}>
                        <Avatar name={person.name} size={28} />
                        <span className="min-w-0 flex-1 truncate text-[14px] text-foreground">{person.email}</span>
                        <RoleBadge role={person.role} />
                    </li>
                ))}
            </ul>
            <div className="mx-3 mt-1 mb-2 pt-3 border-t border-border flex items-center gap-2 text-[13px] text-muted-foreground animate-stop-in" style={stagger(3)}>
                <Check className="size-4 text-status-done" strokeWidth={2} />
                3 invitations sent by email
            </div>
        </div>
    );
}

function IssueScene() {
    return (
        <div className={`${sceneCard} w-full max-w-[420px] p-5`}>
            <p className="flex items-center gap-2 text-[13px] text-muted-foreground animate-stop-in" style={stagger(0)}>
                <StatusStation status="todo" className="size-4" />
                To Do
            </p>
            <h4 className="mt-2 text-[17px] font-semibold leading-snug tracking-tight text-foreground animate-stop-in" style={stagger(1)}>
                Promo code rejects codes with spaces
            </h4>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 animate-stop-in" style={stagger(2)}>
                <PriorityBadge priority="high" />
                <span className="text-[13px] text-muted-foreground">Due 12 Dec</span>
                <span className="inline-flex items-center gap-2 text-[13px] text-foreground">
                    <Avatar name="Dev Patel" size={22} />
                    Dev Patel
                </span>
            </div>
            <p className="mt-4 pt-4 border-t border-border text-[13px] text-muted-foreground animate-stop-in" style={stagger(3)}>
                Filed in Checkout. Everything about it stays on this page.
            </p>
        </div>
    );
}

function MoveScene() {
    return (
        <div className="relative w-full max-w-[460px] flex gap-3">
            {[
                { status: "progress" as Status, label: "In Progress" },
                { status: "review" as Status, label: "In Review" },
            ].map((col, c) => (
                <div key={col.label} className="relative flex-1 min-w-0 h-[190px] rounded-md border border-border bg-background p-2 animate-stop-in" style={stagger(c)}>
                    <p className="flex items-center gap-2 px-1 pb-2 text-[13px] font-semibold text-foreground">
                        <StatusStation status={col.status} className="size-4" />
                        {col.label}
                    </p>
                    {c === 0 && (
                        <>
                            <div className="relative z-10 animate-scene-move">
                                <div className={`${sceneCard} p-2.5 text-[13px] font-semibold leading-snug text-foreground`}>Payment sheet freezes on 3-D Secure</div>
                                <Cursor name="Lena" ink="cobalt" className="left-[55%] top-[70%]" />
                            </div>
                            <div className={`${sceneCard} mt-2 p-2.5 text-[13px] font-semibold leading-snug text-foreground`}>Show the shipping estimate first</div>
                        </>
                    )}
                    {c === 1 && (
                        <div className={`${sceneCard} absolute left-2 right-2 bottom-2 p-2.5 text-[13px] font-semibold leading-snug text-foreground`}>
                            Merge the guest cart after sign-in
                        </div>
                    )}
                </div>
            ))}
            <Cursor name="Dev" ink="scarlet" className="left-[70%] top-[18%] animate-scene-drift" />
        </div>
    );
}

const STOPS: Stop[] = [
    {
        status: "todo",
        ink: "bg-status-todo",
        label: "Create",
        title: "Create a workspace",
        body: "Sign up with email or Google and name your workspace. It is the home for your projects and people.",
        scene: () => <WorkspaceScene />,
    },
    {
        status: "progress",
        ink: "bg-status-progress",
        label: "Invite",
        title: "Invite your team",
        body: "Send invitations by email and choose a role for each person: Admin, Member or Viewer.",
        scene: () => <InviteScene />,
    },
    {
        status: "review",
        ink: "bg-status-review",
        label: "Plan",
        title: "Plan in projects",
        body: "File issues with a priority, an assignee and a due date, and keep each project's work in one place.",
        scene: () => <IssueScene />,
    },
    {
        status: "done",
        ink: "bg-status-done",
        label: "Move",
        title: "Move work together",
        body: "Drag issues across the board and watch your teammates' cursors and moves appear as they happen.",
        scene: () => <MoveScene />,
    },
];

export function RouteMap() {
    const [active, setActive] = useState(0);
    const [auto, setAuto] = useState(true);
    const [inView, setInView] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const node = rootRef.current;
        if (!node || !("IntersectionObserver" in window)) {
            setInView(true);
            return;
        }
        const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    // The marker rides on its own until someone takes the controls. It never rides with reduced motion.
    useEffect(() => {
        if (!auto || !inView) return;
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
        const timer = window.setTimeout(() => setActive((i) => (i + 1) % STOPS.length), AUTO_MS);
        return () => window.clearTimeout(timer);
    }, [auto, inView, active]);

    const choose = (index: number) => {
        setAuto(false);
        setActive(index);
    };

    const stop = STOPS[active];

    return (
        <div ref={rootRef}>
            {/* The route: stations centred in their columns, the line running through all four */}
            <div role="tablist" aria-label="Four stops from sign-up to shipping" className="relative grid grid-cols-4">
                {STOPS.map((s, i) => (
                    <button
                        key={s.label}
                        role="tab"
                        id={`stop-tab-${i}`}
                        aria-selected={active === i}
                        aria-controls="stop-panel"
                        tabIndex={active === i ? 0 : -1}
                        onClick={() => choose(i)}
                        onKeyDown={(e) => {
                            if (e.key === "ArrowRight") choose((i + 1) % STOPS.length);
                            if (e.key === "ArrowLeft") choose((i + STOPS.length - 1) % STOPS.length);
                        }}
                        className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-none"
                    >
                        <span className="relative flex h-12 w-full items-center justify-center">
                            {i > 0 && (
                                <span
                                    className={`absolute left-0 w-1/2 top-1/2 -translate-y-1/2 h-[4px] transition-colors duration-300 ${i <= active ? STOPS[i - 1].ink : "bg-border"}`}
                                    aria-hidden="true"
                                />
                            )}
                            {i < STOPS.length - 1 && (
                                <span
                                    className={`absolute right-0 w-1/2 top-1/2 -translate-y-1/2 h-[4px] transition-colors duration-300 ${i < active ? s.ink : "bg-border"}`}
                                    aria-hidden="true"
                                />
                            )}
                            <span className="relative bg-background px-1.5 inline-flex transition-transform duration-150 ease-out group-hover:scale-110 group-active:scale-95 group-focus-visible:scale-110">
                                <StatusStation status={s.status} className="size-6" />
                            </span>
                        </span>
                        <span
                            className={`mt-2 inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-[14px] font-semibold transition-colors duration-150 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring ${
                                active === i
                                    ? "border-foreground bg-foreground text-background"
                                    : "border-border bg-card text-foreground group-hover:border-foreground/50 group-hover:bg-accent"
                            }`}
                        >
                            <span className="tabular-nums opacity-60 font-medium">{i + 1}</span>
                            {s.label}
                        </span>
                    </button>
                ))}

                {/* "You are here": a ring that slides to the active station */}
                <span
                    className="absolute left-0 top-0 h-12 w-1/4 flex items-center justify-center pointer-events-none motion-safe:transition-transform motion-safe:duration-[480ms] motion-safe:ease-[cubic-bezier(0.77,0,0.175,1)]"
                    style={{ transform: `translateX(${active * 100}%)` }}
                    aria-hidden="true"
                >
                    <span className="size-10 rounded-full border-2 border-foreground" />
                </span>
            </div>

            {/* The stop */}
            <div
                role="tabpanel"
                id="stop-panel"
                aria-labelledby={`stop-tab-${active}`}
                className="mt-4 grid lg:grid-cols-[4fr_7fr] rounded-md border border-border bg-card overflow-hidden lg:h-[340px]"
            >
                <div className="p-6 lg:p-8 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-border">
                    <div key={active} className="animate-stop-in">
                        <p className="text-[13px] text-muted-foreground tabular-nums">Stop {active + 1} of {STOPS.length}</p>
                        <h3 className="mt-2 text-[clamp(1.375rem,2.4vw,1.75rem)] font-bold tracking-[-0.025em] leading-tight">{stop.title}</h3>
                        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground max-w-[38ch]">{stop.body}</p>
                    </div>
                </div>
                <div className="relative bg-muted p-5 sm:p-8 flex items-center justify-center min-h-[300px] overflow-hidden">
                    <div key={active} className="w-full flex items-center justify-center">
                        {stop.scene()}
                    </div>
                    <p className="absolute bottom-2 right-3 text-[12px] text-muted-foreground">Sample data</p>
                </div>
            </div>
        </div>
    );
}
