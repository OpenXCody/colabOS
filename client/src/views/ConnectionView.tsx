import { useQuery } from "@tanstack/react-query";
import { getEntityState, getHealth, type EntityState, type HealthResponse } from "@/lib/api";
import { ENTITIES } from "@/config/entities";
import { usePageVisibility } from "@/hooks/use-visibility";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Wifi, Server, CircleCheck, CircleX } from "lucide-react";

const POLL_INTERVAL_MS = 4000;

function useEntityState(entityId: string, isPageVisible: boolean) {
  return useQuery<EntityState>({
    queryKey: ["entity", entityId],
    queryFn: () => getEntityState(entityId),
    refetchInterval: isPageVisible ? POLL_INTERVAL_MS : false,
    retry: false,
  });
}

function useHealthStatus(isPageVisible: boolean) {
  return useQuery<HealthResponse>({
    queryKey: ["health"],
    queryFn: getHealth,
    refetchInterval: isPageVisible ? POLL_INTERVAL_MS : false,
    retry: false,
  });
}

interface ConnectionViewProps {
  onBack: () => void;
}

export default function ConnectionView({ onBack }: ConnectionViewProps) {
  const isPageVisible = usePageVisibility();
  
  const ping = useEntityState(ENTITIES.connection.ping, isPageVisible);
  const connected = useEntityState(ENTITIES.connection.connected, isPageVisible);
  const health = useHealthStatus(isPageVisible);

  const isLoading = ping.isLoading || connected.isLoading || health.isLoading;
  
  const isConnected = connected.data?.state === "on";
  const pingValue = ping.data?.state;
  const pingUnit = ping.data?.attributes?.unit_of_measurement as string | undefined;
  const backendOk = health.data?.backend;
  const haOk = health.data?.homeAssistant;

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <header className="border-b border-border px-4 py-3 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold tracking-wider">Connection</h1>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-6">
        <div className="max-w-lg mx-auto space-y-4">
          {isLoading ? (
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
                    Connection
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
                        {connected.isError ? "Unknown" : (isConnected ? "Connected" : "Disconnected")}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Latency</span>
                    <span className="text-sm text-muted-foreground">
                      {ping.isError ? "Unknown" : `${pingValue || "--"} ${pingUnit || "ms"}`}
                    </span>
                  </div>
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
