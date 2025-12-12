import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Lightbulb,
  Home,
  Zap,
  Settings,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import type { SystemStatus } from "@shared/schema";

const navigationItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Devices",
    url: "/devices",
    icon: Lightbulb,
  },
  {
    title: "Rooms",
    url: "/rooms",
    icon: Home,
  },
  {
    title: "Automations",
    url: "/automations",
    icon: Zap,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
];

interface AppSidebarProps {
  systemStatus?: SystemStatus;
}

export function AppSidebar({ systemStatus }: AppSidebarProps) {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-foreground">
            <span className="text-lg font-bold text-background tracking-wider">C</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-semibold tracking-wider">ColabOS</span>
            <span className="text-xs text-muted-foreground">Control Panel</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-widest text-muted-foreground px-6">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className="h-12 px-6 gap-3"
                      data-testid={`nav-${item.title.toLowerCase()}`}
                    >
                      <Link href={item.url}>
                        <item.icon className="h-5 w-5" />
                        <span className="text-sm font-medium">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-6">
        <div className="flex items-center gap-3">
          {systemStatus?.homeAssistantConnected ? (
            <>
              <Wifi className="h-4 w-4 text-status-online" />
              <span className="text-xs text-muted-foreground">Connected</span>
              <Badge variant="secondary" className="ml-auto text-xs">
                {systemStatus.deviceCount} devices
              </Badge>
            </>
          ) : (
            <>
              <WifiOff className="h-4 w-4 text-status-offline" />
              <span className="text-xs text-muted-foreground">Disconnected</span>
            </>
          )}
        </div>
        {systemStatus?.homeAssistantVersion && (
          <span className="text-xs text-muted-foreground mt-2">
            HA v{systemStatus.homeAssistantVersion}
          </span>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
