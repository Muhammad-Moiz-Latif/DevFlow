// pages/NotFound.tsx
import { Link, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import logo from "@/assets/logo.webp";
import { ThemeToggle } from "../../../components/ui/ThemeToggle";

export function NotFound() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <header className="h-14 px-4 sm:px-6 flex items-center justify-between border-b border-border">
                <Link to="/" className="flex items-center gap-2.5">
                    <img src={logo} alt="" className="size-7 object-contain" />
                    <span className="text-[15px] font-semibold tracking-tight">DevFlow</span>
                </Link>
                <ThemeToggle />
            </header>

            <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-16">
                <div className="w-full max-w-[520px]">
                    {/* The line stops short: a dashed gap where the stop should be */}
                    <div className="flex items-center h-5 mb-8" aria-hidden="true">
                        <span className="h-[3px] flex-1 bg-status-progress" />
                        <span className="mx-2 size-4 rounded-full border-[1.5px] border-dashed border-status-todo" />
                        <span className="h-[3px] w-1/4 border-t-[3px] border-dashed border-status-todo" />
                    </div>

                    <p className="text-[15px] font-medium text-muted-foreground tabular-nums">Error 404</p>
                    <h1 className="mt-1 text-[clamp(2rem,5vw,3rem)] font-bold tracking-[-0.035em] leading-[1.05] text-balance">
                        This stop isn't on the line.
                    </h1>
                    <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">
                        The page you were looking for doesn't exist or has moved. Head back and pick up your line from there.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        <Link
                            to="/"
                            className="inline-flex items-center justify-center h-11 px-5 rounded-md bg-primary text-primary-foreground text-[15px] font-semibold hover:brightness-110 transition"
                        >
                            Back to DevFlow
                        </Link>
                        <button
                            onClick={() => navigate(-1)}
                            className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-md border border-input text-[15px] font-medium text-foreground hover:bg-accent transition-colors"
                        >
                            <ArrowLeft className="size-4" strokeWidth={1.8} />
                            Go back
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
