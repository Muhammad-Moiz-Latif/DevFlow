import type { CSSProperties } from "react";
import { inkClasses, inkLabel, type Ink } from "../ui/badges";

/** A teammate's live cursor, as the sample boards draw it. Decorative: the text around it says the same thing. */
export function Cursor({ name, ink, className = "", style }: { name: string; ink: Ink; className?: string; style?: CSSProperties }) {
    return (
        <div className={`absolute pointer-events-none z-10 ${className}`} style={style} aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16" className={inkClasses[ink].text}>
                <path d="M2 1l11 5-5 1.5L6.5 13z" fill="currentColor" />
            </svg>
            <span className={`ml-3.5 -mt-1 inline-block rounded-sm px-1.5 py-0.5 text-[12px] font-semibold ${inkLabel[ink]} ${inkClasses[ink].field}`}>{name}</span>
        </div>
    );
}
