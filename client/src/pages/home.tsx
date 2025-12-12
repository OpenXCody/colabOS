import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getEntityState, getHealth, type EntityState, type HealthResponse } from "@/lib/api";
import { ENTITIES } from "@/config/entities";
import { usePageVisibility } from "@/hooks/use-visibility";
import { Thermometer, Wifi, Lightbulb, Package, Settings, ChevronRight, CircleCheck, CircleAlert, CircleX } from "lucide-react";
import colabHero from "@/assets/colab-hero.png";
import ClimateView from "@/views/ClimateView";
import ConnectionView from "@/views/ConnectionView";
import ControlsView from "@/views/ControlsView";
import InventoryView from "@/views/InventoryView";
import SettingsView from "@/views/SettingsView";

const POLL_INTERVAL_MS = 4000;
const HEALTH_POLL_INTERVAL_MS = 5000;

type OverlayView = "climate" | "connection" | "controls" | "inventory" | "settings" | null;
type ConnectionStatus = "online" | "degraded" | "offline";

function useHealthStatus(isPageVisible: boolean) {
  const query = useQuery<HealthResponse>({
    queryKey: ["health"],
    queryFn: getHealth,
    refetchInterval: isPageVisible ? HEALTH_POLL_INTERVAL_MS : false,
    retry: false,
  });

  let status: ConnectionStatus = "offline";
  if (query.data) {
    if (query.data.backend && query.data.homeAssistant) {
      status = "online";
    } else if (query.data.backend) {
      status = "degraded";
    }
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

interface StatusBannerProps {
  status: ConnectionStatus;
  isLoading: boolean;
}

function StatusBanner({ status, isLoading }: StatusBannerProps) {
  if (isLoading) return null;

  const config = {
    online: {
      bg: "bg-status-online/10",
      text: "text-status-online",
      icon: CircleCheck,
      message: "All systems operational",
    },
    degraded: {
      bg: "bg-status-away/10",
      text: "text-status-away",
      icon: CircleAlert,
      message: "Home Assistant unreachable",
    },
    offline: {
      bg: "bg-status-busy/10",
      text: "text-status-busy",
      icon: CircleX,
      message: "Backend unreachable",
    },
  }[status];

  const Icon = config.icon;

  return (
    <div 
      className={`${config.bg} ${config.text} px-4 py-2 flex items-center justify-center gap-2 text-sm`}
      data-testid="status-banner"
    >
      <Icon className="h-4 w-4" />
      <span>{config.message}</span>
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
  const { status, isLoading: healthLoading } = useHealthStatus(isPageVisible);
  
  const hvac = useEntityState(ENTITIES.hvac.main, isPageVisible);
  const starlink = useEntityState(ENTITIES.starlink.connected, isPageVisible);

  const currentTemp = hvac.data?.attributes?.current_temperature as number | undefined;
  const hvacMode = hvac.data?.state;
  const isConnected = starlink.data?.state === "on";

  const climateSubtitle = currentTemp !== undefined 
    ? `${hvacMode ? hvacMode.charAt(0).toUpperCase() + hvacMode.slice(1) : "Active"} · ${currentTemp}°F`
    : undefined;

  const connectionSubtitle = isConnected ? "Starlink connected" : starlink.isError ? undefined : "Disconnected";

  const closeOverlay = () => setActiveView(null);

  return (
    <>
      <div className="min-h-screen bg-background flex flex-col">
        <StatusBanner status={status} isLoading={healthLoading} />
        
        <div className="relative h-64 overflow-hidden bg-black flex-shrink-0">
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
