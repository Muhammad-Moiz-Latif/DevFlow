import type { CSSProperties } from "react";

const INKS = {
    cobalt: { text: "text-line-cobalt", fill: "bg-line-cobalt" },
    scarlet: { text: "text-line-scarlet", fill: "bg-line-scarlet" },
    green: { text: "text-line-green", fill: "bg-line-green" },
    amber: { text: "text-line-amber", fill: "bg-line-amber" },
} as const;

/** A teammate's live cursor, as the sample boards draw it. Decorative: the text around it says the same thing. */
export function Cursor({ name, ink, className = "", style }: { name: string; ink: keyof typeof INKS; className?: string; style?: CSSProperties }) {
    const { text, fill } = INKS[ink];
    return (
        <div className={`absolute pointer-events-none z-10 ${className}`} style={style} aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16" className={text}>
                <path d="M2 1l11 5-5 1.5L6.5 13z" fill="currentColor" />
            </svg>
            <span className={`ml-3.5 -mt-1 inline-block rounded-sm px-1.5 py-0.5 text-[12px] font-semibold text-background ${fill}`}>{name}</span>
        </div>
    );
}
