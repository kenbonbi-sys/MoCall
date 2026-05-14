"use client";

import { usePathname } from "next/navigation";

const routeTitles: Record<string, string> = {
    "/dashboard/traffic-measurement": "Traffic Measurement",
    "/dashboard/monitoring": "Monitoring",
    "/dashboard/insight": "Insight",
    "/dashboard/author": "Author",
    "/dashboard/cbmc": "CBMC",
};

export function DashboardTitle() {
    const pathname = usePathname();

    // Find the matching title or default to "Dashboard"
    // We check if the pathname starts with the key to handle nested routes like /dashboard/insight/[id]
    const currentPath = Object.keys(routeTitles).find((path) =>
        pathname === path || pathname.startsWith(`${path}/`)
    );

    const title = currentPath ? routeTitles[currentPath] : "Dashboard";

    return (
        <h1 className="text-lg font-bold text-foreground">{title}</h1>
    );
}
