import { useCallback, useEffect, useRef, useState } from "react";
import { Avatar, PriorityBadge, StatusStation, type Priority, type Status } from "../ui/badges";
import { X } from "lucide-react";

/**
 * The working legend: a small, honest board on the same line the real product uses.
 * Everything here is synthetic sample data and says so.
 */

type Stage = { status: Status; label: string; line: string };

const STAGES: Stage[] = [
    { status: "todo", label: "To Do", line: "bg-status-todo" },
    { status: "progress", label: "In Progress", line: "bg-status-progress" },
    { status: "review", label: "In Review", line: "bg-status-review" },
    { status: "done", label: "Done", line: "bg-status-done" },
];

const PEOPLE = ["Amara Okafor", "Lena Fischer", "Dev Patel", "Moiz Latif"] as const;

type Card = { id: string; title: string; priority: Priority; person: (typeof PEOPLE)[number]; stage: number };

const INITIAL: Card[] = [
    { id: "c1", title: "Audit the address form for screen readers", priority: "medium", person: "Lena Fischer", stage: 0 },
    { id: "c2", title: "Promo code rejects codes with spaces", priority: "high", person: "Dev Patel", stage: 0 },
    { id: "c3", title: "Payment sheet freezes on 3-D Secure", priority: "urgent", person: "Amara Okafor", stage: 1 },
    { id: "c4", title: "Show the shipping estimate before the address", priority: "high", person: "Moiz Latif", stage: 1 },
    { id: "c5", title: "Merge the guest cart after sign-in", priority: "high", person: "Lena Fischer", stage: 2 },
    { id: "c6", title: "Add Apple Pay to payment methods", priority: "medium", person: "Dev Patel", stage: 3 },
];

// Past this many cards a column folds its cards into compact rows so the board keeps its height.
const CROWDED_AT = 3;

// The demo teammate repeats this loop so something is always moving once the page has been open a moment.
const DEMO_MOVES: { id: string; to: number }[] = [
    { id: "c3", to: 2 },
    { id: "c2", to: 1 },
    { id: "c3", to: 3 },
    { id: "c1", to: 1 },
];

