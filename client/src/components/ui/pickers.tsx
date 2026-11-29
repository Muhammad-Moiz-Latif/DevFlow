import { Check, User } from "lucide-react";
import { Avatar, PriorityBadge, type Priority } from "./badges";

/* Shared option menus, so every place that picks a priority or an assignee looks and behaves the same. */

export type PriorityValue = "URGENT" | "HIGH" | "MEDIUM" | "LOW";

export const PRIORITY_VALUES: PriorityValue[] = ["URGENT", "HIGH", "MEDIUM", "LOW"];

export const toBadgePriority = (value: PriorityValue): Priority => value.toLowerCase() as Priority;

const PANEL =
    "absolute z-30 mt-1.5 bg-popover text-popover-foreground border border-border rounded-md overflow-hidden shadow-[0_8px_20px_-6px_rgb(0_0_0/0.3)]";

/** Invisible layer that closes a menu when anything else is clicked. */
function Dismiss({ onClose }: { onClose: () => void }) {
    return <div className="fixed inset-0 z-20" onClick={onClose} aria-hidden="true" />;
}

const optionClass = (selected: boolean) =>
    `w-full flex items-center gap-2.5 px-3 h-9 text-[13px] text-foreground transition-colors hover:bg-accent ${selected ? "bg-accent/60 font-medium" : ""}`;

/* ------------------------------ priority ------------------------------ */

export function PriorityMenu({
    value,
    onSelect,
    onClose,
    align = "left",
}: {
    value: PriorityValue;
    onSelect: (value: PriorityValue) => void;
    onClose: () => void;
    align?: "left" | "right";
}) {
    return (
        <>
            <Dismiss onClose={onClose} />
            <div role="listbox" aria-label="Priority" className={`${PANEL} min-w-44 ${align === "right" ? "right-0" : "left-0"} top-full`}>
                {PRIORITY_VALUES.map((option) => (
                    <button
                        key={option}
                        type="button"
                        role="option"
                        aria-selected={value === option}
                        onClick={() => onSelect(option)}
                        className={optionClass(value === option)}
                    >
                        <PriorityBadge priority={toBadgePriority(option)} />
                        {value === option && <Check className="size-4 ml-auto text-primary shrink-0" strokeWidth={2} />}
                    </button>
                ))}
            </div>
        </>
    );
}

/* ------------------------------ assignee ------------------------------ */

type MemberOption = { id: string; user: { id: string; name: string; email?: string } };

export function UnassignedMark({ size = 20 }: { size?: number }) {
    return (
        <span
            className="rounded-full border border-dashed border-muted-foreground/60 flex items-center justify-center shrink-0 text-muted-foreground"
            style={{ width: size, height: size }}
            aria-hidden="true"
        >
            <User style={{ width: size * 0.55, height: size * 0.55 }} strokeWidth={1.8} />
        </span>
    );
}

export function AssigneeMenu({
    members,
    value,
    onSelect,
    onClose,
    align = "left",
    allowUnassigned = true,
}: {
    members: MemberOption[];
    value: string;
    onSelect: (userId: string) => void;
    onClose: () => void;
    align?: "left" | "right";
    allowUnassigned?: boolean;
}) {
    return (
        <>
            <Dismiss onClose={onClose} />
            <div role="listbox" aria-label="Assignee" className={`${PANEL} w-64 max-w-[calc(100vw-2rem)] max-h-64 overflow-y-auto ${align === "right" ? "right-0" : "left-0"} top-full`}>
                {allowUnassigned && (
                    <button type="button" role="option" aria-selected={value === ""} onClick={() => onSelect("")} className={optionClass(value === "")}>
                        <UnassignedMark />
                        <span className="flex-1 text-left">Unassigned</span>
                        {value === "" && <Check className="size-4 text-primary shrink-0" strokeWidth={2} />}
                    </button>
                )}

                {members.length === 0 ? (
                    <div className="px-3 py-3 text-[13px] text-muted-foreground">No members available</div>
                ) : (
                    members.map((member) => {
                        const selected = value === member.user.id;
                        return (
                            <button
                                key={member.id}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onClick={() => onSelect(member.user.id)}
                                className={optionClass(selected)}
                            >
                                <Avatar name={member.user.name} size={20} />
                                <span className="flex-1 min-w-0 text-left">
                                    <span className="block truncate">{member.user.name}</span>
                                </span>
                                {selected && <Check className="size-4 text-primary shrink-0" strokeWidth={2} />}
                            </button>
                        );
                    })
                )}
            </div>
        </>
    );
}
