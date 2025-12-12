import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getHealth, runSetup, type HealthResponse } from "@/lib/api";
import { usePageVisibility } from "@/hooks/use-visibility";
import { useSimulation } from "@/hooks/use-simulation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChevronLeft, Info, Loader2 } from "lucide-react";

const HEALTH_POLL_INTERVAL_MS = 5000;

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

  return { status, refetch: query.refetch };
}

interface SettingsViewProps {
  onBack: () => void;
  embedded?: boolean;
}

export default function SettingsView({ onBack, embedded = false }: SettingsViewProps) {
  const [showSetupWizard, setShowSetupWizard] = useState(false);
  const [setupState, setSetupState] = useState<"idle" | "running" | "success" | "error">("idle");
  const [setupError, setSetupError] = useState<string | null>(null);
  const isPageVisible = usePageVisibility();
  const { status, refetch } = useSystemStatus(isPageVisible);
  const { isSimulation } = useSimulation();
  const queryClient = useQueryClient();

  const displayStatus = isSimulation ? "operational" : (setupState === "running" ? "establishing" : status);

  const statusConfig = {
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
  }[displayStatus];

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
        await refetch();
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

  const handleCloseWizard = () => {
    if (setupState !== "running") {
      setShowSetupWizard(false);
      setSetupState("idle");
      setSetupError(null);
    }
  };

  const showSetupButton = !isSimulation && status === "lost";

  const containerClass = embedded 
    ? "flex flex-col h-full" 
    : "fixed inset-0 bg-background z-50 flex flex-col";

  return (
    <div className={containerClass}>
      <header className="border-b border-border px-4 py-3 flex-shrink-0">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold tracking-wider">Settings</h1>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {isSimulation && (
              <Badge 
                variant="outline" 
                className="bg-status-away/20 text-status-away border-0"
                data-testid="simulation-badge"
              >
                Simulation Mode
              </Badge>
            )}
            <Badge 
              variant="outline" 
              className={`${statusConfig.bg} ${statusConfig.text} border-0`}
              data-testid="status-badge"
            >
              {statusConfig.message}
            </Badge>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-6">
        <div className={embedded ? "space-y-4" : "max-w-lg mx-auto space-y-4"}>
          {showSetupButton && (
            <Button 
              onClick={handleInitiateSetup}
              className="w-full"
              data-testid="button-initiate-setup"
            >
              Initialize COLAB Setup
            </Button>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Info className="h-5 w-5" />
                About
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Serial Number</span>
                <span className="text-sm text-muted-foreground">CLSW104</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Model</span>
                <span className="text-sm text-muted-foreground">Mk 1</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Version</span>
                <span className="text-sm text-muted-foreground">0.1.0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">System</span>
                <span className="text-sm text-muted-foreground">ColabOS</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Manufactured</span>
                <span className="text-sm text-muted-foreground">Dec 2024</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Delivered</span>
                <span className="text-sm text-muted-foreground">--</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Dialog open={showSetupWizard} onOpenChange={handleCloseWizard}>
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
              <div className="text-center space-y-4">
                <Loader2 className="h-12 w-12 mx-auto animate-spin text-status-away" />
                <p className="text-sm text-muted-foreground">
                  Establishing connection to controller...
                </p>
              </div>
            )}

            {setupState === "success" && (
              <div className="text-center space-y-4">
                <div className="h-12 w-12 mx-auto rounded-full bg-status-online/20 flex items-center justify-center">
                  <span className="text-2xl text-status-online">✓</span>
                </div>
                <p className="text-sm text-status-online font-medium">
                  Connection established successfully
                </p>
              </div>
            )}

            {setupState === "error" && (
              <div className="text-center space-y-4">
                <div className="h-12 w-12 mx-auto rounded-full bg-status-busy/20 flex items-center justify-center">
                  <span className="text-2xl text-status-busy">✕</span>
                </div>
                <p className="text-sm text-status-busy font-medium">
                  {setupError || "Setup failed"}
                </p>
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
    </div>
  );
}
