import { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface WizardStepContentProps {
  children: ReactNode;
  className?: string;
}

export function WizardStepContent({ children, className }: WizardStepContentProps) {
  return (
    <div className={cn("space-y-6", className)}>
      {children}
    </div>
  );
}

interface WizardSectionProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  variant?: "default" | "card";
}

export function WizardSection({ 
  title, 
  description, 
  icon, 
  children, 
  className,
  variant = "default" 
}: WizardSectionProps) {
  if (variant === "card") {
    return (
      <Card className={cn("border-border/50", className)}>
        {(title || description) && (
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              {icon}
              {title}
            </CardTitle>
            {description && (
              <CardDescription className="text-sm">
                {description}
              </CardDescription>
            )}
          </CardHeader>
        )}
        <CardContent className={!title && !description ? "pt-6" : ""}>
          {children}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {(title || description) && (
        <div>
          {title && (
            <h3 className="text-base font-semibold flex items-center gap-2 mb-1">
              {icon}
              {title}
            </h3>
          )}
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

interface WizardFieldGroupProps {
  children: ReactNode;
  columns?: 1 | 2 | 3;
  className?: string;
}

export function WizardFieldGroup({ children, columns = 1, className }: WizardFieldGroupProps) {
  return (
    <div className={cn(
      "grid gap-4",
      columns === 1 && "grid-cols-1",
      columns === 2 && "grid-cols-1 md:grid-cols-2",
      columns === 3 && "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
      className
    )}>
      {children}
    </div>
  );
}

interface WizardHintProps {
  children: ReactNode;
  variant?: "info" | "tip" | "warning";
  className?: string;
}

export function WizardHint({ children, variant = "info", className }: WizardHintProps) {
  return (
    <div className={cn(
      "p-3 rounded-lg text-sm",
      variant === "info" && "bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20",
      variant === "tip" && "bg-green-500/10 text-green-700 dark:text-green-300 border border-green-500/20",
      variant === "warning" && "bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20",
      className
    )}>
      {children}
    </div>
  );
}
