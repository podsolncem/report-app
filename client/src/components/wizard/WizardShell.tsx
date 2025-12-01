import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, Save, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WizardStep {
  id: string;
  title: string;
  shortTitle?: string;
  description?: string;
  icon?: ReactNode;
  isOptional?: boolean;
}

interface WizardShellProps {
  steps: WizardStep[];
  currentStep: number;
  onStepChange: (step: number) => void;
  onNext: () => void;
  onBack: () => void;
  onSaveDraft?: () => void;
  onComplete?: () => void;
  canProceed?: boolean;
  highestCompletedStep?: number;
  children: ReactNode;
  isLastStep?: boolean;
}

export default function WizardShell({
  steps,
  currentStep,
  onStepChange,
  onNext,
  onBack,
  onSaveDraft,
  onComplete,
  canProceed = true,
  highestCompletedStep = -1,
  children,
  isLastStep = false,
}: WizardShellProps) {
  const progress = ((currentStep + 1) / steps.length) * 100;
  const currentStepData = steps[currentStep];

  return (
    <div className="flex flex-col h-full">
      {/* Progress Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="px-4 py-3">
          {/* Step indicator - Desktop */}
          <div className="hidden md:flex items-center justify-between mb-3">
            {steps.map((step, index) => {
              const isCompleted = index <= highestCompletedStep;
              const isCurrent = index === currentStep;
              const isAccessible = index <= highestCompletedStep + 1;
              
              return (
                <div key={step.id} className="flex items-center flex-1">
                  <button
                    onClick={() => isAccessible && onStepChange(index)}
                    disabled={!isAccessible}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all",
                      isCurrent && "bg-primary/10 text-primary",
                      isCompleted && !isCurrent && "text-green-600 hover:bg-green-500/10",
                      !isAccessible && "opacity-40 cursor-not-allowed",
                      isAccessible && !isCurrent && "hover:bg-muted cursor-pointer"
                    )}
                  >
                    <span
                      className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-all",
                        isCurrent && "border-primary bg-primary text-primary-foreground",
                        isCompleted && !isCurrent && "border-green-500 bg-green-500 text-white",
                        !isCompleted && !isCurrent && "border-muted-foreground/30"
                      )}
                    >
                      {isCompleted && !isCurrent ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span className={cn(
                      "text-sm font-medium hidden lg:inline",
                      isCurrent && "text-primary",
                      isCompleted && !isCurrent && "text-green-600"
                    )}>
                      {step.shortTitle || step.title}
                    </span>
                  </button>
                  {index < steps.length - 1 && (
                    <div className={cn(
                      "flex-1 h-0.5 mx-2",
                      index < currentStep ? "bg-green-500" : "bg-muted"
                    )} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Step indicator - Mobile */}
          <div className="md:hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">
                Step {currentStep + 1} of {steps.length}
              </span>
              <span className="text-sm font-semibold text-primary">
                {currentStepData?.title}
              </span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>

          {/* Desktop progress bar */}
          <div className="hidden md:block">
            <Progress value={progress} className="h-1" />
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          {/* Step Header */}
          <div className="mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-foreground flex items-center gap-3">
              {currentStepData?.icon}
              {currentStepData?.title}
            </h2>
            {currentStepData?.description && (
              <p className="text-sm text-muted-foreground mt-1">
                {currentStepData.description}
              </p>
            )}
          </div>

          {/* Content */}
          {children}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            {onSaveDraft && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onSaveDraft}
                className="hidden sm:flex"
              >
                <Save className="w-4 h-4 mr-1.5" />
                Save Draft
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              disabled={currentStep === 0}
              className="gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </Button>

            {isLastStep ? (
              <Button
                type="button"
                onClick={onComplete}
                disabled={!canProceed}
                className="gap-1 bg-green-600 hover:bg-green-700"
              >
                <Check className="w-4 h-4" />
                Complete
              </Button>
            ) : (
              <Button
                type="button"
                onClick={onNext}
                disabled={!canProceed}
                className="gap-1"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
