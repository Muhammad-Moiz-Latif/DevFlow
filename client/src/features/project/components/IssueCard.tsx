import { PriorityBadge, Avatar } from "../../../components/ui/badges";
import { useSortable } from '@dnd-kit/react/sortable';
import { memo } from "react";
import { Calendar } from "lucide-react";

type IssuePropType = {
    id: string,
    title: string,
    description: string,
    status: string,
    priority: string,
    dueDate: Date,
    assignedTo: {
        id: string;
        name: string;
        email: string;
        img: string;
    },
    index: number,
    onClick?: () => void,
    // Stable-callback alternative to onClick: lets a memoized parent pass the same function to every card.
    onSelect?: (id: string) => void,
    // Follow-the-line: when someone else's line is followed, this card steps back.
    dimmed?: boolean,
    collaborationLabel?: string,
    collaborationUsers?: Array<{
        socketId: string;
        username: string;
        img: string;
    }>
};

function formatDueDate(date: Date): string {
    return new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

const IssueCard = memo((props: IssuePropType) => {
    const { ref, isDragging } = useSortable({
        id: props.id,
        index: props.index
    });

    const formattedDate = props.dueDate ? formatDueDate(props.dueDate) : null;
    const open = () => (props.onSelect ? props.onSelect(props.id) : props.onClick?.());

    return (
        <div
            ref={ref}
            role="button"
            tabIndex={0}
            onClick={open}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    open();
                }
            }}
            style={{ touchAction: 'none' }}
            className={`w-full text-left bg-card border border-border rounded-md p-3 cursor-grab active:cursor-grabbing touch-none select-none group transition-[opacity,border-color] duration-200 hover:border-foreground/40 ${isDragging ? 'opacity-50' : props.dimmed ? 'opacity-25' : ''}`}
        >
            <div className="flex items-start justify-between gap-2">
                <h3 className="text-[13px] font-semibold leading-snug text-foreground line-clamp-2 flex-1">
                    {props.title}
                </h3>
                <PriorityBadge priority={props.priority.toLowerCase() as "urgent" | "high" | "medium" | "low"} compact />
            </div>
            {props.description && (
                <p className="mt-1 text-[12px] leading-snug text-muted-foreground line-clamp-1">
                    {props.description}
                </p>
            )}
            <div className="mt-3 flex items-center justify-between gap-2 min-h-5">
                {formattedDate ? (
                    <span className="inline-flex items-center gap-1 text-[12px] text-muted-foreground tabular-nums">
                        <Calendar className="size-3" strokeWidth={1.8} />
                        {formattedDate}
                    </span>
                ) : <span />}
                {props.assignedTo && <Avatar name={props.assignedTo.name} size={20} />}
            </div>
            {props.collaborationLabel && (
                <span className="mt-2 inline-flex border border-border px-1.5 py-0.5 text-[12px] font-medium text-muted-foreground rounded-md">
                    {props.collaborationLabel}
                </span>
            )}
        </div>
    )
});

export default IssueCard
