import type { CSSProperties } from "react";
import { useSeen } from "./useInView";

/**
 * The closing map: four status lines curve in from the left, run side by side as one bundle,
 * and meet at a single station, the workspace. Small beads of work travel along each line.
 * Decorative: the headline and the button beside it carry the message.
 */

const LINES: { y: number; lane: number; stroke: string; fill: string; label: string }[] = [
    { y: 50, lane: 186, stroke: "stroke-status-todo", fill: "fill-status-todo", label: "To Do" },
    { y: 140, lane: 202, stroke: "stroke-status-progress", fill: "fill-status-progress", label: "In Progress" },
    { y: 280, lane: 218, stroke: "stroke-status-review", fill: "fill-status-review", label: "In Review" },
    { y: 370, lane: 234, stroke: "stroke-status-done", fill: "fill-status-done", label: "Done" },
];

const pathFor = (y: number, lane: number) => `M20 ${y} H120 C230 ${y} 230 ${lane} 340 ${lane} H490`;

export function Terminus() {
    const [ref, seen] = useSeen<HTMLDivElement>(0.3);
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    return (
        <div
            ref={ref}
            data-in={seen}
            className="relative w-full max-w-[620px] aspect-[560/420] justify-self-center lg:w-auto lg:max-w-full lg:h-[min(58svh,440px)]"
            aria-hidden="true"
        >
            <svg viewBox="0 0 560 420" className="absolute inset-0 size-full" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                {LINES.map((line, i) => (
                    <path key={line.label} d={pathFor(line.y, line.lane)} pathLength={1} className={`route-line ${line.stroke}`} style={{ "--i": i } as CSSProperties} />
                ))}

                {/* Beads of work, riding each line once it has been drawn */}
                {seen && !reduced &&
                    LINES.map((line, i) => (
                        <circle key={line.label} r="4.5" className="fill-foreground stroke-none">
                            <animateMotion dur="4.6s" begin={`${2 + i * 0.9}s`} repeatCount="indefinite" path={pathFor(line.y, line.lane)} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1" />
                        </circle>
                    ))}

                {LINES.map((line, i) => (
                    <circle key={line.label} cx="20" cy={line.y} r="9" strokeWidth="5" className={`route-station fill-sidebar ${line.stroke}`} style={{ "--i": i } as CSSProperties} />
                ))}

                {/* The workspace: one station that every line passes into */}
                <rect x="476" y="166" width="28" height="88" rx="14" strokeWidth="5" className="route-station fill-sidebar stroke-foreground" style={{ "--i": 6 } as CSSProperties} />
            </svg>

            {LINES.map((line, i) => (
                <span
                    key={line.label}
                    className="route-label absolute text-[13px] font-medium text-muted-foreground"
                    style={{ left: "7%", top: `${(line.y / 420) * 100 - 10}%`, "--i": i } as CSSProperties}
                >
                    {line.label}
                </span>
            ))}
            <span
                className="route-label absolute -translate-x-1/2 whitespace-nowrap text-[14px] font-semibold text-foreground"
                style={{ left: `${(490 / 560) * 100}%`, top: `${(268 / 420) * 100}%`, "--i": 6 } as CSSProperties}
            >
                Your workspace
            </span>
        </div>
    );
}
