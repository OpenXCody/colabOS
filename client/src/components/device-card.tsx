import { 
  Lightbulb, 
  Power, 
  Thermometer, 
  Fan, 
  Lock, 
  Camera,
  Tv,
  Blinds,
  Activity,
  CircleDot,
  LucideIcon
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import type { Device, DeviceType } from "@shared/schema";

const deviceIcons: Record<DeviceType, LucideIcon> = {
  light: Lightbulb,
  switch: Power,
  sensor: Activity,
  climate: Thermometer,
  fan: Fan,
  cover: Blinds,
  lock: Lock,
  media_player: Tv,
  camera: Camera,
  vacuum: CircleDot,
  binary_sensor: Activity,
};

const deviceTypeLabels: Record<DeviceType, string> = {
  light: "Light",
  switch: "Switch",
  sensor: "Sensor",
  climate: "Climate",
  fan: "Fan",
  cover: "Cover",
  lock: "Lock",
  media_player: "Media",
  camera: "Camera",
  vacuum: "Vacuum",
  binary_sensor: "Sensor",
};

interface DeviceCardProps {
  device: Device;
  onToggle?: (device: Device) => void;
  onBrightnessChange?: (device: Device, value: number) => void;
  isLoading?: boolean;
}

export function DeviceCard({ 
  device, 
  onToggle, 
  onBrightnessChange,
  isLoading 
}: DeviceCardProps) {
  const Icon = deviceIcons[device.type] || Power;
  const isOn = device.state === "on";
  const isUnavailable = device.state === "unavailable";
  const brightness = device.attributes?.brightness as number | undefined;
  const hasBrightness = device.type === "light" && brightness !== undefined;

  const getStatusColor = () => {
    if (isUnavailable) return "text-status-offline";
    if (isOn) return "text-status-online";
    return "text-muted-foreground";
  };

  const getStatusDot = () => {
    if (isUnavailable) return "bg-status-offline";
    if (isOn) return "bg-status-online";
    return "bg-status-offline";
  };

  const handleToggle = () => {
    if (!isUnavailable && onToggle) {
      onToggle(device);
    }
  };

  const handleBrightnessChange = (values: number[]) => {
    if (onBrightnessChange && values[0] !== undefined) {
      onBrightnessChange(device, values[0]);
    }
  };

  const formatLastUpdated = (lastUpdated?: string) => {
    if (!lastUpdated) return "";
    const date = new Date(lastUpdated);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <Card 
      className={`min-h-[180px] transition-opacity duration-150 ${isLoading ? 'opacity-60' : ''} ${isUnavailable ? 'opacity-50' : ''}`}
      data-testid={`device-card-${device.id}`}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className={`flex h-10 w-10 items-center justify-center rounded-md bg-muted ${getStatusColor()}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-base font-medium truncate" title={device.name}>
              {device.name}
            </span>
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${getStatusDot()}`} />
              <span className="text-xs text-muted-foreground capitalize">
                {device.state}
              </span>
            </div>
          </div>
        </div>
        <Badge variant="secondary" className="text-xs shrink-0">
          {deviceTypeLabels[device.type]}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {device.type === "sensor" || device.type === "binary_sensor" ? (
          <div className="flex flex-col gap-1">
            <span className="text-2xl font-semibold">
              {device.attributes?.state_value || device.state}
              {device.attributes?.unit_of_measurement && (
                <span className="text-base text-muted-foreground ml-1">
                  {device.attributes.unit_of_measurement as string}
                </span>
              )}
            </span>
          </div>
        ) : device.type === "climate" ? (
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold">
                {(device.attributes?.current_temperature as number) || "--"}
              </span>
              <span className="text-base text-muted-foreground">
                / {(device.attributes?.temperature as number) || "--"}°C
              </span>
            </div>
            <span className="text-xs text-muted-foreground capitalize">
              Mode: {(device.attributes?.hvac_mode as string) || "off"}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">
              {isOn ? "On" : "Off"}
            </span>
            <Switch
              checked={isOn}
              onCheckedChange={handleToggle}
              disabled={isUnavailable || isLoading}
              className="h-6 w-11"
              data-testid={`toggle-${device.id}`}
            />
          </div>
        )}

        {hasBrightness && isOn && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Brightness</span>
              <span className="text-xs text-muted-foreground">{Math.round((brightness / 255) * 100)}%</span>
            </div>
            <Slider
              value={[brightness]}
              max={255}
              step={1}
              onValueChange={handleBrightnessChange}
              disabled={isUnavailable || isLoading}
              className="h-2"
              data-testid={`brightness-${device.id}`}
            />
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <span className="text-xs text-muted-foreground">
            {formatLastUpdated(device.lastUpdated)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
