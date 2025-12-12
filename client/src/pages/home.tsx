import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getEntityState, getHealth, type EntityState, type HealthResponse } from "@/lib/api";
import { ENTITIES } from "@/config/entities";
import { usePageVisibility } from "@/hooks/use-visibility";
import { Thermometer, Wifi, Lightbulb, Package, Settings, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import colabHero from "@/assets/colab-hero.png";
import ClimateView from "@/views/ClimateView";
import ConnectionView from "@/views/ConnectionView";
import ControlsView from "@/views/ControlsView";
import InventoryView from "@/views/InventoryView";
import SettingsView from "@/views/SettingsView";

const POLL_INTERVAL_MS = 4000;
const HEALTH_POLL_INTERVAL_MS = 5000;

type OverlayView = "climate" | "connection" | "controls" | "inventory" | "settings" | null;
type SystemStatus = "operational" | "establishing" | "lost" | "uncommissioned";

function useSystemStatus(isPageVisible: boolean) {
  const query = useQuery<HealthResponse>({
    queryKey: ["health"],
    queryFn: getHealth,
    refetchInterval: isPageVisible ? HEALTH_POLL_INTERVAL_MS : false,
    retry: false,
  });

  let status: SystemStatus = "uncommissioned";
  
  if (query.isLoading) {
    status = "establishing";
  } else if (query.data) {
    if (query.data.backend && query.data.homeAssistant) {
      status = "operational";
    } else if (query.data.backend) {
      status = "lost";
    } else {
      status = "lost";
    }
  } else {
    status = "lost";
  }

  return { status, isLoading: query.isLoading };
}

function useEntityState(entityId: string, isPageVisible: boolean) {
  return useQuery<EntityState>({
    queryKey: ["entity", entityId],
    queryFn: () => getEntityState(entityId),
    refetchInterval: isPageVisible ? POLL_INTERVAL_MS : false,
    retry: false,
  });
}

interface HomeStatusIndicatorProps {
  status: SystemStatus;
}

function HomeStatusIndicator({ status }: HomeStatusIndicatorProps) {
  if (status === "operational") return null;

  const config = {
    uncommissioned: {
      bg: "bg-muted",
      text: "text-muted-foreground",
      message: "Uncommissioned",
    },
    establishing: {
      bg: "bg-status-away/20",
      text: "text-status-away",
      message: "Establishing Connection...",
    },
    lost: {
      bg: "bg-status-busy/20",
      text: "text-status-busy",
      message: "Connection Lost",
    },
    operational: {
      bg: "bg-status-online/20",
      text: "text-status-online",
      message: "Systems Operational",
    },
  }[status];

  return (
    <div 
      className="absolute top-4 right-4 z-10"
      data-testid="status-indicator"
    >
      <Badge variant="outline" className={`${config.bg} ${config.text} border-0`}>
        {config.message}
      </Badge>
    </div>
  );
}

interface MenuRowProps {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
  onClick: () => void;
  testId: string;
}

function MenuRow({ icon: Icon, title, subtitle, onClick, testId }: MenuRowProps) {
  return (
    <div 
      className="flex items-center justify-between py-4 px-4 hover-elevate active-elevate-2 cursor-pointer border-b border-border last:border-b-0"
      onClick={onClick}
      data-testid={testId}
    >
      <div className="flex items-center gap-4">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <div>
          <span className="text-base font-medium">{title}</span>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
      </div>
      <ChevronRight className="h-5 w-5 text-muted-foreground" />
    </div>
  );
}

export default function Home() {
  const [activeView, setActiveView] = useState<OverlayView>(null);
  const isPageVisible = usePageVisibility();
  const { status } = useSystemStatus(isPageVisible);
  
  const climate = useEntityState(ENTITIES.climate.main, isPageVisible);
  const connection = useEntityState(ENTITIES.connection.connected, isPageVisible);

  const currentTemp = climate.data?.attributes?.current_temperature as number | undefined;
  const climateMode = climate.data?.state;
  const isConnected = connection.data?.state === "on";

  const climateSubtitle = currentTemp !== undefined 
    ? `${climateMode ? climateMode.charAt(0).toUpperCase() + climateMode.slice(1) : "Active"} · ${currentTemp}°F`
    : undefined;

  const connectionSubtitle = isConnected ? "Connected" : connection.isError ? undefined : "Disconnected";

  const closeOverlay = () => setActiveView(null);

  return (
    <>
      <div className="min-h-screen bg-background flex flex-col">
        <div className="relative h-64 overflow-hidden bg-black flex-shrink-0">
          <HomeStatusIndicator status={status} />
          <img 
            src={colabHero} 
            alt="COLAB Container" 
            className="w-full h-full object-cover object-center opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4">
            <h1 className="text-2xl font-bold tracking-wider text-white drop-shadow-lg">COLAB</h1>
            <p className="text-sm text-white/70">Control Panel</p>
          </div>
        </div>

        <div className="flex-1 px-4 py-2">
          <div className="max-w-lg mx-auto">
            <MenuRow 
              icon={Thermometer}
              title="Climate"
              subtitle={climateSubtitle}
              onClick={() => setActiveView("climate")}
              testId="menu-climate"
            />
            <MenuRow 
              icon={Wifi}
              title="Connection"
              subtitle={connectionSubtitle}
              onClick={() => setActiveView("connection")}
              testId="menu-connection"
            />
            <MenuRow 
              icon={Lightbulb}
              title="Controls"
              onClick={() => setActiveView("controls")}
              testId="menu-controls"
            />
            <MenuRow 
              icon={Package}
              title="Inventory"
              onClick={() => setActiveView("inventory")}
              testId="menu-inventory"
            />
            <MenuRow 
              icon={Settings}
              title="Settings"
              onClick={() => setActiveView("settings")}
              testId="menu-settings"
            />
          </div>
        </div>
      </div>

      {activeView === "climate" && <ClimateView onBack={closeOverlay} />}
      {activeView === "connection" && <ConnectionView onBack={closeOverlay} />}
      {activeView === "controls" && <ControlsView onBack={closeOverlay} />}
      {activeView === "inventory" && <InventoryView onBack={closeOverlay} />}
      {activeView === "settings" && <SettingsView onBack={closeOverlay} />}
    </>
  );
}
