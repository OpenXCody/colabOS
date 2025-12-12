import { useState, useEffect } from "react";

type Orientation = "landscape" | "portrait";

export function useOrientation(): Orientation {
  const [orientation, setOrientation] = useState<Orientation>(() => {
    if (typeof window === "undefined") return "portrait";
    return window.innerWidth >= window.innerHeight ? "landscape" : "portrait";
  });

  useEffect(() => {
    const checkOrientation = () => {
      const isLandscape = window.innerWidth >= window.innerHeight;
      setOrientation(isLandscape ? "landscape" : "portrait");
    };

    const mediaQuery = window.matchMedia("(orientation: landscape)");
    
    const handleChange = () => {
      checkOrientation();
    };

    mediaQuery.addEventListener("change", handleChange);
    window.addEventListener("resize", handleChange);
    
    checkOrientation();

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
      window.removeEventListener("resize", handleChange);
    };
  }, []);

  return orientation;
}
