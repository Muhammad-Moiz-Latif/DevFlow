import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import logo from "../../assets/logo.webp";
import { ThemeToggle } from "../../components/ui/ThemeToggle";
import { LineBookDemo } from "../../components/landing/LineBookDemo";
import { StatusStation, type Status } from "../../components/ui/badges";

/* The page is a line guide: one idea, followed from the first screen to the last. */

const STOPS: { status: Status; line: string; title: string; body: string }[] = [
    {
        status: "todo",
        line: "bg-status-todo",
        title: "Create a workspace",
        body: "Sign up with email or Google and name your workspace. It is the home for your projects and people.",
    },
    {
        status: "progress",
        line: "bg-status-progress",
        title: "Invite your team",
        body: "Send invitations by email and choose a role for each person: Admin, Member or Viewer.",
    },
    {
        status: "review",
        line: "bg-status-review",
        title: "Plan in projects",
        body: "File issues with a priority, an assignee and a due date, and keep each project's work in one place.",
    },
    {
        status: "done",
        line: "bg-status-done",
        title: "Move work together",
        body: "Drag issues across the board and watch your teammates' cursors and moves appear as they happen.",
    },
];

const CARRIES: { title: string; body: string; ink: string }[] = [
    { title: "Live presence", body: "See who is on the board, where their cursor is and which card they are dragging.", ink: "bg-line-cobalt" },
    { title: "Roles that match the work", body: "Admins manage the workspace, Members work on issues, Viewers follow along.", ink: "bg-line-green" },
    { title: "One inbox", body: "Assignments, comments and mentions arrive in a single notification list.", ink: "bg-line-scarlet" },
    { title: "A history for every issue", body: "Status, priority and assignee changes are logged against the issue they belong to.", ink: "bg-line-amber" },
    { title: "Invitations by email", body: "People join with an account they already have or a new one made on the spot.", ink: "bg-line-cobalt" },
    { title: "Light and dark", body: "Both themes follow your system setting, and you can switch whenever you like.", ink: "bg-line-green" },
];

const primaryButton =
    "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-primary text-primary-foreground text-[15px] font-semibold hover:brightness-110 transition";

export function LandingPage() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Nav */}
            <header className="sticky top-0 z-30 bg-background border-b border-border">
                <div className="max-w-[1200px] mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
                    <Link to="/" className="flex items-center gap-2.5">
                        <img src={logo} alt="" className="size-7 object-contain" />
                        <span className="text-[15px] font-semibold tracking-tight">DevFlow</span>
                    </Link>
                    <nav className="flex items-center gap-1 sm:gap-2" aria-label="Account">
                        <ThemeToggle />
                        <Link to="/login" className="h-9 px-3 inline-flex items-center rounded-md text-[14px] font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                            Log in
                        </Link>
                        <Link to="/signup" className="h-9 px-3.5 inline-flex items-center rounded-md bg-primary text-primary-foreground text-[14px] font-semibold hover:brightness-110 transition">
                            Sign up
                        </Link>
                    </nav>
                </div>
            </header>

            <main>
                {/* First viewport: the promise on the left, the working legend on the right */}
                <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 pb-16 md:pt-20 md:pb-24 lg:py-8 lg:min-h-[calc(100svh-3.5rem)] grid gap-10 lg:gap-12 lg:grid-cols-[5fr_7fr] lg:items-center">
                    <div>
                        <h1 className="text-[clamp(2.5rem,6vw,4.25rem)] font-bold leading-[1.02] tracking-[-0.035em] text-balance">
                            Every issue has a line. Follow it.
                        </h1>
                        <p className="mt-5 text-[17px] leading-relaxed text-muted-foreground max-w-[34rem]">
                            DevFlow is a real-time issue tracker for small teams. Move work across the board and watch your teammates do the same, live.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                            <Link to="/signup" className={primaryButton}>
                                Sign up
                                <ArrowRight className="size-4" strokeWidth={2} />
                            </Link>
                            <Link to="/login" className="text-[15px] font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors">
                                I already have an account
                            </Link>
                        </div>
                        <p className="mt-6 text-[13px] text-muted-foreground">
                            The board beside this is a live sample. Move a card.
                        </p>
                    </div>

                    <LineBookDemo />
                </section>

                {/* How a line runs */}
                <section aria-labelledby="stops-heading" className="border-t border-border">
                    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 md:py-24">
                        <h2 id="stops-heading" className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold tracking-[-0.03em] leading-tight max-w-[22ch] text-balance">
                            From sign-up to shipping in four stops
                        </h2>

                        <ol className="mt-12 grid gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                            {STOPS.map((stop) => (
                                <li key={stop.title} className="min-w-0">
                                    <div className="relative h-5 flex items-center">
                                        <span className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] ${stop.line}`} aria-hidden="true" />
                                        <span className="relative ml-1 bg-background px-1 inline-flex">
                                            <StatusStation status={stop.status} className="size-4" />
                                        </span>
                                    </div>
                                    <h3 className="mt-4 px-2 text-[17px] font-semibold tracking-tight">{stop.title}</h3>
                                    <p className="mt-1.5 px-2 text-[15px] leading-relaxed text-muted-foreground max-w-[32ch]">{stop.body}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* What rides the line */}
                <section aria-labelledby="carries-heading" className="border-t border-border bg-muted/40">
                    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 md:py-24 grid gap-12 lg:grid-cols-[4fr_8fr]">
                        <h2 id="carries-heading" className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold tracking-[-0.03em] leading-tight text-balance">
                            What rides the line
                        </h2>
                        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                            {CARRIES.map((item) => (
                                <div key={item.title}>
                                    <dt className="flex items-center gap-2.5 text-[16px] font-semibold tracking-tight">
                                        <span className={`size-2.5 rounded-full ${item.ink}`} aria-hidden="true" />
                                        {item.title}
                                    </dt>
                                    <dd className="mt-1.5 pl-5 text-[15px] leading-relaxed text-muted-foreground max-w-[38ch]">{item.body}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                {/* Closing: always midnight enamel */}
                <section aria-labelledby="start-heading" className="dark bg-sidebar text-foreground">
                    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 md:py-24">
                        <h2 id="start-heading" className="text-[clamp(2.25rem,5vw,3.5rem)] font-bold tracking-[-0.035em] leading-[1.05]">
                            Start your line.
                        </h2>
                        <div className="mt-6 flex h-[4px] max-w-[22rem]" aria-hidden="true">
                            <span className="flex-1 bg-status-todo" />
                            <span className="flex-1 bg-status-progress" />
                            <span className="flex-1 bg-status-review" />
                            <span className="flex-1 bg-status-done" />
                        </div>
                        <p className="mt-6 text-[17px] text-muted-foreground max-w-[32rem]">
                            Create a workspace, invite your team and move the first issue today.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                            <Link to="/signup" className={primaryButton}>
                                Sign up
                                <ArrowRight className="size-4" strokeWidth={2} />
                            </Link>
                            <Link to="/login" className="text-[15px] font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors">
                                Log in
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-border">
                <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-[13px] text-muted-foreground">
                    <div className="flex items-center gap-2.5">
                        <img src={logo} alt="" className="size-5 object-contain" />
                        <span>DevFlow</span>
                    </div>
                    <p>
                        Built with React, Express, PostgreSQL, Redis and Socket.IO.{" "}
                        <a
                            href="https://github.com/Muhammad-Moiz-Latif/DevFlow"
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground"
                        >
                            Source on GitHub
                        </a>
                    </p>
                </div>
            </footer>
        </div>
    );
}
