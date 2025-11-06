import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { ReportBundle } from "@shared/bundleSchema";

interface BundleContextType {
  bundle: ReportBundle | null;
  setBundle: (bundle: ReportBundle | null) => void;
}

const BundleContext = createContext<BundleContextType | undefined>(undefined);

const STORAGE_KEY = "reportBundleData";

export function BundleProvider({ children }: { children: ReactNode }) {
  const [bundle, setBundle] = useState<ReportBundle | null>(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error("Failed to load bundle from sessionStorage:", error);
      return null;
    }
  });

  useEffect(() => {
    try {
      if (bundle) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(bundle));
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch (error) {
      console.error("Failed to save bundle to sessionStorage:", error);
    }
  }, [bundle]);

  return (
    <BundleContext.Provider value={{ bundle, setBundle }}>
      {children}
    </BundleContext.Provider>
  );
}

export function useBundle() {
  const context = useContext(BundleContext);
  if (context === undefined) {
    throw new Error("useBundle must be used within a BundleProvider");
  }
  return context;
}
