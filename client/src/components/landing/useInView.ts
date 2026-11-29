import { useEffect, useRef, useState } from "react";

/** True once the element has scrolled into view. It stays true: reveals play once, never again. */
export function useSeen<T extends HTMLElement>(threshold = 0.3) {
    const ref = useRef<T>(null);
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node || !("IntersectionObserver" in window)) {
            setSeen(true);
            return;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setSeen(true);
                    observer.disconnect();
                }
            },
            { threshold },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [threshold]);

    return [ref, seen] as const;
}
