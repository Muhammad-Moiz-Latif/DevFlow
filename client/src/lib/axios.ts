import axios from "axios";
import { useAuthStore } from "../stores/auth-store";


export const publicApi = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true
});

export const privateApi = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true
});


privateApi.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
});


// Only one refresh request may be in flight at a time. If several requests 401 together (e.g. the
// dashboard fires 5 queries when the access token has just expired), they all wait for the same
// refresh instead of each rotating the refresh token and invalidating one another.
let refreshPromise: Promise<string> | null = null;

const refreshAccessToken = (): Promise<string> => {
    if (!refreshPromise) {
        refreshPromise = publicApi
            .get('/auth/refresh-access-token')
            .then((response) => {
                const newAccessToken = response.data.access_token as string;
                useAuthStore.getState().setAccessToken(newAccessToken);
                return newAccessToken;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
};

privateApi.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
            originalRequest._retry = true
            try {
                const newAccessToken = await refreshAccessToken();
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

                return privateApi(originalRequest)
            } catch {
                useAuthStore.getState().clearAuth();
                // Public pages (landing, auth, invitations) must remain available to logged-out visitors.
                if (!['/', '/login', '/signup', '/accept-invitation'].includes(window.location.pathname)) {
                    window.location.href = '/login'
                }
            }
        }

        return Promise.reject(error);
    }
)