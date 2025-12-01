import { Wand2, List } from "lucide-react";
import { cn } from "@/lib/utils";

export type ViewMode = "wizard" | "expert";

interface ViewModeToggleProps {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  className?: string;
}

export default function ViewModeToggle({ mode, onModeChange, className }: ViewModeToggleProps) {
  return (
    <div className={cn("inline-flex items-center rounded-lg border bg-muted/30 p-1", className)}>
      <button
        type="button"
        onClick={() => onModeChange("wizard")}
        className={cn(
          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all",
          mode === "wizard"
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
        )}
      >
        <Wand2 className="w-4 h-4" />
        <span className="hidden sm:inline">Wizard</span>
      </button>
      <button
        type="button"
        onClick={() => onModeChange("expert")}
        className={cn(
          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all",
          mode === "expert"
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
        )}
      >
        <List className="w-4 h-4" />
        <span className="hidden sm:inline">Expert</span>
      </button>
    </div>
  );
}
