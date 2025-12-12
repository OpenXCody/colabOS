import { useQuery } from "@tanstack/react-query";
import { getEntityState, type EntityState } from "@/lib/api";
import { ENTITIES } from "@/config/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Thermometer, Lightbulb, Wifi, AlertCircle } from "lucide-react";

function useEntityState(entityId: string) {
  return useQuery<EntityState>({
    queryKey: ["entity", entityId],
    queryFn: () => getEntityState(entityId),
    refetchInterval: 10000,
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

function HvacCard() {
  const { data, isLoading, isError } = useEntityState(ENTITIES.hvac.main);

  const currentTemp = data?.attributes?.current_temperature as number | undefined;
  const targetTemp = data?.attributes?.temperature as number | undefined;
  const hvacMode = data?.attributes?.hvac_mode as string | undefined;
  const state = data?.state;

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
          <div className="space-y-3">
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
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${state === "off" ? "bg-muted-foreground" : "bg-status-online"}`} />
              <span className="text-sm text-muted-foreground capitalize">
                {hvacMode || state || "Unknown"}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function LightsCard() {
  const ceiling = useEntityState(ENTITIES.lights.ceiling);
  const workbench = useEntityState(ENTITIES.lights.workbench);

  const isLoading = ceiling.isLoading || workbench.isLoading;
  const allError = ceiling.isError && workbench.isError;

  const lights = [
    { name: "Ceiling", data: ceiling.data, isError: ceiling.isError },
    { name: "Workbench", data: workbench.data, isError: workbench.isError },
  ];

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
          <div className="space-y-3">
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
                : null;

              return (
                <div key={light.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`h-2 w-2 rounded-full ${isOn ? "bg-status-online" : "bg-muted-foreground"}`} />
                    <span className="text-sm">{light.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {isOn ? (brightnessPercent !== null ? `${brightnessPercent}%` : "On") : "Off"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StarlinkCard() {
  const ping = useEntityState(ENTITIES.starlink.ping);
  const connected = useEntityState(ENTITIES.starlink.connected);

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
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-foreground">
            <span className="text-lg font-bold text-background tracking-wider">C</span>
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-wider">ColabOS</h1>
            <p className="text-xs text-muted-foreground">Control Panel</p>
          </div>
        </div>
      </header>
      <main className="p-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg font-medium mb-6">Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <HvacCard />
            <LightsCard />
            <StarlinkCard />
          </div>
        </div>
      </main>
    </div>
  );
}
