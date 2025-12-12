import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Package, MapPin, Wrench, Monitor, Box, Cpu, X } from "lucide-react";
import { useSimulation } from "@/hooks/use-simulation";
import { SIMULATION_INVENTORY, type InventoryItem } from "@/config/simulation-data";

interface InventoryViewProps {
  onBack: () => void;
  embedded?: boolean;
}

function getCategoryIcon(category: InventoryItem["category"]) {
  switch (category) {
    case "equipment":
      return Cpu;
    case "workstation":
      return Monitor;
    case "tools":
      return Wrench;
    case "consumables":
      return Box;
    default:
      return Package;
  }
}

function getCategoryLabel(category: InventoryItem["category"]) {
  switch (category) {
    case "equipment":
      return "Equipment";
    case "workstation":
      return "Workstations";
    case "tools":
      return "Tools";
    case "consumables":
      return "Consumables";
    default:
      return "Items";
  }
}

function ItemDetailOverlay({ 
  item, 
  onClose 
}: { 
  item: InventoryItem; 
  onClose: () => void;
}) {
  const CategoryIcon = getCategoryIcon(item.category);
  
  return (
    <div className="fixed inset-0 bg-background z-[60] flex flex-col">
      <header className="border-b border-border px-4 py-3 flex-shrink-0">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-detail">
              <X className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold tracking-wider truncate">{item.name}</h1>
          </div>
          <Badge 
            variant="outline" 
            className={
              item.status === "available" 
                ? "bg-status-online/20 text-status-online border-0" 
                : item.status === "in_use"
                ? "bg-status-away/20 text-status-away border-0"
                : "bg-status-busy/20 text-status-busy border-0"
            }
          >
            {item.status === "available" ? "Available" : item.status === "in_use" ? "In Use" : "Maintenance"}
          </Badge>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-6">
        <div className="max-w-lg mx-auto space-y-6">
          <div className="flex items-center justify-center py-8">
            {item.image ? (
              <img 
                src={item.image} 
                alt={item.name} 
                className="h-32 w-32 rounded-lg object-cover"
              />
            ) : (
              <div className="h-32 w-32 rounded-lg bg-muted flex items-center justify-center">
                <CategoryIcon className="h-16 w-16 text-muted-foreground" />
              </div>
            )}
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {item.description}
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="text-sm font-medium">{item.location}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Quantity</p>
                  <p className="text-sm font-medium">{item.quantity} {item.quantity === 1 ? "unit" : "units"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Category</p>
                  <p className="text-sm font-medium">{getCategoryLabel(item.category)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="text-sm font-medium capitalize">{item.status.replace("_", " ")}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {item.attachments && item.attachments.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Included Items ({item.attachments.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {item.attachments.map((attachment) => (
                  <div 
                    key={attachment.id} 
                    className="flex items-start justify-between py-2 border-b border-border last:border-b-0"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">{attachment.name}</p>
                      {attachment.description && (
                        <p className="text-xs text-muted-foreground">{attachment.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

export default function InventoryView({ onBack, embedded = false }: InventoryViewProps) {
  const { isSimulation } = useSimulation();
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const groupedInventory = SIMULATION_INVENTORY.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, InventoryItem[]>);

  const categoryOrder: InventoryItem["category"][] = ["equipment", "workstation", "tools", "consumables"];

  const containerClass = embedded 
    ? "flex flex-col h-full" 
    : "fixed inset-0 bg-background z-50 flex flex-col";

  return (
    <>
      <div className={containerClass}>
        <header className="border-b border-border px-4 py-3 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold tracking-wider">Inventory</h1>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <div className={embedded ? "space-y-4" : "max-w-lg mx-auto space-y-4"}>
            {isSimulation ? (
              categoryOrder.map((category) => {
                const items = groupedInventory[category];
                if (!items || items.length === 0) return null;
                
                const CategoryIcon = getCategoryIcon(category);
                
                return (
                  <Card key={category}>
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <CategoryIcon className="h-5 w-5" />
                        {getCategoryLabel(category)}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                      {items.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setSelectedItem(item)}
                          className="w-full flex items-start justify-between py-3 border-b border-border last:border-b-0 hover-elevate active-elevate-2 rounded-md px-2 -mx-2 text-left"
                          data-testid={`inventory-item-${item.id}`}
                        >
                          <div className="space-y-1 flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-medium truncate">{item.name}</span>
                              <Badge 
                                variant="outline" 
                                className={
                                  item.status === "available" 
                                    ? "bg-status-online/20 text-status-online border-0" 
                                    : item.status === "in_use"
                                    ? "bg-status-away/20 text-status-away border-0"
                                    : "bg-status-busy/20 text-status-busy border-0"
                                }
                              >
                                {item.status === "available" ? "Available" : item.status === "in_use" ? "In Use" : "Maintenance"}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="h-3 w-3" />
                              <span>{item.location}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {item.quantity > 1 && (
                              <div className="text-right">
                                <span className="text-lg font-semibold">{item.quantity}</span>
                              </div>
                            )}
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </button>
                      ))}
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Inventory tracking coming soon
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>

      {selectedItem && (
        <ItemDetailOverlay 
          item={selectedItem} 
          onClose={() => setSelectedItem(null)} 
        />
      )}
    </>
  );
}
