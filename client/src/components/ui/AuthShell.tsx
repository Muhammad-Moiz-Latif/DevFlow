import type { ReactNode } from "react";
import logo from "../../assets/logo.webp";
import { Link } from "react-router";
import { StatusStation, type Status } from "./badges";
import { ThemeToggle } from "./ThemeToggle";

const ROUTE: { status: Status; line: string; title: string; body: string }[] = [
    { status: "todo", line: "bg-status-todo", title: "Create a workspace", body: "A home for your projects and people." },
    { status: "progress", line: "bg-status-progress", title: "Invite your team", body: "Email invitations with Admin, Member or Viewer roles." },
    { status: "review", line: "bg-status-review", title: "Plan in projects", body: "Issues with priority, assignee and due date." },
    { status: "done", line: "bg-status-done", title: "Move work together", body: "Live cursors and moves as they happen." },
];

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
    return (
        <div className="min-h-screen flex bg-background text-foreground">
            {/* Form */}
            <div className="flex-1 flex flex-col px-5 sm:px-8 py-6 min-w-0">
                <div className="flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2.5">
                        <img src={logo} alt="" className="size-7 object-contain" />
                        <span className="text-[15px] font-semibold tracking-tight">DevFlow</span>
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

            {/* The route: always midnight enamel, the product's line drawn vertically */}
            <aside className="dark hidden lg:flex flex-1 max-w-[46%] bg-sidebar text-foreground border-l border-sidebar-border">
                <div className="w-full flex flex-col justify-center px-14 xl:px-20 py-12">
                    <h2 className="text-[2.25rem] xl:text-[2.75rem] font-bold tracking-[-0.035em] leading-[1.05] max-w-[14ch] text-balance">
                        Every issue has a line. Follow it.
                    </h2>

                    <ol className="mt-12 flex flex-col">
                        {ROUTE.map((stop, index) => (
                            <li key={stop.title} className="relative flex gap-4 pb-8 last:pb-0">
                                {index < ROUTE.length - 1 && (
                                    <span className={`absolute left-[7px] top-6 bottom-0 w-[3px] ${stop.line}`} aria-hidden="true" />
                                )}
                                <span className="relative mt-0.5 bg-sidebar inline-flex h-fit">
                                    <StatusStation status={stop.status} className="size-4" />
                                </span>
                                <div>
                                    <h3 className="text-[16px] font-semibold tracking-tight">{stop.title}</h3>
                                    <p className="text-[14px] text-muted-foreground mt-0.5">{stop.body}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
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
