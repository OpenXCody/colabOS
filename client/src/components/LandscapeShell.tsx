import { Thermometer, Wifi, Lightbulb, Package, Settings, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import colabHero from "@/assets/colab-hero.png";
import ClimateView from "@/views/ClimateView";
import ConnectionView from "@/views/ConnectionView";
import ControlsView from "@/views/ControlsView";
import InventoryView from "@/views/InventoryView";
import SettingsView from "@/views/SettingsView";

type OverlayView = "climate" | "connection" | "controls" | "inventory" | "settings" | null;
type SystemStatus = "operational" | "establishing" | "lost" | "uncommissioned";

interface HotspotProps {
  icon: React.ElementType;
  label: string;
  position: { top: string; left: string };
  onClick: () => void;
  testId: string;
}

function Hotspot({ icon: Icon, label, position, onClick, testId }: HotspotProps) {
  return (
    <button
      className="absolute flex items-center justify-center w-14 h-14 rounded-full bg-background/80 backdrop-blur-sm border border-border hover-elevate active-elevate-2 cursor-pointer transition-transform"
      style={{ top: position.top, left: position.left, transform: "translate(-50%, -50%)" }}
      onClick={onClick}
      data-testid={testId}
      aria-label={label}
    >
      <Icon className="h-6 w-6 text-foreground" />
    </button>
  );
}

interface SummaryCardProps {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
  onClick: () => void;
  testId: string;
}

function SummaryCard({ icon: Icon, title, subtitle, onClick, testId }: SummaryCardProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <Card 
      className="hover-elevate active-elevate-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`Open ${title}`}
      data-testid={testId}
    >
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-muted">
              <Icon className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="min-h-[3rem] flex flex-col justify-center">
              <span className="text-lg font-medium">{title}</span>
              <p className={`text-sm text-muted-foreground ${subtitle ? 'visible' : 'invisible'}`}>
                {subtitle || '\u00A0'}
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
        </div>
      </CardContent>
    </Card>
  );
}

interface LandscapeStatusIndicatorProps {
  status: SystemStatus;
}

function LandscapeStatusIndicator({ status }: LandscapeStatusIndicatorProps) {
  if (status === "operational") return null;

  const config = {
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
    <Badge variant="outline" className={`${config.bg} ${config.text} border-0`}>
      {config.message}
    </Badge>
  );
}

interface LandscapeShellProps {
  status: SystemStatus;
  climateSubtitle?: string;
  connectionSubtitle?: string;
  showSetupCTA: boolean;
  activeView: OverlayView;
  onOpenView: (view: OverlayView) => void;
  onCloseView: () => void;
  onInitiateSetup: () => void;
  longPressHandlers: {
    onMouseDown: () => void;
    onMouseUp: () => void;
    onMouseLeave: () => void;
    onTouchStart: () => void;
    onTouchEnd: () => void;
    onTouchCancel: () => void;
  };
}

export default function LandscapeShell({
  status,
  climateSubtitle,
  connectionSubtitle,
  showSetupCTA,
  activeView,
  onOpenView,
  onCloseView,
  onInitiateSetup,
  longPressHandlers,
}: LandscapeShellProps) {
  const renderSummaryCards = () => (
    <>
      <div className="flex items-center justify-between gap-2 p-4 border-b border-border">
        <h2 className="text-xl font-semibold">Systems</h2>
        <LandscapeStatusIndicator status={status} />
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {showSetupCTA && (
            <Button 
              onClick={onInitiateSetup}
              className="w-full h-14 text-base"
              data-testid="button-landscape-setup"
            >
              Initialize COLAB Setup
            </Button>
          )}
          
          <SummaryCard
            icon={Thermometer}
            title="Climate"
            subtitle={climateSubtitle}
            onClick={() => onOpenView("climate")}
            testId="card-climate"
          />
          
          <SummaryCard
            icon={Wifi}
            title="Connection"
            subtitle={connectionSubtitle}
            onClick={() => onOpenView("connection")}
            testId="card-connection"
          />
          
          <SummaryCard
            icon={Lightbulb}
            title="Controls"
            onClick={() => onOpenView("controls")}
            testId="card-controls"
          />
          
          <SummaryCard
            icon={Package}
            title="Inventory"
            onClick={() => onOpenView("inventory")}
            testId="card-inventory"
          />
          
          <SummaryCard
            icon={Settings}
            title="Settings"
            onClick={() => onOpenView("settings")}
            testId="card-settings"
          />
        </div>
      </div>
    </>
  );

  const renderActiveView = () => {
    switch (activeView) {
      case "climate":
        return <ClimateView onBack={onCloseView} embedded />;
      case "connection":
        return <ConnectionView onBack={onCloseView} embedded />;
      case "controls":
        return <ControlsView onBack={onCloseView} embedded />;
      case "inventory":
        return <InventoryView onBack={onCloseView} embedded />;
      case "settings":
        return <SettingsView onBack={onCloseView} embedded />;
      default:
        return null;
    }
  };

  return (
    <div className="h-screen w-screen bg-background flex overflow-hidden">
      <div className="relative flex-1 h-full bg-black">
        <img 
          src={colabHero} 
          alt="COLAB Container" 
          className="w-full h-full object-cover object-center opacity-90 select-none pointer-events-none"
          draggable={false}
        />
        
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-background/50" />
        
        <Hotspot
          icon={Thermometer}
          label="Climate Control"
          position={{ top: "30%", left: "25%" }}
          onClick={() => onOpenView("climate")}
          testId="hotspot-climate"
        />
        
        <Hotspot
          icon={Wifi}
          label="Connection Status"
          position={{ top: "25%", left: "75%" }}
          onClick={() => onOpenView("connection")}
          testId="hotspot-connection"
        />
        
        <Hotspot
          icon={Lightbulb}
          label="Lighting Controls"
          position={{ top: "55%", left: "50%" }}
          onClick={() => onOpenView("controls")}
          testId="hotspot-controls"
        />
        
        <Hotspot
          icon={Package}
          label="Equipment Inventory"
          position={{ top: "70%", left: "30%" }}
          onClick={() => onOpenView("inventory")}
          testId="hotspot-inventory"
        />
        
        <div 
          className="absolute bottom-6 left-6 cursor-default select-none"
          {...longPressHandlers}
          data-testid="hero-trigger-landscape"
        >
          <h1 className="text-3xl font-bold tracking-wider text-white drop-shadow-lg">COLAB</h1>
          <p className="text-base text-white/70">Control Panel</p>
        </div>
      </div>

      <div className="w-[400px] h-full flex flex-col bg-background border-l border-border">
        {activeView ? renderActiveView() : renderSummaryCards()}
      </div>
    </div>
  );
}
