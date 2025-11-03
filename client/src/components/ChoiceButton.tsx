import { Button } from "./ui/button";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChoiceButtonProps {
  label: string;
  description?: string;
  icon?: React.ReactNode;
  selected?: boolean;
  onClick: () => void;
  testId?: string;
}

export default function ChoiceButton({ 
  label, 
  description, 
  icon, 
  selected, 
  onClick,
  testId 
}: ChoiceButtonProps) {
  return (
    <Button
      variant="outline"
      className={cn(
        "justify-start h-full py-4 px-6 text-left relative hover-elevate active-elevate-2",
        selected && "border-primary bg-primary/5"
      )}
      onClick={onClick}
      data-testid={testId}
    >
      <div className="flex flex-col justify-between gap-2 w-full h-full">
        <div className="flex items-start gap-4 w-full">
          {icon && <div className="text-primary mt-0.5">{icon}</div>}
          <div className="flex-1">
            <div className="font-medium text-foreground">{label}</div>
            {description && (
              <div className="text-sm text-muted-foreground mt-1">{description}</div>
            )}
          </div>
          {selected && (
            <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          )}
        </div>
      </div>
    </Button>
  );
}
