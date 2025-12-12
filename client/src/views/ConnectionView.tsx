import { useQuery } from "@tanstack/react-query";
import { getEntityState, getHealth, type EntityState, type HealthResponse } from "@/lib/api";
import { ENTITIES } from "@/config/entities";
import { SIMULATION_CONNECTION, SIMULATION_STARLINK_STATS, SIMULATION_HEALTH } from "@/config/simulation-data";
import { usePageVisibility } from "@/hooks/use-visibility";
import { useSimulation } from "@/hooks/use-simulation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Wifi, Server, CircleCheck, CircleX, ArrowDown, ArrowUp, Clock, Signal, Database } from "lucide-react";

const POLL_INTERVAL_MS = 4000;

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

function useHealthStatus(isPageVisible: boolean) {
  return useQuery<HealthResponse>({
    queryKey: ["health"],
    queryFn: getHealth,
    refetchInterval: isPageVisible ? POLL_INTERVAL_MS : false,
    retry: false,
    staleTime: POLL_INTERVAL_MS - 500,
    placeholderData: (previousData) => previousData,
  });
}

interface ConnectionViewProps {
  onBack: () => void;
  embedded?: boolean;
}

export default function ConnectionView({ onBack, embedded = false }: ConnectionViewProps) {
  const isPageVisible = usePageVisibility();
  const { isSimulation } = useSimulation();
  
  const ping = useEntityState(ENTITIES.connection.ping, isPageVisible);
  const connected = useEntityState(ENTITIES.connection.connected, isPageVisible);
  const health = useHealthStatus(isPageVisible);

  const showLoading = !isSimulation && (ping.isLoading || connected.isLoading || health.isLoading);
  
  const isConnected = isSimulation ? true : connected.data?.state === "on";
  const pingValue = isSimulation ? SIMULATION_STARLINK_STATS.latency : ping.data?.state;
  const pingUnit = ping.data?.attributes?.unit_of_measurement as string | undefined;
  const backendOk = isSimulation ? true : health.data?.backend;
  const haOk = isSimulation ? true : health.data?.homeAssistant;

  const stats = isSimulation ? SIMULATION_STARLINK_STATS : null;

  const containerClass = embedded 
    ? "flex flex-col h-full" 
    : "fixed inset-0 bg-background z-50 flex flex-col";

  return (
    <div className={containerClass}>
      <header className="border-b border-border px-4 py-3 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold tracking-wider">Connection</h1>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-6">
        <div className={embedded ? "space-y-4" : "max-w-lg mx-auto space-y-4"}>
          {showLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : (
            <>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Wifi className="h-5 w-5" />
                    Starlink
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Status</span>
                    <div className="flex items-center gap-2">
                      {isConnected ? (
                        <CircleCheck className="h-4 w-4 text-status-online" />
                      ) : (
                        <CircleX className="h-4 w-4 text-status-busy" />
                      )}
                      <span className="text-sm">
                        {connected.isError && !isSimulation ? "Unknown" : (isConnected ? "Connected" : "Disconnected")}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Latency</span>
                    <span className="text-sm text-muted-foreground">
                      {ping.isError && !isSimulation ? "Unknown" : `${pingValue || "--"} ${pingUnit || "ms"}`}
                    </span>
                  </div>
                  {stats && (
                    <>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ArrowDown className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Download</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{stats.download_speed} Mbps</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ArrowUp className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Upload</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{stats.upload_speed} Mbps</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Signal className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Signal Quality</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{stats.signal_quality}%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Uptime</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{Math.floor(stats.uptime_hours / 24)} days</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Database className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Data Used</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{stats.data_used_gb.toFixed(1)} GB</span>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Server className="h-5 w-5" />
                    System Services
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Backend</span>
                    <div className="flex items-center gap-2">
                      {backendOk ? (
                        <CircleCheck className="h-4 w-4 text-status-online" />
                      ) : (
                        <CircleX className="h-4 w-4 text-status-busy" />
                      )}
                      <span className="text-sm">{backendOk ? "Online" : "Offline"}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Controller</span>
                    <div className="flex items-center gap-2">
                      {haOk ? (
                        <CircleCheck className="h-4 w-4 text-status-online" />
                      ) : (
                        <CircleX className="h-4 w-4 text-status-busy" />
                      )}
                      <span className="text-sm">{haOk ? "Online" : "Offline"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
