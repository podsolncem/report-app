import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle, AlertTriangle, FileDown, Eye, Loader2, ArrowRight } from "lucide-react";
import { WizardStepContent, WizardSection, WizardHint } from "../WizardStepContent";
import { validateConsultation, type ValidationResult } from "@/lib/validateConsultation";
import { useToast } from "@/hooks/use-toast";

interface ReviewStepProps {
  formData: any;
  bundleData: any;
  onValidate?: () => ValidationResult;
  onExport?: () => void;
  onPreview?: () => void;
  onComplete?: () => void;
}

export default function ReviewStep({ formData, bundleData, onValidate, onExport, onPreview, onComplete }: ReviewStepProps) {
  const { toast } = useToast();
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleValidate = () => {
    const result = validateConsultation(formData);
    setValidationResult(result);
    
    if (result.isValid) {
      toast({
        title: "Validation Passed",
        description: "All checks passed. Ready to export!",
      });
    } else {
      toast({
        title: "Validation Issues Found",
        description: `${result.errors.length} errors, ${result.warnings.length} warnings`,
        variant: "destructive",
      });
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (onExport) {
        onExport();
      }
      toast({
        title: "Export Started",
        description: "Your technical description is being generated.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not generate the document. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const getSummaryItems = () => [
    { label: "Report Name", value: formData.reportName || "Not set", status: formData.reportName ? "ok" : "error" },
    { label: "Language", value: formData.languageOption === "english" ? "English" : formData.specifiedLanguage || "Not set", status: "ok" },
    { label: "Delivery Channels", value: `${formData.deliveryChannels?.length || 0} selected`, status: formData.deliveryChannels?.length > 0 ? "ok" : "warning" },
    { label: "Columns", value: `${formData.columns?.length || 0} defined`, status: formData.columns?.length > 0 ? "ok" : "error" },
    { label: "Filters", value: `${formData.filters?.length || 0} defined`, status: "ok" },
    { label: "Groupings", value: `${formData.groupings?.length || 0} defined`, status: "ok" },
    { label: "Sorting Rules", value: `${formData.sortingRules?.length || 0} defined`, status: "ok" },
    { label: "Impact Zones", value: `${formData.impactZones?.length || 0} defined`, status: "ok" },
    { label: "NFRs", value: `${formData.nfrItems?.length || 0} defined`, status: "ok" },
    { label: "Test Scenarios", value: `${formData.testScenarios?.length || 0} defined`, status: "ok" },
    { label: "Acceptance Criteria", value: `${formData.acceptanceCriteria?.length || 0} defined`, status: "ok" },
  ];

  return (
    <WizardStepContent>
      <WizardHint variant="tip">
        Review your report specification before exporting. Click "Validate" to check for any issues.
      </WizardHint>

      {/* Summary */}
      <WizardSection
        title="Specification Summary"
        description="Overview of your report configuration"
        variant="card"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {getSummaryItems().map((item, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <span className="text-sm text-muted-foreground">{item.label}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{item.value}</span>
                {item.status === "ok" && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                {item.status === "warning" && <AlertTriangle className="w-4 h-4 text-amber-500" />}
                {item.status === "error" && <AlertCircle className="w-4 h-4 text-red-500" />}
              </div>
            </div>
          ))}
        </div>
      </WizardSection>

      {/* Validation */}
      <WizardSection
        title="Validation"
        description="Check your specification for errors and warnings"
        variant="card"
      >
        <div className="flex items-center gap-3 mb-4">
          <Button type="button" onClick={handleValidate} variant="outline" className="gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Validate Specification
          </Button>
          
          {validationResult && (
            <div className="flex items-center gap-2 text-sm">
              {validationResult.isValid ? (
                <span className="flex items-center gap-1 text-green-600">
                  <CheckCircle2 className="w-4 h-4" />
                  All checks passed
                </span>
              ) : (
                <>
                  {validationResult.errors.length > 0 && (
                    <span className="flex items-center gap-1 text-red-600">
                      <AlertCircle className="w-4 h-4" />
                      {validationResult.errors.length} errors
                    </span>
                  )}
                  {validationResult.warnings.length > 0 && (
                    <span className="flex items-center gap-1 text-amber-600">
                      <AlertTriangle className="w-4 h-4" />
                      {validationResult.warnings.length} warnings
                    </span>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {validationResult && !validationResult.isValid && (
          <div className="space-y-3">
            {validationResult.errors.length > 0 && (
              <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/5">
                <h4 className="text-sm font-semibold text-red-600 mb-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Errors (must fix)
                </h4>
                <ul className="space-y-1">
                  {validationResult.errors.map((err, idx) => (
                    <li key={idx} className="text-sm text-red-700 dark:text-red-400 flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      <span><strong>{err.section}:</strong> {err.message}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {validationResult.warnings.length > 0 && (
              <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/5">
                <h4 className="text-sm font-semibold text-amber-600 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Warnings (recommended)
                </h4>
                <ul className="space-y-1">
                  {validationResult.warnings.map((warn, idx) => (
                    <li key={idx} className="text-sm text-amber-700 dark:text-amber-400 flex items-start gap-2">
                      <span className="text-amber-500 mt-1">•</span>
                      <span><strong>{warn.section}:</strong> {warn.message}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </WizardSection>

      {/* Complete & Switch to Expert */}
      <WizardSection
        title="Complete"
        description="Switch to Expert mode for final adjustments and export"
        variant="card"
      >
        <div className="p-4 rounded-lg border border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-800">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h4 className="text-sm font-medium text-emerald-800 dark:text-emerald-200 mb-1">
                Ready for Expert Mode
              </h4>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                All your wizard entries will be preserved. Expert mode gives you full control over all settings and allows you to export the technical description.
              </p>
            </div>
            <Button 
              type="button" 
              onClick={onComplete}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Complete
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </WizardSection>

      {/* Export */}
      <WizardSection
        title="Export"
        description="Generate your technical description document"
        variant="card"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          {onPreview && (
            <Button type="button" variant="outline" onClick={onPreview} className="gap-2">
              <Eye className="w-4 h-4" />
              Preview
            </Button>
          )}
          
          <Button 
            type="button" 
            onClick={handleExport} 
            disabled={isExporting}
            className="gap-2 bg-primary"
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileDown className="w-4 h-4" />
            )}
            Export Technical Description
          </Button>
        </div>
        
        <p className="text-xs text-muted-foreground mt-3">
          This will generate an HTML document with all your report specifications that you can download and share.
        </p>
      </WizardSection>
    </WizardStepContent>
  );
}
