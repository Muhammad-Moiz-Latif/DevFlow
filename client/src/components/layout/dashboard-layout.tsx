import { useState } from "react"
import { Navbar } from "./navbar"
import { Sidebar } from "./sidebar"
import { Outlet } from "react-router";

export const DashboardLayout = () => {
    const [isRetracted, setIsRetracted] = useState(false);
    // Below the md breakpoint the sidebar is a slide-over drawer.
    const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

    return (
        <div className="min-h-screen bg-background relative overflow-x-hidden">
            <Navbar isRetracted={isRetracted} onOpenMenu={() => setIsMobileNavOpen(true)} />
            <Sidebar
                isRetracted={isRetracted}
                setIsRetracted={setIsRetracted}
                mobileOpen={isMobileNavOpen}
                onCloseMobile={() => setIsMobileNavOpen(false)}
            />

            <main className={`transition-[margin] duration-200 ease-out pt-14 min-h-screen ml-0 ${isRetracted ? "md:ml-20" : "md:ml-56"}`}>
                <div className="p-4 md:p-6">
                    <Outlet />
                </div>
            </main>
        </div>
    )
};
