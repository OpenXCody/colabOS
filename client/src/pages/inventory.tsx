import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Package } from "lucide-react";

export default function Inventory() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold tracking-wider">Inventory</h1>
        </div>
      </header>

      <main className="p-6">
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
