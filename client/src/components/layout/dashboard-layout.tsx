import { useState } from "react"
import { Navbar } from "./navbar"
import { Sidebar } from "./sidebar"
import { Outlet } from "react-router";

export const DashboardLayout = () => {
    const [isRetracted, setIsRetracted] = useState(false);

    return (
        <div className="min-h-screen bg-background relative overflow-x-hidden">
            <Navbar isRetracted={isRetracted} />
            <Sidebar isRetracted={isRetracted} setIsRetracted={setIsRetracted} />

            <main className={`transition-[margin] duration-200 ease-out pt-14 min-h-screen ${isRetracted ? "ml-20" : "ml-56"}`}>
                <div className="p-6">
                    <Outlet />
                </div>
            </main>
        </div>
    )
};
