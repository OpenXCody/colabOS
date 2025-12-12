import { Wifi, WifiOff, RefreshCw, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SystemStatus } from "@shared/schema";

interface StatusIndicatorProps {
  status?: SystemStatus;
  isRefreshing?: boolean;
  onRefresh?: () => void;
}

export function StatusIndicator({ 
  status, 
  isRefreshing, 
  onRefresh 
}: StatusIndicatorProps) {
  const isConnected = status?.homeAssistantConnected ?? false;

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        {isConnected ? (
          <>
            <Wifi className="h-4 w-4 text-status-online" />
            <span className="text-sm text-muted-foreground hidden sm:inline">Connected</span>
          </>
        ) : (
          <>
            <WifiOff className="h-4 w-4 text-status-offline" />
            <span className="text-sm text-muted-foreground hidden sm:inline">Disconnected</span>
          </>
        )}
      </div>
      
      {status?.lastSync && (
        <Badge variant="secondary" className="text-xs hidden md:flex">
          Last sync: {new Date(status.lastSync).toLocaleTimeString()}
        </Badge>
      )}

      {onRefresh && (
        <Button
          size="icon"
          variant="ghost"
          onClick={onRefresh}
          disabled={isRefreshing}
          data-testid="button-refresh"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </Button>
      )}
    </div>
  );
}

interface ConnectionErrorProps {
  message?: string;
  onRetry?: () => void;
}

export function ConnectionError({ message, onRetry }: ConnectionErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <AlertCircle className="h-8 w-8 text-status-offline" />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-medium">Connection Error</h3>
        <p className="text-sm text-muted-foreground max-w-md">
          {message || "Unable to connect to Home Assistant. Please check your connection settings."}
        </p>
      </div>
      {onRetry && (
        <Button onClick={onRetry} variant="secondary" data-testid="button-retry">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry Connection
        </Button>
      )}
    </div>
  );
}
