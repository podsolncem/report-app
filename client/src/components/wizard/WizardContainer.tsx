import { useState, useCallback } from "react";
import { FileText, Sparkles, Layers, Settings, Layout, ClipboardCheck, CheckCircle } from "lucide-react";
import WizardShell, { WizardStep } from "./WizardShell";
import { WelcomeStep, BasicInfoStep, DataStep, ProcessingStep, LayoutStep, RequirementsStep, ReviewStep } from "./steps";
import { useToast } from "@/hooks/use-toast";
import { validateConsultation } from "@/lib/validateConsultation";

interface WizardContainerProps {
  formData: any;
  bundleData: any;
  onInputChange: (field: string, value: any) => void;
  onBundleUpload: (data: any) => void;
  onExport?: () => void;
  onPreview?: () => void;
  onSwitchToExpertMode?: () => void;
}

const WIZARD_STEPS: WizardStep[] = [
  {
    id: "welcome",
    title: "Welcome",
    shortTitle: "Start",
    description: "Load your configuration bundle to begin",
    icon: <Sparkles className="w-5 h-5 text-primary" />,
  },
  {
    id: "basic-info",
    title: "Basic Information",
    shortTitle: "Info",
    description: "Report name, language, and delivery channels",
    icon: <FileText className="w-5 h-5 text-indigo-500" />,
  },
  {
    id: "data",
    title: "Data Structure",
    shortTitle: "Data",
    description: "Define columns, filters, and data sources",
    icon: <Layers className="w-5 h-5 text-cyan-500" />,
  },
  {
    id: "processing",
    title: "Data Processing",
    shortTitle: "Process",
    description: "Configure grouping, sorting, and calculations",
    icon: <Settings className="w-5 h-5 text-purple-500" />,
  },
  {
    id: "layout",
    title: "Layout & Design",
    shortTitle: "Layout",
    description: "Page settings, headers, and formatting",
    icon: <Layout className="w-5 h-5 text-orange-500" />,
  },
  {
    id: "requirements",
    title: "Requirements",
    shortTitle: "Require",
    description: "Impact analysis and acceptance criteria",
    icon: <ClipboardCheck className="w-5 h-5 text-green-500" />,
  },
  {
    id: "review",
    title: "Review & Export",
    shortTitle: "Review",
    description: "Validate and generate your specification",
    icon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  },
];

export default function WizardContainer({
  formData,
  bundleData,
  onInputChange,
  onBundleUpload,
  onExport,
  onPreview,
  onSwitchToExpertMode,
}: WizardContainerProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [highestCompletedStep, setHighestCompletedStep] = useState(-1);

  const validateStep = useCallback((stepIndex: number): boolean => {
    switch (stepIndex) {
      case 0: // Welcome - requires bundle
        if (!bundleData) {
          toast({
            title: "Bundle Required",
            description: "Please upload a configuration bundle to continue.",
            variant: "destructive",
          });
          return false;
        }
        return true;

      case 1: // Basic Info - requires report name
        if (!formData.reportName?.trim()) {
          toast({
            title: "Report Name Required",
            description: "Please enter a report name to continue.",
            variant: "destructive",
          });
          return false;
        }
        if (formData.reportName.length < 3 || formData.reportName.length > 100) {
          toast({
            title: "Invalid Report Name",
            description: "Report name must be between 3 and 100 characters.",
            variant: "destructive",
          });
          return false;
        }
        return true;

      case 2: // Data - requires at least one column
        if (formData.columns.length === 0) {
          toast({
            title: "Columns Required",
            description: "Please define at least one column for your report.",
            variant: "destructive",
          });
          return false;
        }
        const emptyHeaders = formData.columns.filter((c: any) => !c.header?.trim());
        if (emptyHeaders.length > 0) {
          toast({
            title: "Column Headers Required",
            description: "All columns must have a header name.",
            variant: "destructive",
          });
          return false;
        }
        return true;

      case 3: // Processing - optional, always passes
      case 4: // Layout - optional
      case 5: // Requirements - optional
        return true;

      default:
        return true;
    }
  }, [bundleData, formData, toast]);

  const handleNext = useCallback(() => {
    if (!validateStep(currentStep)) return;

    const nextStep = currentStep + 1;
    if (nextStep < WIZARD_STEPS.length) {
      setCurrentStep(nextStep);
      if (currentStep > highestCompletedStep) {
        setHighestCompletedStep(currentStep);
      }
    }
  }, [currentStep, highestCompletedStep, validateStep]);

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  const handleStepChange = useCallback((step: number) => {
    if (step <= highestCompletedStep + 1) {
      setCurrentStep(step);
    }
  }, [highestCompletedStep]);

  const handleComplete = useCallback(() => {
    // Switch to Expert mode with filled fields
    if (onSwitchToExpertMode) {
      toast({
        title: "Wizard Complete",
        description: "Switching to Expert mode for final review and export.",
      });
      onSwitchToExpertMode();
    }
  }, [onSwitchToExpertMode, toast]);

  const handleSaveDraft = useCallback(() => {
    toast({
      title: "Draft Saved",
      description: "Your progress has been saved.",
    });
  }, [toast]);

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <WelcomeStep
            bundleData={bundleData}
            onBundleUpload={onBundleUpload}
          />
        );
      case 1:
        return (
          <BasicInfoStep
            formData={formData}
            bundleData={bundleData}
            onInputChange={onInputChange}
          />
        );
      case 2:
        return (
          <DataStep
            formData={formData}
            onInputChange={onInputChange}
          />
        );
      case 3:
        return (
          <ProcessingStep
            formData={formData}
            onInputChange={onInputChange}
          />
        );
      case 4:
        return (
          <LayoutStep
            formData={formData}
            onInputChange={onInputChange}
          />
        );
      case 5:
        return (
          <RequirementsStep
            formData={formData}
            onInputChange={onInputChange}
          />
        );
      case 6:
        return (
          <ReviewStep
            formData={formData}
            bundleData={bundleData}
            onExport={onExport}
            onPreview={onPreview}
            onComplete={handleComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <WizardShell
      steps={WIZARD_STEPS}
      currentStep={currentStep}
      onStepChange={handleStepChange}
      onNext={handleNext}
      onBack={handleBack}
      onSaveDraft={handleSaveDraft}
      onComplete={handleComplete}
      canProceed={true}
      highestCompletedStep={highestCompletedStep}
      isLastStep={currentStep === WIZARD_STEPS.length - 1}
    >
      {renderStepContent()}
    </WizardShell>
  );
}
