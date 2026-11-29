import { memo } from "react";
import { inkClasses, inkFor, inkLabel } from "../../../components/ui/badges";

type CursorUser = {
    id?: string;
    socketId: string;
    username: string;
    x: number;
    y: number;
};

// Each collaborator's cursor is drawn in their own line ink (the same ink as their avatar).
const INK_HEX = {
    scarlet: 'var(--line-scarlet)',
    cobalt: 'var(--line-cobalt)',
    amber: 'var(--line-amber)',
    green: 'var(--line-green)',
} as const;

export const LiveCursors = memo(({ combinedUsers, currentSocketId }: { combinedUsers: CursorUser[], currentSocketId: string | undefined }) => {
    return (
        <>
            {combinedUsers.map((user) => {
                // Don't render a fake cursor for the person actually moving the mouse
                if (user.socketId === currentSocketId) return null;

                const ink = inkFor(user.username);

                return (
                    <div
                        key={user.socketId}
                        style={{
                            position: "fixed",
                            top: `${user.y}px`,
                            left: `${user.x}px`,
                            // Nudge so the visible tip sits on the actual coordinates
                            transform: "translate(-2px, -2px)",
                            transition: "top 0.1s linear, left 0.1s linear",
                            // The remote cursor must never block real clicks
                            pointerEvents: "none",
                            zIndex: 9999,
                        }}
                        className="flex flex-col items-start"
                    >
                        <svg width="18" height="22" viewBox="0 0 18 22" fill="none" aria-hidden="true">
                            <path
                                d="M1 1 L1 17 L5.2 13.2 L8.4 20.4 L11.2 19.2 L8 12.2 L13.6 12.2 Z"
                                fill={INK_HEX[ink]}
                                stroke="var(--background)"
                                strokeWidth="1.2"
                                strokeLinejoin="round"
                            />
                        </svg>

                        <div className={`ml-3 -mt-0.5 px-2 py-0.5 rounded-md text-[12px] font-semibold ${inkLabel[ink]} ${inkClasses[ink].field}`}>
                            {user.username}
                        </div>
                    </div>
                );
            })}
        </>
    );
});
