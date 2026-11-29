import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import logo from "../../assets/logo.webp";
import { ThemeToggle } from "../../components/ui/ThemeToggle";
import { LineBookDemo } from "../../components/landing/LineBookDemo";
import { RouteMap } from "../../components/landing/RouteMap";
import { RidesTheLine } from "../../components/landing/RidesTheLine";
import { Terminus } from "../../components/landing/Terminus";

/* The page is a line guide: one idea, followed from the first screen to the last. */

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

                {/* How a line runs: one screen on desktop */}
                <section aria-labelledby="stops-heading" className="border-t border-border lg:min-h-[calc(100svh-3.5rem)] lg:flex lg:items-center">
                    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-16 lg:py-8">
                        <h2 id="stops-heading" className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold tracking-[-0.03em] leading-tight text-balance">
                            From sign-up to shipping in four stops
                        </h2>
                        <div className="mt-8">
                            <RouteMap />
                        </div>
                    </div>
                </section>

                {/* What rides the line: one screen on desktop */}
                <section aria-labelledby="carries-heading" className="border-t border-border bg-muted/40 lg:min-h-[calc(100svh-3.5rem)] lg:flex lg:items-center">
                    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-16 lg:py-8">
                        <h2 id="carries-heading" className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold tracking-[-0.03em] leading-tight text-balance">
                            What rides the line
                        </h2>
                        <p className="mt-2 text-[16px] text-muted-foreground">Six things every project carries, shown here with sample data.</p>
                        <div className="mt-8">
                            <RidesTheLine />
                        </div>
                    </div>
                </section>
            </main>

            {/* Closing screen: always midnight enamel, call to action and footer together */}
            <div className="dark bg-sidebar text-foreground lg:min-h-[calc(100svh-3.5rem)] flex flex-col">
                <section aria-labelledby="start-heading" className="flex-1 flex items-center">
                    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-16 lg:py-8 grid gap-12 lg:grid-cols-[5fr_6fr] lg:items-center">
                        <div>
                            <h2 id="start-heading" className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold tracking-[-0.035em] leading-[1.02]">
                                Start your line.
                            </h2>
                            <p className="mt-5 text-[17px] leading-relaxed text-muted-foreground max-w-[30rem]">
                                Four lines in, one workspace out. Create it, invite your team and move the first issue today.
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
                        <Terminus />
                    </div>
                </section>

                <footer className="border-t border-border">
                    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-[13px] text-muted-foreground">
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
        </div>
    );
}
