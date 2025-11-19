import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, ArrowRight, Download, Loader2 } from "lucide-react";
import ProgressBar from "@/components/ProgressBar";
import QuestionCard from "@/components/QuestionCard";
import ChoiceButton from "@/components/ChoiceButton";
import StepIndicator from "@/components/StepIndicator";
import FileUpload from "@/components/FileUpload";
import ComparisonTable, { type ComparisonRow } from "@/components/ComparisonTable";
import FieldChangeTabs from "@/components/FieldChangeTabs";
import FieldModificationSelector from "@/components/FieldModificationSelector";
import BundleFieldSelector from "@/components/BundleFieldSelector";
import ChangeRequestSummary from "@/components/ChangeRequestSummary";
import { useToast } from "@/hooks/use-toast";
import { useBundle } from "@/contexts/BundleContext";

interface ModifyConfig {
  title: string;
  description: string;
  steps: Step[];
}

interface Step {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

interface Tab {
  id: string;
  label: string;
  questions: Question[];
}

interface Question {
  id: string;
  label: string;
  type: string;
  required: boolean;
  options?: Option[];
  placeholder?: string;
  description?: string;
  accept?: string[];
  maxSize?: number;
  dataSource?: string;
  sections?: Section[];
  tabs?: Tab[];
  bundleFieldPath?: string;
  multiSelect?: boolean;
  showIf?: {
    field: string;
    equals?: any;
    notEquals?: any;
  };
}

interface Option {
  value: string;
  label: string;
  description?: string;
}

interface Section {
  id: string;
  label: string;
}

export default function ModifyReportConsultation() {
  const { toast } = useToast();
  const { bundle, setSelectedReportId } = useBundle();
  const [config, setConfig] = useState<ModifyConfig | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [highestCompletedStep, setHighestCompletedStep] = useState(-1);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    loadConfiguration();
  }, []);

  useEffect(() => {
    if (!bundle || !config || !formData.reportName) return;

    const selectedReport = bundle.reports.find(r => r.report_id === formData.reportName);
    if (!selectedReport) return;

    const bundleFieldIds: string[] = [];
    const bundleFieldValues: Record<string, any> = {};

    config.steps.forEach(step => {
      step.questions.forEach(question => {
        if (question.type === 'bundle-field' && question.bundleFieldPath) {
          bundleFieldIds.push(question.id);
          const pathParts = question.bundleFieldPath.split('.');
          let currentData: any = selectedReport;
          
          for (const part of pathParts) {
            currentData = currentData?.[part];
          }
          
          if (currentData && currentData.value !== undefined) {
            bundleFieldValues[question.id] = currentData.value;
          } else {
            bundleFieldValues[question.id] = question.multiSelect ? [] : '';
          }
        }
        
        if (question.type === 'tabbed-questions' && question.tabs) {
          question.tabs.forEach(tab => {
            tab.questions.forEach(subQuestion => {
              if (subQuestion.type === 'bundle-field' && subQuestion.bundleFieldPath) {
                bundleFieldIds.push(subQuestion.id);
                const pathParts = subQuestion.bundleFieldPath.split('.');
                let currentData: any = selectedReport;
                
                for (const part of pathParts) {
                  currentData = currentData?.[part];
                }
                
                if (currentData && currentData.value !== undefined) {
                  bundleFieldValues[subQuestion.id] = currentData.value;
                } else {
                  bundleFieldValues[subQuestion.id] = subQuestion.multiSelect ? [] : '';
                }
              }
            });
          });
        }
      });
    });

    setFormData(prev => {
      const newData = { ...prev };
      bundleFieldIds.forEach(id => delete newData[id]);
      return { ...newData, ...bundleFieldValues };
    });
  }, [bundle, config, formData.reportName]);

  useEffect(() => {
    const addedFields = formData.fieldChanges?.addFields || [];
    if (addedFields.length > 0 && !formData.newLayoutNeeded) {
      setFormData(prev => ({ ...prev, newLayoutNeeded: true }));
    }
  }, [formData.fieldChanges?.addFields]);

  useEffect(() => {
    if (formData.reportName) {
      setSelectedReportId(formData.reportName);
    } else {
      setSelectedReportId(null);
    }
  }, [formData.reportName, setSelectedReportId]);

  const loadConfiguration = async () => {
    try {
      const configRes = await fetch('/api/modify-report-config');
      const configData = await configRes.json();
      setConfig(configData);
    } catch (error) {
      console.error('Failed to load configuration:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (config && currentStep < config.steps.length - 1 && canProceed()) {
      // Update highest completed step when moving forward
      if (currentStep > highestCompletedStep) {
        setHighestCompletedStep(currentStep);
      }
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepClick = (stepIndex: number) => {
    // Only allow clicking on completed steps or the next available step (if current step is valid)
    if (stepIndex > highestCompletedStep + 1) {
      return; // Block skipping ahead past completed steps
    }
    
    // If clicking on the next step, validate current step first
    if (stepIndex > currentStep && !canProceed()) {
      return; // Block navigation if current step requirements aren't met
    }
    
    // Update highest completed step if moving forward from current position
    if (stepIndex > currentStep && canProceed() && currentStep > highestCompletedStep) {
      setHighestCompletedStep(currentStep);
    }
    
    setCurrentStep(stepIndex);
  };

  const canProceed = (): boolean => {
    if (!config) return false;

    const currentStepConfig = config.steps[currentStep];
    
    for (const question of currentStepConfig.questions) {
      // Check if this question should be shown based on showIf condition
      if (question.showIf) {
        const fieldValue = formData[question.showIf.field];
        if (question.showIf.equals !== undefined && fieldValue !== question.showIf.equals) {
          continue; // Skip validation if field should be hidden (equals condition not met)
        }
        if (question.showIf.notEquals !== undefined && fieldValue === question.showIf.notEquals) {
          continue; // Skip validation if field should be hidden (notEquals condition met)
        }
      }

      if (question.required) {
        const value = formData[question.id];
        if (!value || (Array.isArray(value) && value.length === 0)) {
          return false;
        }
        if (question.type === 'comparison-table' && value.length === 0) {
          return false;
        }
      }
    }

    return true;
  };

  const handleDownloadBundle = async () => {
    setDownloading(true);
    try {
      const response = await fetch('/api/generate-change-request-bundle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Failed to generate bundle');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      const randomId = Math.random().toString(36).substring(2, 6);
      const date = new Date().toISOString().split('T')[0];
      a.download = `${randomId}_ChangeRequest_${date}.zip`;
      
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      // Show success message
      toast({
        title: "Success!",
        description: "Your change request bundle has been downloaded.",
      });
    } catch (error) {
      console.error('Download error:', error);
    } finally {
      setDownloading(false);
    }
  };

  const renderQuestion = (question: Question) => {
    if (question.showIf) {
      const fieldValue = formData[question.showIf.field];
      if (question.showIf.equals !== undefined && fieldValue !== question.showIf.equals) {
        return null; // Hide if equals condition not met
      }
      if (question.showIf.notEquals !== undefined && fieldValue === question.showIf.notEquals) {
        return null; // Hide if notEquals condition met
      }
    }

    const value = formData[question.id];

    switch (question.type) {
      case 'single-choice':
        return (
          <div className="space-y-3">
            <label className="text-sm font-medium flex items-center gap-1">
              {question.label}
              {question.required && <span className="text-red-500">*</span>}
            </label>
            <div className="grid grid-cols-2 gap-4 w-full items-stretch">
              {question.options?.map(option => (
                <ChoiceButton
                  key={option.value}
                  label={option.label}
                  description={option.description}
                  selected={value === option.value}
                  onClick={() => updateFormData(question.id, option.value)}
                />
              ))}
            </div>
          </div>
        );

      case 'multi-choice':
        return (
          <div className="space-y-3">
            <label className="text-sm font-medium flex items-center gap-1">
              {question.label}
              {question.required && <span className="text-red-500">*</span>}
            </label>
            <div className="grid grid-cols-2 gap-4 w-full items-stretch">
              {question.options?.map(option => {
                const selected = Array.isArray(value) && value.includes(option.value);
                return (
                  <div key={option.value} className="flex flex-col justify-between p-4 border rounded-xl hover:bg-accent/50 cursor-pointer transition-colors"
                    onClick={() => {
                      const currentValues = Array.isArray(value) ? value : [];
                      if (selected) {
                        updateFormData(question.id, currentValues.filter((v: string) => v !== option.value));
                      } else {
                        updateFormData(question.id, [...currentValues, option.value]);
                      }
                    }}
                  >
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={option.value}
                        checked={selected}
                        onCheckedChange={(checked) => {
                          const currentValues = Array.isArray(value) ? value : [];
                          if (checked) {
                            updateFormData(question.id, [...currentValues, option.value]);
                          } else {
                            updateFormData(question.id, currentValues.filter((v: string) => v !== option.value));
                          }
                        }}
                      />
                      <label
                        htmlFor={option.value}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                      >
                        {option.label}
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'checkbox':
        const isNewLayoutCheckbox = question.id === 'newLayoutNeeded';
        const addedFields = formData.fieldChanges?.addFields || [];
        const hasAddedFields = addedFields.length > 0;
        const isDisabled = isNewLayoutCheckbox && hasAddedFields;
        
        return (
          <div className="space-y-2">
            <div className="flex items-center space-x-2 p-4 border rounded-xl bg-muted/30">
              <Checkbox
                id={question.id}
                checked={value === true}
                disabled={isDisabled}
                onCheckedChange={(checked) => updateFormData(question.id, checked)}
              />
              <div className="flex flex-col">
                <label
                  htmlFor={question.id}
                  className={`text-sm font-medium leading-none ${isDisabled ? 'text-muted-foreground' : 'cursor-pointer'}`}
                >
                  {question.label}
                </label>
                {isDisabled && (
                  <p className="text-xs text-amber-600 mt-1">
                    Required when adding new fields
                  </p>
                )}
                {!isDisabled && question.description && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {question.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        );

      case 'bundle-field':
        return (
          <BundleFieldSelector
            selectedReportId={formData.reportName || ''}
            fieldPath={question.bundleFieldPath || ''}
            label={question.label}
            value={value || (question.multiSelect ? [] : '')}
            onChange={(newValue) => updateFormData(question.id, newValue)}
            required={question.required}
            multiSelect={question.multiSelect}
          />
        );

      case 'text':
      case 'email':
        return (
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-1">
              {question.label}
              {question.required && <span className="text-red-500">*</span>}
            </label>
            <Input
              type={question.type === 'email' ? 'email' : 'text'}
              placeholder={question.placeholder}
              value={value || ''}
              onChange={(e) => updateFormData(question.id, e.target.value)}
            />
          </div>
        );

      case 'textarea':
        return (
          <div className="space-y-2">
            <label className={`${question.id === 'changeDescription' ? 'text-xs' : 'text-sm'} font-medium flex items-center gap-1`}>
              {question.label}
              {question.required && <span className="text-red-500">*</span>}
            </label>
            <Textarea
              placeholder={question.placeholder}
              value={value || ''}
              onChange={(e) => updateFormData(question.id, e.target.value)}
              className={question.id === 'changeDescription' ? 'min-h-[80px]' : 'min-h-[120px]'}
            />
          </div>
        );

      case 'report-dropdown':
        const bundleReports = bundle?.reports || [];
        const selectedReport = bundleReports.find(r => r.report_id === value);
        return (
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-1">
              {question.label}
              {question.required && <span className="text-red-500">*</span>}
            </label>
            {bundleReports.length === 0 ? (
              <div className="p-4 border rounded-lg bg-muted/30 text-center">
                <p className="text-sm text-muted-foreground">
                  No reports found. Please upload a bundle on the home screen first.
                </p>
              </div>
            ) : (
              <Select value={value || ''} onValueChange={(val) => updateFormData(question.id, val)}>
                <SelectTrigger className="h-auto min-h-[40px] [&>span]:line-clamp-none [&>span]:whitespace-normal">
                  <SelectValue placeholder="Select a report...">
                    {selectedReport && (
                      <div className="text-left py-1">
                        <div className="font-normal">{selectedReport.report_name}</div>
                        <div className="text-xs text-muted-foreground">{selectedReport.category}</div>
                      </div>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {bundleReports.map(report => (
                    <SelectItem key={report.report_id} value={report.report_id}>
                      <div>
                        <div>{report.report_name}</div>
                        <div className="text-xs text-muted-foreground">
                          {report.category}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        );

      case 'file-upload':
        return (
          <FileUpload
            label={question.label}
            description={question.description}
            required={question.required}
            accept={question.accept}
            maxSize={question.maxSize}
            value={value}
            onFileSelect={(_, fileInfo) => updateFormData(question.id, fileInfo)}
          />
        );

      case 'comparison-table':
        return (
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-1">
              {question.label}
              {question.required && <span className="text-red-500">*</span>}
            </label>
            <ComparisonTable
              value={value || []}
              onChange={(rows) => updateFormData(question.id, rows)}
              sections={question.sections || []}
            />
          </div>
        );

      case 'field-changes-tabs':
        return (
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-1">
              {question.label}
              {question.required && <span className="text-red-500">*</span>}
            </label>
            <FieldChangeTabs
              value={value || {}}
              onChange={(val) => updateFormData(question.id, val)}
              selectedReportId={formData.reportName || ''}
            />
          </div>
        );

      case 'tabbed-questions':
        return (
          <div className="space-y-4">
            <Tabs defaultValue={question.tabs?.[0]?.id || ''} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                {question.tabs?.map(tab => (
                  <TabsTrigger key={tab.id} value={tab.id}>
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {question.tabs?.map(tab => (
                <TabsContent key={tab.id} value={tab.id} className="space-y-6 mt-6">
                  {tab.questions.map(subQuestion => (
                    <div key={subQuestion.id}>
                      {renderQuestion(subQuestion)}
                    </div>
                  ))}
                </TabsContent>
              ))}
            </Tabs>
          </div>
        );

      default:
        return (
          <div className="p-4 border border-yellow-500 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
            <p className="text-sm">Unsupported question type: {question.type}</p>
          </div>
        );
    }
  };

  if (loading || !config) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const progress = ((currentStep + 1) / config.steps.length) * 100;
  const currentStepConfig = config.steps[currentStep];
  const isLastStep = currentStep === config.steps.length - 1;
  const isConclusionPage = currentStepConfig.id === 'step5';

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 pb-16">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">{config.title}</h1>
          <p className="text-muted-foreground">{config.description}</p>
        </div>

        <ProgressBar progress={progress} />

        <div className="mt-8 mb-6 text-center">
          <div className="inline-block">
            <StepIndicator
              steps={config.steps.map((s, idx) => ({ id: idx + 1, label: s.title }))}
              currentStep={currentStep + 1}
              onStepClick={handleStepClick}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <QuestionCard 
            key={currentStep}
            question={currentStepConfig.title}
            description={currentStepConfig.description}
          >
            {isConclusionPage ? (
              <div className="space-y-8">
                <ChangeRequestSummary formData={formData} />
                
                <div className="text-center py-6 border-t">
                  <Button
                    onClick={handleDownloadBundle}
                    disabled={downloading}
                    size="lg"
                    className="px-8"
                  >
                    {downloading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Generating Bundle...
                      </>
                    ) : (
                      <>
                        <Download className="w-5 h-5 mr-2" />
                        Download Bundle
                      </>
                    )}
                  </Button>
                  <div className="mt-6">
                    <p className="text-sm text-muted-foreground">
                      Need to make changes? Use the back button to review your answers.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {currentStepConfig.questions.map(question => (
                  <div key={question.id}>
                    {renderQuestion(question)}
                  </div>
                ))}
              </div>
            )}
          </QuestionCard>
        </AnimatePresence>

        <div className="flex justify-between items-center mt-8">
          <div className="w-24">
            {currentStep > 0 && !isConclusionPage && (
              <Button
                variant="outline"
                onClick={handleBack}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
            {isConclusionPage && (
              <Button
                variant="outline"
                onClick={handleBack}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
          </div>

          <div className="w-48 flex justify-end">
            {!isLastStep && (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
