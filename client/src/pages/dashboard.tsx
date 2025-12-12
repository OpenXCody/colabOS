import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getEntityState, callService, getHealth, type EntityState, type HealthResponse } from "@/lib/api";
import { ENTITIES } from "@/config/entities";
import { usePageVisibility } from "@/hooks/use-visibility";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Thermometer, Lightbulb, Wifi, AlertCircle, Lock, Unlock, CircleCheck, CircleAlert, CircleX } from "lucide-react";

const POLL_INTERVAL_MS = 4000;
const HEALTH_POLL_INTERVAL_MS = 5000;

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

function useEntityState(entityId: string, isPageVisible: boolean) {
  return useQuery<EntityState>({
    queryKey: ["entity", entityId],
    queryFn: () => getEntityState(entityId),
    refetchInterval: isPageVisible ? POLL_INTERVAL_MS : false,
    retry: false,
  });
}

function NotConfigured() {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <AlertCircle className="h-4 w-4" />
      <span className="text-sm">Not configured (set up in Home Assistant)</span>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-6 w-16" />
    </div>
  );
}

interface HvacCardProps {
  unlocked: boolean;
  isPageVisible: boolean;
}

function HvacCard({ unlocked, isPageVisible }: HvacCardProps) {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useEntityState(ENTITIES.hvac.main, isPageVisible);

  const currentTemp = data?.attributes?.current_temperature as number | undefined;
  const targetTemp = data?.attributes?.temperature as number | undefined;
  const hvacMode = data?.attributes?.hvac_mode as string | undefined;
  const hvacModes = data?.attributes?.hvac_modes as string[] | undefined;
  const minTemp = (data?.attributes?.min_temp as number) ?? 16;
  const maxTemp = (data?.attributes?.max_temp as number) ?? 30;
  const state = data?.state;

  const setModeMutation = useMutation({
    mutationFn: (mode: string) => 
      callService("climate", "set_hvac_mode", { 
        entity_id: ENTITIES.hvac.main, 
        hvac_mode: mode 
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entity", ENTITIES.hvac.main] });
    },
  });

  const setTempMutation = useMutation({
    mutationFn: (temperature: number) => 
      callService("climate", "set_temperature", { 
        entity_id: ENTITIES.hvac.main, 
        temperature 
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entity", ENTITIES.hvac.main] });
    },
  });

  const handleModeChange = (mode: string) => {
    setModeMutation.mutate(mode);
  };

  const handleTempChange = (values: number[]) => {
    if (values[0] !== undefined) {
      setTempMutation.mutate(values[0]);
    }
  };

  const isDisabled = !unlocked || setModeMutation.isPending || setTempMutation.isPending;

  return (
    <Card data-testid="card-hvac">
      <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
          <Thermometer className="h-5 w-5" />
        </div>
        <CardTitle className="text-lg font-medium">HVAC</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingState />
        ) : isError ? (
          <NotConfigured />
        ) : (
          <div className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-semibold">
                {currentTemp !== undefined ? `${currentTemp}°` : "--"}
              </span>
              {targetTemp !== undefined && (
                <span className="text-muted-foreground">
                  / {targetTemp}° target
                </span>
              )}
            </div>
            
            <div className={`space-y-4 ${!unlocked ? "opacity-50" : ""}`}>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Mode</Label>
                <Select 
                  value={hvacMode || state || ""} 
                  onValueChange={handleModeChange}
                  disabled={isDisabled}
                >
                  <SelectTrigger data-testid="select-hvac-mode">
                    <SelectValue placeholder="Select mode" />
                  </SelectTrigger>
                  <SelectContent>
                    {(hvacModes || ["off", "heat", "cool", "auto"]).map((mode) => (
                      <SelectItem key={mode} value={mode}>
                        {mode.charAt(0).toUpperCase() + mode.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground">Target Temperature</Label>
                  <span className="text-xs text-muted-foreground">{targetTemp ?? minTemp}°</span>
                </div>
                <Slider
                  value={[targetTemp ?? minTemp]}
                  min={minTemp}
                  max={maxTemp}
                  step={0.5}
                  onValueCommit={handleTempChange}
                  disabled={isDisabled}
                  data-testid="slider-hvac-temp"
                />
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface LightsCardProps {
  unlocked: boolean;
  isPageVisible: boolean;
}

function LightsCard({ unlocked, isPageVisible }: LightsCardProps) {
  const queryClient = useQueryClient();
  const ceiling = useEntityState(ENTITIES.lights.ceiling, isPageVisible);
  const workbench = useEntityState(ENTITIES.lights.workbench, isPageVisible);

  const isLoading = ceiling.isLoading || workbench.isLoading;
  const allError = ceiling.isError && workbench.isError;

  const toggleMutation = useMutation({
    mutationFn: (entityId: string) => 
      callService("light", "toggle", { entity_id: entityId }),
    onSuccess: (_data, entityId) => {
      queryClient.invalidateQueries({ queryKey: ["entity", entityId] });
    },
  });

  const brightnessMutation = useMutation({
    mutationFn: ({ entityId, brightness }: { entityId: string; brightness: number }) => 
      callService("light", "turn_on", { 
        entity_id: entityId, 
        brightness_pct: brightness 
      }),
    onSuccess: (_data, { entityId }) => {
      queryClient.invalidateQueries({ queryKey: ["entity", entityId] });
    },
  });

  const lights = [
    { name: "Ceiling", entityId: ENTITIES.lights.ceiling, data: ceiling.data, isError: ceiling.isError },
    { name: "Workbench", entityId: ENTITIES.lights.workbench, data: workbench.data, isError: workbench.isError },
  ];

  const isDisabled = !unlocked || toggleMutation.isPending || brightnessMutation.isPending;

  return (
    <Card data-testid="card-lights">
      <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
          <Lightbulb className="h-5 w-5" />
        </div>
        <CardTitle className="text-lg font-medium">Lights</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingState />
        ) : allError ? (
          <NotConfigured />
        ) : (
          <div className="space-y-4">
            {lights.map((light) => {
              if (light.isError) {
                return (
                  <div key={light.name} className="flex items-center justify-between">
                    <span className="text-sm">{light.name}</span>
                    <span className="text-xs text-muted-foreground">Not configured</span>
                  </div>
                );
              }

              const isOn = light.data?.state === "on";
              const brightness = light.data?.attributes?.brightness as number | undefined;
              const brightnessPercent = brightness !== undefined 
                ? Math.round((brightness / 255) * 100) 
                : 100;

              return (
                <div key={light.name} className={`space-y-3 ${!unlocked ? "opacity-50" : ""}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full ${isOn ? "bg-status-online" : "bg-muted-foreground"}`} />
                      <span className="text-sm">{light.name}</span>
                    </div>
                    <Switch
                      checked={isOn}
                      onCheckedChange={() => toggleMutation.mutate(light.entityId)}
                      disabled={isDisabled}
                      data-testid={`toggle-${light.name.toLowerCase()}`}
                    />
                  </div>
                  {isOn && (
                    <div className="space-y-2 pl-4">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs text-muted-foreground">Brightness</Label>
                        <span className="text-xs text-muted-foreground">{brightnessPercent}%</span>
                      </div>
                      <Slider
                        value={[brightnessPercent]}
                        min={1}
                        max={100}
                        step={1}
                        onValueCommit={(values) => {
                          if (values[0] !== undefined) {
                            brightnessMutation.mutate({ entityId: light.entityId, brightness: values[0] });
                          }
                        }}
                        disabled={isDisabled}
                        data-testid={`brightness-${light.name.toLowerCase()}`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface StarlinkCardProps {
  isPageVisible: boolean;
}

function StarlinkCard({ isPageVisible }: StarlinkCardProps) {
  const ping = useEntityState(ENTITIES.starlink.ping, isPageVisible);
  const connected = useEntityState(ENTITIES.starlink.connected, isPageVisible);

  const isLoading = ping.isLoading || connected.isLoading;
  const allError = ping.isError && connected.isError;

  const isConnected = connected.data?.state === "on";
  const pingValue = ping.data?.state;
  const pingUnit = ping.data?.attributes?.unit_of_measurement as string | undefined;

  return (
    <Card data-testid="card-starlink">
      <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
          <Wifi className="h-5 w-5" />
        </div>
        <CardTitle className="text-lg font-medium">Starlink</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingState />
        ) : allError ? (
          <NotConfigured />
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Connection</span>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? "bg-status-online" : "bg-status-offline"}`} />
                <span className="text-sm text-muted-foreground">
                  {connected.isError ? "Unknown" : (isConnected ? "Connected" : "Disconnected")}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Ping</span>
              <span className="text-sm text-muted-foreground">
                {ping.isError ? "Unknown" : `${pingValue || "--"} ${pingUnit || "ms"}`}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const [unlocked, setUnlocked] = useState(false);
  const isPageVisible = usePageVisibility();
  const { status, isLoading: healthLoading } = useHealthStatus(isPageVisible);

  return (
    <div className="min-h-screen bg-background">
      <StatusBanner status={status} isLoading={healthLoading} />
      <header className="border-b border-border px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-foreground">
              <span className="text-lg font-bold text-background tracking-wider">C</span>
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-wider">ColabOS</h1>
              <p className="text-xs text-muted-foreground">Control Panel</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {unlocked ? (
              <Unlock className="h-4 w-4 text-status-online" />
            ) : (
              <Lock className="h-4 w-4 text-muted-foreground" />
            )}
            <Label htmlFor="unlock-toggle" className="text-sm text-muted-foreground">
              {unlocked ? "Controls Unlocked" : "Unlock Controls"}
            </Label>
            <Switch
              id="unlock-toggle"
              checked={unlocked}
              onCheckedChange={setUnlocked}
              data-testid="toggle-unlock"
            />
          </div>
        </div>
      </header>
      <main className="p-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg font-medium mb-6">Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <HvacCard unlocked={unlocked} isPageVisible={isPageVisible} />
            <LightsCard unlocked={unlocked} isPageVisible={isPageVisible} />
            <StarlinkCard isPageVisible={isPageVisible} />
          </div>
        </div>
      </main>
    </div>
  );
}
