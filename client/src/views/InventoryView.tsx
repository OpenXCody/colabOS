import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Package, MapPin } from "lucide-react";
import { useSimulation } from "@/hooks/use-simulation";
import { SIMULATION_INVENTORY } from "@/config/simulation-data";

interface InventoryViewProps {
  onBack: () => void;
}

export default function InventoryView({ onBack }: InventoryViewProps) {
  const { isSimulation } = useSimulation();

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <header className="border-b border-border px-4 py-3 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold tracking-wider">Inventory</h1>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-6">
        <div className="max-w-lg mx-auto space-y-4">
          {isSimulation ? (
            <>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Package className="h-5 w-5" />
                    Equipment & Supplies
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {SIMULATION_INVENTORY.map((item) => (
                    <div key={item.id} className="flex items-start justify-between py-2 border-b border-border last:border-b-0">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{item.name}</span>
                          <Badge 
                            variant="outline" 
                            className={
                              item.status === "available" 
                                ? "bg-status-online/20 text-status-online border-0" 
                                : "bg-status-away/20 text-status-away border-0"
                            }
                          >
                            {item.status === "available" ? "Available" : "In Use"}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span>{item.location}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-semibold">{item.quantity}</span>
                        <p className="text-xs text-muted-foreground">units</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </>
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
  );
}
