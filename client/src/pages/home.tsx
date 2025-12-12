import { useState, useRef, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getEntityState, getHealth, runSetup, type EntityState, type HealthResponse } from "@/lib/api";
import { SIMULATION_CLIMATE, SIMULATION_CONNECTION } from "@/config/simulation-data";
import { ENTITIES } from "@/config/entities";
import { usePageVisibility } from "@/hooks/use-visibility";
import { useSimulation } from "@/hooks/use-simulation";
import { useOrientation } from "@/hooks/use-orientation";
import { Thermometer, Wifi, Lightbulb, Package, Settings, ChevronRight, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import colabHero from "@/assets/colab-hero.png";
import ClimateView from "@/views/ClimateView";
import ConnectionView from "@/views/ConnectionView";
import ControlsView from "@/views/ControlsView";
import InventoryView from "@/views/InventoryView";
import SettingsView from "@/views/SettingsView";
import LandscapeShell from "@/components/LandscapeShell";

const POLL_INTERVAL_MS = 4000;
const HEALTH_POLL_INTERVAL_MS = 5000;
const LONG_PRESS_DURATION_MS = 5000;

type OverlayView = "climate" | "connection" | "controls" | "inventory" | "settings" | null;
type SystemStatus = "operational" | "establishing" | "lost" | "uncommissioned";

function useSystemStatus(isPageVisible: boolean) {
  const query = useQuery<HealthResponse>({
    queryKey: ["health"],
    queryFn: getHealth,
    refetchInterval: isPageVisible ? HEALTH_POLL_INTERVAL_MS : false,
    retry: false,
    staleTime: HEALTH_POLL_INTERVAL_MS - 500,
    placeholderData: (previousData) => previousData,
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
    staleTime: POLL_INTERVAL_MS - 500,
    placeholderData: (previousData) => previousData,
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
        <div className="min-h-[2.75rem] flex flex-col justify-center">
          <span className="text-base font-medium">{title}</span>
          <p className={`text-sm text-muted-foreground ${subtitle ? 'visible' : 'invisible'}`}>
            {subtitle || '\u00A0'}
          </p>
        </div>
      </div>
      <ChevronRight className="h-5 w-5 text-muted-foreground" />
    </div>
  );
}

function useLongPress(callback: () => void, duration: number = LONG_PRESS_DURATION_MS) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPressed = useRef(false);

  const start = useCallback(() => {
    isPressed.current = true;
    timerRef.current = setTimeout(() => {
      if (isPressed.current) {
        callback();
      }
    }, duration);
  }, [callback, duration]);

  const cancel = useCallback(() => {
    isPressed.current = false;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  return {
    onMouseDown: start,
    onMouseUp: cancel,
    onMouseLeave: cancel,
    onTouchStart: start,
    onTouchEnd: cancel,
    onTouchCancel: cancel,
  };
}

export default function Home() {
  const [activeView, setActiveView] = useState<OverlayView>(null);
  const [showPasscodeDialog, setShowPasscodeDialog] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState(false);
  const [showSetupWizard, setShowSetupWizard] = useState(false);
  const [setupState, setSetupState] = useState<"idle" | "running" | "success" | "error">("idle");
  const [setupError, setSetupError] = useState<string | null>(null);
  
  const isPageVisible = usePageVisibility();
  const { status: realStatus } = useSystemStatus(isPageVisible);
  const { isSimulation, toggleSimulation } = useSimulation();
  const queryClient = useQueryClient();
  const orientation = useOrientation();
  
  const climate = useEntityState(ENTITIES.climate.main, isPageVisible);
  const connection = useEntityState(ENTITIES.connection.connected, isPageVisible);

  const status: SystemStatus = isSimulation ? "operational" : realStatus;

  const currentTemp = isSimulation 
    ? (SIMULATION_CLIMATE.attributes?.current_temperature as number)
    : (climate.data?.attributes?.current_temperature as number | undefined);
  const climateMode = isSimulation 
    ? (SIMULATION_CLIMATE.attributes?.hvac_action as string)
    : climate.data?.state;
  const isConnected = isSimulation 
    ? true 
    : connection.data?.state === "on";

  const isSystemDown = status !== "operational" && status !== "establishing";
  
  const climateSubtitle = currentTemp !== undefined 
    ? `${climateMode ? climateMode.charAt(0).toUpperCase() + climateMode.slice(1) : "Active"} · ${currentTemp}°F`
    : isSystemDown ? "Not Configured" : undefined;

  const connectionSubtitle = isConnected 
    ? "Connected" 
    : isSystemDown 
      ? "Not Configured" 
      : "Disconnected";

  const closeOverlay = () => setActiveView(null);

  const handleLongPress = useCallback(() => {
    if (isSimulation) {
      toggleSimulation("");
    } else {
      setPasscode("");
      setPasscodeError(false);
      setShowPasscodeDialog(true);
    }
  }, [isSimulation, toggleSimulation]);

  const handlePasscodeSubmit = () => {
    const success = toggleSimulation(passcode);
    if (success) {
      setShowPasscodeDialog(false);
      setPasscode("");
      setPasscodeError(false);
    } else {
      setPasscodeError(true);
    }
  };

  const longPressHandlers = useLongPress(handleLongPress);

  const handleInitiateSetup = () => {
    setSetupState("idle");
    setSetupError(null);
    setShowSetupWizard(true);
  };

  const handleRunSetup = async () => {
    setSetupState("running");
    setSetupError(null);
    
    try {
      const result = await runSetup();
      
      if (result.ok) {
        setSetupState("success");
        queryClient.invalidateQueries({ queryKey: ["health"] });
        setTimeout(() => {
          setShowSetupWizard(false);
        }, 1500);
      } else {
        setSetupState("error");
        setSetupError(result.error || "Setup failed");
      }
    } catch (err) {
      setSetupState("error");
      setSetupError(err instanceof Error ? err.message : "Setup failed");
    }
  };

  const handleCloseSetupWizard = () => {
    if (setupState !== "running") {
      setShowSetupWizard(false);
      setSetupState("idle");
      setSetupError(null);
    }
  };

  const showSetupCTA = !isSimulation && status === "lost";

  const portraitLayout = (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <div className="relative min-h-[35vh] flex-shrink-0 overflow-hidden bg-black">
        <HomeStatusIndicator status={status} />
        <img 
          src={colabHero} 
          alt="COLAB Container" 
          className="w-full h-full object-cover object-center opacity-90 select-none pointer-events-none"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        <div 
          className="absolute bottom-6 left-5 cursor-default"
          {...longPressHandlers}
          data-testid="hero-trigger"
        >
          <h1 className="text-2xl font-bold tracking-wider text-white drop-shadow-lg">COLAB</h1>
          <p className="text-sm text-white/70">Control Panel</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col px-5 py-6 overflow-y-auto">
        <div className="max-w-lg mx-auto w-full flex-1 flex flex-col">
          {showSetupCTA && (
            <div className="pb-4">
              <Button 
                onClick={handleInitiateSetup}
                className="w-full h-14 text-base"
                data-testid="button-home-setup"
              >
                Initialize COLAB Setup
              </Button>
            </div>
          )}
          <div className="flex-1 flex flex-col justify-evenly gap-1">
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
    </div>
  );

  return (
    <>
      {orientation === "landscape" ? (
        <LandscapeShell
          status={status}
          climateSubtitle={climateSubtitle}
          connectionSubtitle={connectionSubtitle}
          showSetupCTA={showSetupCTA}
          activeView={activeView}
          onOpenView={setActiveView}
          onCloseView={closeOverlay}
          onInitiateSetup={handleInitiateSetup}
          longPressHandlers={longPressHandlers}
        />
      ) : (
        <>
          {portraitLayout}
          {activeView === "climate" && <ClimateView onBack={closeOverlay} />}
          {activeView === "connection" && <ConnectionView onBack={closeOverlay} />}
          {activeView === "controls" && <ControlsView onBack={closeOverlay} />}
          {activeView === "inventory" && <InventoryView onBack={closeOverlay} />}
          {activeView === "settings" && <SettingsView onBack={closeOverlay} />}
        </>
      )}

      <Dialog open={showPasscodeDialog} onOpenChange={setShowPasscodeDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Enter Passcode</DialogTitle>
            <DialogDescription>
              Enter the passcode to enable simulation mode.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input
              type="password"
              placeholder="Passcode"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setPasscodeError(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handlePasscodeSubmit();
                }
              }}
              className={passcodeError ? "border-status-busy" : ""}
              data-testid="input-passcode"
            />
            {passcodeError && (
              <p className="text-sm text-status-busy">Invalid passcode</p>
            )}
            <Button 
              onClick={handlePasscodeSubmit} 
              className="w-full"
              data-testid="button-submit-passcode"
            >
              Submit
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showSetupWizard} onOpenChange={handleCloseSetupWizard}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>COLAB Setup</DialogTitle>
            <DialogDescription>
              Establish connection to local hardware controller.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-6">
            {setupState === "idle" && (
              <div className="text-center space-y-4">
                <p className="text-sm text-muted-foreground">
                  This will attempt to connect to the COLAB controller and verify all hardware connections.
                </p>
                <Button 
                  onClick={handleRunSetup} 
                  className="w-full"
                  data-testid="button-run-setup"
                >
                  Begin Setup
                </Button>
              </div>
            )}
            
            {setupState === "running" && (
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Establishing connection...</p>
              </div>
            )}
            
            {setupState === "success" && (
              <div className="flex flex-col items-center gap-4">
                <CheckCircle2 className="h-12 w-12 text-status-online" />
                <p className="text-sm text-status-online">Setup complete!</p>
              </div>
            )}
            
            {setupState === "error" && (
              <div className="flex flex-col items-center gap-4">
                <XCircle className="h-12 w-12 text-status-busy" />
                <p className="text-sm text-status-busy">{setupError || "Setup failed"}</p>
                <Button 
                  onClick={handleRunSetup} 
                  variant="outline"
                  className="w-full"
                  data-testid="button-retry-setup"
                >
                  Retry
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
