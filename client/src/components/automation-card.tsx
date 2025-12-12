import { Zap, Play, Clock } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Automation } from "@shared/schema";

interface AutomationCardProps {
  automation: Automation;
  onToggle?: (automation: Automation) => void;
  onTrigger?: (automation: Automation) => void;
  isLoading?: boolean;
}

export function AutomationCard({ 
  automation, 
  onToggle,
  onTrigger,
  isLoading 
}: AutomationCardProps) {
  const isOn = automation.state === "on";
  const isUnavailable = automation.state === "unavailable";

  const handleToggle = () => {
    if (!isUnavailable && onToggle) {
      onToggle(automation);
    }
  };

  const handleTrigger = () => {
    if (!isUnavailable && onTrigger) {
      onTrigger(automation);
    }
  };

  const formatLastTriggered = (lastTriggered?: string) => {
    if (!lastTriggered) return "Never";
    const date = new Date(lastTriggered);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <Card 
      className={`min-h-[160px] transition-opacity duration-150 ${isLoading ? 'opacity-60' : ''} ${isUnavailable ? 'opacity-50' : ''}`}
      data-testid={`automation-card-${automation.id}`}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className={`flex h-10 w-10 items-center justify-center rounded-md bg-muted ${isOn ? 'text-status-online' : 'text-muted-foreground'}`}>
            <Zap className="h-5 w-5" />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-base font-medium truncate" title={automation.name}>
              {automation.name}
            </span>
            <Badge variant={isOn ? "secondary" : "outline"} className="w-fit text-xs mt-1">
              {isOn ? "Enabled" : "Disabled"}
            </Badge>
          </div>
        </div>
        <Switch
          checked={isOn}
          onCheckedChange={handleToggle}
          disabled={isUnavailable || isLoading}
          className="h-6 w-11"
          data-testid={`toggle-automation-${automation.id}`}
        />
      </CardHeader>
      <CardContent className="space-y-4">
        {automation.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {automation.description}
          </p>
        )}
        
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>Last: {formatLastTriggered(automation.lastTriggered)}</span>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={handleTrigger}
            disabled={isUnavailable || isLoading || !isOn}
            data-testid={`trigger-automation-${automation.id}`}
          >
            <Play className="h-3 w-3 mr-1" />
            Run
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function AutomationEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Zap className="h-8 w-8 text-muted-foreground" />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-medium">No Automations</h3>
        <p className="text-sm text-muted-foreground max-w-md">
          Automations from Home Assistant will appear here. Create automations in Home Assistant to manage them from ColabOS.
        </p>
      </div>
    </div>
  );
}
