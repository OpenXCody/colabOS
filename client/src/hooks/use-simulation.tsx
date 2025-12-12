import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

interface SimulationContextType {
  isSimulation: boolean;
  enableSimulation: () => void;
  disableSimulation: () => void;
  toggleSimulation: (passcode: string) => boolean;
}

const SimulationContext = createContext<SimulationContextType | null>(null);

const STORAGE_KEY = "colab_simulation_mode";
const PASSCODE = "demo";

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [isSimulation, setIsSimulation] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(STORAGE_KEY) === "true";
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, isSimulation ? "true" : "false");
  }, [isSimulation]);

  const enableSimulation = () => setIsSimulation(true);
  const disableSimulation = () => setIsSimulation(false);
  
  const toggleSimulation = (passcode: string): boolean => {
    if (isSimulation) {
      setIsSimulation(false);
      return true;
    } else if (passcode === PASSCODE) {
      setIsSimulation(true);
      return true;
    }
    return false;
  };

  return (
    <SimulationContext.Provider value={{ isSimulation, enableSimulation, disableSimulation, toggleSimulation }}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const context = useContext(SimulationContext);
  if (!context) {
    throw new Error("useSimulation must be used within SimulationProvider");
  }
  return context;
}
