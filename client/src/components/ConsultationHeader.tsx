import ThemeToggle from "./ThemeToggle";
import { FileText } from "lucide-react";

export default function ConsultationHeader() {
  return (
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
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
