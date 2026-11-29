import { createContext, useContext, useEffect, useState } from "react";
import io, { Socket } from 'socket.io-client';
import { useAuthStore } from "../stores/auth-store";

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: React.ReactNode }) {
    const [socket, setSocket] = useState<Socket | null>(null);
    // Only the logged-in *state* matters here. Depending on the token itself would tear the socket down
    // (losing the room, presence and any drag in progress) every time the 15-minute access token refreshes.
    const isAuthenticated = useAuthStore((state) => !!state.accessToken);

    useEffect(() => {
        if (!isAuthenticated) return;

        const s = io(import.meta.env.VITE_SOCKET_URL, {
            // A function, so every (re)connection handshake sends the *current* token, not the one from first connect.
            auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
        });

        // If the handshake was rejected because the token had expired, retry as soon as a fresh one is stored.
        const unsubscribe = useAuthStore.subscribe((state, prev) => {
            if (state.accessToken && state.accessToken !== prev.accessToken && !s.connected) {
                s.connect();
            }
        });

        setSocket(s);

        return () => {
            unsubscribe();
            s.disconnect(); // only on logout / provider unmount
            setSocket(null);
        };
    }, [isAuthenticated]);

    return (
        <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
    );
}

export const useSocket = () => {
    return useContext(SocketContext)
};
