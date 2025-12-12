import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Info } from "lucide-react";

interface SettingsViewProps {
  onBack: () => void;
}

export default function SettingsView({ onBack }: SettingsViewProps) {
  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <header className="border-b border-border px-4 py-3 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold tracking-wider">Settings</h1>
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
