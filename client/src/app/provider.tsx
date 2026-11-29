import { RouterProvider } from "react-router"
import { router } from "./router"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "react-hot-toast";
import { useEffect } from "react";
import { useAuthStore } from "../stores/auth-store";
import { privateApi } from "../lib/axios";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { SocketProvider } from "../context/socketContext";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Avoid refetching the same data on every mount / quick tab switch. Queries that must always be
            // fresh on visit (board, notifications, my issues) opt out with `staleTime: 0`.
            staleTime: 30 * 1000,
            retry: 1,
        },
    },
});

export const CustomProvider = () => {
    const setAuth = useAuthStore((state) => state.setAuth)
    const clearAuth = useAuthStore((state) => state.clearAuth)

    useEffect(() => {
        async function getMyData() {
            try {

                const response = await privateApi.get('/auth/me');
                if (response.data.success) {
                    const currentToken = useAuthStore.getState().accessToken;
                    if (!currentToken) {
                        clearAuth();
                        return;
                    }
                    setAuth({
                        _id: response.data.data.id,
                        image: response.data.data.img,
                        username: response.data.data.name,
                        email: response.data.data.email
                    }, currentToken);
                }
            } catch {
                // Expected for logged-out visitors (no/expired session): just make sure local auth state is clean.
                clearAuth();
            }
        }
        getMyData();
    }, []); // runs once on mount, not tied to accessToken


    return (
        <QueryClientProvider client={queryClient}>
            <SocketProvider>
                <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
                    <Toaster />
                    <RouterProvider router={router} />
                </GoogleOAuthProvider>
            </SocketProvider>
        </QueryClientProvider>
    )
}