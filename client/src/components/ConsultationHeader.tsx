import ThemeToggle from "./ThemeToggle";
import { FileText, Home } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useBundle } from "@/contexts/BundleContext";

export default function ConsultationHeader() {
  const { bundle, setBundle } = useBundle();
  const [location] = useLocation();
  const isHomePage = location === "/";

  const handleClearBundle = () => {
    setBundle(null);
  };

  return (
    <>
      {bundle && (
        <div className="border-b border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-green-700 dark:text-green-400 font-medium">
                ✓ Bundle: {bundle.bundle_name}
              </span>
              {isHomePage && (
                <button
                  onClick={handleClearBundle}
                  className="text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 underline font-medium"
                >
                  Clear Bundle
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      <header className="border-b border-border bg-background sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-heading font-semibold text-foreground" data-testid="text-app-title">
                  Report Consultation
                </h1>
                <p className="text-xs text-muted-foreground">
                  AI-Powered Specification Generator
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="outline" size="sm" className="gap-2">
                  <Home className="w-4 h-4" />
                  Home
                </Button>
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
