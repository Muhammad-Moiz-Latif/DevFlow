import { Moon, Sun } from "lucide-react";
import { useThemeStore } from "../../stores/theme-store";

export const ThemeToggle = () => {
    const mode = useThemeStore((state) => state.mode);
    const toggle = useThemeStore((state) => state.toggle);
    const next = mode === 'dark' ? 'light' : 'dark';

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={`Switch to ${next} theme`}
            title={`Switch to ${next} theme`}
            className="size-9 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        >
            {mode === 'dark' ? <Sun className="size-4" strokeWidth={1.8} /> : <Moon className="size-4" strokeWidth={1.8} />}
        </button>
    );
};
