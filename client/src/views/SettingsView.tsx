import { useQuery } from "@tanstack/react-query";
import { getHealth, type HealthResponse } from "@/lib/api";
import { usePageVisibility } from "@/hooks/use-visibility";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Info } from "lucide-react";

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

  return { status };
}

interface SettingsViewProps {
  onBack: () => void;
}

export default function SettingsView({ onBack }: SettingsViewProps) {
  const isPageVisible = usePageVisibility();
  const { status } = useSystemStatus(isPageVisible);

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
  }[status];

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <header className="border-b border-border px-4 py-3 flex-shrink-0">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold tracking-wider">Settings</h1>
          </div>
          <Badge 
            variant="outline" 
            className={`${statusConfig.bg} ${statusConfig.text} border-0`}
            data-testid="status-badge"
          >
            {statusConfig.message}
          </Badge>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-6">
        <div className="max-w-lg mx-auto space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Info className="h-5 w-5" />
                About
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Version</span>
                <span className="text-sm text-muted-foreground">0.1.0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">System</span>
                <span className="text-sm text-muted-foreground">ColabOS</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