export function LineBookDemo() {
    const [cards, setCards] = useState<Card[]>(INITIAL);
    const [follow, setFollow] = useState<string | null>(null);
    const [moved, setMoved] = useState<string | null>(null);
    const [caption, setCaption] = useState("Click a card to move it forward. Click a person to follow their issues.");
    // The timer-driven teammate must not talk over a screen reader: only the visitor's own moves are announced.
    const [announce, setAnnounce] = useState(false);
    const cardsRef = useRef(cards);
    cardsRef.current = cards;
    const demoStep = useRef(0);

    const markMoved = useCallback((id: string) => {
        setMoved(id);
        window.setTimeout(() => setMoved((current) => (current === id ? null : current)), 320);
    }, []);

    const moveCard = useCallback((id: string, to: number, who: string) => {
        const card = cardsRef.current.find((c) => c.id === id);
        if (!card) return;
        setCards((all) => all.map((c) => (c.id === id ? { ...c, stage: to } : c)));
        setCaption(`${who} moved "${card.title}" to ${STAGES[to].label}.`);
        setAnnounce(who === "You");
        markMoved(id);
    }, [markMoved]);

    const advance = useCallback((id: string) => {
        const card = cardsRef.current.find((c) => c.id === id);
        if (!card) return;
        moveCard(id, (card.stage + 1) % STAGES.length, "You");
    }, [moveCard]);

    // A labelled demo teammate moves cards on a timer, unless motion is reduced or the tab is hidden.
    useEffect(() => {
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        if (reduce) return;

        const timer = window.setInterval(() => {
            if (document.hidden) return;
            const move = DEMO_MOVES[demoStep.current % DEMO_MOVES.length];
            demoStep.current += 1;
            moveCard(move.id, move.to, "Amara (demo)");
        }, 4200);

        return () => window.clearInterval(timer);
    }, [moveCard]);

    return (
        <div className="border border-border rounded-md bg-card overflow-hidden" aria-label="Interactive sample board">
            {/* Legend row: people are lines you can follow */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 border-b border-border">
                <span className="text-[13px] font-medium text-foreground">Follow</span>
                <div className="flex items-center gap-1" role="group" aria-label="Follow a person">
                    {PEOPLE.map((name) => {
                        const active = follow === name;
                        return (
                            <button
                                key={name}
                                onClick={() => setFollow(active ? null : name)}
                                aria-pressed={active}
                                title={active ? `Stop following ${name}` : `Follow ${name}`}
                                className={`rounded-full p-1 border transition-colors ${active ? "border-foreground" : "border-transparent hover:border-border"}`}
                            >
                                <Avatar name={name} size={28} />
                            </button>
                        );
                    })}
                    {follow && (
                        <button onClick={() => setFollow(null)} className="ml-1 inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
                            <X className="size-3.5" strokeWidth={1.8} />
                            Clear
                        </button>
                    )}
                </div>
                <span className="ml-auto text-[12px] text-muted-foreground">Sample data, not real work</span>
            </div>

            {/* The line */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border">
                {STAGES.map((stage, index) => {
                    const inStage = cards.filter((card) => card.stage === index);
                    const crowded = inStage.length > CROWDED_AT;
                    return (
                        <div key={stage.label} className="bg-background flex flex-col min-w-0">
                            <div className="relative h-9 flex items-center">
                                <span className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] ${stage.line}`} aria-hidden="true" />
                                <span className="relative ml-2 bg-background px-1 inline-flex">
                                    <StatusStation status={stage.status} className="size-4" />
                                </span>
                            </div>
                            <div className="flex items-center gap-2 px-3 pt-2 pb-2">
                                <h3 className="text-[13px] font-semibold text-foreground">{stage.label}</h3>
                                <span className="text-[12px] text-muted-foreground tabular-nums">{inStage.length}</span>
                            </div>
                            {/* Fixed height: the board never changes size, so the hero stays one screen.
                                A crowded column folds its cards into single-line rows instead of growing. */}
                            <ul className={`flex flex-col px-2 pb-3 h-[300px] overflow-hidden ${crowded ? "gap-1.5" : "gap-2"}`}>
                                {inStage.map((card) => (
                                    <li key={card.id} className="shrink-0">
                                        <button
                                            onClick={() => advance(card.id)}
                                            className={`w-full text-left bg-card border border-border rounded-md transition-[opacity,border-color] duration-200 hover:border-foreground/40 ${crowded ? "px-2 py-1.5" : "p-2.5"} ${follow !== null && card.person !== follow ? "opacity-25" : ""} ${moved === card.id ? "animate-line-settle" : ""}`}
                                            aria-label={`${card.title}, ${card.priority} priority, ${card.person}. Move to next station.`}
                                            title={card.title}
                                        >
                                            {crowded ? (
                                                <span className="flex items-center gap-2">
                                                    <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-foreground">{card.title}</span>
                                                    <PriorityBadge priority={card.priority} compact />
                                                    <Avatar name={card.person} size={18} />
                                                </span>
                                            ) : (
                                                <>
                                                    <span className="flex items-start justify-between gap-2">
                                                        <span className="text-[13px] font-semibold leading-snug text-foreground">{card.title}</span>
                                                        <PriorityBadge priority={card.priority} compact />
                                                    </span>
                                                    <span className="mt-2 flex items-center justify-end">
                                                        <Avatar name={card.person} size={20} />
                                                    </span>
                                                </>
                                            )}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    );
                })}
            </div>

            {/* What just happened, said out loud for everyone */}
            <p className="px-4 py-2.5 border-t border-border text-[13px] text-muted-foreground h-[3.25rem] line-clamp-2" aria-live={announce ? "polite" : "off"}>
                {caption}
            </p>
        </div>
    );
}
