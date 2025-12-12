import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getEntityState, callService, type EntityState } from "@/lib/api";
import { ENTITIES } from "@/config/entities";
import { SIMULATION_CONTROLS } from "@/config/simulation-data";
import { usePageVisibility } from "@/hooks/use-visibility";
import { useSimulation } from "@/hooks/use-simulation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Lock, Unlock, Lightbulb, Plug } from "lucide-react";

const POLL_INTERVAL_MS = 4000;

function useEntityState(entityId: string, isPageVisible: boolean) {
  return useQuery<EntityState>({
    queryKey: ["entity", entityId],
    queryFn: () => getEntityState(entityId),
    refetchInterval: isPageVisible ? POLL_INTERVAL_MS : false,
    retry: false,
  });
}

interface ControlsViewProps {
  onBack: () => void;
}

export default function ControlsView({ onBack }: ControlsViewProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [simLights, setSimLights] = useState(SIMULATION_CONTROLS.lights);
  const [simOutlets, setSimOutlets] = useState(SIMULATION_CONTROLS.outlets);
  
  const isPageVisible = usePageVisibility();
  const { isSimulation } = useSimulation();
  const queryClient = useQueryClient();
  
  const ceiling = useEntityState(ENTITIES.lights.ceiling, isPageVisible);
  const workbench = useEntityState(ENTITIES.lights.workbench, isPageVisible);

  const showLoading = !isSimulation && (ceiling.isLoading || workbench.isLoading);
  const allError = !isSimulation && ceiling.isError && workbench.isError;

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

  const realLights = [
    { name: "Ceiling Light", entityId: ENTITIES.lights.ceiling, data: ceiling.data, isError: ceiling.isError },
    { name: "Workbench Light", entityId: ENTITIES.lights.workbench, data: workbench.data, isError: workbench.isError },
  ];

  const handleSimLightToggle = (id: string) => {
    setSimLights(prev => prev.map(light => 
      light.id === id ? { ...light, state: light.state === "on" ? "off" : "on" } : light
    ));
  };

  const handleSimLightBrightness = (id: string, brightness: number) => {
    setSimLights(prev => prev.map(light => 
      light.id === id ? { ...light, brightness } : light
    ));
  };

  const handleSimOutletToggle = (id: string) => {
    setSimOutlets(prev => prev.map(outlet => 
      outlet.id === id ? { ...outlet, state: outlet.state === "on" ? "off" : "on" } : outlet
    ));
  };

  const isDisabled = !unlocked || toggleMutation.isPending || brightnessMutation.isPending;

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <header className="border-b border-border px-4 py-3 flex-shrink-0">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold tracking-wider">Controls</h1>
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
        <div className="max-w-lg mx-auto space-y-4">
          {showLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : allError && !isSimulation ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No controls available
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Lightbulb className="h-5 w-5" />
                    Lighting
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isSimulation ? (
                    simLights.map((light) => {
                      const isOn = light.state === "on";
                      return (
                        <div key={light.id} className={`space-y-3 py-2 ${!unlocked ? "opacity-50" : ""}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`h-2 w-2 rounded-full ${isOn ? "bg-status-online" : "bg-muted-foreground"}`} />
                              <span className="text-sm font-medium">{light.name}</span>
                            </div>
                            <Switch
                              checked={isOn}
                              onCheckedChange={() => handleSimLightToggle(light.id)}
                              disabled={!unlocked}
                              data-testid={`toggle-${light.id}`}
                            />
                          </div>
                          {isOn && (
                            <div className="space-y-2 pl-4">
                              <div className="flex items-center justify-between">
                                <Label className="text-xs text-muted-foreground">Brightness</Label>
                                <span className="text-xs text-muted-foreground">{light.brightness}%</span>
                              </div>
                              <Slider
                                value={[light.brightness]}
                                min={1}
                                max={100}
                                step={1}
                                onValueCommit={(values) => {
                                  if (values[0] !== undefined) {
                                    handleSimLightBrightness(light.id, values[0]);
                                  }
                                }}
                                disabled={!unlocked}
                                data-testid={`brightness-${light.id}`}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    realLights.map((light) => {
                      if (light.isError) {
                        return (
                          <div key={light.name} className="flex items-center justify-between py-2">
                            <span className="text-sm">{light.name}</span>
                            <span className="text-xs text-muted-foreground">Unavailable</span>
                          </div>
                        );
                      }

                      const isOn = light.data?.state === "on";
                      const brightness = light.data?.attributes?.brightness as number | undefined;
                      const brightnessPercent = brightness !== undefined 
                        ? Math.round((brightness / 255) * 100) 
                        : 100;

                      return (
                        <div key={light.name} className={`space-y-3 py-2 ${!unlocked ? "opacity-50" : ""}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`h-2 w-2 rounded-full ${isOn ? "bg-status-online" : "bg-muted-foreground"}`} />
                              <span className="text-sm font-medium">{light.name}</span>
                            </div>
                            <Switch
                              checked={isOn}
                              onCheckedChange={() => toggleMutation.mutate(light.entityId)}
                              disabled={isDisabled}
                              data-testid={`toggle-${light.name.toLowerCase().replace(' ', '-')}`}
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
                                data-testid={`brightness-${light.name.toLowerCase().replace(' ', '-')}`}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>

              {isSimulation && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Plug className="h-5 w-5" />
                      Power Outlets
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {simOutlets.map((outlet) => {
                      const isOn = outlet.state === "on";
                      return (
                        <div key={outlet.id} className={`flex items-center justify-between py-2 ${!unlocked ? "opacity-50" : ""}`}>
                          <div className="flex items-center gap-2">
                            <div className={`h-2 w-2 rounded-full ${isOn ? "bg-status-online" : "bg-muted-foreground"}`} />
                            <span className="text-sm font-medium">{outlet.name}</span>
                          </div>
                          <Switch
                            checked={isOn}
                            onCheckedChange={() => handleSimOutletToggle(outlet.id)}
                            disabled={!unlocked}
                            data-testid={`toggle-${outlet.id}`}
                          />
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
