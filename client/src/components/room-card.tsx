import { 
  Home, 
  Bed, 
  Sofa, 
  UtensilsCrossed, 
  Bath, 
  Car, 
  Trees,
  Building,
  Warehouse,
  LucideIcon
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Room, Device } from "@shared/schema";

const roomIcons: Record<string, LucideIcon> = {
  living: Sofa,
  bedroom: Bed,
  kitchen: UtensilsCrossed,
  bathroom: Bath,
  garage: Car,
  garden: Trees,
  office: Building,
  storage: Warehouse,
  default: Home,
};

interface RoomCardProps {
  room: Room;
  devices: Device[];
  onClick?: () => void;
}

export function RoomCard({ room, devices, onClick }: RoomCardProps) {
  const iconKey = room.icon || "default";
  const Icon = roomIcons[iconKey] || roomIcons.default;
  
  const onlineDevices = devices.filter(d => d.state === "on");
  const offlineDevices = devices.filter(d => d.state === "unavailable");
  const totalDevices = devices.length;

  return (
    <Card 
      className="min-h-[140px] cursor-pointer hover-elevate active-elevate-2"
      onClick={onClick}
      data-testid={`room-card-${room.id}`}
    >
      <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-muted">
          <Icon className="h-6 w-6 text-foreground" />
        </div>
        <div className="flex flex-col flex-1 min-w-0">
          <span className="text-lg font-medium truncate">{room.name}</span>
          <span className="text-xs text-muted-foreground">
            {totalDevices} device{totalDevices !== 1 ? 's' : ''}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 flex-wrap">
          {onlineDevices.length > 0 && (
            <Badge variant="secondary" className="text-xs">
              <div className="h-2 w-2 rounded-full bg-status-online mr-2" />
              {onlineDevices.length} on
            </Badge>
          )}
          {offlineDevices.length > 0 && (
            <Badge variant="secondary" className="text-xs">
              <div className="h-2 w-2 rounded-full bg-status-offline mr-2" />
              {offlineDevices.length} offline
            </Badge>
          )}
          {onlineDevices.length === 0 && offlineDevices.length === 0 && totalDevices > 0 && (
            <Badge variant="secondary" className="text-xs">
              All off
            </Badge>
          )}
          {totalDevices === 0 && (
            <span className="text-xs text-muted-foreground">No devices</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface RoomEmptyStateProps {
  onAddRoom?: () => void;
}

export function RoomEmptyState({ onAddRoom }: RoomEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Home className="h-8 w-8 text-muted-foreground" />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-medium">No Rooms Configured</h3>
        <p className="text-sm text-muted-foreground max-w-md">
          Rooms help organize your devices by location. Configure rooms in Home Assistant to see them here.
        </p>
      </div>
    </div>
  );
}
