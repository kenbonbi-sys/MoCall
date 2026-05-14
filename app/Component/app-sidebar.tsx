"use client"

import * as React from "react"
import {
  Home,
  BarChart3,
  Gamepad2,
  FileText,
  Users,
  LifeBuoy,
  Mail,
  ClipboardList,
} from "lucide-react"
import { usePathname } from "next/navigation"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { authClient } from "@/lib/auth-client"
import Link from "next/link"

function SidebarHeaderContent() {
  return (
    <div className="flex items-center gap-2 px-2 py-2 group-data-[collapsible=icon]:justify-center">
      <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
        <span className="truncate font-semibold">Admin Dashboard</span>
        <span className="truncate text-xs text-sidebar-foreground/70">CIO Platform</span>
      </div>
    </div>
  )
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const [user, setUser] = React.useState<{
    name: string
    email: string
    avatar: string
  } | null>(null)

  React.useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await authClient.getSession()
        if (data?.user) {
          setUser({
            name: data.user.name || "Admin",
            email: data.user.email || "",
            avatar: data.user.image || "/profile-avatar.png",
          })
        }
      } catch (error) {
        console.error("Failed to fetch user:", error)
      }
    }
    fetchUser()
  }, [])

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarHeaderContent />
      </SidebarHeader>
      <SidebarContent>
        {/* Quick Navigation Group */}
        <SidebarGroup>
          <SidebarGroupLabel>Quick Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/"}>
                  <Link href="/">
                    <Home />
                    <span>Homepage</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Tracking Group */}
        <SidebarGroup>
          <SidebarGroupLabel>Tracking</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/dashboard/traffic-measurement" || pathname?.startsWith("/dashboard/traffic-measurement")}>
                  <Link href="/dashboard/traffic-measurement">
                    <BarChart3 />
                    <span>Traffic Measurement</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/dashboard/monitoring" || pathname?.startsWith("/dashboard/monitoring")}>
                  <Link href="/dashboard/monitoring">
                    <ClipboardList />
                    <span>Monitoring</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Management Group */}
        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/dashboard/insight" || (pathname?.startsWith("/dashboard/insight") && !pathname?.startsWith("/dashboard/insight/newsletter"))}>
                  <Link href="/dashboard/insight">
                    <FileText />
                    <span>Insight</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/dashboard/insight/newsletter" || pathname?.startsWith("/dashboard/insight/newsletter")}>
                  <Link href="/dashboard/insight/newsletter">
                    <Mail />
                    <span>Newsletter</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/dashboard/author" || pathname?.startsWith("/dashboard/author")}>
                  <Link href="/dashboard/author">
                    <Users />
                    <span>Author</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/dashboard/cbmc" || pathname?.startsWith("/dashboard/cbmc")}>
                  <Link href="/dashboard/cbmc">
                    <Gamepad2 />
                    <span>CBMC</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Support Group */}
        <SidebarGroup>
          <SidebarGroupLabel>Support</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/dashboard/help"}>
                  <Link href="/dashboard/help">
                    <LifeBuoy />
                    <span>Helps</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>
      <SidebarFooter>
        {user && <NavUser user={user} />}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
