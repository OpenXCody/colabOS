import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Package } from "lucide-react";

interface InventoryViewProps {
  onBack: () => void;
}

export default function InventoryView({ onBack }: InventoryViewProps) {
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
        <div className="max-w-lg mx-auto">
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Inventory tracking coming soon
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
