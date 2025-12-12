import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getEntityState, callService, type EntityState } from "@/lib/api";
import { ENTITIES } from "@/config/entities";
import { usePageVisibility } from "@/hooks/use-visibility";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Lock, Unlock } from "lucide-react";

const POLL_INTERVAL_MS = 4000;

function useEntityState(entityId: string, isPageVisible: boolean) {
  return useQuery<EntityState>({
    queryKey: ["entity", entityId],
    queryFn: () => getEntityState(entityId),
    refetchInterval: isPageVisible ? POLL_INTERVAL_MS : false,
    retry: false,
  });
}

interface ClimateViewProps {
  onBack: () => void;
}

export default function ClimateView({ onBack }: ClimateViewProps) {
  const [unlocked, setUnlocked] = useState(false);
  const isPageVisible = usePageVisibility();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useEntityState(ENTITIES.climate.main, isPageVisible);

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
        entity_id: ENTITIES.climate.main, 
        hvac_mode: mode 
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entity", ENTITIES.climate.main] });
    },
  });

  const setTempMutation = useMutation({
    mutationFn: (temperature: number) => 
      callService("climate", "set_temperature", { 
        entity_id: ENTITIES.climate.main, 
        temperature 
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entity", ENTITIES.climate.main] });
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
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <header className="border-b border-border px-4 py-3 flex-shrink-0">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold tracking-wider">Climate</h1>
          </div>
          <div className="flex items-center gap-3">
            {unlocked ? (
              <Unlock className="h-4 w-4 text-status-online" />
            ) : (
              <Lock className="h-4 w-4 text-muted-foreground" />
            )}
            <Switch
              checked={unlocked}
              onCheckedChange={setUnlocked}
              data-testid="toggle-unlock"
            />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-6">
        <div className="max-w-lg mx-auto space-y-6">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : isError ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Climate system not available
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="text-center py-8">
                <div className="text-6xl font-light">
                  {currentTemp !== undefined ? `${currentTemp}°` : "--"}
                </div>
                {targetTemp !== undefined && (
                  <p className="text-muted-foreground mt-2">
                    Target: {targetTemp}°
                  </p>
                )}
              </div>

              <Card className={!unlocked ? "opacity-50" : ""}>
                <CardContent className="py-4 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Mode</Label>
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
                      <Label className="text-sm text-muted-foreground">Target Temperature</Label>
                      <span className="text-sm text-muted-foreground">{targetTemp ?? minTemp}°</span>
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
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
