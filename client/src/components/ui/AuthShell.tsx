import type { CSSProperties, ReactNode } from "react";
import { Logo } from "./Logo";
import { Link, useLocation } from "react-router";
import { ThemeToggle } from "./ThemeToggle";
import { useSeen } from "../landing/useInView";

const COPY: Record<string, { title: string; body: string }> = {
    "/login": {
        title: "Pick up where the board left off.",
        body: "Your issues, invitations and notifications are waiting just as you left them.",
    },
    "/signup": {
        title: "Start a line your whole team can follow.",
        body: "Create a workspace, invite your team and move the first issue.",
    },
};
const FALLBACK = { title: "Move work together.", body: "One board, every teammate, live." };

// The network: four lines that cross at one interchange. Coordinates are in a 520 x 560 box.
const NETWORK: { d: string; stroke: string; stations: [number, number][] }[] = [
    { d: "M-10 96 H120 L284 260 H400 L470 330 V500", stroke: "stroke-status-todo", stations: [[120, 96], [400, 260], [470, 500]] },
    { d: "M-10 450 H110 L284 276 L340 220 H410 L470 160 V-10", stroke: "stroke-status-progress", stations: [[110, 450], [410, 220], [470, 60]] },
    { d: "M170 -10 V120 L300 250 V400 L340 440 H540", stroke: "stroke-status-review", stations: [[170, 60], [300, 340], [440, 440]] },
    { d: "M-10 270 H90 L130 310 H200 L284 268", stroke: "stroke-status-done", stations: [[90, 270], [200, 310]] },
];

function AuthMap() {
    const [ref, seen] = useSeen<HTMLDivElement>(0.1);
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    return (
        <div ref={ref} data-in={seen} className="flex-1 min-h-0 relative" aria-hidden="true">
            <svg viewBox="0 0 520 560" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
                {NETWORK.map((line, i) => (
                    <path key={line.d} d={line.d} pathLength={1} className={`route-line ${line.stroke}`} style={{ "--i": i } as CSSProperties} />
                ))}
                {seen && !reduced &&
                    NETWORK.map((line, i) => (
                        <circle key={line.d} r="5" className="fill-foreground stroke-none">
                            <animateMotion dur={`${7 + i}s`} begin={`${1.6 + i * 1.3}s`} repeatCount="indefinite" path={line.d} />
                        </circle>
                    ))}
                {NETWORK.flatMap((line, i) =>
                    line.stations.map(([x, y]) => (
                        <circle key={`${i}-${x}-${y}`} cx={x} cy={y} r="9" strokeWidth="5" className={`route-station fill-sidebar ${line.stroke}`} style={{ "--i": i + 2 } as CSSProperties} />
                    )),
                )}
                <circle cx="284" cy="260" r="17" strokeWidth="6" className="route-station fill-sidebar stroke-foreground" style={{ "--i": 3 } as CSSProperties} />
            </svg>
        </div>
    );
}

export function AuthShell({
    title,
    subtitle,
    children,
    footer,
}: {
    title: string;
    subtitle: string;
    children: ReactNode;
    footer?: ReactNode;
}) {
    const { pathname } = useLocation();
    const copy = COPY[pathname] ?? FALLBACK;
    return (
        <div className="min-h-screen flex bg-background text-foreground">
            {/* Form */}
            <div className="flex-1 flex flex-col px-5 sm:px-8 py-6 min-w-0">
                <div className="flex items-center justify-between">
                    <Link to="/" aria-label="DevFlow home">
                        <Logo />
                    </Link>
                    <ThemeToggle />
                </div>

                <div className="flex-1 flex items-center justify-center py-10">
                    <div className="w-full max-w-[380px]">
                        <h1 className="text-[1.75rem] font-bold tracking-[-0.03em] leading-tight">{title}</h1>
                        <p className="text-[15px] text-muted-foreground mt-2 leading-relaxed">{subtitle}</p>

                        <div className="mt-8">{children}</div>
                    </div>
                </div>

                {footer && <div className="text-[13px] text-muted-foreground text-center leading-relaxed">{footer}</div>}
            </div>

            {/* The network: always midnight enamel, a map that says something different on each screen */}
            <aside className="dark hidden lg:flex flex-col flex-1 max-w-[46%] lg:sticky lg:top-0 lg:h-screen self-start bg-sidebar text-foreground border-l border-sidebar-border overflow-hidden">
                <AuthMap />
                <div className="px-14 xl:px-20 pb-14 pt-4">
                    <h2 className="text-[2rem] xl:text-[2.5rem] font-bold tracking-[-0.035em] leading-[1.05] max-w-[16ch] text-balance">{copy.title}</h2>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground max-w-[36ch]">{copy.body}</p>
                </div>
            </aside>
        </div>
    );
}

export function Divider({ text }: { text: string }) {
    return (
        <div className="flex items-center gap-3 my-5" role="separator">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[13px] text-muted-foreground">{text}</span>
            <div className="flex-1 h-px bg-border" />
        </div>
    );
}
